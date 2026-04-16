import { readJsonObject, requiredString } from "@/lib/validation/request";
import { jsonError, jsonOk } from "@/lib/validation/response";
import { pipelineService } from "@/server/services/pipeline-service";

export async function POST(request: Request) {
  try {
    const body = await readJsonObject(request);
    const shotIndexes =
      Array.isArray(body.shotIndexes) && body.shotIndexes.every((value) => typeof value === "number")
        ? body.shotIndexes
        : undefined;
    const jobs = await pipelineService.enqueueVideoClips(requiredString(body.scriptId, "scriptId"), shotIndexes);
    return jsonOk({ jobIds: jobs.map((job) => job.id), jobs }, { status: 202 });
  } catch (error) {
    return jsonError(error);
  }
}
