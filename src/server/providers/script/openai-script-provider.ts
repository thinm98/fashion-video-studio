import type { ScriptProvider, ScriptProviderInput } from "./script-provider";

const continuityNegativePrompt =
  "distorted hands, changed face, changed outfit colors, extra accessories, logo hallucination, fabric warping, flicker";

export class OpenAIScriptProvider implements ScriptProvider {
  async generateScript(input: ScriptProviderInput) {
    const outfit = input.outfitDescription ?? "selected outfit";
    const style =
      typeof input.styleBible?.mood === "string"
        ? input.styleBible.mood
        : "editorial fashion, clean lighting, premium commercial pacing";

    return {
      title: "Twenty Second Fashion Reveal",
      global_style: `${style}. Same model identity, same hairstyle, same body proportions, same ${outfit}.`,
      shots: [
        {
          duration_seconds: 4,
          camera: "50mm lens",
          movement: "slow dolly in",
          framing: "medium full-body",
          action: "model steps into frame and settles into a confident pose",
          environment: "minimal studio backdrop",
          lighting: "large soft key light with subtle rim light",
          wardrobe_notes: `preserve exact ${outfit} silhouette, color, texture, and accessories`,
          prompt: `Fashion video shot of the same model wearing ${outfit}, slow dolly in, premium studio lighting, full outfit visible.`,
          negative_prompt: continuityNegativePrompt,
        },
        {
          duration_seconds: 4,
          camera: "85mm lens",
          movement: "gentle orbit right",
          framing: "waist-up detail",
          action: "model turns slightly to show garment fit and accessory details",
          environment: "same minimal studio backdrop",
          lighting: "soft directional light with natural shadow falloff",
          wardrobe_notes: `show fabric detail and keep ${outfit} unchanged`,
          prompt: `Close fashion detail shot of the same model wearing ${outfit}, gentle orbit camera, fabric and accessory detail emphasized.`,
          negative_prompt: continuityNegativePrompt,
        },
        {
          duration_seconds: 4,
          camera: "35mm lens",
          movement: "smooth lateral track",
          framing: "full-body walking shot",
          action: "model walks three steps and glances toward camera",
          environment: "same minimal studio backdrop",
          lighting: "consistent soft studio lighting",
          wardrobe_notes: `keep garment layers stable while walking`,
          prompt: `Full-body walking fashion shot, same model wearing ${outfit}, smooth side tracking camera, outfit remains crisp and unchanged.`,
          negative_prompt: continuityNegativePrompt,
        },
        {
          duration_seconds: 4,
          camera: "70mm lens",
          movement: "subtle push in",
          framing: "three-quarter portrait",
          action: "model holds final hero pose",
          environment: "same minimal studio backdrop",
          lighting: "polished campaign lighting",
          wardrobe_notes: `final hero view of exact ${outfit}`,
          prompt: `Hero campaign shot of the same model in ${outfit}, confident pose, polished editorial lighting, luxury fashion finish.`,
          negative_prompt: continuityNegativePrompt,
        },
      ],
    };
  }
}
