export type ScriptShot = {
  duration_seconds: number;
  camera: string;
  movement: string;
  framing: string;
  action: string;
  environment: string;
  lighting: string;
  wardrobe_notes: string;
  prompt: string;
  negative_prompt: string;
};

export type VideoScript = {
  title: string;
  global_style: string;
  shots: ScriptShot[];
};

export const PROMPT_VERSION = "fashion-video-v1";

export function assertVideoScript(value: unknown): VideoScript {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("Script response must be an object.");
  }

  const script = value as Partial<VideoScript>;
  if (typeof script.title !== "string" || typeof script.global_style !== "string") {
    throw new Error("Script response is missing title or global_style.");
  }

  if (!Array.isArray(script.shots) || script.shots.length === 0) {
    throw new Error("Script response must include at least one shot.");
  }

  for (const shot of script.shots) {
    if (
      typeof shot.duration_seconds !== "number" ||
      typeof shot.camera !== "string" ||
      typeof shot.movement !== "string" ||
      typeof shot.framing !== "string" ||
      typeof shot.action !== "string" ||
      typeof shot.environment !== "string" ||
      typeof shot.lighting !== "string" ||
      typeof shot.wardrobe_notes !== "string" ||
      typeof shot.prompt !== "string" ||
      typeof shot.negative_prompt !== "string"
    ) {
      throw new Error("Every script shot must include the full shot schema.");
    }
  }

  return script as VideoScript;
}
