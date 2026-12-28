import { errorToNextResponse, fetchSandboxEntities, jsonNoStore } from "@/lib/filesure";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const result = await fetchSandboxEntities();
    return jsonNoStore(
      {
        data: {
          companies: Array.isArray(result.data?.companies)
            ? result.data.companies
            : [],
          directors: Array.isArray(result.data?.directors)
            ? result.data.directors
            : [],
        },
        meta: {
          requestId: result.meta?.requestId,
          companies: result.meta?.companies ?? result.data?.companies?.length ?? 0,
          directors: result.meta?.directors ?? result.data?.directors?.length ?? 0,
        },
      },
      result.meta?.requestId,
    );
  } catch (error) {
    return errorToNextResponse(error);
  }
}
