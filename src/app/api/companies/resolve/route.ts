import { NextRequest, NextResponse } from "next/server";
import { errorToNextResponse, jsonNoStore, resolveCompanies } from "@/lib/filesure";
import { normalizeResolveResult } from "@/lib/normalize";
import { resolveQuerySchema } from "@/lib/validators";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;

  const parsed = resolveQuerySchema.safeParse({
    q: searchParams.get("q") ?? searchParams.get("name") ?? "",
    state: searchParams.get("state") ?? undefined,
    city: searchParams.get("city") ?? undefined,
    limit: searchParams.get("limit") ?? undefined,
  });

  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    const code =
      firstIssue?.path[0] === "q" &&
      !(searchParams.get("q") ?? searchParams.get("name") ?? "").trim()
        ? "MISSING_QUERY"
        : "INVALID_QUERY";

    return NextResponse.json(
      {
        error: {
          code,
          message: firstIssue?.message || "Invalid search query parameters.",
        },
        meta: {},
      },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const upstream = await resolveCompanies(parsed.data);
    const normalized = normalizeResolveResult(upstream.data, upstream.meta);
    return jsonNoStore(
      {
        data: normalized,
        meta: {
          requestId: upstream.meta?.requestId,
          priceChargedPaisa: upstream.meta?.priceChargedPaisa,
        },
      },
      upstream.meta?.requestId,
    );
  } catch (error) {
    return errorToNextResponse(error);
  }
}
