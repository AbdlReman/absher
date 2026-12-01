import { NextResponse } from "next/server";

/** A failure whose message is safe to return to the client. */
export class ClientSafeError extends Error {
  status: number;

  constructor(message: string, status = 400, options?: { cause?: unknown }) {
    super(message, options);
    this.name = "ClientSafeError";
    this.status = status;
  }
}

/**
 * Log the full error for Workers Observability.
 * The response stays generic in production so secrets and stack traces are not returned.
 */
export function logServerError(context: string, err: unknown): void {
  if (err instanceof Error) {
    console.error(`${context} ${err.name}: ${err.message}`);
    if (err.stack) console.error(err.stack);
    if (err.cause !== undefined) {
      logServerError(`${context} cause:`, err.cause);
    }
    return;
  }

  console.error(`${context} ${String(err)}`);
}

export function isDuplicateKeyError(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code?: unknown }).code === 11000
  );
}

export function toErrorResponse(context: string, err: unknown) {
  logServerError(context, err);

  if (err instanceof ClientSafeError) {
    return NextResponse.json({ error: err.message }, { status: err.status });
  }

  const message =
    process.env.NODE_ENV !== "production" &&
    err instanceof Error &&
    err.message
      ? err.message
      : "Internal server error";

  return NextResponse.json({ error: message }, { status: 500 });
}
