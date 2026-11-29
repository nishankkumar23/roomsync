import { AuditOutcome } from "@prisma/client";
import { getPrisma } from "@/lib/prisma";

type AuditEvent = {
  actorId?: string;
  action: string;
  entityType: string;
  entityId?: string;
  outcome?: AuditOutcome;
  request?: Request;
  metadata?: Record<string, unknown>;
};

export async function writeAuditLog({
  actorId,
  action,
  entityType,
  entityId,
  outcome = AuditOutcome.SUCCESS,
  request,
  metadata,
}: AuditEvent) {
  const forwardedFor = request?.headers.get("x-forwarded-for");
  const ipAddress = forwardedFor?.split(",")[0]?.trim() ?? request?.headers.get("x-real-ip") ?? undefined;
  const requestId = request?.headers.get("x-request-id") ?? undefined;
  const userAgent = request?.headers.get("user-agent")?.slice(0, 512) ?? undefined;

  // Metadata is deliberately caller-provided and must exclude tokens, credentials,
  // password-equivalents, payment data, and raw personal document contents.
  const safeMetadata = metadata === undefined ? undefined : JSON.parse(JSON.stringify(metadata));

  await getPrisma().auditLog.create({
    data: {
      actorId,
      action,
      entityType,
      entityId,
      outcome,
      requestId,
      ipAddress,
      userAgent,
      ...(safeMetadata === undefined ? {} : { metadata: safeMetadata }),
    },
  });
}
