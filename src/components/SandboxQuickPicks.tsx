"use client";

import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Building2,
  ChevronDown,
  ChevronUp,
  Landmark,
  RefreshCw,
  Search,
} from "lucide-react";
import type { SandboxCompany } from "@/lib/types";

interface SandboxQuickPicksProps {
  companies: SandboxCompany[];
  isLoading: boolean;
  error: string | null;
  disabled: boolean;
  onRetry: () => void;
  onSelect: (company: SandboxCompany) => void;
}

export function SandboxQuickPicks({
  companies,
  isLoading,
  error,
  disabled,
  onRetry,
  onSelect,
}: SandboxQuickPicksProps) {
  const [expanded, setExpanded] = useState(false);
  const [filterText, setFilterText] = useState("");

  // Pick a balanced real preview directly from /api/sandbox (including at least 1 LLPIN).
  const featured = useMemo(() => {
    if (companies.length === 0) return [];
    const llps = companies.filter((c) => c.idType === "llpin");
    const regular = companies.filter((c) => c.idType !== "llpin");
    const preferredBrands = [
      "cars24",
      "razorpay",
      "zomato",
      "flipkart",
      "swiggy",
    ];
    const picked: SandboxCompany[] = [];
    for (const kw of preferredBrands) {
      const match = regular.find(
        (c) =>
          (c.knownAs?.toLowerCase().includes(kw) ||
            c.company.toLowerCase().includes(kw)) &&
          !picked.some((p) => p.cin === c.cin),
      );
      if (match) picked.push(match);
    }
    if (llps[0] && !picked.some((p) => p.cin === llps[0].cin)) {
      picked.push(llps[0]);
    }
    for (const c of regular) {
      if (picked.length >= 6) break;
      if (!picked.some((p) => p.cin === c.cin)) picked.push(c);
    }
    return picked.slice(0, 6);
  }, [companies]);

  const filteredAll = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return companies;
    return companies.filter(
      (c) =>
        c.company.toLowerCase().includes(q) ||
        (c.knownAs?.toLowerCase().includes(q) ?? false) ||
        c.cin.toLowerCase().includes(q) ||
        (c.city?.toLowerCase().includes(q) ?? false) ||
        (c.state?.toLowerCase().includes(q) ?? false),
    );
  }, [companies, filterText]);

  const visibleList = expanded ? filteredAll : featured;

  return (
    <section aria-labelledby="sandbox-picks-heading" className="mt-10">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2
            id="sandbox-picks-heading"
            className="text-xs font-semibold uppercase tracking-wider text-slate-500"
          >
            Try a verified sandbox entity
          </h2>
          {!isLoading && !error && companies.length > 0 && (
            <span className="rounded-full bg-slate-200/70 px-2 py-0.5 text-[11px] font-medium text-slate-600">
              {companies.length} available
            </span>
          )}
        </div>

        {!isLoading && !error && companies.length > featured.length && (
          <button
            type="button"
            onClick={() => {
              setExpanded((prev) => !prev);
              setFilterText("");
            }}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-blue-700 transition hover:bg-blue-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            {expanded ? (
              <>
                Show fewer
                <ChevronUp className="h-3.5 w-3.5" />
              </>
            ) : (
              <>
                Browse all {companies.length}
                <ChevronDown className="h-3.5 w-3.5" />
              </>
            )}
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-slate-200/80 bg-white p-3.5"
            >
              <div className="skeleton-shimmer h-3.5 w-2/3 rounded" />
              <div className="skeleton-shimmer mt-2.5 h-3 w-1/2 rounded" />
              <div className="skeleton-shimmer mt-2 h-3 w-1/3 rounded" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="flex flex-col items-start justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-amber-900">
              Could not load sandbox examples
            </p>
            <p className="mt-0.5 text-xs text-amber-800/90">{error}</p>
          </div>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-medium text-amber-900 transition hover:bg-amber-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      ) : (
        <>
          {expanded && (
            <div className="relative mb-3">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                placeholder="Filter sandbox entities by name, brand, CIN, city, or state…"
                aria-label="Filter sandbox companies"
                className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>
          )}

          {visibleList.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-6 text-center text-xs text-slate-500">
              No sandbox entities match &ldquo;{filterText}&rdquo;.
            </div>
          ) : (
            <div
              className={`grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 ${
                expanded ? "max-h-[420px] overflow-y-auto pr-1" : ""
              }`}
            >
              {visibleList.map((company) => {
                const isLlp = company.idType === "llpin";
                const displayName = company.knownAs || company.company;
                return (
                  <button
                    key={company.cin}
                    type="button"
                    disabled={disabled}
                    onClick={() => onSelect(company)}
                    className="group flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-3.5 text-left shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all duration-150 hover:border-blue-300 hover:bg-blue-50/20 hover:shadow-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <div className="flex w-full items-start justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${
                            isLlp
                              ? "border-indigo-100 bg-indigo-50 text-indigo-600"
                              : "border-slate-200 bg-slate-50 text-slate-600 group-hover:border-blue-100 group-hover:bg-blue-50 group-hover:text-blue-600"
                          }`}
                        >
                          {isLlp ? (
                            <Landmark className="h-3.5 w-3.5" />
                          ) : (
                            <Building2 className="h-3.5 w-3.5" />
                          )}
                        </span>
                        <span className="truncate text-sm font-semibold text-slate-900">
                          {displayName}
                        </span>
                      </div>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-blue-600" />
                    </div>

                    {company.knownAs && (
                      <p className="mt-1 truncate pl-9 text-[11px] text-slate-500">
                        {company.company}
                      </p>
                    )}

                    <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-slate-100 pt-2">
                      <span className="truncate font-mono text-[11px] font-medium text-slate-600">
                        {company.cin}
                      </span>
                      <span
                        className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                          isLlp
                            ? "bg-indigo-50 text-indigo-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {company.idType}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}
    </section>
  );
}
