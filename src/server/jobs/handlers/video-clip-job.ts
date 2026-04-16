import { AssetKind, JobStatus, Prisma, ProviderName } from "@prisma/client";
import type { GenerationJob } from "@prisma/client";
import { prisma } from "../../../lib/prisma";
import { RunwayVideoProvider } from "../../providers/video/runway-provider";
import { assertVideoScript } from "../../schemas/script";
import { assetService } from "../../services/asset-service";
import { jobService } from "../../services/job-service";
import { buildClipPrompt } from "../../services/prompt-service";
import { pipelineService } from "../../services/pipeline-service";

export async function handleVideoClipJob(job: GenerationJob) {
  const input = job.input as { scriptId?: string; shotIndex?: number } | null;
  if (!input?.scriptId || input.shotIndex === undefined) {
    throw new Error("VIDEO_CLIP job requires scriptId and shotIndex.");
  }

  const script = await prisma.script.findUniqueOrThrow({
    where: { id: input.scriptId },
    include: { selectedTryOnAsset: true },
  });
  const scriptJson = assertVideoScript({
    title: script.title,
    global_style:
      typeof script.styleBible === "object" && script.styleBible
        ? JSON.stringify(script.styleBible)
        : "editorial fashion continuity",
    shots: script.shotList,
  });
  const shot = scriptJson.shots[input.shotIndex];

  if (!shot) {
    throw new Error(`Shot index ${input.shotIndex} does not exist.`);
  }

  const outfitDescription = await pipelineService.getOutfitDescriptionForScript(script.id);
  const prompt = buildClipPrompt({
    globalStyle: scriptJson.global_style,
    shot,
    outfitDescription,
  });

  const clip = await prisma.videoClip.upsert({
    where: { scriptId_shotIndex: { scriptId: script.id, shotIndex: input.shotIndex } },
    create: {
      projectId: script.projectId,
      scriptId: script.id,
      jobId: job.id,
      shotIndex: input.shotIndex,
      status: JobStatus.RUNNING,
      provider: ProviderName.RUNWAY,
      prompt,
      negativePrompt: shot.negative_prompt,
    },
    update: {
      jobId: job.id,
      status: JobStatus.RUNNING,
      prompt,
      negativePrompt: shot.negative_prompt,
    },
  });

  await prisma.providerInvocation.create({
    data: {
      jobId: job.id,
      provider: ProviderName.RUNWAY,
      status: "submitted",
      requestPayload: { scriptId: script.id, shotIndex: input.shotIndex, prompt },
    },
  });

  const provider = new RunwayVideoProvider();
  const result = await provider.generateClip({
    prompt,
    negativePrompt: shot.negative_prompt,
    referenceImageUrl: script.selectedTryOnAsset.publicUrl ?? undefined,
    durationSeconds: shot.duration_seconds,
  });

  const asset = await assetService.createUploadedAsset({
    projectId: script.projectId,
    kind: AssetKind.VIDEO_CLIP,
    fileName: `shot-${input.shotIndex + 1}-${result.fileName}`,
    mimeType: result.mimeType,
    body: result.body,
    metadata: result.metadata as Prisma.InputJsonObject | undefined,
    sourceJobId: job.id,
  });

  await prisma.videoClip.update({
    where: { id: clip.id },
    data: {
      status: JobStatus.SUCCEEDED,
      outputAssetId: asset.id,
      durationMs: result.durationMs,
      metadata: result.metadata as Prisma.InputJsonObject | undefined,
    },
  });

  await jobService.addEvent(job.id, JobStatus.SUCCEEDED, `Created video clip for shot ${input.shotIndex}.`);
  return { videoClipId: clip.id, outputAssetId: asset.id };
}
