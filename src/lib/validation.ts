import { z, type ZodType } from "zod";
import { ApiError } from "@/lib/api-response";

export async function parseJsonBody<T>(request: Request, schema: ZodType<T>): Promise<T> {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    throw new ApiError("INVALID_JSON", "Request body must be valid JSON.", 400);
  }

  const result = schema.safeParse(body);
  if (!result.success) {
    throw new ApiError("VALIDATION_ERROR", "Request validation failed.", 422, z.flattenError(result.error));
  }

  return result.data;
}
