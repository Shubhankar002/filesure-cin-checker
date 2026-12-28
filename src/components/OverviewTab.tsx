"use client";

import { useState } from "react";
import {
  Building2,
  Calendar,
  Check,
  Copy,
  History,
  IndianRupee,
  Landmark,
  MapPin,
  Scale,
  Users,
} from "lucide-react";
import type { NormalizedAddress, NormalizedCompanyProfile } from "@/lib/types";

interface OverviewTabProps {
  company: NormalizedCompanyProfile;
}

function FieldRow({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string | number | null | undefined;
  mono?: boolean;
}) {
  const hasValue =
    value !== null && value !== undefined && String(value).trim().length > 0;

  return (
    <div className="flex flex-col gap-0.5 py-2.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
      <dt className="shrink-0 text-xs font-medium text-slate-500">{label}</dt>
      <dd
        className={`text-sm sm:text-right ${
          hasValue
            ? `font-medium text-slate-900 ${mono ? "font-mono text-[13px]" : ""}`
            : "font-normal text-slate-400"
        }`}
      >
        {hasValue ? value : "Not available"}
      </dd>
    </div>
  );
}

function AddressBlock({
  address,
  title,
}: {
  address: NormalizedAddress | null;
  title: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!address) return;
    try {
      await navigator.clipboard.writeText(address.singleLine);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-slate-400" />
          <span className="text-xs font-semibold text-slate-700">{title}</span>
        </div>
        {address && (
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 print:hidden"
            aria-label={`Copy ${title.toLowerCase()}`}
          >
            {copied ? (
              <>
                <Check className="h-3 w-3 text-emerald-600" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                Copy
              </>
            )}
          </button>
        )}
      </div>

      {address ? (
        <div className="mt-2 space-y-1">
          <p className="text-sm leading-relaxed text-slate-800">
            {address.singleLine}
          </p>
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-500">
            {address.postalCode && (
              <span className="font-mono">PIN: {address.postalCode}</span>
            )}
            {address.activeStatus && (
              <span>
                Status:{" "}
                {address.activeStatus.toUpperCase() === "Y"
                  ? "Active"
                  : address.activeStatus}
              </span>
            )}
          </div>
        </div>
      ) : (
        <p className="mt-2 text-sm text-slate-400">Not available</p>
      )}
    </div>
  );
}

function CapitalMetric({
  label,
  compact,
  full,
}: {
  label: string;
  compact: string | null;
  full: string | null;
}) {
  return (
    <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      {compact || full ? (
        <>
          <p className="mt-1.5 text-xl font-semibold tracking-tight text-slate-900 tabular-nums">
            {compact || full}
          </p>
          {full && compact && full !== compact && (
            <p className="mt-0.5 font-mono text-[11px] text-slate-500 tabular-nums">
              {full}
            </p>
          )}
        </>
      ) : (
        <p className="mt-1.5 text-sm text-slate-400">Not available</p>
      )}
    </div>
  );
}

export function OverviewTab({ company }: OverviewTabProps) {
  const isLlp = company.entityKind === "llp";
  const incorporationText = company.dateOfIncorporation.display
    ? company.dateOfIncorporation.year
      ? `${company.dateOfIncorporation.display} (${company.dateOfIncorporation.year})`
      : company.dateOfIncorporation.display
    : null;

  const hasHistory =
    company.cinHistory.length > 0 || company.nameHistory.length > 0;

  return (
    <div className="animate-fade-in-up space-y-4">
      {/* Financial / LLP Structure */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-5">
        <div className="mb-4 flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
            {isLlp ? (
              <Users className="h-4 w-4" />
            ) : (
              <IndianRupee className="h-4 w-4" />
            )}
          </span>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              {isLlp ? "LLP Structure & Contribution" : "Capital Structure (INR)"}
            </h3>
            <p className="text-xs text-slate-500">
              {isLlp
                ? "Partners, designated partners, and total obligation of contribution"
                : "Authorised, paid-up, and subscribed share capital as per MCA records"}
            </p>
          </div>
        </div>

        {isLlp && company.llpDetails ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <CapitalMetric
              label="Total Obligation of Contribution"
              compact={company.llpDetails.totalObligationOfContribution.formatted}
              full={company.llpDetails.totalObligationOfContribution.display}
            />
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
              <p className="text-xs font-medium text-slate-500">
                Number of Partners
              </p>
              <p className="mt-1.5 text-xl font-semibold tracking-tight text-slate-900 tabular-nums">
                {company.llpDetails.numberOfPartners ?? "Not available"}
              </p>
              {company.llpDetails.mainDivision && (
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Main Division: {company.llpDetails.mainDivision}
                </p>
              )}
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
              <p className="text-xs font-medium text-slate-500">
                Designated Partners
              </p>
              <p className="mt-1.5 text-xl font-semibold tracking-tight text-slate-900 tabular-nums">
                {company.llpDetails.numberOfDesignatedPartners ?? "Not available"}
              </p>
              {company.llpDetails.mainDivisionDescription && (
                <p className="mt-0.5 truncate text-[11px] text-slate-500" title={company.llpDetails.mainDivisionDescription}>
                  {company.llpDetails.mainDivisionDescription}
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <CapitalMetric
              label="Authorised Capital"
              compact={company.authorisedCapital.formatted}
              full={company.authorisedCapital.display}
            />
            <CapitalMetric
              label="Paid-Up Capital"
              compact={company.paidUpCapital.formatted}
              full={company.paidUpCapital.display}
            />
            <CapitalMetric
              label="Subscribed Capital"
              compact={company.subscribedCapital.formatted}
              full={company.subscribedCapital.display}
            />
          </div>
        )}
      </section>

      {/* Core Registration & Classification + Dates & Registrar */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-5">
          <div className="mb-3 flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
              {isLlp ? (
                <Landmark className="h-4 w-4" />
              ) : (
                <Building2 className="h-4 w-4" />
              )}
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Entity &amp; Classification
            </h3>
          </div>
          <dl className="divide-y divide-slate-100">
            <FieldRow label="Official Name" value={company.companyName} />
            <FieldRow
              label={company.idType.toUpperCase()}
              value={company.cin}
              mono
            />
            <FieldRow label="Entity Type" value={company.companyType} />
            <FieldRow label="Company Status" value={company.status} />
            {!isLlp && (
              <>
                <FieldRow label="Listing Status" value={company.listedStatus} />
                <FieldRow label="Category" value={company.companyCategory} />
                <FieldRow label="Subcategory" value={company.companySubcategory} />
                <FieldRow label="Class of Company" value={company.classOfCompany} />
                <FieldRow
                  label="Small Company"
                  value={
                    company.smallCompanyFlag === "Y"
                      ? "Yes"
                      : company.smallCompanyFlag === "N"
                        ? "No"
                        : company.smallCompanyFlag
                  }
                />
              </>
            )}
            <FieldRow label="Origin" value={company.companyOrigin} />
            {company.registrationNumber && (
              <FieldRow
                label="Registration Number"
                value={company.registrationNumber}
                mono
              />
            )}
            {company.nicPrimaryCode && (
              <FieldRow
                label="NIC Primary Code"
                value={company.nicPrimaryCode}
                mono
              />
            )}
            {isLlp && company.llpDetails?.mainDivisionDescription && (
              <FieldRow
                label="Business Activity"
                value={company.llpDetails.mainDivisionDescription}
              />
            )}
          </dl>
        </section>

        <div className="space-y-4">
          <section className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-5">
            <div className="mb-3 flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                <Calendar className="h-4 w-4" />
              </span>
              <h3 className="text-sm font-semibold text-slate-900">
                Key Dates &amp; Registrar
              </h3>
            </div>
            <dl className="divide-y divide-slate-100">
              <FieldRow label="Date of Incorporation" value={incorporationText} />
              {!isLlp && (
                <>
                  <FieldRow
                    label="Date of Last AGM"
                    value={company.dateOfLastAGM.display}
                  />
                  <FieldRow
                    label="Balance Sheet Date"
                    value={company.balanceSheetDate.display}
                  />
                </>
              )}
              <FieldRow label="Registrar (ROC)" value={company.rocName} />
              <FieldRow label="Regional Director (RD)" value={company.rdName} />
            </dl>
          </section>

          <section className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-5">
            <div className="mb-3 flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                <Scale className="h-4 w-4" />
              </span>
              <h3 className="text-sm font-semibold text-slate-900">
                Registered &amp; Correspondence Addresses
              </h3>
            </div>
            <div className="space-y-3">
              <AddressBlock
                address={company.registeredAddress}
                title="Registered Office Address"
              />
              {company.correspondenceAddress &&
                company.correspondenceAddress.singleLine !==
                  company.registeredAddress?.singleLine && (
                  <AddressBlock
                    address={company.correspondenceAddress}
                    title="Correspondence Address"
                  />
                )}
            </div>
          </section>
        </div>
      </div>

      {/* History section shown compactly if any exists */}
      {hasHistory && (
        <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-6">
          <div className="mb-3 flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
              <History className="h-4 w-4" />
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Identifier &amp; Name History
            </h3>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <p className="mb-1.5 text-xs font-medium text-slate-500">
                Previous Names
              </p>
              {company.nameHistory.length > 0 ? (
                <ul className="space-y-1 text-sm text-slate-800">
                  {company.nameHistory.map((item, idx) => (
                    <li
                      key={`${item}-${idx}`}
                      className="rounded-lg bg-slate-50 px-3 py-1.5 text-xs font-medium"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-400">No previous names recorded.</p>
              )}
            </div>
            <div>
              <p className="mb-1.5 text-xs font-medium text-slate-500">
                Previous Identifiers
              </p>
              {company.cinHistory.length > 0 ? (
                <ul className="space-y-1 text-sm text-slate-800">
                  {company.cinHistory.map((item, idx) => (
                    <li
                      key={`${item}-${idx}`}
                      className="rounded-lg bg-slate-50 px-3 py-1.5 font-mono text-xs"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-400">
                  No previous identifiers recorded.
                </p>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
