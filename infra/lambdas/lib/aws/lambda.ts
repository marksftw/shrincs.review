// Lambda adapter for FunctionInvoker. JSON in, JSON out; a FunctionError from the target surfaces as FunctionError.
import { InvokeCommand, LambdaClient } from "@aws-sdk/client-lambda";
import { FunctionError, type FunctionInvoker } from "../ports.ts";
import type { SdkClient } from "./sdk.ts";

export class LambdaInvoker implements FunctionInvoker {
  constructor(private readonly client: SdkClient = new LambdaClient({})) {}

  async invoke<T = unknown>(functionName: string, payload: unknown): Promise<T> {
    const r = await this.client.send(new InvokeCommand({ FunctionName: functionName, InvocationType: "RequestResponse", Payload: Buffer.from(JSON.stringify(payload ?? {})) }));
    const text = r.Payload ? Buffer.from(r.Payload as Uint8Array).toString("utf8") : "";
    let body: unknown = undefined;
    if (text) {
      try {
        body = JSON.parse(text);
      } catch {
        body = undefined;
      }
    }
    if (r.FunctionError) {
      // The error payload is {errorType, errorMessage, trace}; keep only type and message.
      const e = (body ?? {}) as { errorType?: string; errorMessage?: string };
      throw new FunctionError(functionName, String(r.FunctionError), { errorType: e.errorType, errorMessage: e.errorMessage });
    }
    if (typeof r.StatusCode === "number" && (r.StatusCode < 200 || r.StatusCode >= 300)) throw new FunctionError(functionName, `status-${r.StatusCode}`, undefined);
    return body as T;
  }

  async invokeAsync(functionName: string, payload: unknown): Promise<void> {
    const r = await this.client.send(new InvokeCommand({ FunctionName: functionName, InvocationType: "Event", Payload: Buffer.from(JSON.stringify(payload ?? {})) }));
    if (typeof r.StatusCode === "number" && r.StatusCode !== 202) throw new FunctionError(functionName, `status-${r.StatusCode}`, undefined);
  }
}
