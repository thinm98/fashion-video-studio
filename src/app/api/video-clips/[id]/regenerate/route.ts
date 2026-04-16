import { JobType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ApiError } from "@/lib/validation/request";
import { jsonError, jsonOk } from "@/lib/validation/response";
import { jobService } from "@/server/services/job-service";

export async function POST(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const clip = await prisma.videoClip.findUnique({ where: { id } });
    if (!clip) {
      throw new ApiError("Video clip not found.", 404);
    }

    const job = await jobService.enqueue({
      projectId: clip.projectId,
      type: JobType.VIDEO_CLIP,
      input: { scriptId: clip.scriptId, shotIndex: clip.shotIndex },
      idempotencyKey: `clip-regenerate:${clip.id}:${Date.now()}`,
    });

    return jsonOk({ jobId: job.id, job }, { status: 202 });
  } catch (error) {
    return jsonError(error);
  }
}
