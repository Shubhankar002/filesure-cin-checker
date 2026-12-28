"use client";

import { useState } from "react";
import {
  Activity,
  ArrowLeft,
  Building2,
  Calendar,
  Check,
  Copy,
  FileText,
  Landmark,
  LayoutDashboard,
  Printer,
  RotateCcw,
  ShieldAlert,
  Users,
} from "lucide-react";
import { formatIsoTimestamp } from "@/lib/formatters";
import type { NormalizedCompanyProfile } from "@/lib/types";
import { ChargesTab } from "./ChargesTab";
import { DirectorsTab } from "./DirectorsTab";
import { FilingsTab } from "./FilingsTab";
import { FreshnessTab } from "./FreshnessTab";
import { OverviewTab } from "./OverviewTab";

type DashboardTab = "overview" | "directors" | "charges" | "filings" | "freshness";

interface CompanyDashboardProps {
  company: NormalizedCompanyProfile;
  canGoBackToCandidates: boolean;
  onBackToCandidates: () => void;
  onNewSearch: () => void;
}

function getStatusClasses(status: string | null): {
  badge: string;
  dot: string;
} {
  if (!status) {
    return {
      badge: "border-slate-200 bg-slate-50 text-slate-600",
      dot: "bg-slate-400",
    };
  }
  const lower = status.toLowerCase();
  if (lower.includes("active")) {
    return {
      badge: "border-emerald-200 bg-emerald-50 text-emerald-700",
      dot: "bg-emerald-500",
    };
  }
  if (
    lower.includes("strike") ||
    lower.includes("dissolved") ||
    lower.includes("liquidation")
  ) {
    return {
      badge: "border-rose-200 bg-rose-50 text-rose-700",
      dot: "bg-rose-500",
    };
  }
  return {
    badge: "border-amber-200 bg-amber-50 text-amber-800",
    dot: "bg-amber-500",
  };
}

export function CompanyDashboard({
  company,
  canGoBackToCandidates,
  onBackToCandidates,
  onNewSearch,
}: CompanyDashboardProps) {
  const [activeTab, setActiveTab] = useState<DashboardTab>("overview");
  const [copiedId, setCopiedId] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);

  const isLlp = company.entityKind === "llp";
  const statusStyles = getStatusClasses(company.status);
  const updatedDisplay = formatIsoTimestamp(company.meta.updatedAt);

  const handleCopyId = async () => {
    try {
      await navigator.clipboard.writeText(company.cin);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 1800);
    } catch {
      setCopiedId(false);
    }
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(company, null, 2));
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 1800);
    } catch {
      setCopiedJson(false);
    }
  };

  const tabs: Array<{
    id: DashboardTab;
    label: string;
    count?: number;
    Icon: typeof LayoutDashboard;
  }> = [
    { id: "overview", label: "Overview", Icon: LayoutDashboard },
    {
      id: "directors",
      label: isLlp ? "Partners" : "Directors",
      count: company.directors.length,
      Icon: Users,
    },
    {
      id: "charges",
      label: "Charges",
      count: company.charges.length,
      Icon: ShieldAlert,
    },
    { id: "filings", label: "Filings", Icon: FileText },
    { id: "freshness", label: "Freshness", Icon: Activity },
  ];

  return (
    <div className="animate-fade-in-up mt-4 space-y-4">
      {/* Executive Header Card */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_rgba(15,23,42,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/70 px-4 py-2 print:hidden sm:px-5">
          <div className="flex items-center gap-2">
            {canGoBackToCandidates && (
              <button
                type="button"
                onClick={onBackToCandidates}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to results
              </button>
            )}
            <button
              type="button"
              onClick={onNewSearch}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 sm:hidden"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              New search
            </button>
            {!canGoBackToCandidates && (
              <span className="hidden text-[11px] font-medium text-slate-500 sm:inline">
                Official MCA Sandbox Record
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void handleCopyJson()}
              className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                copiedJson
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              {copiedJson ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  JSON copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy JSON
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <Printer className="h-3.5 w-3.5" />
              Print report
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-5">
          <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-start">
            <div className="flex items-start gap-3">
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                  isLlp
                    ? "border-indigo-100 bg-indigo-50 text-indigo-600"
                    : "border-blue-100 bg-blue-50 text-blue-700"
                }`}
              >
                {isLlp ? (
                  <Landmark className="h-5 w-5" />
                ) : (
                  <Building2 className="h-5 w-5" />
                )}
              </span>

              <div className="min-w-0">
                <h2 className="text-lg font-semibold leading-snug tracking-tight text-slate-900 sm:text-2xl">
                  {company.companyName}
                </h2>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleCopyId()}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                      copiedId
                        ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                        : "border-slate-200 bg-slate-50 text-slate-800 hover:border-slate-300 hover:bg-slate-100"
                    }`}
                    title="Copy identifier"
                  >
                    {company.cin}
                    {copiedId ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="h-3.5 w-3.5 text-slate-400" />
                    )}
                  </button>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-slate-600">
                    {company.companyType || company.idType}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusStyles.badge}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${statusStyles.dot}`} />
                    {company.status || "Status unavailable"}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 lg:flex-col lg:items-end lg:gap-1">
              {company.dateOfIncorporation.display && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  Incorporated {company.dateOfIncorporation.display}
                </span>
              )}
              {updatedDisplay && (
                <span className="text-[11px] text-slate-400">
                  Updated {updatedDisplay} IST
                </span>
              )}
              {company.meta.requestId && (
                <span className="font-mono text-[10px] text-slate-400">
                  req: {company.meta.requestId.slice(0, 8)}
                </span>
              )}
            </div>
          </div>

          {/* Non-redundant high-signal KPI strip */}
          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3.5 sm:grid-cols-4">
            <div>
              <p className="text-[11px] font-medium text-slate-500">
                {isLlp ? "Total Contribution" : "Paid-Up Capital"}
              </p>
              <p className="mt-0.5 text-sm font-semibold text-slate-900 tabular-nums">
                {isLlp
                  ? company.llpDetails?.totalObligationOfContribution.formatted ||
                    "Not available"
                  : company.paidUpCapital.formatted || "Not available"}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-slate-500">
                {isLlp ? "Total Partners" : "Listing Status"}
              </p>
              <p className="mt-0.5 text-sm font-semibold text-slate-900 tabular-nums">
                {isLlp
                  ? (company.llpDetails?.numberOfPartners ?? "Not available")
                  : company.listedStatus || "Not available"}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-slate-500">
                {isLlp ? "Designated Partners" : "Class of Company"}
              </p>
              <p className="mt-0.5 text-sm font-semibold text-slate-900 tabular-nums">
                {isLlp
                  ? (company.llpDetails?.numberOfDesignatedPartners ??
                    "Not available")
                  : company.classOfCompany || "Not available"}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-slate-500">
                Incorporation Year
              </p>
              <p className="mt-0.5 text-sm font-semibold text-slate-900 tabular-nums">
                {company.dateOfIncorporation.year ?? "Not available"}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav
          role="tablist"
          aria-label="Company details sections"
          className="flex gap-1 overflow-x-auto border-t border-slate-100 bg-slate-50/50 px-3 pt-1.5 print:hidden sm:px-5"
        >
          {tabs.map(({ id, label, count, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(id)}
                className={`inline-flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-2 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-inset sm:text-[13px] ${
                  active
                    ? "border-[#0f1f3a] text-[#0f1f3a]"
                    : "border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
                {typeof count === "number" && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${
                      active
                        ? "bg-[#0f1f3a]/10 text-[#0f1f3a]"
                        : "bg-slate-200/80 text-slate-600"
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </section>

      {/* Active Tab Content */}
      <div role="tabpanel">
        {activeTab === "overview" && <OverviewTab company={company} />}
        {activeTab === "directors" && <DirectorsTab company={company} />}
        {activeTab === "charges" && <ChargesTab company={company} />}
        {activeTab === "filings" && <FilingsTab cin={company.cin} />}
        {activeTab === "freshness" && <FreshnessTab company={company} />}
      </div>
    </div>
  );
}
