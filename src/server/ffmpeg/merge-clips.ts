export function buildMergeManifest(input: {
  scriptId: string;
  clipAssetIds: string[];
  durationMs: number;
}) {
  return Buffer.from(
    JSON.stringify(
      {
        renderer: "local-ffmpeg-stub",
        scriptId: input.scriptId,
        clipAssetIds: input.clipAssetIds,
        durationMs: input.durationMs,
        note: "Replace this stub with an ffmpeg concat pipeline when real video providers are connected.",
      },
      null,
      2,
    ),
  );
}
