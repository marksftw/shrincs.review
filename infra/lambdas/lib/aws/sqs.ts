// SQS adapter for Queue.
import { DeleteMessageBatchCommand, DeleteMessageCommand, ReceiveMessageCommand, SendMessageBatchCommand, SendMessageCommand, SQSClient } from "@aws-sdk/client-sqs";
import type { Queue, QueueMessage } from "../ports.ts";
import type { SdkClient } from "./sdk.ts";

const MAX_BATCH = 10;

export class SqsQueue implements Queue {
  constructor(private readonly client: SdkClient = new SQSClient({})) {}

  async send(url: string, body: string, opts: { delaySeconds?: number; groupId?: string; dedupId?: string } = {}): Promise<string> {
    const r = await this.client.send(new SendMessageCommand({
      QueueUrl: url, MessageBody: body, DelaySeconds: opts.delaySeconds, MessageGroupId: opts.groupId, MessageDeduplicationId: opts.dedupId,
    }));
    return String(r.MessageId ?? "");
  }

  async sendBatch(url: string, bodies: string[]): Promise<{ failed: number[] }> {
    const failed: number[] = [];
    for (let i = 0; i < bodies.length; i += MAX_BATCH) {
      const chunk = bodies.slice(i, i + MAX_BATCH);
      const r = await this.client.send(new SendMessageBatchCommand({ QueueUrl: url, Entries: chunk.map((b, j) => ({ Id: String(i + j), MessageBody: b })) }));
      for (const f of (r.Failed ?? []) as { Id?: string }[]) failed.push(Number(f.Id));
    }
    return { failed };
  }

  async receive(url: string, opts: { max?: number; waitSeconds?: number; visibilitySeconds?: number } = {}): Promise<QueueMessage[]> {
    const r = await this.client.send(new ReceiveMessageCommand({
      QueueUrl: url, MaxNumberOfMessages: Math.min(MAX_BATCH, Math.max(1, opts.max ?? 1)), WaitTimeSeconds: opts.waitSeconds ?? 0,
      VisibilityTimeout: opts.visibilitySeconds, MessageSystemAttributeNames: ["ApproximateReceiveCount", "SentTimestamp"],
    }));
    return ((r.Messages ?? []) as { MessageId?: string; ReceiptHandle?: string; Body?: string; Attributes?: Record<string, string> }[]).map((m) => ({
      id: m.MessageId ?? "", receiptHandle: m.ReceiptHandle ?? "", body: m.Body ?? "", attributes: m.Attributes,
    }));
  }

  async delete(url: string, receiptHandle: string): Promise<void> {
    await this.client.send(new DeleteMessageCommand({ QueueUrl: url, ReceiptHandle: receiptHandle }));
  }

  async deleteBatch(url: string, receiptHandles: string[]): Promise<{ failed: number[] }> {
    const failed: number[] = [];
    for (let i = 0; i < receiptHandles.length; i += MAX_BATCH) {
      const chunk = receiptHandles.slice(i, i + MAX_BATCH);
      const r = await this.client.send(new DeleteMessageBatchCommand({ QueueUrl: url, Entries: chunk.map((h, j) => ({ Id: String(i + j), ReceiptHandle: h })) }));
      for (const f of (r.Failed ?? []) as { Id?: string }[]) failed.push(Number(f.Id));
    }
    return { failed };
  }
}
