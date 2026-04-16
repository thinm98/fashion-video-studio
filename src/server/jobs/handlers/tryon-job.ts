import { AssetKind, JobStatus, Prisma, ProviderName } from "@prisma/client";
import type { GenerationJob } from "@prisma/client";
import { prisma } from "../../../lib/prisma";
import { FalTryOnProvider } from "../../providers/tryon/fal-provider";
import { assetService } from "../../services/asset-service";
import { jobService } from "../../services/job-service";

export async function handleTryOnJob(job: GenerationJob) {
  const input = job.input as { outfitId?: string; candidateCount?: number } | null;
  if (!input?.outfitId) {
    throw new Error("TRY_ON job requires outfitId.");
  }

  const outfit = await prisma.outfit.findUniqueOrThrow({
    where: { id: input.outfitId },
    include: {
      modelAsset: true,
      items: { include: { asset: true }, orderBy: { sortOrder: "asc" } },
    },
  });

  await prisma.providerInvocation.create({
    data: {
      jobId: job.id,
      provider: ProviderName.FAL,
      status: "submitted",
      requestPayload: input,
    },
  });

  const provider = new FalTryOnProvider();
  const results = await provider.generateTryOn({
    outfitId: outfit.id,
    candidateCount: input.candidateCount ?? 4,
    modelAssetUrl: outfit.modelAsset.publicUrl ?? undefined,
    garmentAssetUrls: outfit.items.map((item) => item.asset.publicUrl ?? item.asset.storageKey),
  });

  const created = [];
  for (const result of results) {
    const asset = await assetService.createUploadedAsset({
      projectId: outfit.projectId,
      kind: AssetKind.TRY_ON_IMAGE,
      fileName: result.fileName,
      mimeType: result.mimeType,
      body: result.body,
      metadata: result.metadata as Prisma.InputJsonObject | undefined,
      sourceJobId: job.id,
    });

    created.push(
      await prisma.tryOnResult.create({
        data: {
          projectId: outfit.projectId,
          outfitId: outfit.id,
          jobId: job.id,
          outputAssetId: asset.id,
          provider: ProviderName.FAL,
          rank: result.rank,
          prompt: result.prompt,
          negativePrompt: result.negativePrompt,
          metadata: result.metadata as Prisma.InputJsonObject | undefined,
        },
        include: { outputAsset: true },
      }),
    );
  }

  await jobService.addEvent(job.id, JobStatus.SUCCEEDED, `Created ${created.length} try-on candidates.`);
  return { tryOnResultIds: created.map((result) => result.id) };
}
