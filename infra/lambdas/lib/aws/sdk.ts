// Shared bits for the AWS SDK v3 adapters. Each adapter takes any `{ send(command) }` so tests inject a fake client.

/** The one method of an AWS SDK v3 client the adapters use. */
export interface SdkClient {
  send(command: any): Promise<any>;
}

/** HTTP status of an SDK service exception, if any. */
export function httpStatus(e: unknown): number | undefined {
  const m = (e as { $metadata?: { httpStatusCode?: number } } | null)?.$metadata;
  return typeof m?.httpStatusCode === "number" ? m.httpStatusCode : undefined;
}

/** Command class name and input of a command object (for fakes and tests). */
export function describeCommand(cmd: unknown): { name: string; input: Record<string, unknown> } {
  const c = cmd as { constructor: { name: string }; input?: Record<string, unknown> };
  return { name: c.constructor.name, input: c.input ?? {} };
}
