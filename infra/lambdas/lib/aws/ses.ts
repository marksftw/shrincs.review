// SES (v1 API) adapter for MailSender: SendRawEmail, so the IAM policy can pin `ses:FromAddress` (ADR 5082).
import { SESClient, SendRawEmailCommand } from "@aws-sdk/client-ses";
import type { MailSender } from "../ports.ts";
import type { SdkClient } from "./sdk.ts";

export class SesMailSender implements MailSender {
  constructor(private readonly client: SdkClient = new SESClient({})) {}

  async sendRaw(m: { source: string; destinations: string[]; raw: Buffer }): Promise<string> {
    const r = await this.client.send(new SendRawEmailCommand({ Source: m.source, Destinations: m.destinations, RawMessage: { Data: m.raw } }));
    return String(r.MessageId ?? "");
  }
}
