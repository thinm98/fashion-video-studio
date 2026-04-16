import { JobStatus, Prisma } from "@prisma/client";
import type { GenerationJob } from "@prisma/client";
import { prisma } from "../../../lib/prisma";
import { GoogleDriveExportProvider } from "../../providers/export/google-drive-provider";
import { jobService } from "../../services/job-service";

export async function handleExportJob(job: GenerationJob) {
  const input = job.input as { finalVideoId?: string; exportKind?: string } | null;
  if (!input?.finalVideoId) {
    throw new Error("EXPORT job requires finalVideoId.");
  }

  const finalVideo = await prisma.finalVideo.findUniqueOrThrow({
    where: { id: input.finalVideoId },
    include: { outputAsset: true },
  });
  const exportRecord = await prisma.export.findFirstOrThrow({ where: { jobId: job.id } });
  const provider = new GoogleDriveExportProvider();
  const result = await provider.export({
    finalVideoId: finalVideo.id,
    fileUrl: finalVideo.outputAsset?.publicUrl ?? undefined,
  });

  const updated = await prisma.export.update({
    where: { id: exportRecord.id },
    data: {
      status: JobStatus.SUCCEEDED,
      outputUrl: result.outputUrl,
      metadata: result.metadata as Prisma.InputJsonObject | undefined,
    },
  });

  await jobService.addEvent(
    job.id,
    JobStatus.SUCCEEDED,
    "Export completed.",
    result.metadata as Prisma.InputJsonObject | undefined,
  );
  return { exportId: updated.id, outputUrl: updated.outputUrl };
}
