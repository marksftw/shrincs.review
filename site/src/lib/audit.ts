import type { SnapshotAuditEntry } from "@shrincs/checker";
import { snapshot } from "./data.ts";

export const AUDIT_PAGE_SIZE = 50;
export const auditEntries: SnapshotAuditEntry[] = [...snapshot.audit].sort((a, b) => b.seq - a.seq);
export const auditOps: string[] = [...new Set(auditEntries.map((a) => a.op))].sort();

export function pages<T>(list: T[], size = AUDIT_PAGE_SIZE): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out.length ? out : [[]];
}
