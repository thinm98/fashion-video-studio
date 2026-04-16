export type VideoProviderInput = {
  prompt: string;
  negativePrompt?: string;
  referenceImageUrl?: string;
  durationSeconds: number;
};

export type VideoProviderResult = {
  fileName: string;
  mimeType: string;
  body: Buffer;
  durationMs: number;
  metadata?: Record<string, unknown>;
};

export interface VideoProvider {
  generateClip(input: VideoProviderInput): Promise<VideoProviderResult>;
}
