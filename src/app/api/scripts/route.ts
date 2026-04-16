import { prisma } from "@/lib/prisma";
import { readJsonObject, requiredString } from "@/lib/validation/request";
import { jsonError, jsonOk } from "@/lib/validation/response";
import { pipelineService } from "@/server/services/pipeline-service";

export async function POST(request: Request) {
  try {
    const body = await readJsonObject(request);
    const job = await pipelineService.enqueueScript(
      requiredString(body.projectId, "projectId"),
      requiredString(body.selectedTryOnAssetId, "selectedTryOnAssetId"),
    );

    return jsonOk({ jobId: job.id, job }, { status: 202 });
  } catch (error) {
    return jsonError(error);
  }
}

export async function GET(request: Request) {
  try {
    const projectId = new URL(request.url).searchParams.get("projectId") ?? undefined;
    const scripts = await prisma.script.findMany({
      where: { projectId },
      orderBy: { createdAt: "desc" },
    });

    return jsonOk({ scripts });
  } catch (error) {
    return jsonError(error);
  }
}
