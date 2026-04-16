import { ExportKind } from "@prisma/client";
import { ApiError, readJsonObject, requiredString } from "@/lib/validation/request";
import { jsonError, jsonOk } from "@/lib/validation/response";
import { pipelineService } from "@/server/services/pipeline-service";

export async function POST(request: Request) {
  try {
    const body = await readJsonObject(request);
    const kind = (body.kind ?? ExportKind.DOWNLOAD) as ExportKind;
    if (!Object.values(ExportKind).includes(kind)) {
      throw new ApiError("kind is not a supported export kind.");
    }

    const result = await pipelineService.enqueueExport(requiredString(body.finalVideoId, "finalVideoId"), kind);
    return jsonOk({ jobId: result.job.id, export: result.export }, { status: 202 });
  } catch (error) {
    return jsonError(error);
  }
}
