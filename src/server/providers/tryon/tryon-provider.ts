export type TryOnProviderInput = {
  outfitId: string;
  candidateCount: number;
  modelAssetUrl?: string;
  garmentAssetUrls: string[];
};

export type TryOnProviderResult = {
  rank: number;
  prompt: string;
  negativePrompt: string;
  fileName: string;
  mimeType: string;
  body: Buffer;
  metadata?: Record<string, unknown>;
};

export interface TryOnProvider {
  generateTryOn(input: TryOnProviderInput): Promise<TryOnProviderResult[]>;
}
