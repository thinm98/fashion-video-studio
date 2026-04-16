import type { VideoProvider, VideoProviderInput } from "./video-provider";

export class RunwayVideoProvider implements VideoProvider {
  async generateClip(input: VideoProviderInput) {
    const manifest = {
      provider: "runway-stub",
      prompt: input.prompt,
      negativePrompt: input.negativePrompt,
      referenceImageUrl: input.referenceImageUrl,
      durationSeconds: input.durationSeconds,
    };

    return {
      fileName: "video-clip.json",
      mimeType: "application/json",
      body: Buffer.from(JSON.stringify(manifest, null, 2)),
      durationMs: input.durationSeconds * 1000,
      metadata: manifest,
    };
  }
}
