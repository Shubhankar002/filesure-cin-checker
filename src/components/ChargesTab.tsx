"use client";

import { useMemo, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { formatInrCompact, formatInrFull } from "@/lib/formatters";
import type { NormalizedCompanyProfile } from "@/lib/types";

interface ChargesTabProps {
  company: NormalizedCompanyProfile;
}

type ChargeFilter = "all" | "open" | "closed";

function isOpenStatus(status: string | null): boolean {
  if (!status) return false;
  return status.toLowerCase().includes("open");
}

function isClosedStatus(status: string | null): boolean {
  if (!status) return false;
  const s = status.toLowerCase();
  return s.includes("satisfied") || s.includes("closed");
}

export function ChargesTab({ company }: ChargesTabProps) {
  const [filter, setFilter] = useState<ChargeFilter>("all");

  const stats = useMemo(() => {
    let openCount = 0;
    let closedCount = 0;
    let openAmount = 0;

    for (const c of company.charges) {
      if (isOpenStatus(c.status)) {
        openCount += 1;
        if (typeof c.amount.numeric === "number") {
          openAmount += c.amount.numeric;
        }
      } else if (isClosedStatus(c.status)) {
        closedCount += 1;
      }
    }

    return {
      total: company.charges.length,
      openCount,
      closedCount,
      openAmount,
    };
  }, [company.charges]);

  const filtered = useMemo(() => {
    if (filter === "open") {
      return company.charges.filter((c) => isOpenStatus(c.status));
    }
    if (filter === "closed") {
      return company.charges.filter((c) => isClosedStatus(c.status));
    }
    return company.charges;
  }, [company.charges, filter]);

  if (!company.chargesAvailable || company.charges.length === 0) {
    return (
      <div className="animate-fade-in-up rounded-2xl border border-slate-200/90 bg-white px-6 py-12 text-center shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-600">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <h3 className="mt-4 text-sm font-semibold text-slate-900">
          {company.chargesAvailable
            ? "No registered charges on record"
            : "Charge index not available"}
        </h3>
        <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-slate-500">
          {company.chargesAvailable
            ? "The MCA index of charges returned an empty list for this entity. Most companies and LLPs have no registered secured charges."
            : "Charge index data is not provided by the API for this entity."}
        </p>
      </div>
    );
  }

  return (
    <div className="animate-fade-in-up space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <p className="text-xs font-medium text-slate-500">Total Charges</p>
          <p className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">
            {stats.total}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <p className="text-xs font-medium text-slate-500">Open Charges</p>
          <p className="mt-1 text-2xl font-semibold tracking-tight text-amber-700 tabular-nums">
            {stats.openCount}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <p className="text-xs font-medium text-slate-500">Satisfied / Closed</p>
          <p className="mt-1 text-2xl font-semibold tracking-tight text-emerald-700 tabular-nums">
            {stats.closedCount}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <p className="text-xs font-medium text-slate-500">Open Amount (Sum)</p>
          <p
            className="mt-1 text-xl font-semibold tracking-tight text-slate-900 tabular-nums sm:text-2xl"
            title={formatInrFull(stats.openAmount)}
          >
            {stats.openAmount > 0 ? formatInrCompact(stats.openAmount) : "₹0"}
          </p>
        </div>
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5">
          <h3 className="text-sm font-semibold text-slate-900">
            Index of Charges ({filtered.length})
          </h3>
          <div
            role="tablist"
            aria-label="Filter charges by status"
            className="inline-flex rounded-lg border border-slate-200 bg-slate-100/80 p-0.5"
          >
            {(
              [
                { id: "all", label: `All (${stats.total})` },
                { id: "open", label: `Open (${stats.openCount})` },
                { id: "closed", label: `Closed (${stats.closedCount})` },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={filter === opt.id}
                onClick={() => setFilter(opt.id)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  filter === opt.id
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="px-6 py-10 text-center text-xs text-slate-500">
            No charges match the selected status filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-3">Charge Holder</th>
                  <th className="px-4 py-3">Charge ID</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="px-5 py-3">Modified / Satisfied</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filtered.map((charge, idx) => {
                  const open = isOpenStatus(charge.status);
                  const closed = isClosedStatus(charge.status);
                  return (
                    <tr
                      key={`${charge.chargeId || "charge"}-${idx}`}
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="max-w-[260px] px-5 py-3.5">
                        <p className="font-medium text-slate-900">
                          {charge.holderName}
                        </p>
                        {charge.holderAddress && (
                          <p className="mt-0.5 truncate text-[11px] text-slate-500" title={charge.holderAddress}>
                            {charge.holderAddress}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-slate-700">
                        {charge.chargeId || "Not available"}
                        {charge.srn && (
                          <p className="mt-0.5 text-[10px] text-slate-400">
                            SRN: {charge.srn}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                            open
                              ? "border-amber-200 bg-amber-50 text-amber-800"
                              : closed
                                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                : "border-slate-200 bg-slate-50 text-slate-600"
                          }`}
                        >
                          {charge.status || "Not available"}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right tabular-nums">
                        <p className="font-semibold text-slate-900">
                          {charge.amount.formatted || "Not available"}
                        </p>
                        {charge.amount.display &&
                          charge.amount.display !== charge.amount.formatted && (
                            <p className="mt-0.5 font-mono text-[10px] text-slate-400">
                              {charge.amount.display}
                            </p>
                          )}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-700 tabular-nums">
                        {charge.dateOfCreation.display || (
                          <span className="text-slate-400">Not available</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600 tabular-nums">
                        {charge.dateOfSatisfaction.display ? (
                          <span className="text-emerald-700">
                            Satisfied {charge.dateOfSatisfaction.display}
                          </span>
                        ) : charge.dateOfModification.display ? (
                          <span>Modified {charge.dateOfModification.display}</span>
                        ) : (
                          <span className="text-slate-400">Not available</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
