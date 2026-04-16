import { JobStatus } from "@prisma/client";
import { prisma } from "../../lib/prisma";

export const dbQueue = {
  async claimNext() {
    const nextJob = await prisma.generationJob.findFirst({
      where: {
        status: JobStatus.PENDING,
        runAfter: { lte: new Date() },
      },
      orderBy: [{ priority: "desc" }, { createdAt: "asc" }],
    });

    if (!nextJob) {
      return null;
    }

    const claimed = await prisma.generationJob.updateMany({
      where: {
        id: nextJob.id,
        status: JobStatus.PENDING,
      },
      data: {
        status: JobStatus.RUNNING,
        attempts: { increment: 1 },
        lockedAt: new Date(),
        startedAt: new Date(),
      },
    });

    if (claimed.count === 0) {
      return null;
    }

    return prisma.generationJob.findUnique({ where: { id: nextJob.id } });
  },
};
