export type ExportProviderInput = {
  finalVideoId: string;
  fileUrl?: string;
};

export type ExportProviderResult = {
  outputUrl: string;
  metadata?: Record<string, unknown>;
};

export class GoogleDriveExportProvider {
  async export(input: ExportProviderInput): Promise<ExportProviderResult> {
    return {
      outputUrl: input.fileUrl ?? `local-export://${input.finalVideoId}`,
      metadata: { provider: "google-drive-stub" },
    };
  }
}
