"use client";

import { useEffect, useState } from "react";
import { Activity, AlertCircle, Clock, RefreshCw } from "lucide-react";
import { formatIsoTimestamp } from "@/lib/formatters";
import type {
  ApiErrorResponse,
  NormalizedCompanyProfile,
  NormalizedFreshnessResult,
} from "@/lib/types";

interface FreshnessTabProps {
  company: NormalizedCompanyProfile;
}

export function FreshnessTab({ company }: FreshnessTabProps) {
  const [data, setData] = useState<NormalizedFreshnessResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch(
          `/api/companies/${encodeURIComponent(company.cin)}/freshness`,
          { cache: "no-store", signal: controller.signal },
        );
        if (controller.signal.aborted) return;
        if (!response.ok) {
          const body = (await response.json().catch(() => null)) as Partial<ApiErrorResponse> | null;
          setError(
            body?.error?.message || "Could not retrieve freshness status.",
          );
          setData(null);
          return;
        }
        const payload = (await response.json()) as {
          data: NormalizedFreshnessResult;
        };
        if (controller.signal.aborted) return;
        setData(payload.data);
        setError(null);
      } catch (err) {
        if (controller.signal.aborted || (err instanceof DOMException && err.name === "AbortError")) {
          return;
        }
        setError("Network error while checking data freshness.");
        setData(null);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => {
      controller.abort();
    };
  }, [company.cin, reloadTick]);

  return (
    <div className="animate-fade-in-up space-y-4">
      {data?.sandbox && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/85 px-4 py-3.5 text-xs leading-relaxed text-amber-950">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <div>
            <p className="font-semibold">Sandbox Freshness Preview (Synthetic)</p>
            <p className="mt-0.5 text-amber-900/90">
              In Sandbox Mode, FileSure&rsquo;s{" "}
              <span className="font-mono text-[11px]">/freshness</span> endpoint
              returns a synthetic settled preview — these filing counters do{" "}
              <strong>not</strong> represent the entity&rsquo;s actual filing count.
              Switch to the <strong>Filings</strong> tab to view the real filing index
              total.
            </p>
          </div>
        </div>
      )}

      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
              <Activity className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Data Freshness &amp; Sync Status
              </h3>
              <p className="text-xs text-slate-500">
                Read-only status from{" "}
                <span className="font-mono text-[11px]">
                  GET /v1/companies/&#123;cin&#125;/freshness
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={() => {
              setLoading(true);
              setReloadTick((t) => t + 1);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Check again
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="skeleton-shimmer h-20 rounded-xl" />
            <div className="skeleton-shimmer h-20 rounded-xl" />
            <div className="skeleton-shimmer h-20 rounded-xl" />
          </div>
        ) : error ? (
          <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-4 text-xs text-rose-800">
            {error}
          </div>
        ) : data ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
                <p className="text-xs font-medium text-slate-500">
                  Master Record Updated
                </p>
                <p className="mt-1.5 text-sm font-semibold text-slate-900">
                  {formatIsoTimestamp(company.meta.updatedAt) ||
                    formatIsoTimestamp(data.dataUpdatedAt) ||
                    "Not available"}
                </p>
                {company.meta.updatedAt && (
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    IST (from master-data meta)
                  </p>
                )}
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
                <p className="text-xs font-medium text-slate-500">
                  Freshness Filing Counters{" "}
                  {data.sandbox && (
                    <span className="ml-1 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                      Synthetic
                    </span>
                  )}
                </p>
                <p className="mt-1.5 text-sm font-semibold text-slate-900 tabular-nums">
                  {data.filings.total ?? "—"} listed ·{" "}
                  {data.filings.downloaded ?? "—"} on file ·{" "}
                  {data.filings.missing ?? "—"} missing
                </p>
                {data.filings.listRefreshedAt && (
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    List timestamp: {formatIsoTimestamp(data.filings.listRefreshedAt)}
                  </p>
                )}
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
                <p className="text-xs font-medium text-slate-500">
                  Refresh Endpoint Status
                </p>
                <p className="mt-1.5 text-sm font-semibold capitalize text-slate-900">
                  {data.refresh?.status || "Not available"}
                </p>
                {data.refresh?.lastCompletedAt && (
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Completed: {formatIsoTimestamp(data.refresh.lastCompletedAt)}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-slate-100 bg-slate-50/50 px-3.5 py-2.5 text-[11px] text-slate-500">
              <Clock className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span>
                Paid refresh actions (<span className="font-mono">POST /update</span>{" "}
                and <span className="font-mono">POST /documents/fetch</span>) are
                intentionally disabled to keep this app 100% free and read-only.
              </span>
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
