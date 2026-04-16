import { JobType } from "@prisma/client";

export type JobInput =
  | { type: typeof JobType.TRY_ON; outfitId: string; candidateCount?: number }
  | { type: typeof JobType.SCRIPT; projectId: string; selectedTryOnAssetId: string }
  | { type: typeof JobType.VIDEO_CLIP; scriptId: string; shotIndex: number }
  | { type: typeof JobType.MERGE_VIDEO; scriptId: string; clipIds?: string[] }
  | { type: typeof JobType.EXPORT; finalVideoId: string; exportKind: string };
