// KMS adapter for Signer: RSASSA_PKCS1_V1_5_SHA_256 over a RAW message (the App key is imported, non-exportable;
// 03 §2.3 D "Where private keys live").
import { KMSClient, SignCommand } from "@aws-sdk/client-kms";
import type { Signer } from "../ports.ts";
import type { SdkClient } from "./sdk.ts";

/** KMS limit for MessageType RAW. */
export const KMS_RAW_MAX = 4096;

export class KmsSigner implements Signer {
  constructor(private readonly client: SdkClient = new KMSClient({})) {}

  async signRs256(keyId: string, message: Buffer): Promise<Buffer> {
    if (message.length > KMS_RAW_MAX) throw new Error(`kms: message of ${message.length} bytes exceeds the RAW limit`);
    const r = await this.client.send(new SignCommand({ KeyId: keyId, Message: message, MessageType: "RAW", SigningAlgorithm: "RSASSA_PKCS1_V1_5_SHA_256" }));
    if (!r.Signature) throw new Error("kms: empty signature");
    return Buffer.from(r.Signature as Uint8Array);
  }
}
