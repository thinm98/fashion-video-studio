import { AssetKind, Prisma } from "@prisma/client";
import { prisma } from "../../lib/prisma";
import { storageService } from "./storage-service";

type CreateAssetInput = {
  projectId?: string;
  userId?: string;
  kind: AssetKind;
  fileName: string;
  mimeType?: string;
  body: Buffer;
  metadata?: Prisma.InputJsonValue;
  sourceJobId?: string;
};

async function ensureProject(projectId?: string) {
  if (projectId) {
    return prisma.project.findUniqueOrThrow({ where: { id: projectId } });
  }

  return prisma.project.create({
    data: {
      name: "Untitled Fashion Video",
      styleBible: {
        mood: "editorial fashion",
        aspectRatio: "9:16",
        durationSeconds: 20,
      },
    },
  });
}

export const assetService = {
  async createUploadedAsset(input: CreateAssetInput) {
    const project = await ensureProject(input.projectId);
    const stored = await storageService.putObject({
      projectId: project.id,
      fileName: input.fileName,
      contentType: input.mimeType,
      body: input.body,
    });

    return prisma.asset.create({
      data: {
        projectId: project.id,
        userId: input.userId,
        kind: input.kind,
        storageKey: stored.storageKey,
        publicUrl: stored.publicUrl,
        fileName: input.fileName,
        mimeType: input.mimeType,
        sizeBytes: stored.sizeBytes,
        checksum: stored.checksum,
        metadata: input.metadata,
        sourceJobId: input.sourceJobId,
      },
    });
  },

  async list(projectId?: string, kind?: AssetKind) {
    return prisma.asset.findMany({
      where: {
        projectId,
        kind,
      },
      orderBy: { createdAt: "desc" },
    });
  },
};
