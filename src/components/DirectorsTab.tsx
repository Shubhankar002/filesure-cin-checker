"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Info, Search, Users } from "lucide-react";
import type { NormalizedCompanyProfile } from "@/lib/types";

interface DirectorsTabProps {
  company: NormalizedCompanyProfile;
}

export function DirectorsTab({ company }: DirectorsTabProps) {
  const [filter, setFilter] = useState("");
  const [copiedDin, setCopiedDin] = useState<string | null>(null);

  const isLlp = company.entityKind === "llp";
  const labelPlural = isLlp ? "Partners & Signatories" : "Directors & Key Personnel";

  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return company.directors;
    return company.directors.filter(
      (d) =>
        d.fullName.toLowerCase().includes(q) ||
        (d.din?.toLowerCase().includes(q) ?? false) ||
        (d.primaryDesignation?.toLowerCase().includes(q) ?? false),
    );
  }, [company.directors, filter]);

  const handleCopyDin = async (din: string) => {
    try {
      await navigator.clipboard.writeText(din);
      setCopiedDin(din);
      setTimeout(() => setCopiedDin((prev) => (prev === din ? null : prev)), 1600);
    } catch {
      setCopiedDin(null);
    }
  };

  return (
    <div className="animate-fade-in-up space-y-4">
      {typeof company.meta.sandboxFiltered === "number" &&
        company.meta.sandboxFiltered > 0 && (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200/90 bg-amber-50/75 px-4 py-3 text-xs text-amber-900">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <p>
              <strong>Sandbox filtering active:</strong> {company.meta.sandboxFiltered}{" "}
              additional {company.meta.sandboxFiltered === 1 ? "person" : "people"} not
              in the test allowlist{" "}
              {company.meta.sandboxFiltered === 1 ? "was" : "were"} omitted by the
              FileSure sandbox API.
            </p>
          </div>
        )}

      <section className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
              <Users className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">{labelPlural}</h3>
              <p className="text-xs text-slate-500">
                Showing {filtered.length} of {company.directors.length} returned records
                {isLlp && company.llpDetails?.numberOfDesignatedPartners !== null && (
                  <>
                    {" "}
                    · {company.llpDetails?.numberOfDesignatedPartners} designated{" "}
                    {company.llpDetails?.numberOfDesignatedPartners === 1
                      ? "partner"
                      : "partners"}{" "}
                    reported in master data
                  </>
                )}
              </p>
            </div>
          </div>

          {company.directors.length > 4 && (
            <div className="relative w-full sm:w-64">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder="Filter by name, DIN, or role…"
                aria-label="Filter directors and partners"
                className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50/70 pr-3 pl-9 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>
          )}
        </div>

        {company.directors.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-medium text-slate-700">
              No {isLlp ? "partner" : "director"} records returned
            </p>
            <p className="mt-1 text-xs text-slate-500">
              The API did not return any {isLlp ? "partner" : "director"} entries for
              this entity in the current response.
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-6 py-10 text-center text-xs text-slate-500">
            No {isLlp ? "partners" : "directors"} match &ldquo;{filter}&rdquo;.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-3">Name</th>
                  <th className="px-4 py-3">DIN / DPIN</th>
                  <th className="px-4 py-3">Role / Designation</th>
                  <th className="px-5 py-3 text-right">Appointment Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filtered.map((director, idx) => {
                  const key = `${director.din || "no-din"}-${idx}`;
                  const activeRole = director.roles.find((r) => !r.cessationDate.raw);
                  const designation =
                    director.primaryDesignation ||
                    (isLlp ? "Partner" : "Not available");
                  const isDesignated =
                    designation.toLowerCase().includes("designated") ||
                    (activeRole?.role?.toLowerCase().includes("designated") ?? false);

                  return (
                    <tr
                      key={key}
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-slate-900">
                          {director.fullName}
                        </p>
                        {director.roles.length > 1 && (
                          <p className="mt-0.5 text-[11px] text-slate-500">
                            {director.roles.length} recorded roles
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        {director.din ? (
                          <button
                            type="button"
                            onClick={() => void handleCopyDin(director.din!)}
                            className="inline-flex items-center gap-1.5 rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-xs font-medium text-slate-700 transition hover:border-slate-300 hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                            title="Copy DIN"
                          >
                            {director.din}
                            {copiedDin === director.din ? (
                              <Check className="h-3 w-3 text-emerald-600" />
                            ) : (
                              <Copy className="h-3 w-3 text-slate-400" />
                            )}
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400">
                            Not available
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                            isDesignated
                              ? "border-indigo-200 bg-indigo-50 text-indigo-700"
                              : designation === "Not available"
                                ? "border-slate-200 bg-slate-50 text-slate-400"
                                : "border-slate-200 bg-slate-50 text-slate-700"
                          }`}
                        >
                          {designation}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right text-xs font-medium text-slate-700 tabular-nums">
                        {director.dateOfAppointment.display || (
                          <span className="font-normal text-slate-400">
                            Not available
                          </span>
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
