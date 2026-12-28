"use client";

import {
  ArrowRight,
  Building2,
  Calendar,
  Landmark,
  MapPin,
  Users,
} from "lucide-react";
import type { NormalizedResolveCandidate, NormalizedResolveResult } from "@/lib/types";

interface CandidateListProps {
  result: NormalizedResolveResult;
  onSelect: (candidate: NormalizedResolveCandidate) => void;
  disabled: boolean;
}

function getStatusBadgeClass(status: string | null): string {
  if (!status) return "bg-slate-100 text-slate-600 border-slate-200";
  const lower = status.toLowerCase();
  if (lower.includes("active")) {
    return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }
  if (lower.includes("strike") || lower.includes("dissolved") || lower.includes("liquidation")) {
    return "bg-rose-50 text-rose-700 border-rose-200";
  }
  return "bg-amber-50 text-amber-800 border-amber-200";
}

export function CandidateList({
  result,
  onSelect,
  disabled,
}: CandidateListProps) {
  return (
    <section
      aria-labelledby="candidates-heading"
      className="animate-fade-in-up mt-6"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h2
            id="candidates-heading"
            className="text-sm font-semibold text-slate-900"
          >
            {result.candidates.length === 1
              ? "1 matching entity"
              : `${result.candidates.length} matching entities`}
          </h2>
          <span className="text-xs text-slate-500">
            for &ldquo;<span className="font-medium text-slate-700">{result.query}</span>&rdquo;
          </span>
        </div>
        {result.sandbox && (
          <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
            Sandbox index
          </span>
        )}
      </div>

      <div className="space-y-2.5">
        {result.candidates.map((candidate) => {
          const isLlp = candidate.idType === "llpin";
          const location =
            [candidate.city, candidate.state].filter(Boolean).join(", ") ||
            candidate.addressSummary;

          return (
            <button
              key={candidate.cin}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(candidate)}
              className="group w-full rounded-xl border border-slate-200/90 bg-white p-4 text-left shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all duration-150 hover:border-blue-300 hover:shadow-[0_4px_14px_rgba(15,23,42,0.06)] focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div className="flex min-w-0 items-start gap-3">
                  <span
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                      isLlp
                        ? "border-indigo-100 bg-indigo-50 text-indigo-600"
                        : "border-slate-200 bg-slate-50 text-slate-600 group-hover:border-blue-100 group-hover:bg-blue-50 group-hover:text-blue-600"
                    }`}
                  >
                    {isLlp ? (
                      <Landmark className="h-4 w-4" />
                    ) : (
                      <Building2 className="h-4 w-4" />
                    )}
                  </span>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-[15px] font-semibold text-slate-900 group-hover:text-blue-700">
                        {candidate.companyName}
                      </h3>
                      {candidate.isExactIdMatch && (
                        <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-blue-700">
                          Exact Match
                        </span>
                      )}
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-xs font-medium text-slate-700">
                        {candidate.cin}
                      </span>
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-600">
                        {candidate.idType}
                      </span>
                      {candidate.status && (
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${getStatusBadgeClass(
                            candidate.status,
                          )}`}
                        >
                          {candidate.status}
                        </span>
                      )}
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      {candidate.dateOfIncorporation.display && (
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
                          Inc. {candidate.dateOfIncorporation.display}
                        </span>
                      )}
                      {location && (
                        <span className="inline-flex min-w-0 items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                          <span className="truncate">{location}</span>
                        </span>
                      )}
                      {candidate.directorCount > 0 && (
                        <span className="inline-flex items-center gap-1">
                          <Users className="h-3.5 w-3.5 text-slate-400" />
                          {candidate.directorCount}{" "}
                          {candidate.directorCount === 1 ? "director" : "directors"}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <span className="inline-flex shrink-0 items-center gap-1 self-start rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition group-hover:border-blue-200 group-hover:bg-blue-50 group-hover:text-blue-700 sm:self-center">
                  Select
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
