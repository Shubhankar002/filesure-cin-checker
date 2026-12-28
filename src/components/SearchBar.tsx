"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type { CompanyIdType } from "@/lib/types";
import { validateCompanyIdentifier } from "@/lib/validators";

export type SearchMode = "auto" | "id" | "name";

export interface SearchSubmitPayload {
  rawQuery: string;
  mode: SearchMode;
  target: "identifier" | "name";
  idType?: CompanyIdType;
  normalizedQuery: string;
  state?: string;
  city?: string;
}

interface SearchBarProps {
  query: string;
  mode: SearchMode;
  stateFilter: string;
  cityFilter: string;
  isLoading: boolean;
  compact?: boolean;
  loadedCin?: string | null;
  onQueryChange: (value: string) => void;
  onModeChange: (mode: SearchMode) => void;
  onStateChange: (value: string) => void;
  onCityChange: (value: string) => void;
  onSubmit: (payload: SearchSubmitPayload) => void;
  onValidationError: (message: string) => void;
  onClear: () => void;
}

interface InputClassification {
  kind: "empty" | "valid_id" | "invalid_id" | "name";
  idType?: CompanyIdType;
  normalized: string;
  message?: string;
}

function looksLikeAttemptedIdentifier(trimmed: string): boolean {
  if (/\s/.test(trimmed)) return false;
  if (trimmed.length > 32) return true;
  if (/^[LUlu]\d{3,}/.test(trimmed)) return true;
  if (/^[A-Za-z]{3}\d{4}$/.test(trimmed)) return true;
  if (/^[A-Za-z]{2,4}-\d{1,6}$/.test(trimmed)) return true;
  if (/^[Ff]\d{1,6}$/.test(trimmed)) return true;
  const digitCount = (trimmed.match(/\d/g) || []).length;
  if (trimmed.length >= 16 && digitCount >= 6) return true;
  if (/[^A-Za-z0-9&.,'\-()]/.test(trimmed)) return true;
  return false;
}

function classifyInput(raw: string, mode: SearchMode): InputClassification {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { kind: "empty", normalized: "" };
  }

  if (mode === "name") {
    return {
      kind: "name",
      normalized: trimmed.replace(/\s+/g, " "),
    };
  }

  const check = validateCompanyIdentifier(trimmed);
  if (check.valid && check.idType) {
    return {
      kind: "valid_id",
      idType: check.idType,
      normalized: check.normalized,
    };
  }

  if (mode === "id" || looksLikeAttemptedIdentifier(trimmed)) {
    return {
      kind: "invalid_id",
      normalized: trimmed.toUpperCase(),
      message: check.reason,
    };
  }

  return {
    kind: "name",
    normalized: trimmed.replace(/\s+/g, " "),
  };
}

const MODE_LABELS: Array<{ id: SearchMode; label: string }> = [
  { id: "auto", label: "Auto" },
  { id: "id", label: "CIN / LLPIN / FCIN" },
  { id: "name", label: "Company Name" },
];

export function SearchBar({
  query,
  mode,
  stateFilter,
  cityFilter,
  isLoading,
  compact = false,
  loadedCin = null,
  onQueryChange,
  onModeChange,
  onStateChange,
  onCityChange,
  onSubmit,
  onValidationError,
  onClear,
}: SearchBarProps) {
  const [showFilters, setShowFilters] = useState(false);
  const [touchedEmpty, setTouchedEmpty] = useState(false);

  const classification = useMemo(() => classifyInput(query, mode), [query, mode]);
  const hasFilters = Boolean(stateFilter.trim() || cityFilter.trim());
  const matchesLoadedRecord =
    compact &&
    Boolean(loadedCin) &&
    query.trim().toUpperCase() === loadedCin?.toUpperCase();

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (isLoading) return;

    if (classification.kind === "empty") {
      setTouchedEmpty(true);
      onValidationError(
        "Please enter a company name, brand name, CIN, LLPIN, or FCIN to search.",
      );
      return;
    }

    if (classification.kind === "invalid_id") {
      onValidationError(
        classification.message ||
          "The entered identifier format is invalid. Expected a 21-char CIN, 8-char LLPIN (AAA-1234), or 6-char FCIN (F07030).",
      );
      return;
    }

    setTouchedEmpty(false);

    if (classification.kind === "valid_id" && classification.idType) {
      onSubmit({
        rawQuery: query,
        mode,
        target: "identifier",
        idType: classification.idType,
        normalizedQuery: classification.normalized,
      });
      return;
    }

    onSubmit({
      rawQuery: query,
      mode,
      target: "name",
      normalizedQuery: classification.normalized,
      state: stateFilter.trim() || undefined,
      city: cityFilter.trim() || undefined,
    });
  };

  const handleChange = (value: string) => {
    if (touchedEmpty && value.trim()) setTouchedEmpty(false);
    onQueryChange(value);
  };

  const isInvalid = classification.kind === "invalid_id";
  const isValidId = classification.kind === "valid_id";

  return (
    <div className="w-full">
      {!compact && (
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <div
            role="tablist"
            aria-label="Search input mode"
            className="inline-flex rounded-lg border border-slate-200/90 bg-slate-100/80 p-0.5"
          >
            {MODE_LABELS.map((item) => {
              const active = mode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    onModeChange(item.id);
                    setTouchedEmpty(false);
                  }}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    active
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {mode !== "id" && (
            <button
              type="button"
              onClick={() => setShowFilters((prev) => !prev)}
              aria-expanded={showFilters}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                showFilters || hasFilters
                  ? "border-blue-200 bg-blue-50 text-blue-700"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900"
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Location filters
              {hasFilters && (
                <span className="ml-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-semibold text-white">
                  {(stateFilter.trim() ? 1 : 0) + (cityFilter.trim() ? 1 : 0)}
                </span>
              )}
            </button>
          )}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className={`rounded-2xl border bg-white transition-all duration-150 ${
          compact
            ? "p-1.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
            : "p-2 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_rgba(15,23,42,0.06)]"
        } ${
          isInvalid || touchedEmpty
            ? "border-rose-300 ring-4 ring-rose-50"
            : isValidId && !matchesLoadedRecord
              ? "border-emerald-300 ring-4 ring-emerald-50/70"
              : "border-slate-200 focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-50"
        }`}
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex flex-1 items-center">
            <label htmlFor="company-search-input" className="sr-only">
              Search by CIN, LLPIN, FCIN, or company name
            </label>
            <Search
              className={`pointer-events-none ml-3 h-4 w-4 shrink-0 ${
                isInvalid || touchedEmpty
                  ? "text-rose-500"
                  : isValidId && !matchesLoadedRecord
                    ? "text-emerald-600"
                    : "text-slate-400"
              }`}
              aria-hidden="true"
            />
            <input
              id="company-search-input"
              type="text"
              value={query}
              onChange={(e) => handleChange(e.target.value)}
              placeholder={
                mode === "id"
                  ? "CIN, LLPIN (AAB-8737), or FCIN (F07030)"
                  : mode === "name"
                    ? "Company or brand name (e.g. Zomato, Razorpay)"
                    : "Company name, CIN, LLPIN, or FCIN…"
              }
              autoComplete="off"
              spellCheck={false}
              aria-invalid={isInvalid || touchedEmpty}
              aria-describedby="search-validation-hint"
              className={`w-full bg-transparent px-3 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none sm:text-[15px] ${
                compact ? "h-10" : "h-11"
              } ${
                classification.kind === "valid_id" ? "font-mono tracking-tight" : ""
              }`}
            />
            <div className="absolute right-2 flex items-center gap-1">
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    onClear();
                    setTouchedEmpty(false);
                  }}
                  aria-label="Clear search"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#0f1f3a] px-5 text-sm font-medium text-white shadow-xs transition hover:bg-[#1a2f52] active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-65 sm:min-w-[122px] ${
              compact ? "h-10" : "h-11"
            }`}
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Searching…
              </>
            ) : (
              <>
                <Search className="h-4 w-4" />
                {classification.kind === "valid_id" ? "Verify ID" : "Search"}
              </>
            )}
          </button>
        </div>

        {!compact && showFilters && mode !== "id" && (
          <div className="mt-2 border-t border-slate-100 px-2 pt-2.5 pb-1">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="filter-state"
                  className="mb-1 block text-[11px] font-medium text-slate-500"
                >
                  Registered State (optional)
                </label>
                <input
                  id="filter-state"
                  type="text"
                  value={stateFilter}
                  onChange={(e) => onStateChange(e.target.value)}
                  placeholder="e.g. Maharashtra, Haryana, Karnataka"
                  className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
              </div>
              <div>
                <label
                  htmlFor="filter-city"
                  className="mb-1 block text-[11px] font-medium text-slate-500"
                >
                  Registered City (optional)
                </label>
                <input
                  id="filter-city"
                  type="text"
                  value={cityFilter}
                  onChange={(e) => onCityChange(e.target.value)}
                  placeholder="e.g. Mumbai, Gurugram, Bengaluru"
                  className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>
            {hasFilters && (
              <div className="mt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    onStateChange("");
                    onCityChange("");
                  }}
                  className="text-[11px] font-medium text-slate-500 underline-offset-2 hover:text-slate-800 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  Clear location filters
                </button>
              </div>
            )}
          </div>
        )}
      </form>

      {(!matchesLoadedRecord || isInvalid || touchedEmpty) && (
        <div
          id="search-validation-hint"
          aria-live="polite"
          className="mt-2 flex min-h-5 items-center gap-1.5 px-1 text-xs"
        >
          {isInvalid ? (
            <span className="inline-flex items-center gap-1.5 font-medium text-rose-600">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              {classification.message}
            </span>
          ) : touchedEmpty ? (
            <span className="inline-flex items-center gap-1.5 font-medium text-rose-600">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              Enter a company name, CIN, LLPIN, or FCIN before searching.
            </span>
          ) : isValidId && classification.idType ? (
            <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              Valid{" "}
              <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold uppercase text-emerald-800">
                {classification.idType}
              </span>{" "}
              detected — ready for direct verification.
            </span>
          ) : classification.kind === "name" ? (
            <span className="text-slate-500">
              Searching by{" "}
              <span className="font-medium text-slate-700">
                company or brand name
              </span>{" "}
              via FileSure resolve (sandbox index).
            </span>
          ) : (
            <span className="text-slate-400">
              Supports 21-char CIN, LLPIN (AAA-1234), FCIN (F07030), or legal/brand name. Press{" "}
              <kbd className="rounded border border-slate-200 bg-white px-1 py-0.5 font-sans text-[10px] font-medium text-slate-500">
                Enter
              </kbd>{" "}
              to search.
            </span>
          )}
        </div>
      )}
    </div>
  );
}
