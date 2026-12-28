import "server-only";

export class ApiConfigError extends Error {
  public readonly code:
    | "SERVER_API_KEY_MISSING"
    | "LIVE_KEY_BLOCKED"
    | "INVALID_API_KEY_FORMAT";

  constructor(
    code:
      | "SERVER_API_KEY_MISSING"
      | "LIVE_KEY_BLOCKED"
      | "INVALID_API_KEY_FORMAT",
    message: string,
  ) {
    super(message);
    this.name = "ApiConfigError";
    this.code = code;
  }
}

export interface FileSureConfig {
  apiKey: string;
  baseUrl: string;
  isTestKey: boolean;
}

const DEFAULT_BASE_URL = "https://api.filesure.in";

/**
 * Server-only loader for FileSure API credentials.
 *
 * Security guarantees:
 * - Marked with `import "server-only"` so Next.js fails the build if a Client Component imports it.
 * - Never logs, returns, or exposes the raw key in error messages.
 * - Enforces a sandbox-only guard: rejects non-`fsk_test_` keys unless FILESURE_ALLOW_LIVE_KEY === "true".
 */
export function getFileSureConfig(): FileSureConfig {
  const apiKey = process.env.FILESURE_API_KEY?.trim() ?? "";

  if (!apiKey) {
    throw new ApiConfigError(
      "SERVER_API_KEY_MISSING",
      "Server API key is not configured. Add FILESURE_API_KEY to .env.local and restart the server.",
    );
  }

  const isTestKey = apiKey.startsWith("fsk_test_");
  const isLiveKey = apiKey.startsWith("fsk_live_");
  const allowLiveKey = process.env.FILESURE_ALLOW_LIVE_KEY === "true";

  if (!isTestKey && !isLiveKey) {
    throw new ApiConfigError(
      "INVALID_API_KEY_FORMAT",
      "Configured FILESURE_API_KEY has an unrecognised prefix. Expected a free sandbox key starting with fsk_test_.",
    );
  }

  if (isLiveKey && !allowLiveKey) {
    throw new ApiConfigError(
      "LIVE_KEY_BLOCKED",
      "Safety guard blocked a live API key. This application is configured for free sandbox testing only (fsk_test_).",
    );
  }

  const rawBaseUrl = process.env.FILESURE_API_BASE_URL?.trim() || DEFAULT_BASE_URL;
  const baseUrl = rawBaseUrl.replace(/\/+$/, "");

  return {
    apiKey,
    baseUrl,
    isTestKey,
  };
}
