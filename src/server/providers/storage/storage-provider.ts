export type StoredObject = {
  storageKey: string;
  publicUrl?: string;
  sizeBytes: number;
  checksum: string;
};

export type PutObjectInput = {
  projectId: string;
  fileName: string;
  contentType?: string;
  body: Buffer;
};

export interface StorageProvider {
  putObject(input: PutObjectInput): Promise<StoredObject>;
  getSignedUrl(storageKey: string): Promise<string>;
  deleteObject(storageKey: string): Promise<void>;
  copyFromUrl(input: {
    projectId: string;
    sourceUrl: string;
    fileName: string;
    contentType?: string;
  }): Promise<StoredObject>;
}
