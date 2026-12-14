// DynamoDB adapter for the budget/pass ledger (env BUDGET_TABLE; string keys `pk`, `sk`).
// Every LedgerOp becomes one TransactWriteItems element with a ConditionExpression, so DynamoDB enforces the limits
// server-side: concurrent or retried runs cannot overspend. Coded against the minimal shape of the AWS SDK v3
// low-level client (`@aws-sdk/client-dynamodb` TransactWriteItemsCommand / GetItemCommand); main.ts injects it.
import { impossible, type LedgerItem, type LedgerKey, type LedgerOp, type LedgerStore } from "./budget.ts";

export type AttributeValue = { S: string } | { N: string };
type AV = Record<string, AttributeValue>;

export interface TransactItem {
  Put?: { TableName: string; Item: AV; ConditionExpression: string };
  Update?: {
    TableName: string;
    Key: AV;
    UpdateExpression: string;
    ConditionExpression?: string;
    ExpressionAttributeNames: Record<string, string>;
    ExpressionAttributeValues: AV;
  };
}

export interface DynamoClient {
  transactWriteItems(input: { TransactItems: TransactItem[] }): Promise<unknown>;
  getItem(input: { TableName: string; Key: AV; ConsistentRead: boolean }): Promise<{ Item?: AV }>;
}

const av = (v: string | number): AttributeValue => (typeof v === "number" ? { N: String(v) } : { S: v });
const keyAv = (k: LedgerKey): AV => ({ pk: { S: k.pk }, sk: { S: k.sk } });

export function toTransactItem(table: string, op: LedgerOp): TransactItem {
  switch (op.op) {
    case "create": {
      const Item: AV = {};
      for (const [k, v] of Object.entries(op.item)) Item[k] = av(v);
      Object.assign(Item, keyAv(op.key));
      return { Put: { TableName: table, Item, ConditionExpression: "attribute_not_exists(pk)" } };
    }
    case "add": {
      const u: NonNullable<TransactItem["Update"]> = {
        TableName: table, Key: keyAv(op.key), UpdateExpression: "ADD #f :d",
        ExpressionAttributeNames: { "#f": op.field }, ExpressionAttributeValues: { ":d": av(op.delta) },
      };
      if (op.limit !== undefined) {
        u.ConditionExpression = "attribute_not_exists(#f) OR #f <= :lim";
        u.ExpressionAttributeValues[":lim"] = av(op.limit - op.delta);
      }
      return { Update: u };
    }
    case "transition": {
      const names: Record<string, string> = { "#c": op.field };
      const values: AV = { ":from": av(op.from) };
      const sets: string[] = [];
      Object.entries(op.set).forEach(([k, v], i) => {
        names[`#s${i}`] = k;
        values[`:s${i}`] = av(v);
        sets.push(`#s${i} = :s${i}`);
      });
      return { Update: { TableName: table, Key: keyAv(op.key), UpdateExpression: `SET ${sets.join(", ")}`, ConditionExpression: "attribute_exists(pk) AND #c = :from", ExpressionAttributeNames: names, ExpressionAttributeValues: values } };
    }
    case "advance":
      return {
        Update: {
          TableName: table, Key: keyAv(op.key), UpdateExpression: "SET #f = :v", ConditionExpression: "attribute_not_exists(#f) OR #f <= :na",
          ExpressionAttributeNames: { "#f": op.field }, ExpressionAttributeValues: { ":v": av(op.value), ":na": av(op.notAfter) },
        },
      };
  }
}

/** Condition failures and transaction conflicts mean "not applied": the guard re-reads and decides. */
function notApplied(e: unknown): boolean {
  const name = (e as { name?: string })?.name;
  return name === "TransactionCanceledException" || name === "ConditionalCheckFailedException" || name === "TransactionConflictException";
}

export class DynamoLedgerStore implements LedgerStore {
  constructor(private readonly client: DynamoClient, private readonly table: string) {}

  async transact(ops: LedgerOp[]): Promise<boolean> {
    if (ops.some(impossible)) return false;
    try {
      await this.client.transactWriteItems({ TransactItems: ops.map((o) => toTransactItem(this.table, o)) });
      return true;
    } catch (e) {
      if (notApplied(e)) return false;
      throw e;
    }
  }

  async get(key: LedgerKey): Promise<LedgerItem | undefined> {
    const r = await this.client.getItem({ TableName: this.table, Key: keyAv(key), ConsistentRead: true });
    if (!r.Item) return undefined;
    const out: LedgerItem = {};
    for (const [k, v] of Object.entries(r.Item)) out[k] = "N" in v ? Number(v.N) : v.S;
    return out;
  }
}
