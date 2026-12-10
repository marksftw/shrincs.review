// S3 adapter for ObjectStore. Conditional create uses `If-None-Match: *` (03 §2.3 B/D).
import { DeleteObjectCommand, GetObjectCommand, ListObjectsV2Command, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import type { VersionedObjectStore } from "../ports.ts";
import { httpStatus, type SdkClient } from "./sdk.ts";

export class S3ObjectStore implements VersionedObjectStore {
  constructor(private readonly client: SdkClient = new S3Client({})) {}

  async get(bucket: string, key: string): Promise<Buffer | undefined> {
    try {
      const r = await this.client.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
      const body = r.Body as { transformToByteArray(): Promise<Uint8Array> } | undefined;
      return body ? Buffer.from(await body.transformToByteArray()) : Buffer.alloc(0);
    } catch (e) {
      if (httpStatus(e) === 404 || (e as Error).name === "NoSuchKey") return undefined;
      throw e;
    }
  }

  async put(bucket: string, key: string, body: string | Buffer, opts: { contentType?: string; cacheControl?: string } = {}): Promise<void> {
    await this.client.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: body, ContentType: opts.contentType, CacheControl: opts.cacheControl }));
  }

  async putIfAbsent(bucket: string, key: string, body: string | Buffer, opts: { contentType?: string } = {}): Promise<boolean> {
    try {
      await this.client.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: body, ContentType: opts.contentType, IfNoneMatch: "*" }));
      return true;
    } catch (e) {
      // 412 PreconditionFailed: exists. 409 ConditionalRequestConflict: a concurrent conditional put won the race.
      const s = httpStatus(e);
      if (s === 412 || s === 409 || (e as Error).name === "PreconditionFailed" || (e as Error).name === "ConditionalRequestConflict") return false;
      throw e;
    }
  }

  async getVersioned(bucket: string, key: string): Promise<{ body: Buffer; etag: string } | undefined> {
    try {
      const r = await this.client.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
      const body = r.Body as { transformToByteArray(): Promise<Uint8Array> } | undefined;
      if (typeof r.ETag !== "string" || !r.ETag) throw new Error(`s3: no ETag for ${key}`);
      return { body: body ? Buffer.from(await body.transformToByteArray()) : Buffer.alloc(0), etag: r.ETag };
    } catch (e) {
      if (httpStatus(e) === 404 || (e as Error).name === "NoSuchKey") return undefined;
      throw e;
    }
  }

  async putIfMatch(bucket: string, key: string, body: string | Buffer, etag: string, opts: { contentType?: string; cacheControl?: string } = {}): Promise<boolean> {
    try {
      await this.client.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: body, ContentType: opts.contentType, CacheControl: opts.cacheControl, IfMatch: etag }));
      return true;
    } catch (e) {
      const s = httpStatus(e);
      const n = (e as Error).name;
      if (s === 412 || s === 409 || s === 404 || n === "PreconditionFailed" || n === "ConditionalRequestConflict" || n === "NoSuchKey") return false;
      throw e;
    }
  }

  async delete(bucket: string, key: string): Promise<void> {
    await this.client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
  }

  async list(bucket: string, prefix: string, limit = 10_000): Promise<{ key: string; size: number; lastModified?: Date }[]> {
    const out: { key: string; size: number; lastModified?: Date }[] = [];
    let token: string | undefined;
    do {
      const r = await this.client.send(new ListObjectsV2Command({ Bucket: bucket, Prefix: prefix, ContinuationToken: token, MaxKeys: Math.min(1000, limit - out.length) }));
      for (const o of (r.Contents ?? []) as { Key?: string; Size?: number; LastModified?: Date }[]) {
        if (o.Key !== undefined) out.push({ key: o.Key, size: o.Size ?? 0, lastModified: o.LastModified });
      }
      token = r.IsTruncated ? (r.NextContinuationToken as string | undefined) : undefined;
    } while (token && out.length < limit);
    return out;
  }
}
