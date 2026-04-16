import { prisma } from "@/lib/prisma";
import { ApiError } from "@/lib/validation/request";
import { jsonError, jsonOk } from "@/lib/validation/response";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const finalVideo = await prisma.finalVideo.findUnique({
      where: { id },
      include: { outputAsset: true, exports: true },
    });

    if (!finalVideo) {
      throw new ApiError("Final video not found.", 404);
    }

    return jsonOk({ finalVideo });
  } catch (error) {
    return jsonError(error);
  }
}
