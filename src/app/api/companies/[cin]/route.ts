import { NextRequest, NextResponse } from "next/server";
import { errorToNextResponse, fetchCompanyMaster, jsonNoStore } from "@/lib/filesure";
import { normalizeCompanyMaster } from "@/lib/normalize";
import { idTypeSchema, validateCompanyIdentifier } from "@/lib/validators";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ cin: string }> },
) {
  const { cin: rawCin } = await context.params;
  const rawIdType = request.nextUrl.searchParams.get("idType") ?? undefined;

  let expectedIdType;
  if (rawIdType !== undefined && rawIdType.trim() !== "") {
    const parsedType = idTypeSchema.safeParse(rawIdType.trim().toLowerCase());
    if (!parsedType.success) {
      return NextResponse.json(
        {
          error: {
            code: "INVALID_ID_TYPE",
            message: "Unknown idType. Valid values: cin, fcin, llpin.",
          },
          meta: {},
        },
        { status: 400, headers: { "Cache-Control": "no-store" } },
      );
    }
    expectedIdType = parsedType.data;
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

  const validation = validateCompanyIdentifier(decodedCin, expectedIdType);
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
    const upstream = await fetchCompanyMaster(
      validation.normalized,
      expectedIdType,
    );
    const normalized = normalizeCompanyMaster(upstream.data, upstream.meta);
    return jsonNoStore(
      {
        data: normalized,
        meta: {
          requestId: upstream.meta?.requestId,
          updatedAt: upstream.meta?.updatedAt,
          sandboxFiltered: upstream.meta?.sandboxFiltered,
          priceChargedPaisa: upstream.meta?.priceChargedPaisa,
        },
      },
      upstream.meta?.requestId,
    );
  } catch (error) {
    return errorToNextResponse(error);
  }
}
