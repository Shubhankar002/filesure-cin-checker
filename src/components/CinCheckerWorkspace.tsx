"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Lock, ShieldCheck } from "lucide-react";
import { AppHeader } from "./AppHeader";
import { CandidateList } from "./CandidateList";
import { CompanyDashboard } from "./CompanyDashboard";
import { EmptyState } from "./EmptyState";
import { ErrorBanner } from "./ErrorBanner";
import { IdentifierGuide } from "./IdentifierGuide";
import { SandboxQuickPicks } from "./SandboxQuickPicks";
import { SearchBar, type SearchMode, type SearchSubmitPayload } from "./SearchBar";
import { SearchSkeleton } from "./SearchSkeleton";
import type {
  ApiErrorResponse,
  FileSureErrorPayload,
  NormalizedCompanyProfile,
  NormalizedResolveCandidate,
  NormalizedResolveResult,
  SandboxCompany,
} from "@/lib/types";
import { validateCompanyIdentifier } from "@/lib/validators";

type RetryDescriptor =
  | { kind: "company"; cin: string; fromCandidates: boolean }
  | { kind: "resolve"; params: { q: string; state?: string; city?: string } };

type WorkspaceView =
  | { kind: "idle" }
  | { kind: "searching" }
  | { kind: "candidates"; result: NormalizedResolveResult }
  | { kind: "empty"; query: string; sandbox: boolean; hint: string | null }
  | { kind: "loading_company"; cin: string }
  | { kind: "company"; company: NormalizedCompanyProfile }
  | {
      kind: "error";
      error: FileSureErrorPayload;
      requestId?: string;
      retry?: RetryDescriptor;
    };

async function parseErrorResponse(response: Response): Promise<{
  error: FileSureErrorPayload;
  requestId?: string;
}> {
  try {
    const body = (await response.json()) as Partial<ApiErrorResponse>;
    if (body?.error?.code && body?.error?.message) {
      return {
        error: body.error,
        requestId:
          body.meta?.requestId || response.headers.get("x-request-id") || undefined,
      };
    }
  } catch {
    // Fallback below
  }

  return {
    error: {
      code: `HTTP_${response.status}`,
      message: "Something went wrong while contacting the verification service.",
    },
    requestId: response.headers.get("x-request-id") || undefined,
  };
}

function updateBrowserUrl(params: { cin?: string; q?: string } | null) {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  url.search = "";
  if (params?.cin) {
    url.searchParams.set("cin", params.cin);
  } else if (params?.q) {
    url.searchParams.set("q", params.q);
  }
  const next = `${url.pathname}${url.search}`;
  const current = `${window.location.pathname}${window.location.search}`;
  if (next !== current) {
    window.history.pushState(params ?? {}, "", next);
  }
}

export function CinCheckerWorkspace() {
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<SearchMode>("auto");
  const [stateFilter, setStateFilter] = useState("");
  const [cityFilter, setCityFilter] = useState("");

  const [sandboxCompanies, setSandboxCompanies] = useState<SandboxCompany[]>([]);
  const [sandboxLoading, setSandboxLoading] = useState(true);
  const [sandboxError, setSandboxError] = useState<string | null>(null);

  const [view, setView] = useState<WorkspaceView>({ kind: "idle" });
  const [lastCandidates, setLastCandidates] =
    useState<NormalizedResolveResult | null>(null);

  const activeRequestId = useRef(0);

  const loadSandboxCompanies = useCallback(async () => {
    setSandboxLoading(true);
    setSandboxError(null);
    try {
      const response = await fetch("/api/sandbox", { cache: "no-store" });
      if (!response.ok) {
        const parsed = await parseErrorResponse(response);
        setSandboxError(parsed.error.message);
        setSandboxCompanies([]);
        return;
      }
      const payload = (await response.json()) as {
        data?: { companies?: SandboxCompany[] };
      };
      setSandboxCompanies(
        Array.isArray(payload.data?.companies) ? payload.data.companies : [],
      );
    } catch {
      setSandboxError("Unable to reach the server to load sandbox companies.");
      setSandboxCompanies([]);
    } finally {
      setSandboxLoading(false);
    }
  }, []);

  const fetchCompanyByCin = useCallback(
    async (
      cin: string,
      options?: { fromCandidates?: boolean; pushHistory?: boolean },
    ) => {
      const fromCandidates = options?.fromCandidates ?? false;
      const pushHistory = options?.pushHistory ?? true;
      const reqSeq = ++activeRequestId.current;
      if (!fromCandidates) {
        setLastCandidates(null);
      }
      if (pushHistory) {
        updateBrowserUrl({ cin });
      }
      setView({ kind: "loading_company", cin });

      try {
        const response = await fetch(
          `/api/companies/${encodeURIComponent(cin)}`,
          { cache: "no-store" },
        );
        if (reqSeq !== activeRequestId.current) return;

        if (!response.ok) {
          const parsed = await parseErrorResponse(response);
          setView({
            kind: "error",
            error: parsed.error,
            requestId: parsed.requestId,
            retry: { kind: "company", cin, fromCandidates },
          });
          return;
        }

        const payload = (await response.json()) as {
          data: NormalizedCompanyProfile;
        };
        setView({ kind: "company", company: payload.data });
        if (typeof window !== "undefined") {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      } catch {
        if (reqSeq !== activeRequestId.current) return;
        setView({
          kind: "error",
          error: {
            code: "UPSTREAM_NETWORK_ERROR",
            message:
              "Network error while verifying this identifier. Please check your connection and retry.",
          },
          retry: { kind: "company", cin, fromCandidates },
        });
      }
    },
    [],
  );

  const runNameResolve = useCallback(
    async (
      params: { q: string; state?: string; city?: string },
      pushHistory = true,
    ) => {
      const reqSeq = ++activeRequestId.current;
      setLastCandidates(null);
      if (pushHistory) {
        updateBrowserUrl({ q: params.q });
      }
      setView({ kind: "searching" });

      const sp = new URLSearchParams();
      sp.set("q", params.q);
      sp.set("limit", "10");
      if (params.state) sp.set("state", params.state);
      if (params.city) sp.set("city", params.city);

      try {
        const response = await fetch(`/api/companies/resolve?${sp.toString()}`, {
          cache: "no-store",
        });
        if (reqSeq !== activeRequestId.current) return;

        if (!response.ok) {
          const parsed = await parseErrorResponse(response);
          setView({
            kind: "error",
            error: parsed.error,
            requestId: parsed.requestId,
            retry: { kind: "resolve", params },
          });
          return;
        }

        const payload = (await response.json()) as {
          data: NormalizedResolveResult;
        };
        const result = payload.data;

        if (result.candidates.length === 0) {
          setView({
            kind: "empty",
            query: params.q,
            sandbox: result.sandbox,
            hint: result.hint,
          });
          return;
        }

        setLastCandidates(result);
        setView({ kind: "candidates", result });
      } catch {
        if (reqSeq !== activeRequestId.current) return;
        setView({
          kind: "error",
          error: {
            code: "UPSTREAM_NETWORK_ERROR",
            message:
              "Network error while searching companies. Please check your connection and retry.",
          },
          retry: { kind: "resolve", params },
        });
      }
    },
    [],
  );

  // Load sandbox entities on mount
  useEffect(() => {
    let cancelled = false;
    async function initSandbox() {
      try {
        const response = await fetch("/api/sandbox", { cache: "no-store" });
        if (cancelled) return;
        if (!response.ok) {
          const parsed = await parseErrorResponse(response);
          setSandboxError(parsed.error.message);
          setSandboxCompanies([]);
          return;
        }
        const payload = (await response.json()) as {
          data?: { companies?: SandboxCompany[] };
        };
        if (cancelled) return;
        setSandboxCompanies(
          Array.isArray(payload.data?.companies) ? payload.data.companies : [],
        );
      } catch {
        if (cancelled) return;
        setSandboxError("Unable to reach the server to load sandbox companies.");
        setSandboxCompanies([]);
      } finally {
        if (!cancelled) {
          setSandboxLoading(false);
        }
      }
    }
    void initSandbox();
    return () => {
      cancelled = true;
    };
  }, []);

  // Support shareable ?cin= / ?q= URLs and browser Back / Forward navigation
  useEffect(() => {
    const syncFromUrl = () => {
      const sp = new URLSearchParams(window.location.search);
      const cinParam = sp.get("cin")?.trim();
      const qParam = sp.get("q")?.trim();

      if (cinParam) {
        const check = validateCompanyIdentifier(cinParam);
        setQuery(check.normalized || cinParam);
        if (check.valid) {
          void fetchCompanyByCin(check.normalized, {
            fromCandidates: false,
            pushHistory: false,
          });
        } else {
          setView({
            kind: "error",
            error: {
              code: "INVALID_CIN",
              message:
                check.reason ||
                "The identifier in the URL failed format validation.",
            },
          });
        }
        return;
      }

      if (qParam) {
        setQuery(qParam);
        void runNameResolve({ q: qParam }, false);
        return;
      }

      activeRequestId.current += 1;
      setQuery("");
      setLastCandidates(null);
      setView({ kind: "idle" });
    };

    const initialSp = new URLSearchParams(window.location.search);
    if (initialSp.get("cin") || initialSp.get("q")) {
      const timer = setTimeout(syncFromUrl, 0);
      window.addEventListener("popstate", syncFromUrl);
      return () => {
        clearTimeout(timer);
        window.removeEventListener("popstate", syncFromUrl);
      };
    }

    window.addEventListener("popstate", syncFromUrl);
    return () => {
      window.removeEventListener("popstate", syncFromUrl);
    };
  }, [fetchCompanyByCin, runNameResolve]);

  const handleSubmit = (payload: SearchSubmitPayload) => {
    if (payload.target === "identifier") {
      setQuery(payload.normalizedQuery);
      void fetchCompanyByCin(payload.normalizedQuery, {
        fromCandidates: false,
        pushHistory: true,
      });
      return;
    }

    void runNameResolve(
      {
        q: payload.normalizedQuery,
        state: payload.state,
        city: payload.city,
      },
      true,
    );
  };

  const handleValidationError = (message: string) => {
    setView({
      kind: "error",
      error: {
        code: query.trim() ? "INVALID_CIN" : "MISSING_QUERY",
        message,
      },
    });
  };

  const handleQuickPick = (company: SandboxCompany) => {
    setMode("auto");
    setQuery(company.cin);
    void fetchCompanyByCin(company.cin, {
      fromCandidates: false,
      pushHistory: true,
    });
  };

  const handleSelectCandidate = (candidate: NormalizedResolveCandidate) => {
    setMode("auto");
    setQuery(candidate.cin);
    void fetchCompanyByCin(candidate.cin, {
      fromCandidates: true,
      pushHistory: true,
    });
  };

  const handlePickFromSandboxError = (cin: string) => {
    setMode("auto");
    setQuery(cin);
    void fetchCompanyByCin(cin, {
      fromCandidates: false,
      pushHistory: true,
    });
  };

  const handleBackToCandidates = () => {
    if (lastCandidates) {
      updateBrowserUrl({ q: lastCandidates.query });
      setQuery(lastCandidates.query);
      setView({ kind: "candidates", result: lastCandidates });
    }
  };

  const handleReset = () => {
    activeRequestId.current += 1;
    setQuery("");
    setStateFilter("");
    setCityFilter("");
    setMode("auto");
    setLastCandidates(null);
    updateBrowserUrl(null);
    setView({ kind: "idle" });
  };

  const isBusy = view.kind === "searching" || view.kind === "loading_company";
  const showQuickPicks = view.kind === "idle" || view.kind === "empty";
  const isDashboardView =
    view.kind === "company" || view.kind === "loading_company";

  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader
        onReset={handleReset}
        showReset={view.kind !== "idle" || Boolean(query)}
      />

      <main className="relative flex-1">
        <div
          aria-hidden="true"
          className="bg-grid-subtle pointer-events-none absolute inset-x-0 top-0 h-[360px] [mask-image:linear-gradient(to_bottom,black,transparent)] print:hidden"
        />

        <div
          className={`relative mx-auto px-4 pb-16 sm:px-6 lg:px-8 ${
            isDashboardView
              ? "max-w-5xl pt-4 sm:pt-5"
              : view.kind === "idle"
                ? "max-w-4xl pt-10 sm:pt-14"
                : "max-w-4xl pt-6 sm:pt-8"
          }`}
        >
          {view.kind === "idle" && (
            <div className="mx-auto mb-7 max-w-2xl text-center sm:mb-9">
              <div className="mb-3.5 inline-flex items-center gap-1.5 rounded-full border border-slate-200/90 bg-white px-3 py-1 text-[11px] font-medium text-slate-600 shadow-2xs whitespace-nowrap sm:text-xs">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                FileSure MCA API · Free Sandbox
              </div>
              <h1 className="text-balance text-[28px] font-semibold leading-[1.15] tracking-tight text-slate-900 sm:text-[40px] sm:leading-[1.12]">
                Verify Indian companies &amp; LLPs in seconds
              </h1>
              <p className="mt-3 text-balance text-sm leading-relaxed text-slate-600 sm:text-[15px]">
                Enter a 21-character CIN, LLPIN, FCIN, or company name to inspect
                official Ministry of Corporate Affairs records securely.
              </p>
            </div>
          )}

          <div className="print:hidden">
            <SearchBar
              query={query}
              mode={mode}
              stateFilter={stateFilter}
              cityFilter={cityFilter}
              isLoading={isBusy}
              compact={isDashboardView}
              loadedCin={view.kind === "company" ? view.company.cin : null}
              onQueryChange={(value) => {
                setQuery(value);
                if (
                  view.kind === "error" &&
                  (view.error.code === "INVALID_CIN" ||
                    view.error.code === "MISSING_QUERY")
                ) {
                  setView({ kind: "idle" });
                }
              }}
              onModeChange={(nextMode) => {
                setMode(nextMode);
                if (view.kind === "error") {
                  setView({ kind: "idle" });
                }
              }}
              onStateChange={setStateFilter}
              onCityChange={setCityFilter}
              onSubmit={handleSubmit}
              onValidationError={handleValidationError}
              onClear={handleReset}
            />
          </div>

          {view.kind === "searching" && <SearchSkeleton variant="list" />}
          {view.kind === "loading_company" && <SearchSkeleton variant="card" />}

          {view.kind === "candidates" && (
            <CandidateList
              result={view.result}
              onSelect={handleSelectCandidate}
              disabled={isBusy}
            />
          )}

          {view.kind === "company" && (
            <CompanyDashboard
              company={view.company}
              canGoBackToCandidates={Boolean(lastCandidates)}
              onBackToCandidates={handleBackToCandidates}
              onNewSearch={handleReset}
            />
          )}

          {view.kind === "empty" && (
            <EmptyState
              query={view.query}
              sandbox={view.sandbox}
              hint={view.hint}
              onClear={handleReset}
            />
          )}

          {view.kind === "error" && (
            <ErrorBanner
              error={view.error}
              requestId={view.requestId}
              onRetry={
                view.retry
                  ? () => {
                      const retry = view.retry!;
                      if (retry.kind === "company") {
                        void fetchCompanyByCin(retry.cin, {
                          fromCandidates: retry.fromCandidates,
                          pushHistory: false,
                        });
                      } else {
                        void runNameResolve(retry.params, false);
                      }
                    }
                  : undefined
              }
              onPickSandboxCompany={handlePickFromSandboxError}
              onDismiss={() => setView({ kind: "idle" })}
            />
          )}

          {showQuickPicks && (
            <SandboxQuickPicks
              companies={sandboxCompanies}
              isLoading={sandboxLoading}
              error={sandboxError}
              disabled={isBusy}
              onRetry={() => void loadSandboxCompanies()}
              onSelect={handleQuickPick}
            />
          )}

          {view.kind === "idle" && <IdentifierGuide />}
        </div>
      </main>

      <footer className="border-t border-slate-200/80 bg-white/70">
        <div className="mx-auto max-w-5xl px-4 py-5 text-xs text-slate-500 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-2 text-center sm:flex-row sm:text-left">
            <div className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span>
                API credentials stay strictly server-side. Zero paid calls enabled.
              </span>
            </div>
            <span>FileSure CIN Checker · Official Sandbox Test Integration</span>
          </div>
          <div className="mt-3 flex flex-col items-center justify-center gap-1 border-t border-slate-100 pt-3 text-[11px] text-slate-400 sm:flex-row sm:justify-between">
            <span>
              Built by{" "}
              <span className="font-medium text-slate-600">
                Shubhankar Kumar
              </span>
            </span>
            <span className="font-medium text-slate-500">
              The FileSure Project
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
