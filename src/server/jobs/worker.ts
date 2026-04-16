import { dbQueue } from "./queue";
import { handleJob } from "./handlers";
import { jobService } from "../services/job-service";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function runWorkerOnce() {
  const job = await dbQueue.claimNext();
  if (!job) {
    return false;
  }

  try {
    const output = await handleJob(job);
    await jobService.markSucceeded(job.id, output);
  } catch (error) {
    await jobService.markFailed(job.id, error);
  }

  return true;
}

export async function runWorkerLoop() {
  while (true) {
    const processed = await runWorkerOnce();
    if (!processed) {
      await sleep(2000);
    }
  }
}

if (process.argv[1]?.endsWith("worker.ts")) {
  runWorkerLoop().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
