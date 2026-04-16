import { AssetKind, Prisma } from "@prisma/client";
import { assetService } from "@/server/services/asset-service";
import { ApiError, optionalRecord, optionalString, requiredString } from "@/lib/validation/request";
import { jsonError, jsonOk } from "@/lib/validation/response";

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const file = form.get("file");

    if (!(file instanceof File)) {
      throw new ApiError("file is required.");
    }

    const kind = requiredString(form.get("kind"), "kind") as AssetKind;
    if (!Object.values(AssetKind).includes(kind)) {
      throw new ApiError("kind is not a supported asset kind.");
    }

    const metadataRaw = optionalString(form.get("metadata"));
    const asset = await assetService.createUploadedAsset({
      projectId: optionalString(form.get("projectId")),
      kind,
      fileName: file.name,
      mimeType: file.type,
      body: Buffer.from(await file.arrayBuffer()),
      metadata: metadataRaw
        ? (optionalRecord(JSON.parse(metadataRaw), "metadata") as Prisma.InputJsonObject)
        : undefined,
    });

    return jsonOk({ assetId: asset.id, projectId: asset.projectId, asset }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
