"use client";

import {
  AlertTriangle,
  Clock,
  RefreshCw,
  ServerCrash,
  ShieldAlert,
} from "lucide-react";
import type { FileSureErrorPayload } from "@/lib/types";

interface ErrorBannerProps {
  error: FileSureErrorPayload;
  requestId?: string;
  onRetry?: () => void;
  onPickSandboxCompany?: (cin: string) => void;
  onDismiss?: () => void;
}

export function ErrorBanner({
  error,
  requestId,
  onRetry,
  onPickSandboxCompany,
  onDismiss,
}: ErrorBannerProps) {
  const isSandboxOnly = error.code === "SANDBOX_ONLY";
  const isRateLimited = error.code === "RATE_LIMITED";
  const isValidation =
    error.code === "INVALID_CIN" ||
    error.code === "MISSING_QUERY" ||
    error.code === "INVALID_QUERY" ||
    error.code === "INVALID_ID_TYPE";
  const isUnavailable =
    error.code === "SEARCH_UNAVAILABLE" ||
    error.code === "UPSTREAM_NETWORK_ERROR" ||
    error.code === "UPSTREAM_TIMEOUT";

  const tone = isSandboxOnly || isRateLimited
    ? {
        wrapper: "border-amber-200 bg-amber-50/80 text-amber-950",
        iconWrap: "bg-amber-100 text-amber-700",
        title: isSandboxOnly ? "Outside Sandbox Allowlist" : "Rate Limit Reached",
        Icon: isSandboxOnly ? ShieldAlert : Clock,
      }
    : isUnavailable
      ? {
          wrapper: "border-slate-300 bg-slate-50 text-slate-900",
          iconWrap: "bg-slate-200/80 text-slate-700",
          title: "Service Temporarily Unavailable",
          Icon: ServerCrash,
        }
      : {
          wrapper: "border-rose-200 bg-rose-50/80 text-rose-950",
          iconWrap: "bg-rose-100 text-rose-700",
          title: isValidation
            ? "Check Your Search Input"
            : error.code === "NOT_FOUND" || error.code === "COMPANY_NOT_FOUND"
              ? "Record Not Found"
              : "Verification Error",
          Icon: AlertTriangle,
        };

  const Icon = tone.Icon;
  const recoveryCompanies = isSandboxOnly
    ? (error.sandboxCompanies || []).slice(0, 6)
    : [];

  return (
    <div
      role="alert"
      className={`animate-fade-in-up mt-6 rounded-2xl border p-4 sm:p-5 ${tone.wrapper}`}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <span
            className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${tone.iconWrap}`}
          >
            <Icon className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-semibold">{tone.title}</h3>
              <span className="rounded bg-black/5 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide opacity-80">
                {error.code}
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed opacity-90 sm:text-[13px]">
              {error.message}
            </p>
            {isRateLimited && typeof error.retryAfterSeconds === "number" && (
              <p className="mt-1.5 text-xs font-medium">
                Please wait about {error.retryAfterSeconds} seconds before trying again.
              </p>
            )}
            {error.code === "SEARCH_UNAVAILABLE" && (
              <p className="mt-1.5 text-xs font-medium opacity-90">
                Tip: Exact CIN, LLPIN, and FCIN lookups still work directly.
              </p>
            )}
            {requestId && (
              <p className="mt-2 font-mono text-[10px] opacity-65">
                Request ID: {requestId}
              </p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 pl-11 sm:pl-0">
          {onRetry && !isValidation && !isSandboxOnly && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 rounded-lg border border-black/10 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 shadow-2xs transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          )}
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              className="rounded-lg border border-black/10 bg-white/70 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              Dismiss
            </button>
          )}
        </div>
      </div>

      {recoveryCompanies.length > 0 && onPickSandboxCompany && (
        <div className="mt-4 border-t border-amber-200/80 pt-3.5">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-amber-900/80">
            Try one of these sandbox entities instead
          </p>
          <div className="flex flex-wrap gap-2">
            {recoveryCompanies.map((c) => (
              <button
                key={c.cin}
                type="button"
                onClick={() => onPickSandboxCompany(c.cin)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300/80 bg-white px-2.5 py-1.5 text-xs font-medium text-amber-950 transition hover:border-amber-400 hover:bg-amber-100/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
              >
                <span>{c.knownAs || c.company}</span>
                <span className="font-mono text-[10px] text-amber-700">
                  {c.cin}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
