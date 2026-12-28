import type { NormalizedDate, NormalizedMoney } from "./types";

const MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

function buildNormalizedDate(
  raw: string,
  year: number,
  month: number,
  day: number,
): NormalizedDate {
  if (month < 1 || month > 12 || day < 1 || day > 31 || year < 1800 || year > 2200) {
    return { raw, iso: null, display: raw, year: null };
  }

  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return { raw, iso: null, display: raw, year: null };
  }

  const mm = String(month).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return {
    raw,
    iso: `${year}-${mm}-${dd}`,
    display: `${dd} ${MONTHS_SHORT[month - 1]} ${year}`,
    year,
  };
}

export function emptyDate(): NormalizedDate {
  return { raw: null, iso: null, display: null, year: null };
}

/**
 * Parses MCA company, director, and charge dates.
 * Official docs guarantee MM/DD/YYYY (occasionally with a trailing timestamp like "02/10/2023 00:00:00").
 */
export function parseMcaDateMMDDYYYY(value: string | null | undefined): NormalizedDate {
  const raw = typeof value === "string" ? value.trim() : "";
  if (!raw) return emptyDate();

  const slashMatch = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s.*)?$/);
  if (slashMatch) {
    const month = Number(slashMatch[1]);
    const day = Number(slashMatch[2]);
    const year = Number(slashMatch[3]);
    return buildNormalizedDate(raw, year, month, day);
  }

  const isoMatch = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    return buildNormalizedDate(raw, Number(isoMatch[1]), Number(isoMatch[2]), Number(isoMatch[3]));
  }

  return { raw, iso: null, display: raw, year: null };
}

/**
 * Parses MCA filing dates.
 * Official docs guarantee DD/MM/YYYY for `dateOfFiling`.
 */
export function parseFilingDateDDMMYYYY(value: string | null | undefined): NormalizedDate {
  const raw = typeof value === "string" ? value.trim() : "";
  if (!raw) return emptyDate();

  const slashMatch = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s.*)?$/);
  if (slashMatch) {
    const day = Number(slashMatch[1]);
    const month = Number(slashMatch[2]);
    const year = Number(slashMatch[3]);
    return buildNormalizedDate(raw, year, month, day);
  }

  const isoMatch = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    return buildNormalizedDate(raw, Number(isoMatch[1]), Number(isoMatch[2]), Number(isoMatch[3]));
  }

  return { raw, iso: null, display: raw, year: null };
}

export function formatInrCompact(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? "-" : "";

  if (abs >= 1e7) {
    const cr = abs / 1e7;
    return `${sign}₹${trimTrailingZeros(cr.toFixed(cr >= 100 ? 0 : 2))} Cr`;
  }
  if (abs >= 1e5) {
    const lakh = abs / 1e5;
    return `${sign}₹${trimTrailingZeros(lakh.toFixed(2))} L`;
  }
  if (abs >= 1e3) {
    const k = abs / 1e3;
    return `${sign}₹${trimTrailingZeros(k.toFixed(1))} K`;
  }
  return `${sign}₹${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(abs)}`;
}

export function formatInrFull(amount: number): string {
  return `₹${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(amount)}`;
}

function trimTrailingZeros(val: string): string {
  return val.replace(/\.00$/, "").replace(/(\.\d)0$/, "$1");
}

export function normalizeMoney(
  rawValue: string | number | null | undefined,
  apiFormatted?: string | null,
  apiDisplay?: string | null,
): NormalizedMoney {
  const rawString =
    rawValue === null || rawValue === undefined
      ? ""
      : String(rawValue).trim();

  if (!rawString && !apiFormatted && !apiDisplay) {
    return { raw: null, numeric: null, formatted: null, display: null };
  }

  const cleanedNumber = rawString.replace(/,/g, "");
  const numeric =
    cleanedNumber && /^-?\d+(\.\d+)?$/.test(cleanedNumber)
      ? Number(cleanedNumber)
      : null;

  const formatted =
    apiFormatted?.trim() ||
    (numeric !== null && Number.isFinite(numeric) ? formatInrCompact(numeric) : null);

  const display =
    apiDisplay?.trim() ||
    (numeric !== null && Number.isFinite(numeric) ? formatInrFull(numeric) : null);

  return {
    raw: rawString || null,
    numeric: numeric !== null && Number.isFinite(numeric) ? numeric : null,
    formatted,
    display,
  };
}

export function formatFileSize(bytes: number | null | undefined): string | null {
  if (typeof bytes !== "number" || !Number.isFinite(bytes) || bytes < 0) {
    return null;
  }
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(kb >= 100 ? 0 : 1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}

export function parseNullableInteger(value: string | number | null | undefined): number | null {
  if (value === null || value === undefined) return null;
  const s = String(value).trim().replace(/,/g, "");
  if (!s || !/^-?\d+$/.test(s)) return null;
  const n = Number(s);
  return Number.isSafeInteger(n) ? n : null;
}

export function formatIsoTimestamp(value: string | null | undefined): string | null {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  }).format(d);
}
