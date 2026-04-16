import { ApiError } from "@/lib/validation/request";
import { jsonError, jsonOk } from "@/lib/validation/response";
import { outfitService } from "@/server/services/outfit-service";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const outfit = await outfitService.get(id);
    if (!outfit) {
      throw new ApiError("Outfit not found.", 404);
    }

    return jsonOk({ outfit });
  } catch (error) {
    return jsonError(error);
  }
}
