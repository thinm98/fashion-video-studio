import type { ScriptShot } from "../schemas/script";

export function buildClipPrompt(input: {
  globalStyle: string;
  shot: ScriptShot;
  outfitDescription: string;
}) {
  return [
    input.globalStyle,
    input.shot.prompt,
    `Continuity: same model identity, same hairstyle, same body proportions, exact same ${input.outfitDescription}.`,
    `Camera: ${input.shot.camera}, ${input.shot.movement}, ${input.shot.framing}.`,
    `Action: ${input.shot.action}. Lighting: ${input.shot.lighting}.`,
  ].join("\n");
}

export function describeOutfit(items: Array<{ category: string; asset: { fileName: string } }>) {
  if (items.length === 0) {
    return "selected outfit";
  }

  return items.map((item) => `${item.category}: ${item.asset.fileName}`).join(", ");
}
