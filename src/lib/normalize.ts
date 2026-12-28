import {
  formatFileSize,
  normalizeMoney,
  parseFilingDateDDMMYYYY,
  parseMcaDateMMDDYYYY,
  parseNullableInteger,
} from "./formatters";
import type {
  CompanyIdType,
  FileSureMeta,
  NormalizedAddress,
  NormalizedCharge,
  NormalizedCompanyProfile,
  NormalizedDirector,
  NormalizedDirectorRole,
  NormalizedFiling,
  NormalizedFilingsResult,
  NormalizedFreshnessResult,
  NormalizedResolveCandidate,
  NormalizedResolveResult,
  RawCharge,
  RawCompanyAddress,
  RawCompanyMasterEnvelope,
  RawDirector,
  RawFiling,
  RawFreshnessData,
  RawResolveData,
  ResolveAddress,
  ResolveDirectorSummary,
} from "./types";
import { validateCompanyIdentifier } from "./validators";

function cleanString(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function buildSingleLineAddress(parts: Array<string | null | undefined>): string {
  return parts
    .map((p) => (typeof p === "string" ? p.trim() : ""))
    .filter((p) => p.length > 0)
    .join(", ");
}

function normalizeAddress(addr: RawCompanyAddress): NormalizedAddress | null {
  const streetAddress = cleanString(addr.streetAddress);
  const city = cleanString(addr.city);
  const district = cleanString(addr.district);
  const state = cleanString(addr.state);
  const postalCode = cleanString(addr.postalCode);
  const country = cleanString(addr.country);

  const singleLine = buildSingleLineAddress([
    streetAddress,
    city,
    district && district.toLowerCase() !== city?.toLowerCase() ? district : null,
    state && postalCode ? `${state} ${postalCode}` : state || postalCode,
    country,
  ]);

  if (!singleLine) return null;

  return {
    addressType: cleanString(addr.addressType) || "Address",
    streetAddress,
    city,
    district,
    state,
    postalCode,
    country,
    activeStatus: cleanString(addr.activeStatus),
    singleLine,
  };
}

function normalizeDirector(director: RawDirector): NormalizedDirector {
  const fullName = [director.FirstName, director.MiddleName, director.LastName]
    .map((p) => cleanString(p))
    .filter((p): p is string => Boolean(p))
    .join(" ");

  const roles: NormalizedDirectorRole[] = Array.isArray(director.MCAUserRole)
    ? director.MCAUserRole.map((r) => ({
        role: cleanString(r.role),
        designation: cleanString(r.designation),
        currentDesignationDate: parseMcaDateMMDDYYYY(r.currentDesignationDate),
        cessationDate: parseMcaDateMMDDYYYY(r.cessationDate),
        directorFlag: cleanString(r.directorFlag),
      }))
    : [];

  const activeRole = roles.find((r) => !r.cessationDate.raw) || roles[0] || null;

  return {
    din: cleanString(director.DIN),
    fullName: fullName || "Unnamed Director",
    dateOfAppointment: parseMcaDateMMDDYYYY(director.dateOfAppointment),
    roles,
    primaryDesignation: activeRole?.designation || activeRole?.role || null,
  };
}

function normalizeCharge(charge: RawCharge): NormalizedCharge {
  const holderAddress = buildSingleLineAddress([
    charge.StreetAddress,
    charge.City,
    charge.State,
    charge.PostalCode,
    charge.Country,
  ]);

  return {
    chargeId: cleanString(charge.chargeId),
    srn: cleanString(charge.SRN),
    holderName: cleanString(charge.chName) || "Not specified",
    amount: normalizeMoney(charge.amount),
    status: cleanString(charge.chargeStatus),
    dateOfCreation: parseMcaDateMMDDYYYY(charge.dateOfCreation),
    dateOfModification: parseMcaDateMMDDYYYY(charge.dateOfModification),
    dateOfSatisfaction: parseMcaDateMMDDYYYY(charge.dateOfSatisfaction),
    holderAddress: holderAddress || null,
  };
}

function normalizeHistoryList(raw: unknown[] | undefined): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      if (typeof item === "string") return cleanString(item);
      if (item && typeof item === "object") {
        const obj = item as Record<string, unknown>;
        return cleanString(obj.name) || cleanString(obj.company) || cleanString(obj.cin) || JSON.stringify(obj);
      }
      return null;
    })
    .filter((v): v is string => Boolean(v));
}

function inferIdType(cin: string): CompanyIdType {
  const check = validateCompanyIdentifier(cin);
  return check.idType ?? "cin";
}

function mapListedStatus(
  flag: string | null,
  entityKind: "company" | "llp" | "foreign_company",
): "Listed" | "Unlisted" | "Not applicable" | null {
  if (entityKind === "llp") return "Not applicable";
  if (!flag) return null;
  const upper = flag.toUpperCase();
  if (upper === "Y" || upper === "YES" || upper === "LISTED") return "Listed";
  if (upper === "N" || upper === "NO" || upper === "UNLISTED") return "Unlisted";
  return null;
}

export function normalizeCompanyMaster(
  payload: RawCompanyMasterEnvelope,
  meta?: FileSureMeta,
): NormalizedCompanyProfile {
  const companyData = payload.masterData?.companyData ?? null;
  const commonData = payload.masterData?.commonData ?? null;
  const directorData = Array.isArray(payload.masterData?.directorData)
    ? payload.masterData!.directorData!
    : [];
  const rawCharges = payload.masterData?.indexChargesData;

  const cin = cleanString(payload.cin) || cleanString(companyData?.CIN) || "";
  const idType = inferIdType(cin);
  const companyType = cleanString(companyData?.companyType);
  const isLlp =
    idType === "llpin" || companyType?.toUpperCase() === "LLP";
  const isForeign =
    idType === "fcin" || companyType?.toLowerCase().includes("foreign") === true;
  const entityKind: "company" | "llp" | "foreign_company" = isLlp
    ? "llp"
    : isForeign
      ? "foreign_company"
      : "company";

  const status =
    cleanString(companyData?.llpStatus) ||
    cleanString(companyData?.companyStatus) ||
    cleanString(commonData?.status) ||
    null;

  const addresses = Array.isArray(companyData?.MCAMDSCompanyAddress)
    ? companyData!.MCAMDSCompanyAddress!
        .map(normalizeAddress)
        .filter((a): a is NormalizedAddress => a !== null)
    : [];

  const registeredAddress =
    addresses.find((a) => a.addressType.toLowerCase().includes("registered")) ||
    addresses[0] ||
    null;
  const correspondenceAddress =
    addresses.find((a) => a.addressType.toLowerCase().includes("correspondence")) ||
    null;

  const dateOfIncorporationRaw =
    cleanString(companyData?.dateOfIncorporation) ||
    cleanString(commonData?.date_of_incorporation);

  return {
    cin,
    companyName:
      cleanString(payload.company) ||
      cleanString(companyData?.company) ||
      cleanString(commonData?.company_name) ||
      cin,
    idType,
    entityKind,
    companyType: companyType || (isLlp ? "LLP" : isForeign ? "Foreign Company" : "Company"),
    companyOrigin: cleanString(companyData?.companyOrigin),
    registrationNumber: cleanString(companyData?.registrationNumber),
    status,
    listedStatus: mapListedStatus(cleanString(companyData?.whetherListedOrNot), entityKind),
    smallCompanyFlag: cleanString(companyData?.smallCompanyFlag),
    companyCategory: cleanString(companyData?.companyCategory),
    companySubcategory: cleanString(companyData?.companySubcategory),
    classOfCompany:
      cleanString(companyData?.classOfCompany) ||
      cleanString(commonData?.class_of_company),
    dateOfIncorporation: parseMcaDateMMDDYYYY(dateOfIncorporationRaw),
    dateOfLastAGM: parseMcaDateMMDDYYYY(companyData?.dateOfLastAGM),
    balanceSheetDate: parseMcaDateMMDDYYYY(companyData?.balanceSheetDate),
    rocName: cleanString(companyData?.rocName),
    rdName: cleanString(companyData?.rdName),
    nicPrimaryCode: cleanString(commonData?.nic_primary_code),
    authorisedCapital: normalizeMoney(
      companyData?.authorisedCapital,
      companyData?.authorisedCapitalFormatted,
      companyData?.authorisedCapitalDisplay,
    ),
    paidUpCapital: normalizeMoney(
      companyData?.paidUpCapital,
      companyData?.paidUpCapitalFormatted,
      companyData?.paidUpCapitalDisplay,
    ),
    subscribedCapital: normalizeMoney(
      companyData?.subscribedCapital,
      companyData?.subscribedCapitalFormatted,
      companyData?.subscribedCapitalDisplay,
    ),
    llpDetails: isLlp
      ? {
          numberOfPartners: parseNullableInteger(companyData?.numberOfPartners),
          numberOfDesignatedPartners: parseNullableInteger(
            companyData?.numberOfDesignatedPartners,
          ),
          totalObligationOfContribution: normalizeMoney(
            companyData?.totalObligationOfContribution,
          ),
          mainDivision: cleanString(companyData?.mainDivision),
          mainDivisionDescription: cleanString(companyData?.mainDivisionDescription),
        }
      : null,
    registeredAddress,
    correspondenceAddress,
    addresses,
    directors: directorData.map(normalizeDirector),
    charges: Array.isArray(rawCharges) ? rawCharges.map(normalizeCharge) : [],
    chargesAvailable: Array.isArray(rawCharges),
    cinHistory: normalizeHistoryList(payload.cinHistory),
    nameHistory: normalizeHistoryList(payload.nameHistory),
    meta: {
      requestId: meta?.requestId,
      updatedAt: meta?.updatedAt,
      sandboxFiltered: meta?.sandboxFiltered,
      priceChargedPaisa: meta?.priceChargedPaisa,
    },
  };
}

function summarizeResolveAddress(address: ResolveAddress | string | null | undefined): {
  summary: string | null;
  city: string | null;
  state: string | null;
} {
  if (!address) return { summary: null, city: null, state: null };
  if (typeof address === "string") {
    return { summary: cleanString(address), city: null, state: null };
  }
  const city = cleanString(address.city);
  const state = cleanString(address.state);
  const summary =
    cleanString(address.fullAddress) ||
    buildSingleLineAddress([
      typeof address.streetAddress === "string" ? address.streetAddress : null,
      city,
      state,
      typeof address.postalCode === "string" ? address.postalCode : null,
    ]) ||
    null;
  return { summary, city, state };
}

function extractDirectorName(director: ResolveDirectorSummary): string | null {
  return (
    cleanString(director.fullName) ||
    cleanString(director.name) ||
    [director.FirstName, director.MiddleName, director.LastName]
      .map((p) => cleanString(p))
      .filter((p): p is string => Boolean(p))
      .join(" ") ||
    null
  );
}

export function normalizeResolveResult(
  payload: RawResolveData,
  meta?: FileSureMeta,
): NormalizedResolveResult {
  const candidates: NormalizedResolveCandidate[] = Array.isArray(payload.candidates)
    ? payload.candidates.map((c) => {
        const addr = summarizeResolveAddress(c.registeredAddress);
        const dirs = Array.isArray(c.directors) ? c.directors : [];
        const directorPreview = dirs
          .map(extractDirectorName)
          .filter((n): n is string => Boolean(n))
          .slice(0, 3);
        const matchScore =
          typeof c.matchScore === "number" && Number.isFinite(c.matchScore)
            ? c.matchScore
            : null;
        return {
          cin: c.cin,
          companyName: c.company,
          idType: c.idType || inferIdType(c.cin),
          status: cleanString(c.companyStatus),
          dateOfIncorporation: parseMcaDateMMDDYYYY(c.dateOfIncorporation),
          addressSummary: addr.summary,
          state: addr.state,
          city: addr.city,
          nicCode: cleanString(c.nicCode),
          mainDivisionDescription: cleanString(c.mainDivisionDescription),
          directorCount: dirs.length,
          directorPreview,
          matchScore,
          isExactIdMatch: matchScore === 1000000,
        };
      })
    : [];

  return {
    query: payload.query,
    sandbox: Boolean(payload.sandbox),
    hint: cleanString(payload.hint),
    candidates,
    meta: {
      requestId: meta?.requestId,
      priceChargedPaisa: meta?.priceChargedPaisa,
    },
  };
}

export function normalizeFilingsResult(
  cin: string,
  rawFilings: RawFiling[],
  meta?: FileSureMeta,
): NormalizedFilingsResult {
  const filings: NormalizedFiling[] = Array.isArray(rawFilings)
    ? rawFilings.map((f) => ({
        filingId: f.filingId,
        formId: cleanString(f.formId) || "Unknown Form",
        documentCategory: cleanString(f.documentCategory),
        attachmentLabel: cleanString(f.attachmentLabel),
        dateOfFiling: parseFilingDateDDMMYYYY(f.dateOfFiling),
        year: typeof f.year === "number" && Number.isFinite(f.year) ? f.year : null,
        fileSizeBytes:
          typeof f.fileSize === "number" && Number.isFinite(f.fileSize) ? f.fileSize : null,
        fileSizeFormatted: formatFileSize(f.fileSize),
        fileType: cleanString(f.fileType),
        numberOfPages:
          typeof f.numberOfPages === "number" && Number.isFinite(f.numberOfPages)
            ? f.numberOfPages
            : null,
        description: cleanString(f.description),
        createdAt: cleanString(f.createdAt),
        updatedAt: cleanString(f.updatedAt),
      }))
    : [];

  const page = typeof meta?.page === "number" ? meta.page : 1;
  const limit = typeof meta?.limit === "number" ? meta.limit : filings.length || 50;
  const total = typeof meta?.total === "number" ? meta.total : filings.length;
  const totalPages =
    typeof meta?.totalPages === "number"
      ? meta.totalPages
      : total > 0 && limit > 0
        ? Math.ceil(total / limit)
        : 0;

  return {
    cin,
    filings,
    pagination: {
      page,
      limit,
      total,
      totalPages,
    },
    meta: {
      requestId: meta?.requestId,
      priceChargedPaisa: meta?.priceChargedPaisa,
    },
  };
}

export function normalizeFreshnessResult(
  payload: RawFreshnessData,
  meta?: FileSureMeta,
): NormalizedFreshnessResult {
  return {
    cin: payload.cin,
    sandbox: Boolean(payload.sandbox),
    dataUpdatedAt: cleanString(payload.data?.updatedAt),
    filings: {
      total: typeof payload.filings?.total === "number" ? payload.filings.total : null,
      downloaded:
        typeof payload.filings?.downloaded === "number"
          ? payload.filings.downloaded
          : null,
      missing: typeof payload.filings?.missing === "number" ? payload.filings.missing : null,
      listRefreshedAt: cleanString(payload.filings?.listRefreshedAt),
    },
    refresh: payload.refresh
      ? {
          status: cleanString(payload.refresh.status),
          requestedAt: cleanString(payload.refresh.requestedAt),
          lastCompletedAt: cleanString(payload.refresh.lastCompletedAt),
          freshUntil: cleanString(payload.refresh.freshUntil),
        }
      : null,
    documentJob: payload.documentJob
      ? {
          status: cleanString(payload.documentJob.status),
          totalDocuments:
            typeof payload.documentJob.totalDocuments === "number"
              ? payload.documentJob.totalDocuments
              : null,
          downloadedDocuments:
            typeof payload.documentJob.downloadedDocuments === "number"
              ? payload.documentJob.downloadedDocuments
              : null,
          pendingDocuments:
            typeof payload.documentJob.pendingDocuments === "number"
              ? payload.documentJob.pendingDocuments
              : null,
          updatedAt: cleanString(payload.documentJob.updatedAt),
        }
      : null,
    meta: {
      requestId: meta?.requestId,
    },
  };
}
