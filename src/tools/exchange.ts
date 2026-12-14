import { z } from "zod";
import { fetchJson } from "../http.js";
import { cached } from "../cache.js";

interface RatesResult {
  base: string;
  rates: Record<string, number>;
  updated?: string;
  source: string;
}

const DEFAULT_SYMBOLS = ["USD", "EUR", "JPY", "GBP", "HKD", "KRW", "AUD", "CAD", "SGD", "THB", "RUB"];

// 每个数据源单独限时 6 秒、不重试，保证工具整体响应不超过 10 秒
const PROVIDER_OPTIONS = { timeoutMs: 6_000, retries: 0 };

export const exchangeSchema = {
  base: z.string().length(3).optional().describe("基准货币三字母代码，默认 CNY（人民币）"),
  symbols: z
    .array(z.string().length(3))
    .max(20)
    .optional()
    .describe("要换算的目标货币代码列表，默认返回常用 11 种"),
};

// 数据源 1：exchangerate-api 免费版，币种最全（约 166 种）
async function fromExchangeRateApi(base: string): Promise<RatesResult> {
  const d = await fetchJson<{ base?: string; date?: string; rates?: Record<string, number> }>(
    `https://api.exchangerate-api.com/v4/latest/${encodeURIComponent(base)}`,
    PROVIDER_OPTIONS,
  );
  if (!d?.rates) throw new Error("返回数据缺少 rates 字段");
  return { base: d.base ?? base, rates: d.rates, updated: d.date, source: "exchangerate-api.com" };
}

// 数据源 2：frankfurter（欧洲央行参考汇率），覆盖约 30 种主要货币
async function fromFrankfurter(base: string): Promise<RatesResult> {
  const d = await fetchJson<{ base?: string; date?: string; rates?: Record<string, number> }>(
    `https://api.frankfurter.app/latest?from=${encodeURIComponent(base)}`,
    PROVIDER_OPTIONS,
  );
  if (!d?.rates) throw new Error("返回数据缺少 rates 字段");
  return {
    base: d.base ?? base,
    rates: { ...d.rates, [base]: 1 },
    updated: d.date,
    source: "frankfurter.app（欧洲央行）",
  };
}

// 数据源 3：currency-api（jsDelivr CDN 上的开源汇率数据，每日更新，含加密货币）
async function fromCurrencyApi(base: string): Promise<RatesResult> {
  const lower = base.toLowerCase();
  const d = await fetchJson<Record<string, unknown>>(
    `https://fastly.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/${encodeURIComponent(lower)}.json`,
    PROVIDER_OPTIONS,
  );
  const table = d?.[lower];
  if (!table || typeof table !== "object") throw new Error("返回数据缺少汇率表");
  const rates: Record<string, number> = {};
  for (const [code, value] of Object.entries(table as Record<string, unknown>)) {
    if (typeof value === "number") rates[code.toUpperCase()] = value;
  }
  return { base, rates, updated: typeof d.date === "string" ? d.date : undefined, source: "currency-api（开源数据）" };
}

// 三个数据源并发请求，谁先返回用谁，避免某个源被墙/超时拖慢整体
async function loadRates(base: string): Promise<RatesResult> {
  try {
    return await Promise.any([fromExchangeRateApi(base), fromFrankfurter(base), fromCurrencyApi(base)]);
  } catch (err) {
    const details = err instanceof AggregateError ? err.errors.map((e) => (e instanceof Error ? e.message : String(e))) : [];
    console.error(`[cn-mcp] 汇率数据源全部失败：${details.join(" | ")}`);
    throw new Error("所有汇率数据源暂时都不可用，请稍后再试");
  }
}

// 查询实时汇率，默认以人民币为基准
export async function exchangeRate(args: { base?: string; symbols?: string[] }): Promise<string> {
  const base = (args.base ?? "CNY").toUpperCase();
  const symbols = (args.symbols?.length ? args.symbols : DEFAULT_SYMBOLS).map((s) => s.toUpperCase());

  const data = await cached(`rates:${base}`, 60 * 60_000, () => loadRates(base));

  const missing = symbols.filter((s) => data.rates[s] == null);
  const lines = [`💱 基准货币：${base}`, `更新时间：${data.updated ?? "未知"}`, ""];

  for (const symbol of symbols) {
    const rate = data.rates[symbol];
    if (rate == null) continue;
    lines.push(`  1 ${base} = ${rate.toFixed(4)} ${symbol}    100 ${base} = ${(rate * 100).toFixed(2)} ${symbol}`);
  }

  if (missing.length) lines.push("", `⚠️ 该数据源未收录：${missing.join(", ")}`);
  lines.push("", `数据来源：${data.source}`);
  return lines.join("\n");
}