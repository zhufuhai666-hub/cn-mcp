// 人工补充的热梗词条：来自抖音「十万个梗百科」（@ageng777）的视频整理
// 独立于每周同步的上游词库（data/slang.json），同步时不会被覆盖
import raw from "../../data/slang-extras.json" with { type: "json" };
import type { SlangEntry } from "./slang.js";

// JSON 里的字段名比较短（t/y/d/o/tag），这里转成本项目的 SlangEntry 结构
interface ExtraJsonEntry {
  t: string;
  y?: number;
  d: string;
  o?: string;
  tag?: string[];
  emotion?: string;
  risk?: string;
  en?: string;
  example?: string;
}

const data = raw as unknown as ExtraJsonEntry[];

export const EXTRA_ENTRIES: SlangEntry[] = data.map((entry) => ({
  word: entry.t,
  year: entry.y ?? null,
  meaning: entry.d,
  origin: entry.o ?? "抖音「十万个梗百科」（@ageng777）视频整理",
  tags: entry.tag ?? [],
}));

export interface ExtraCurated {
  emotion?: string;
  risk?: string;
  en?: string;
  example?: string;
}

// 与 curated.ts 同构：情感色彩、冒犯风险、英文翻译建议、例句
export const EXTRA_CURATED: Record<string, ExtraCurated> = Object.fromEntries(
  data.map((entry) => [
    entry.t,
    { emotion: entry.emotion, risk: entry.risk, en: entry.en, example: entry.example },
  ]),
);

export const EXTRA_ATTRIBUTION = "部分词条由抖音「十万个梗百科」（@ageng777）整理";