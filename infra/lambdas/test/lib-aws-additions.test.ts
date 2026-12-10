// Additive lib adapters (ADR 5037): S3 streaming multipart upload and DynamoDB Scan, against fake SDK clients.
import { describe, expect, it } from "vitest";
import { DynamoTable, marshalItem } from "../lib/aws/dynamodb.ts";
import { MIN_PART_BYTES, S3ObjectStore } from "../lib/aws/s3.ts";
import { describeCommand, type SdkClient } from "../lib/aws/sdk.ts";
import { MemoryObjectStore, MemoryTable } from "../lib/fakes.ts";

function sdk(h: (name: string, input: Record<string, any>) => unknown): SdkClient & { seen: { name: string; input: Record<string, any> }[] } {
  const seen: { name: string; input: Record<string, any> }[] = [];
  return { seen, async send(cmd: unknown) { const d = describeCommand(cmd); seen.push(d); return h(d.name, d.input); } };
}

function stream(sizes: number[], failAfter?: number): ReadableStream<Uint8Array> {
  let i = 0;
  return new ReadableStream<Uint8Array>({
    pull(ctl) {
      if (failAfter !== undefined && i === failAfter) return ctl.error(new Error("boom"));
      if (i >= sizes.length) return ctl.close();
      ctl.enqueue(new Uint8Array(sizes[i++]!));
    },
  });
}

describe("S3ObjectStore.putStream", () => {
  it("uses one PutObject for small bodies", async () => {
    const c = sdk(() => ({}));
    expect(await new S3ObjectStore(c).putStream("b", "k", stream([10, 20]), { contentType: "application/gzip" })).toBe(30);
    expect(c.seen.map((s) => s.name)).toEqual(["PutObjectCommand"]);
    expect(c.seen[0]!.input).toMatchObject({ Bucket: "b", Key: "k", ContentType: "application/gzip" });
  });
  it("uploads parts of at least 5 MiB and completes the multipart upload", async () => {
    const c = sdk((name, i) => (name === "CreateMultipartUploadCommand" ? { UploadId: "u1" } : name === "UploadPartCommand" ? { ETag: `e${i.PartNumber}` } : {}));
    const total = await new S3ObjectStore(c).putStream("b", "k", stream([MIN_PART_BYTES, MIN_PART_BYTES, 7]), { partBytes: 1 });
    expect(total).toBe(2 * MIN_PART_BYTES + 7);
    expect(c.seen.map((s) => s.name)).toEqual(["CreateMultipartUploadCommand", "UploadPartCommand", "UploadPartCommand", "UploadPartCommand", "CompleteMultipartUploadCommand"]);
    expect(c.seen[4]!.input.MultipartUpload.Parts).toEqual([{ ETag: "e1", PartNumber: 1 }, { ETag: "e2", PartNumber: 2 }, { ETag: "e3", PartNumber: 3 }]);
  });
  it("aborts the multipart upload when the stream fails", async () => {
    const c = sdk((name) => (name === "CreateMultipartUploadCommand" ? { UploadId: "u1" } : { ETag: "e" }));
    await expect(new S3ObjectStore(c).putStream("b", "k", stream([MIN_PART_BYTES, 1], 1), { partBytes: 1 })).rejects.toThrow("boom");
    expect(c.seen.at(-1)).toMatchObject({ name: "AbortMultipartUploadCommand", input: { UploadId: "u1" } });
  });
  it("MemoryObjectStore.putStream stores the bytes", async () => {
    const m = new MemoryObjectStore();
    expect(await m.putStream("b", "k", stream([3, 4]))).toBe(7);
    expect((await m.get("b", "k"))?.length).toBe(7);
  });
});

describe("DynamoTable.scan", () => {
  it("follows LastEvaluatedKey and unmarshals items", async () => {
    const c = sdk((_n, i) => (i.ExclusiveStartKey ? { Items: [marshalItem({ job_id: "b", n: 2 })] } : { Items: [marshalItem({ job_id: "a", n: 1 })], LastEvaluatedKey: marshalItem({ job_id: "a" }) }));
    expect(await new DynamoTable(c).scan("jobs")).toEqual([{ job_id: "a", n: 1 }, { job_id: "b", n: 2 }]);
    expect(c.seen.map((s) => s.name)).toEqual(["ScanCommand", "ScanCommand"]);
  });
  it("MemoryTable.scan returns copies", async () => {
    const t = new MemoryTable({ jobs: ["job_id"] });
    await t.put("jobs", { job_id: "a" });
    const [x] = await t.scan("jobs");
    x!.job_id = "mutated";
    expect(await t.get("jobs", { job_id: "a" })).toEqual({ job_id: "a" });
  });
});
