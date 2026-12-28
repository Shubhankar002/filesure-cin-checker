"use client";

import { RotateCcw, SearchX } from "lucide-react";

interface EmptyStateProps {
  query: string;
  sandbox: boolean;
  hint: string | null;
  onClear: () => void;
}

export function EmptyState({
  query,
  sandbox,
  hint,
  onClear,
}: EmptyStateProps) {
  return (
    <div className="animate-fade-in-up mt-6 rounded-2xl border border-slate-200/90 bg-white px-6 py-10 text-center shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-500">
        <SearchX className="h-5 w-5" />
      </div>
      <h3 className="mt-4 text-sm font-semibold text-slate-900 sm:text-base">
        No matching companies found
      </h3>
      <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-slate-500 sm:text-[13px]">
        We couldn&rsquo;t find any{" "}
        {sandbox ? "sandbox entity" : "company"} matching &ldquo;
        <span className="font-medium text-slate-700">{query}</span>&rdquo;.
        {sandbox &&
          " In Sandbox Mode, name search covers only the 52 whitelisted FileSure companies and LLPs."}
      </p>
      {hint && (
        <p className="mx-auto mt-2 max-w-md text-[11px] text-slate-400">
          {hint}
        </p>
      )}
      <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={onClear}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Browse sandbox entities
        </button>
      </div>
    </div>
  );
}
