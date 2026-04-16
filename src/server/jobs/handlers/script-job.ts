import { JobStatus, Prisma, ProviderName } from "@prisma/client";
import type { GenerationJob } from "@prisma/client";
import { prisma } from "../../../lib/prisma";
import { OpenAIScriptProvider } from "../../providers/script/openai-script-provider";
import { assertVideoScript, PROMPT_VERSION } from "../../schemas/script";
import { describeOutfit } from "../../services/prompt-service";
import { jobService } from "../../services/job-service";

export async function handleScriptJob(job: GenerationJob) {
  const input = job.input as { projectId?: string; selectedTryOnAssetId?: string } | null;
  if (!input?.projectId || !input.selectedTryOnAssetId) {
    throw new Error("SCRIPT job requires projectId and selectedTryOnAssetId.");
  }

  const project = await prisma.project.findUniqueOrThrow({ where: { id: input.projectId } });
  const selectedTryOn = await prisma.asset.findUniqueOrThrow({
    where: { id: input.selectedTryOnAssetId },
  });
  const tryOnResult = await prisma.tryOnResult.findFirst({
    where: { outputAssetId: selectedTryOn.id },
    include: {
      outfit: {
        include: { items: { include: { asset: true }, orderBy: { sortOrder: "asc" } } },
      },
    },
  });

  const outfitDescription = tryOnResult ? describeOutfit(tryOnResult.outfit.items) : "selected outfit";

  await prisma.providerInvocation.create({
    data: {
      jobId: job.id,
      provider: ProviderName.OPENAI,
      status: "submitted",
      requestPayload: {
        projectId: project.id,
        selectedTryOnAssetId: selectedTryOn.id,
        promptVersion: PROMPT_VERSION,
      },
    },
  });

  const provider = new OpenAIScriptProvider();
  const scriptJson = assertVideoScript(
    await provider.generateScript({
      styleBible:
        project.styleBible && typeof project.styleBible === "object" && !Array.isArray(project.styleBible)
          ? (project.styleBible as Record<string, unknown>)
          : undefined,
      selectedTryOnAssetUrl: selectedTryOn.publicUrl ?? undefined,
      outfitDescription,
    }),
  );

  const script = await prisma.script.create({
    data: {
      projectId: project.id,
      jobId: job.id,
      selectedTryOnAssetId: selectedTryOn.id,
      title: scriptJson.title,
      styleBible: project.styleBible === null ? undefined : (project.styleBible as Prisma.InputJsonValue),
      shotList: scriptJson.shots as Prisma.InputJsonValue,
      promptVersion: PROMPT_VERSION,
    },
  });

  await jobService.addEvent(job.id, JobStatus.SUCCEEDED, `Created script with ${scriptJson.shots.length} shots.`);
  return { scriptId: script.id, shotCount: scriptJson.shots.length };
}
