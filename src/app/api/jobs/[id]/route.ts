import { ApiError } from "@/lib/validation/request";
import { jsonError, jsonOk } from "@/lib/validation/response";
import { jobService } from "@/server/services/job-service";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const job = await jobService.get(id);
    if (!job) {
      throw new ApiError("Job not found.", 404);
    }

    return jsonOk({ job });
  } catch (error) {
    return jsonError(error);
  }
}
