import { NextRequest, NextResponse } from "next/server";
import { errorToNextResponse, fetchCompanyFilings, jsonNoStore } from "@/lib/filesure";
import { normalizeFilingsResult } from "@/lib/normalize";
import { filingsQuerySchema, validateCompanyIdentifier } from "@/lib/validators";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ cin: string }> },
) {
  const { cin: rawCin } = await context.params;
  const { searchParams } = request.nextUrl;

  const rawIdType = searchParams.get("idType") ?? undefined;
  const parsedQuery = filingsQuerySchema.safeParse({
    page: searchParams.get("page") ?? undefined,
    limit: searchParams.get("limit") ?? undefined,
    formId: searchParams.get("formId") ?? undefined,
    year: searchParams.get("year") ?? undefined,
    documentCategory: searchParams.get("documentCategory") ?? undefined,
    idType: rawIdType ? rawIdType.trim().toLowerCase() : undefined,
  });

  if (!parsedQuery.success) {
    const firstIssue = parsedQuery.error.issues[0];
    const code =
      firstIssue?.path[0] === "idType" ? "INVALID_ID_TYPE" : "INVALID_QUERY";
    return NextResponse.json(
      {
        error: {
          code,
          message:
            code === "INVALID_ID_TYPE"
              ? "Unknown idType. Valid values: cin, fcin, llpin."
              : firstIssue?.message || "Invalid filings filter parameters.",
        },
        meta: {},
      },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  let decodedCin = rawCin;
  try {
    decodedCin = decodeURIComponent(rawCin);
  } catch {
    return NextResponse.json(
      {
        error: {
          code: "INVALID_CIN",
          message: "The provided identifier contains malformed encoding.",
        },
        meta: {},
      },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const validation = validateCompanyIdentifier(
    decodedCin,
    parsedQuery.data.idType,
  );
  if (!validation.valid) {
    return NextResponse.json(
      {
        error: {
          code: "INVALID_CIN",
          message:
            validation.reason ||
            "The provided identifier failed format validation. Expected CIN, FCIN, or LLPIN.",
        },
        meta: {},
      },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const upstream = await fetchCompanyFilings(validation.normalized, parsedQuery.data);
    const normalized = normalizeFilingsResult(
      validation.normalized,
      upstream.data,
      upstream.meta,
    );
    return jsonNoStore(
      {
        data: normalized,
        meta: {
          requestId: upstream.meta?.requestId,
          page: normalized.pagination.page,
          limit: normalized.pagination.limit,
          total: normalized.pagination.total,
          totalPages: normalized.pagination.totalPages,
          priceChargedPaisa: upstream.meta?.priceChargedPaisa,
        },
      },
      upstream.meta?.requestId,
    );
  } catch (error) {
    return errorToNextResponse(error);
  }
}
