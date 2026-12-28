import { z } from "zod";
import type { CompanyIdType } from "./types";

/**
 * Official MCA identifier patterns:
 * - CIN   (21 chars): [L|U] + 5-digit industry code + 2-letter state + 4-digit year + 3-letter ownership + 6-digit reg no
 * - LLPIN (8 chars):  3 uppercase letters + hyphen + 4 digits (e.g. AAB-8737)
 * - FCIN  (6 chars):  F + 5 digits (e.g. F07030)
 */
export const CIN_REGEX = /^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$/;
export const LLPIN_REGEX = /^[A-Z]{3}-[0-9]{4}$/;
export const FCIN_REGEX = /^F[0-9]{5}$/;
export const MAX_IDENTIFIER_LENGTH = 32;
export const MAX_QUERY_LENGTH = 120;

export interface IdentifierValidationResult {
  valid: boolean;
  normalized: string;
  idType: CompanyIdType | null;
  reason?: string;
}

/**
 * Detects and validates a CIN, LLPIN, or FCIN with beginner-friendly error explanations.
 * Safe to use in both browser and server layers.
 */
export function validateCompanyIdentifier(
  rawInput: string,
  expectedType?: CompanyIdType,
): IdentifierValidationResult {
  if (typeof rawInput !== "string") {
    return {
      valid: false,
      normalized: "",
      idType: null,
      reason: "Please enter a valid CIN, LLPIN, or FCIN.",
    };
  }

  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      valid: false,
      normalized: "",
      idType: null,
      reason: "Identifier cannot be empty.",
    };
  }

  if (trimmed.length > MAX_IDENTIFIER_LENGTH) {
    return {
      valid: false,
      normalized: "",
      idType: null,
      reason: `Identifier is too long (${trimmed.length} characters). Expected 21 chars (CIN), 8 chars (LLPIN), or 6 chars (FCIN).`,
    };
  }

  if (/\s/.test(trimmed)) {
    return {
      valid: false,
      normalized: trimmed.toUpperCase(),
      idType: null,
      reason: "Identifiers cannot contain spaces inside them.",
    };
  }

  const normalized = trimmed.toUpperCase();

  if (/[^A-Z0-9-]/.test(normalized)) {
    return {
      valid: false,
      normalized,
      idType: null,
      reason:
        "Identifier contains invalid special characters. Use only letters, digits, and '-' (for LLPIN).",
    };
  }

  let detected: CompanyIdType | null = null;
  if (CIN_REGEX.test(normalized)) {
    detected = "cin";
  } else if (LLPIN_REGEX.test(normalized)) {
    detected = "llpin";
  } else if (FCIN_REGEX.test(normalized)) {
    detected = "fcin";
  }

  if (!detected) {
    return {
      valid: false,
      normalized,
      idType: null,
      reason: explainInvalidIdentifier(normalized),
    };
  }

  if (expectedType && detected !== expectedType) {
    return {
      valid: false,
      normalized,
      idType: detected,
      reason: `This identifier looks like a ${detected.toUpperCase()}, not a ${expectedType.toUpperCase()}.`,
    };
  }

  return {
    valid: true,
    normalized,
    idType: detected,
  };
}

function explainInvalidIdentifier(value: string): string {
  if (value.length === 21) {
    if (!/^[LU]/.test(value)) {
      return "A 21-character CIN must start with 'L' (listed) or 'U' (unlisted).";
    }
    return "This 21-character value does not follow the CIN structure (e.g. U74999HR2015FTC056386).";
  }

  if (value.includes("-") || value.length === 8) {
    return "An LLPIN must be 3 letters, a hyphen, and 4 digits (e.g. AAB-8737).";
  }

  if (value.startsWith("F") && value.length === 6) {
    return "An FCIN must start with 'F' followed by 5 digits (e.g. F07030).";
  }

  if (value.length === 7 && /^[A-Z]{3}[0-9]{4}$/.test(value)) {
    return "Missing hyphen in LLPIN. Did you mean " + `${value.slice(0, 3)}-${value.slice(3)}` + "?";
  }

  return `Unrecognised format (${value.length} characters). Expected a 21-char CIN, 8-char LLPIN (AAA-1234), or 6-char FCIN (F07030).`;
}

/**
 * Checks whether a user's search box entry should be treated as a direct identifier lookup
 * vs a free-text company name search.
 */
export function looksLikeCompanyIdentifier(rawInput: string): boolean {
  const result = validateCompanyIdentifier(rawInput);
  return result.valid;
}

/**
 * Detects suspicious identifier attempts (e.g. a single token with digits/uppercase length close to a CIN)
 * so the UI can give helpful guidance when needed.
 */
export function sanitizeSearchText(rawInput: string): string {
  return rawInput.replace(/[\u0000-\u001F\u007F]/g, "").replace(/\s+/g, " ").trim();
}

export const idTypeSchema = z.enum(["cin", "fcin", "llpin"]);

export const resolveQuerySchema = z.object({
  q: z
    .string()
    .transform((v) => sanitizeSearchText(v))
    .refine((v) => v.length >= 1, {
      message: "Please enter a company name, brand name, or CIN/LLPIN/FCIN.",
    })
    .refine((v) => v.length <= MAX_QUERY_LENGTH, {
      message: `Search query must be ${MAX_QUERY_LENGTH} characters or fewer.`,
    }),
  state: z
    .string()
    .optional()
    .transform((v) => (v ? sanitizeSearchText(v) : undefined))
    .refine((v) => !v || v.length <= 60, {
      message: "State filter is too long.",
    }),
  city: z
    .string()
    .optional()
    .transform((v) => (v ? sanitizeSearchText(v) : undefined))
    .refine((v) => !v || v.length <= 60, {
      message: "City filter is too long.",
    }),
  limit: z.coerce.number().int().min(1).max(20).default(10),
});

export const filingsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(500).default(1),
  limit: z.coerce.number().int().min(1).max(200).default(25),
  formId: z
    .string()
    .optional()
    .transform((v) => (v ? sanitizeSearchText(v) : undefined))
    .refine((v) => !v || v.length <= 60, {
      message: "formId filter is too long.",
    }),
  year: z
    .string()
    .optional()
    .transform((v) => {
      if (!v || !v.trim()) return undefined;
      return Number(v.trim());
    })
    .refine((v) => v === undefined || (Number.isInteger(v) && v >= 1900 && v <= 2100), {
      message: "Year must be a valid 4-digit year between 1900 and 2100.",
    }),
  documentCategory: z
    .string()
    .optional()
    .transform((v) => (v ? sanitizeSearchText(v) : undefined))
    .refine((v) => !v || v.length <= 120, {
      message: "documentCategory filter is too long.",
    }),
  idType: idTypeSchema.optional(),
});
