import { jsonError, jsonOk } from "@/lib/validation/response";
import { jobService } from "@/server/services/job-service";

export async function POST(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const job = await jobService.cancel(id);
    return jsonOk({ job });
  } catch (error) {
    return jsonError(error);
  }
}
