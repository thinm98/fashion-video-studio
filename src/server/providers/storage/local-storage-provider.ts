import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { env } from "../../../lib/config/env";
import type { PutObjectInput, StorageProvider, StoredObject } from "./storage-provider";

export class LocalStorageProvider implements StorageProvider {
  async putObject(input: PutObjectInput): Promise<StoredObject> {
    const safeName = input.fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
    const objectId = crypto.randomUUID();
    const storageKey = path.posix.join(input.projectId, `${objectId}-${safeName}`);
    const absolutePath = path.join(env.storageRoot, storageKey);

    await fs.mkdir(path.dirname(absolutePath), { recursive: true });
    await fs.writeFile(absolutePath, input.body);

    return {
      storageKey,
      publicUrl: `/api/assets?storageKey=${encodeURIComponent(storageKey)}`,
      sizeBytes: input.body.byteLength,
      checksum: crypto.createHash("sha256").update(input.body).digest("hex"),
    };
  }

  async getSignedUrl(storageKey: string) {
    return `/api/assets?storageKey=${encodeURIComponent(storageKey)}`;
  }

  async deleteObject(storageKey: string) {
    await fs.rm(path.join(env.storageRoot, storageKey), { force: true });
  }

  async copyFromUrl(input: {
    projectId: string;
    sourceUrl: string;
    fileName: string;
    contentType?: string;
  }) {
    const response = await fetch(input.sourceUrl);
    if (!response.ok) {
      throw new Error(`Failed to copy remote object: ${response.status}`);
    }

    return this.putObject({
      projectId: input.projectId,
      fileName: input.fileName,
      contentType: input.contentType ?? response.headers.get("content-type") ?? undefined,
      body: Buffer.from(await response.arrayBuffer()),
    });
  }
}

export const localStorageProvider = new LocalStorageProvider();
