import { AssetKind, ExportKind, JobType, Prisma } from "@prisma/client";
import { prisma } from "../../lib/prisma";
import { assertVideoScript, PROMPT_VERSION } from "../schemas/script";
import { buildClipPrompt, describeOutfit } from "./prompt-service";
import { jobService } from "./job-service";

export const pipelineService = {
  async enqueueTryOn(outfitId: string, candidateCount = 4) {
    const outfit = await prisma.outfit.findUniqueOrThrow({
      where: { id: outfitId },
      include: { project: true },
    });

    return jobService.enqueue({
      projectId: outfit.projectId,
      type: JobType.TRY_ON,
      input: { outfitId, candidateCount },
      idempotencyKey: `try-on:${outfitId}:${candidateCount}`,
    });
  },

  async selectTryOn(tryOnResultId: string) {
    const result = await prisma.tryOnResult.findUniqueOrThrow({
      where: { id: tryOnResultId },
    });

    await prisma.tryOnResult.updateMany({
      where: { outfitId: result.outfitId },
      data: { selected: false },
    });

    return prisma.tryOnResult.update({
      where: { id: tryOnResultId },
      data: { selected: true },
      include: { outputAsset: true },
    });
  },

  async enqueueScript(projectId: string, selectedTryOnAssetId: string) {
    return jobService.enqueue({
      projectId,
      type: JobType.SCRIPT,
      input: { projectId, selectedTryOnAssetId },
      idempotencyKey: `script:${projectId}:${selectedTryOnAssetId}:${PROMPT_VERSION}`,
    });
  },

  async enqueueVideoClips(scriptId: string, shotIndexes?: number[]) {
    const script = await prisma.script.findUniqueOrThrow({ where: { id: scriptId } });
    const parsed = assertVideoScript({
      title: script.title,
      global_style: typeof script.styleBible === "object" ? "project style" : "",
      shots: script.shotList,
    });

    const indexes = shotIndexes ?? parsed.shots.map((_, index) => index);
    return Promise.all(
      indexes.map((shotIndex) =>
        jobService.enqueue({
          projectId: script.projectId,
          type: JobType.VIDEO_CLIP,
          input: { scriptId, shotIndex },
          idempotencyKey: `clip:${scriptId}:${shotIndex}`,
        }),
      ),
    );
  },

  async enqueueFinalVideo(scriptId: string, clipIds?: string[]) {
    const script = await prisma.script.findUniqueOrThrow({ where: { id: scriptId } });
    const job = await jobService.enqueue({
      projectId: script.projectId,
      type: JobType.MERGE_VIDEO,
      input: { scriptId, clipIds },
      idempotencyKey: `merge:${scriptId}:${(clipIds ?? []).join(",")}`,
    });

    const finalVideo = await prisma.finalVideo.create({
      data: {
        projectId: script.projectId,
        scriptId,
        jobId: job.id,
        clipOrder: clipIds as Prisma.InputJsonValue,
      },
    });

    return { job, finalVideo };
  },

  async enqueueExport(finalVideoId: string, kind: ExportKind) {
    const finalVideo = await prisma.finalVideo.findUniqueOrThrow({
      where: { id: finalVideoId },
    });

    const job = await jobService.enqueue({
      projectId: finalVideo.projectId,
      type: JobType.EXPORT,
      input: { finalVideoId, exportKind: kind },
      idempotencyKey: `export:${finalVideoId}:${kind}`,
    });

    const exportRecord = await prisma.export.create({
      data: {
        projectId: finalVideo.projectId,
        finalVideoId,
        jobId: job.id,
        kind,
      },
    });

    return { job, export: exportRecord };
  },

  async getOutfitDescriptionForScript(scriptId: string) {
    const script = await prisma.script.findUniqueOrThrow({
      where: { id: scriptId },
      include: {
        selectedTryOnAsset: true,
      },
    });

    const tryOn = await prisma.tryOnResult.findFirst({
      where: { outputAssetId: script.selectedTryOnAssetId },
      include: {
        outfit: {
          include: { items: { include: { asset: true }, orderBy: { sortOrder: "asc" } } },
        },
      },
    });

    return tryOn ? describeOutfit(tryOn.outfit.items) : "selected outfit";
  },

  buildClipPrompt,
  assetKinds: AssetKind,
};
