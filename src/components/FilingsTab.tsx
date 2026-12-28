"use client";

import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  Filter,
  Info,
  RefreshCw,
  RotateCcw,
} from "lucide-react";
import type { ApiErrorResponse, NormalizedFilingsResult } from "@/lib/types";

interface FilingsTabProps {
  cin: string;
}

export function FilingsTab({ cin }: FilingsTabProps) {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [yearInput, setYearInput] = useState("");
  const [formInput, setFormInput] = useState("");
  const [appliedYear, setAppliedYear] = useState("");
  const [appliedForm, setAppliedForm] = useState("");

  const [data, setData] = useState<NormalizedFilingsResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function run() {
      const sp = new URLSearchParams();
      sp.set("page", String(page));
      sp.set("limit", String(limit));
      if (appliedYear) sp.set("year", appliedYear);
      if (appliedForm) sp.set("formId", appliedForm);

      try {
        const response = await fetch(
          `/api/companies/${encodeURIComponent(cin)}/filings?${sp.toString()}`,
          { cache: "no-store", signal: controller.signal },
        );
        if (controller.signal.aborted) return;
        if (!response.ok) {
          const body = (await response.json().catch(() => null)) as Partial<ApiErrorResponse> | null;
          setError(
            body?.error?.message || "Could not load MCA filings for this entity.",
          );
          setData(null);
          return;
        }
        const payload = (await response.json()) as {
          data: NormalizedFilingsResult;
        };
        if (controller.signal.aborted) return;
        setData(payload.data);
        setError(null);
      } catch (err) {
        if (controller.signal.aborted || (err instanceof DOMException && err.name === "AbortError")) {
          return;
        }
        setError("Network error while loading filings. Please retry.");
        setData(null);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void run();
    return () => {
      controller.abort();
    };
  }, [cin, page, limit, appliedYear, appliedForm, reloadTick]);

  const handleApplyFilters = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmedYear = yearInput.trim();
    if (trimmedYear && !/^\d{4}$/.test(trimmedYear)) {
      setError("Please enter a valid 4-digit year (e.g. 2024).");
      return;
    }
    setError(null);
    setLoading(true);
    setPage(1);
    setAppliedYear(trimmedYear);
    setAppliedForm(formInput.trim());
  };

  const handleClearFilters = () => {
    setYearInput("");
    setFormInput("");
    setAppliedYear("");
    setAppliedForm("");
    setPage(1);
    setError(null);
    setLoading(true);
  };

  const hasFilters = Boolean(appliedYear || appliedForm);
  const pagination = data?.pagination;

  return (
    <div className="animate-fade-in-up space-y-4">
      <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/90 px-4 py-3 text-xs text-slate-600">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
        <p>
          Showing official MCA filing metadata (read-only). Rows follow FileSure&rsquo;s
          record order rather than strict filing-date order. Filing dates use{" "}
          <span className="font-mono text-[11px]">DD/MM/YYYY</span> upstream and are
          formatted here for readability. PDF downloads require a paid unlock and are
          disabled in Sandbox Mode.
        </p>
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <form
          onSubmit={handleApplyFilters}
          className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 lg:flex-row lg:items-end lg:justify-between"
        >
          <div className="flex flex-wrap items-end gap-2.5">
            <div>
              <label
                htmlFor="filings-form-filter"
                className="mb-1 block text-[11px] font-medium text-slate-500"
              >
                Form ID
              </label>
              <input
                id="filings-form-filter"
                type="text"
                value={formInput}
                onChange={(e) => setFormInput(e.target.value)}
                placeholder="e.g. AOC-4, MGT-7, CHG-1"
                className="h-9 w-44 rounded-lg border border-slate-200 bg-slate-50/70 px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <div>
              <label
                htmlFor="filings-year-filter"
                className="mb-1 block text-[11px] font-medium text-slate-500"
              >
                Year
              </label>
              <input
                id="filings-year-filter"
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={yearInput}
                onChange={(e) => setYearInput(e.target.value.replace(/[^\d]/g, ""))}
                placeholder="e.g. 2024"
                className="h-9 w-28 rounded-lg border border-slate-200 bg-slate-50/70 px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <div>
              <label
                htmlFor="filings-limit"
                className="mb-1 block text-[11px] font-medium text-slate-500"
              >
                Per page
              </label>
              <select
                id="filings-limit"
                value={limit}
                onChange={(e) => {
                  setLoading(true);
                  setLimit(Number(e.target.value));
                  setPage(1);
                }}
                className="h-9 rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 text-xs text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
              >
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0f1f3a] px-3.5 text-xs font-medium text-white transition hover:bg-[#1a2f52] focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:opacity-60"
            >
              <Filter className="h-3.5 w-3.5" />
              Apply
            </button>
            {hasFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            )}
          </div>

          {pagination && !loading && !error && (
            <p className="text-xs font-medium text-slate-500 tabular-nums">
              {pagination.total.toLocaleString("en-IN")} total{" "}
              {pagination.total === 1 ? "filing" : "filings"}
            </p>
          )}
        </form>

        {loading ? (
          <div className="space-y-2.5 p-5" aria-busy="true" aria-label="Loading filings">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="skeleton-shimmer h-10 w-full rounded-lg" />
            ))}
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
            <p className="text-sm font-semibold text-rose-700">
              Unable to load filings
            </p>
            <p className="mt-1 max-w-md text-xs text-slate-600">{error}</p>
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setError(null);
                setReloadTick((t) => t + 1);
              }}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        ) : !data || data.filings.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-400">
              <FileText className="h-5 w-5" />
            </div>
            <p className="mt-3 text-sm font-semibold text-slate-900">
              No filings found
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {hasFilters
                ? "Try clearing or adjusting your Form ID or Year filter."
                : "No filing records were returned for this entity."}
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    <th className="px-5 py-3">Form</th>
                    <th className="px-4 py-3">Category / Document</th>
                    <th className="px-4 py-3">Filing Date</th>
                    <th className="px-4 py-3">Year</th>
                    <th className="px-4 py-3 text-right">Size</th>
                    <th className="px-5 py-3 text-right">Pages</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {data.filings.map((filing) => (
                    <tr
                      key={filing.filingId}
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-3">
                        <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-xs font-semibold text-slate-800">
                          {filing.formId}
                        </span>
                      </td>
                      <td className="max-w-[300px] px-4 py-3">
                        <p className="truncate text-xs font-medium text-slate-800" title={filing.documentCategory || undefined}>
                          {filing.documentCategory || "Not available"}
                        </p>
                        {(filing.attachmentLabel || filing.description) && (
                          <p className="mt-0.5 truncate text-[11px] text-slate-500">
                            {filing.description || filing.attachmentLabel}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs font-medium text-slate-700 tabular-nums">
                        {filing.dateOfFiling.display || (
                          <span className="font-normal text-slate-400">
                            Not available
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600 tabular-nums">
                        {filing.year ?? "—"}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs text-slate-600 tabular-nums">
                        {filing.fileSizeFormatted || "—"}
                        {filing.fileType && (
                          <span className="ml-1 uppercase text-[10px] text-slate-400">
                            {filing.fileType}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3 text-right text-xs text-slate-600 tabular-nums">
                        {filing.numberOfPages ?? "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {pagination && pagination.totalPages > 1 && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/50 px-5 py-3">
                <p className="text-xs text-slate-500 tabular-nums">
                  Page{" "}
                  <span className="font-semibold text-slate-800">
                    {pagination.page}
                  </span>{" "}
                  of{" "}
                  <span className="font-semibold text-slate-800">
                    {pagination.totalPages}
                  </span>
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={pagination.page <= 1 || loading}
                    onClick={() => {
                      setLoading(true);
                      setPage((p) => Math.max(1, p - 1));
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={pagination.page >= pagination.totalPages || loading}
                    onClick={() => {
                      setLoading(true);
                      setPage((p) => Math.min(pagination.totalPages, p + 1));
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    Next
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
