import { Prisma } from "@prisma/client";
import crypto from "node:crypto";
import { prisma } from "@/lib/prisma";
import { env } from "@/lib/config/env";
import { ApiError } from "@/lib/validation/request";
import { jsonError, jsonOk } from "@/lib/validation/response";

function isValidSignature(body: string, signature: string | null) {
  if (!signature) {
    return false;
  }

  const expected = crypto.createHmac("sha256", env.webhookSecret).update(body).digest("hex");
  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
}

export async function POST(request: Request, context: { params: Promise<{ provider: string }> }) {
  try {
    const { provider } = await context.params;
    const rawBody = await request.text();
    const signature = request.headers.get("x-fashion-video-signature");

    if (!isValidSignature(rawBody, signature)) {
      throw new ApiError("Invalid webhook signature.", 401);
    }

    const payload = JSON.parse(rawBody) as {
      externalJobId?: string;
      status?: string;
      responsePayload?: unknown;
    };

    const invocation = payload.externalJobId
      ? await prisma.providerInvocation.findFirst({
          where: { externalJobId: payload.externalJobId },
        })
      : null;

    if (invocation) {
      await prisma.providerInvocation.update({
        where: { id: invocation.id },
        data: {
          status: payload.status ?? invocation.status,
          responsePayload:
            payload.responsePayload && typeof payload.responsePayload === "object"
              ? (payload.responsePayload as Prisma.InputJsonObject)
              : undefined,
        },
      });
    }

    return jsonOk({ received: true, provider, invocationId: invocation?.id ?? null });
  } catch (error) {
    return jsonError(error);
  }
}
