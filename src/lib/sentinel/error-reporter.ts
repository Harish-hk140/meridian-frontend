/**
 * Automatically reports ServiceErrors to the Sentinel backend.
 * The backend immediately creates an incident and starts the agent pipeline.
 *
 * Usage: call reportServiceError(err) whenever a ServiceError is caught.
 * Fire-and-forget — never throws, never blocks the UI.
 */
import { sentinelApi } from "./client";
import type { ServiceError } from "../catalog-service";

export async function reportServiceError(
  err: ServiceError,
  context: { page?: string; severity?: "low" | "medium" | "high" | "critical" } = {}
): Promise<void> {
  try {
    await sentinelApi.post("/api/errors/report", {
      service: err.service,
      message: err.message,
      page: context.page ?? window.location.pathname,
      severity: context.severity ?? "high",
    });
  } catch {
    // Backend may not be running — silently ignore
  }
}

/**
 * Wraps any async function that may throw a ServiceError.
 * Automatically reports to Sentinel and re-throws so the UI can handle it.
 */
export async function withSentinelReporting<T>(
  fn: () => Promise<T>,
  context?: { page?: string; severity?: "low" | "medium" | "high" | "critical" }
): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    if (err && typeof err === "object" && "service" in err) {
      // It's a ServiceError — report it and re-throw
      void reportServiceError(err as ServiceError, context);
    }
    throw err;
  }
}
