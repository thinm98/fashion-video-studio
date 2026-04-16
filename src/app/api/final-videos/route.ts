import { readJsonObject, optionalStringArray, requiredString } from "@/lib/validation/request";
import { jsonError, jsonOk } from "@/lib/validation/response";
import { pipelineService } from "@/server/services/pipeline-service";

export async function POST(request: Request) {
  try {
    const body = await readJsonObject(request);
    const result = await pipelineService.enqueueFinalVideo(
      requiredString(body.scriptId, "scriptId"),
      optionalStringArray(body.clipIds, "clipIds"),
    );

    return jsonOk({ jobId: result.job.id, finalVideo: result.finalVideo }, { status: 202 });
  } catch (error) {
    return jsonError(error);
  }
}
