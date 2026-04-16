import { prisma } from "@/lib/prisma";
import { ApiError } from "@/lib/validation/request";
import { jsonError, jsonOk } from "@/lib/validation/response";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const script = await prisma.script.findUnique({
      where: { id },
      include: { videoClips: { orderBy: { shotIndex: "asc" }, include: { outputAsset: true } } },
    });

    if (!script) {
      throw new ApiError("Script not found.", 404);
    }

    return jsonOk({ script });
  } catch (error) {
    return jsonError(error);
  }
}
