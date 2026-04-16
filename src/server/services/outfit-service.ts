import { prisma } from "../../lib/prisma";

type CreateOutfitInput = {
  projectId: string;
  name: string;
  modelAssetId: string;
  items: Array<{
    assetId: string;
    category: string;
    layer?: number;
    sortOrder?: number;
    notes?: string;
  }>;
};

export const outfitService = {
  async create(input: CreateOutfitInput) {
    return prisma.outfit.create({
      data: {
        projectId: input.projectId,
        name: input.name,
        modelAssetId: input.modelAssetId,
        items: {
          create: input.items.map((item, index) => ({
            assetId: item.assetId,
            category: item.category,
            layer: item.layer ?? index,
            sortOrder: item.sortOrder ?? index,
            notes: item.notes,
          })),
        },
      },
      include: {
        modelAsset: true,
        items: { include: { asset: true }, orderBy: { sortOrder: "asc" } },
      },
    });
  },

  async get(id: string) {
    return prisma.outfit.findUnique({
      where: { id },
      include: {
        modelAsset: true,
        items: { include: { asset: true }, orderBy: { sortOrder: "asc" } },
        tryOnResults: { include: { outputAsset: true } },
      },
    });
  },
};
