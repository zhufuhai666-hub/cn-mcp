// 词库加载层：词条在 data/slang.json（由 scripts/import-slang.mjs 从上游生成）
// 编译时用 tsc 的 resolveJsonModule 解析，运行时由 scripts/copy-data.mjs 复制到 dist/data
import raw from "../../data/slang.json" with { type: "json" };

export interface SlangEntry {
  word: string;
  year: number | null;
  meaning: string;
  origin: string;
  tags: string[];
}

interface SlangJson {
  meta: { attribution: string; source: string; license: string; count: number };
  entries: SlangEntry[];
}

// JSON 里的类型是宽泛的，这里断言成本项目自己的结构
const data = raw as unknown as SlangJson;

export const SLANG_ATTRIBUTION: string = data.meta.attribution;
export const SLANG_SOURCE: string = data.meta.source;
export const SLANG_COUNT: number = data.meta.count;
export const SLANG_ENTRIES: SlangEntry[] = data.entries;