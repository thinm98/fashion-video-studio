import type { VideoScript } from "../../schemas/script";

export type ScriptProviderInput = {
  styleBible?: Record<string, unknown> | null;
  selectedTryOnAssetUrl?: string;
  outfitDescription?: string;
};

export interface ScriptProvider {
  generateScript(input: ScriptProviderInput): Promise<VideoScript>;
}
