import { jsonError, jsonOk } from "@/lib/validation/response";
import { pipelineService } from "@/server/services/pipeline-service";

export async function POST(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const tryOnResult = await pipelineService.selectTryOn(id);
    return jsonOk({ tryOnResult });
  } catch (error) {
    return jsonError(error);
  }
}
