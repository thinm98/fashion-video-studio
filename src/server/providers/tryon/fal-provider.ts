import type { TryOnProvider, TryOnProviderInput } from "./tryon-provider";

export class FalTryOnProvider implements TryOnProvider {
  async generateTryOn(input: TryOnProviderInput) {
    return Array.from({ length: input.candidateCount }, (_, index) => {
      const rank = index + 1;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1440"><rect width="100%" height="100%" fill="#f4f4f5"/><text x="80" y="160" font-family="Arial" font-size="52" fill="#111827">Try-on candidate ${rank}</text><text x="80" y="245" font-family="Arial" font-size="28" fill="#374151">Outfit ${input.outfitId}</text></svg>`;

      return {
        rank,
        prompt: "Generate a high-fidelity fashion try-on image preserving model identity and selected outfit details.",
        negativePrompt: "changed face, changed body proportions, wrong garment color, extra accessories, distorted hands",
        fileName: `try-on-${rank}.svg`,
        mimeType: "image/svg+xml",
        body: Buffer.from(svg),
        metadata: { provider: "fal-stub", garmentCount: input.garmentAssetUrls.length },
      };
    });
  }
}
