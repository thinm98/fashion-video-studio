import { AssetKind, JobStatus, ProviderName } from "@prisma/client";
import type { GenerationJob } from "@prisma/client";
import { prisma } from "../../../lib/prisma";
import { buildMergeManifest } from "../../ffmpeg/merge-clips";
import { assetService } from "../../services/asset-service";
import { jobService } from "../../services/job-service";

export async function handleMergeVideoJob(job: GenerationJob) {
  const input = job.input as { scriptId?: string; clipIds?: string[] } | null;
  if (!input?.scriptId) {
    throw new Error("MERGE_VIDEO job requires scriptId.");
  }

  const script = await prisma.script.findUniqueOrThrow({ where: { id: input.scriptId } });
  const clips = await prisma.videoClip.findMany({
    where: {
      scriptId: script.id,
      id: input.clipIds ? { in: input.clipIds } : undefined,
      status: JobStatus.SUCCEEDED,
    },
    include: { outputAsset: true },
    orderBy: { shotIndex: "asc" },
  });

  if (clips.length === 0 || clips.some((clip) => !clip.outputAsset)) {
    throw new Error("No completed clips are available to merge.");
  }

  const durationMs = clips.reduce((total, clip) => total + (clip.durationMs ?? 0), 0);
  const body = buildMergeManifest({
    scriptId: script.id,
    clipAssetIds: clips.map((clip) => clip.outputAssetId).filter(Boolean) as string[],
    durationMs,
  });

  await prisma.providerInvocation.create({
    data: {
      jobId: job.id,
      provider: ProviderName.LOCAL_FFMPEG,
      status: "submitted",
      requestPayload: { scriptId: script.id, clipIds: clips.map((clip) => clip.id) },
    },
  });

  const asset = await assetService.createUploadedAsset({
    projectId: script.projectId,
    kind: AssetKind.FINAL_VIDEO,
    fileName: "final-video-manifest.json",
    mimeType: "application/json",
    body,
    metadata: { clipCount: clips.length, durationMs },
    sourceJobId: job.id,
  });

  const finalVideo = await prisma.finalVideo.upsert({
    where: { id: (await prisma.finalVideo.findFirst({ where: { jobId: job.id } }))?.id ?? "" },
    create: {
      projectId: script.projectId,
      scriptId: script.id,
      jobId: job.id,
      status: JobStatus.SUCCEEDED,
      outputAssetId: asset.id,
      durationMs,
      clipOrder: clips.map((clip) => clip.id),
      metadata: { renderer: "local-ffmpeg-stub" },
    },
    update: {
      status: JobStatus.SUCCEEDED,
      outputAssetId: asset.id,
      durationMs,
      clipOrder: clips.map((clip) => clip.id),
      metadata: { renderer: "local-ffmpeg-stub" },
    },
  });

  await jobService.addEvent(job.id, JobStatus.SUCCEEDED, `Merged ${clips.length} clips.`);
  return { finalVideoId: finalVideo.id, outputAssetId: asset.id };
}
