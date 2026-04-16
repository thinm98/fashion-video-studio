import { readJsonObject, requiredString } from "@/lib/validation/request";
import { jsonError, jsonOk } from "@/lib/validation/response";
import { outfitService } from "@/server/services/outfit-service";

export async function POST(request: Request) {
  try {
    const body = await readJsonObject(request);
    const items = Array.isArray(body.items) ? body.items : [];

    const outfit = await outfitService.create({
      projectId: requiredString(body.projectId, "projectId"),
      name: requiredString(body.name, "name"),
      modelAssetId: requiredString(body.modelAssetId, "modelAssetId"),
      items: items.map((item) => {
        const record = item as Record<string, unknown>;
        return {
          assetId: requiredString(record.assetId, "items.assetId"),
          category: requiredString(record.category, "items.category"),
          layer: typeof record.layer === "number" ? record.layer : undefined,
          sortOrder: typeof record.sortOrder === "number" ? record.sortOrder : undefined,
          notes: typeof record.notes === "string" ? record.notes : undefined,
        };
      }),
    });

    return jsonOk({ outfit }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
