import fs from "node:fs/promises";
import path from "node:path";
import { AssetKind } from "@prisma/client";
import { env } from "@/lib/config/env";
import { ApiError } from "@/lib/validation/request";
import { jsonError, jsonOk } from "@/lib/validation/response";
import { assetService } from "@/server/services/asset-service";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const storageKey = url.searchParams.get("storageKey");

    if (storageKey) {
      const absolutePath = path.join(env.storageRoot, storageKey);
      const body = await fs.readFile(absolutePath);
      return new Response(body);
    }

    const kind = url.searchParams.get("kind") as AssetKind | null;
    if (kind && !Object.values(AssetKind).includes(kind)) {
      throw new ApiError("kind is not a supported asset kind.");
    }

    const assets = await assetService.list(url.searchParams.get("projectId") ?? undefined, kind ?? undefined);
    return jsonOk({ assets });
  } catch (error) {
    return jsonError(error);
  }
}
