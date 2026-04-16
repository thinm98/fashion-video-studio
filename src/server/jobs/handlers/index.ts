import { JobType } from "@prisma/client";
import type { GenerationJob } from "@prisma/client";
import { handleExportJob } from "./export-job";
import { handleMergeVideoJob } from "./merge-video-job";
import { handleScriptJob } from "./script-job";
import { handleTryOnJob } from "./tryon-job";
import { handleVideoClipJob } from "./video-clip-job";

export async function handleJob(job: GenerationJob) {
  switch (job.type) {
    case JobType.TRY_ON:
      return handleTryOnJob(job);
    case JobType.SCRIPT:
      return handleScriptJob(job);
    case JobType.VIDEO_CLIP:
      return handleVideoClipJob(job);
    case JobType.MERGE_VIDEO:
      return handleMergeVideoJob(job);
    case JobType.EXPORT:
      return handleExportJob(job);
    default:
      throw new Error(`Unsupported job type: ${job.type}`);
  }
}
