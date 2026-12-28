import "server-only";

import { NextResponse } from "next/server";
import { ApiConfigError, getFileSureConfig } from "./env";
import type {
  ApiErrorResponse,
  CompanyIdType,
  FileSureErrorPayload,
  FileSureMeta,
  FileSureSuccessEnvelope,
  RawCompanyMasterEnvelope,
  RawFiling,
  RawFreshnessData,
  RawResolveData,
  SandboxResponseData,
} from "./types";

const REQUEST_TIMEOUT_MS = 15_000;

export class FileSureApiError extends Error {
  public readonly status: number;
  public readonly payload: FileSureErrorPayload;
  public readonly requestId?: string;

  constructor(
    status: number,
    payload: FileSureErrorPayload,
    requestId?: string,
  ) {
    super(payload.message);
    this.name = "FileSureApiError";
    this.status = status;
    this.payload = payload;
    this.requestId = requestId;
  }
}

function buildFriendlyAuthError(code: string): string {
  switch (code) {
    case "MISSING_API_KEY":
    case "INVALID_API_KEY":
    case "API_KEY_REVOKED":
      return "The server's FileSure API key is missing, invalid, or revoked. Please check FILESURE_API_KEY in .env.local.";
    case "ACCOUNT_DISABLED":
      return "The FileSure account associated with the configured API key is disabled.";
    default:
      return "Authentication with the FileSure API failed.";
  }
}

/**
 * Core server-only GET client for the FileSure API.
 * Strictly read-only — paid POST endpoints (unlock, update, document fetch, wallet mutations)
 * are intentionally impossible to call through this helper.
 */
async function fileSureGet<T>(
  path: string,
  query?: Record<string, string | number | undefined>,
): Promise<FileSureSuccessEnvelope<T>> {
  const { apiKey, baseUrl } = getFileSureConfig();

  const url = new URL(`${baseUrl}${path}`);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== "") {
        url.searchParams.set(key, String(value));
      }
    }
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url.toString(), {
      method: "GET",
      headers: {
        "x-api-key": apiKey,
        Accept: "application/json",
      },
      cache: "no-store",
      signal: controller.signal,
    });

    const headerRequestId = response.headers.get("x-request-id") ?? undefined;
    const retryAfterRaw = response.headers.get("retry-after");
    const retryAfterSeconds = retryAfterRaw ? Number(retryAfterRaw) : undefined;

    let body: unknown = null;
    try {
      body = await response.json();
    } catch {
      body = null;
    }

    if (!response.ok) {
      const errorObj =
        body && typeof body === "object" && "error" in body
          ? (body as { error?: Partial<FileSureErrorPayload> }).error
          : undefined;
      const metaObj =
        body && typeof body === "object" && "meta" in body
          ? (body as { meta?: FileSureMeta }).meta
          : undefined;

      const code = errorObj?.code || `HTTP_${response.status}`;
      const isAuthCode =
        response.status === 401 ||
        code === "MISSING_API_KEY" ||
        code === "INVALID_API_KEY" ||
        code === "API_KEY_REVOKED" ||
        code === "ACCOUNT_DISABLED";

      const message = isAuthCode
        ? buildFriendlyAuthError(code)
        : errorObj?.message ||
          `FileSure API request failed with status ${response.status}.`;

      throw new FileSureApiError(
        response.status,
        {
          code,
          message,
          ...(errorObj?.endpoint ? { endpoint: errorObj.endpoint } : {}),
          ...(typeof errorObj?.catalogPricePaisa === "number"
            ? { catalogPricePaisa: errorObj.catalogPricePaisa }
            : {}),
          ...(typeof errorObj?.balancePaisa === "number"
            ? { balancePaisa: errorObj.balancePaisa }
            : {}),
          ...(typeof errorObj?.requiredPaisa === "number"
            ? { requiredPaisa: errorObj.requiredPaisa }
            : {}),
          ...(Array.isArray(errorObj?.sandboxCompanies)
            ? { sandboxCompanies: errorObj.sandboxCompanies }
            : {}),
          ...(Array.isArray(errorObj?.sandboxDirectors)
            ? { sandboxDirectors: errorObj.sandboxDirectors }
            : {}),
          ...(errorObj?.nextStep ? { nextStep: errorObj.nextStep } : {}),
          ...(retryAfterSeconds !== undefined && Number.isFinite(retryAfterSeconds)
            ? { retryAfterSeconds }
            : {}),
        },
        metaObj?.requestId || headerRequestId,
      );
    }

    if (!body || typeof body !== "object" || !("data" in body)) {
      throw new FileSureApiError(
        502,
        {
          code: "INVALID_UPSTREAM_RESPONSE",
          message: "Received an unexpected response shape from the FileSure API.",
        },
        headerRequestId,
      );
    }

    const envelope = body as FileSureSuccessEnvelope<T>;
    return {
      data: envelope.data,
      meta: {
        ...envelope.meta,
        requestId: envelope.meta?.requestId || headerRequestId,
      },
    };
  } catch (error) {
    if (error instanceof FileSureApiError || error instanceof ApiConfigError) {
      throw error;
    }

    if (error instanceof DOMException && error.name === "AbortError") {
      throw new FileSureApiError(504, {
        code: "UPSTREAM_TIMEOUT",
        message: "The FileSure API took too long to respond. Please try again.",
      });
    }

    throw new FileSureApiError(502, {
      code: "UPSTREAM_NETWORK_ERROR",
      message: "Unable to reach the FileSure API right now. Please try again shortly.",
    });
  } finally {
    clearTimeout(timeout);
  }
}

// ---------------------------------------------------------------------------
// Public allowlisted read-only methods (all FREE on fsk_test_ sandbox keys)
// ---------------------------------------------------------------------------

export function fetchSandboxEntities() {
  return fileSureGet<SandboxResponseData>("/v1/sandbox");
}

export function resolveCompanies(params: {
  q: string;
  state?: string;
  city?: string;
  limit?: number;
}) {
  return fileSureGet<RawResolveData>("/v1/companies/resolve", {
    q: params.q,
    state: params.state,
    city: params.city,
    limit: params.limit,
  });
}

export function fetchCompanyMaster(cin: string, idType?: CompanyIdType) {
  return fileSureGet<RawCompanyMasterEnvelope>(
    `/v1/companies/${encodeURIComponent(cin)}`,
    { idType },
  );
}

export function fetchCompanyFilings(
  cin: string,
  params: {
    page?: number;
    limit?: number;
    formId?: string;
    year?: number;
    documentCategory?: string;
    idType?: CompanyIdType;
  },
) {
  return fileSureGet<RawFiling[]>(
    `/v1/companies/${encodeURIComponent(cin)}/filings`,
    {
      page: params.page,
      limit: params.limit,
      formId: params.formId,
      year: params.year,
      documentCategory: params.documentCategory,
      idType: params.idType,
    },
  );
}

export function fetchCompanyFreshness(cin: string, idType?: CompanyIdType) {
  return fileSureGet<RawFreshnessData>(
    `/v1/companies/${encodeURIComponent(cin)}/freshness`,
    { idType },
  );
}

// ---------------------------------------------------------------------------
// Unified Route Handler error response builder
// ---------------------------------------------------------------------------

export function errorToNextResponse(error: unknown): NextResponse<ApiErrorResponse> {
  if (error instanceof ApiConfigError) {
    return NextResponse.json(
      {
        error: {
          code: error.code,
          message: error.message,
        },
        meta: {},
      },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }

  if (error instanceof FileSureApiError) {
    const headers: Record<string, string> = { "Cache-Control": "no-store" };
    if (error.requestId) {
      headers["X-Request-ID"] = error.requestId;
    }
    if (
      error.status === 429 &&
      typeof error.payload.retryAfterSeconds === "number"
    ) {
      headers["Retry-After"] = String(error.payload.retryAfterSeconds);
    }

    return NextResponse.json(
      {
        error: error.payload,
        meta: {
          ...(error.requestId ? { requestId: error.requestId } : {}),
        },
      },
      { status: error.status, headers },
    );
  }

  return NextResponse.json(
    {
      error: {
        code: "INTERNAL_SERVER_ERROR",
        message: "An unexpected server error occurred.",
      },
      meta: {},
    },
    { status: 500, headers: { "Cache-Control": "no-store" } },
  );
}

export function jsonNoStore<T>(body: T, requestId?: string): NextResponse<T> {
  const headers: Record<string, string> = { "Cache-Control": "no-store" };
  if (requestId) {
    headers["X-Request-ID"] = requestId;
  }
  return NextResponse.json(body, { status: 200, headers });
}
