import { prisma } from "@/lib/prisma";
import { readJsonObject, requiredString } from "@/lib/validation/request";
import { jsonError, jsonOk } from "@/lib/validation/response";
import { pipelineService } from "@/server/services/pipeline-service";

export async function POST(request: Request) {
  try {
    const body = await readJsonObject(request);
    const job = await pipelineService.enqueueTryOn(
      requiredString(body.outfitId, "outfitId"),
      typeof body.candidateCount === "number" ? body.candidateCount : undefined,
    );

    return jsonOk({ jobId: job.id, job }, { status: 202 });
  } catch (error) {
    return jsonError(error);
  }
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const outfitId = url.searchParams.get("outfitId") ?? undefined;
    const results = await prisma.tryOnResult.findMany({
      where: { outfitId },
      include: { outputAsset: true },
      orderBy: [{ selected: "desc" }, { rank: "asc" }],
    });

    return jsonOk({ tryOnResults: results });
  } catch (error) {
    return jsonError(error);
  }
}
