export type MediaProbe = {
  width?: number;
  height?: number;
  durationMs?: number;
};

export async function probeMedia(): Promise<MediaProbe> {
  return {};
}
