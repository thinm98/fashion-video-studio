import { JobStatus, JobType, Prisma } from "@prisma/client";
import { prisma } from "../../lib/prisma";

type EnqueueJobInput = {
  projectId?: string;
  type: JobType;
  input?: Prisma.InputJsonValue;
  priority?: number;
  idempotencyKey?: string;
  runAfter?: Date;
};

export const jobService = {
  async enqueue(input: EnqueueJobInput) {
    if (input.idempotencyKey) {
      const existing = await prisma.generationJob.findUnique({
        where: { idempotencyKey: input.idempotencyKey },
      });

      if (existing) {
        return existing;
      }
    }

    const job = await prisma.generationJob.create({
      data: {
        projectId: input.projectId,
        type: input.type,
        input: input.input,
        priority: input.priority ?? 0,
        idempotencyKey: input.idempotencyKey,
        runAfter: input.runAfter,
      },
    });

    await this.addEvent(job.id, JobStatus.PENDING, "Job queued.");
    return job;
  },

  async addEvent(
    jobId: string,
    status: JobStatus,
    message: string,
    details?: Prisma.InputJsonValue,
  ) {
    return prisma.jobEvent.create({
      data: {
        jobId,
        status,
        message,
        details,
      },
    });
  },

  async get(jobId: string) {
    return prisma.generationJob.findUnique({
      where: { id: jobId },
      include: {
        events: { orderBy: { createdAt: "asc" } },
        providerInvocations: true,
        outputAssets: true,
      },
    });
  },

  async cancel(jobId: string) {
    const job = await prisma.generationJob.update({
      where: { id: jobId },
      data: {
        status: JobStatus.CANCELED,
        canceledAt: new Date(),
      },
    });
    await this.addEvent(job.id, JobStatus.CANCELED, "Job canceled.");
    return job;
  },

  async markRunning(jobId: string) {
    const job = await prisma.generationJob.update({
      where: { id: jobId },
      data: {
        status: JobStatus.RUNNING,
        attempts: { increment: 1 },
        lockedAt: new Date(),
        startedAt: new Date(),
      },
    });
    await this.addEvent(job.id, JobStatus.RUNNING, "Job started.");
    return job;
  },

  async markSucceeded(jobId: string, output?: Prisma.InputJsonValue) {
    const job = await prisma.generationJob.update({
      where: { id: jobId },
      data: {
        status: JobStatus.SUCCEEDED,
        output,
        completedAt: new Date(),
        lockedAt: null,
      },
    });
    await this.addEvent(job.id, JobStatus.SUCCEEDED, "Job completed.", output);
    return job;
  },

  async markFailed(jobId: string, error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown job error.";
    const job = await prisma.generationJob.update({
      where: { id: jobId },
      data: {
        status: JobStatus.FAILED,
        error: message,
        completedAt: new Date(),
        lockedAt: null,
      },
    });
    await this.addEvent(job.id, JobStatus.FAILED, message);
    return job;
  },
};
