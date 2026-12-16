// 词库导入：把 chinese-meme-dict 的 data/memes.json.gz 转成本项目的 data/slang.json
// 用法：node scripts/import-slang.mjs <memes.json.gz 路径>
// 数据许可 CC BY 4.0，必须保留 meta.attribution 里的署名（工具返回和 README 里都会带上）。
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const srcPath = process.argv[2];
if (!srcPath) {
  console.error("用法: node scripts/import-slang.mjs <memes.json.gz>");
  process.exit(1);
}

// 读入并解压上游词库（上游一份词典约 1.1MB，解压后直接解析）
const raw = JSON.parse(gunzipSync(readFileSync(srcPath)).toString("utf8"));
if (!Array.isArray(raw.entries)) throw new Error("上游数据格式不对：缺少 entries 数组");

// 统一去空格、做 NFKC，避免同一个词因全角/半角被当成两条
const norm = (s) => String(s ?? "").normalize("NFKC").trim().toLowerCase();

// 同一词条可能重复出现，保留年份较新的那条；年份一样时保留释义更长的那条
const byWord = new Map();
for (const e of raw.entries) {
  const word = String(e.t ?? "").trim();
  if (!word) continue;
  const key = norm(word);
  const year = /^\d{4}$/.test(String(e.d ?? "")) ? Number(e.d) : null;
  const entry = {
    word,
    year,
    meaning: String(e.m ?? "").trim(),
    origin: String(e.o ?? "").trim(),
    tags: Array.isArray(e.tag) ? e.tag.map(String).filter(Boolean) : [],
  };
  const old = byWord.get(key);
  const newer = (year ?? 0) > (old?.year ?? 0);
  const sameYearLonger = (year ?? 0) === (old?.year ?? 0) && entry.meaning.length > (old?.meaning.length ?? 0);
  if (!old || newer || sameYearLonger) byWord.set(key, entry);
}

// 从新到旧：有年份的按年份倒序，没年份的排在最后（保持上游原始顺序）
const entries = [...byWord.values()].sort((a, b) => {
  if (a.year && b.year) return b.year - a.year;
  if (a.year && !b.year) return -1;
  if (!a.year && b.year) return 1;
  return 0;
});

const attribution = raw.attribution?.required_notice ?? "chinese-meme-dict — CC BY 4.0";
const source = raw.attribution?.source ?? "https://github.com/re-skylar/chinese-meme-dict";

// 输出 JSON：元信息 + 词条；每行一条，方便 git diff 和人工抽查
const payload = {
  meta: {
    attribution,
    source,
    license: "CC BY 4.0",
    note: "词条与释义来自 chinese-meme-dict，释义由上游用 AI 撰写；本项目只做筛选、排序与头部词条的人工精修。",
    count: entries.length,
    generatedBy: "scripts/import-slang.mjs",
  },
  entries,
};
const lines = ["{", `  "meta": ${JSON.stringify(payload.meta)},`, '  "entries": [', entries.map((e, i) => "    " + JSON.stringify(e) + (i === entries.length - 1 ? "" : ",")).join("\n"), "  ]", "}"];

mkdirSync(resolve(root, "data"), { recursive: true });
writeFileSync(resolve(root, "data/slang.json"), lines.join("\n"), "utf8");

// 打印统计，方便确认导入结果
const byYear = {};
for (const e of entries) byYear[e.year ?? "无年份"] = (byYear[e.year ?? "无年份"] ?? 0) + 1;
console.log(`导入完成：${entries.length} 条（上游 ${raw.entries.length} 条，去重 ${raw.entries.length - entries.length} 条）`);
console.log("年份分布：", Object.entries(byYear).sort((a, b) => String(b[0]).localeCompare(String(a[0]))).map(([y, n]) => `${y}:${n}`).join(" "));
console.log(`署名：${attribution}`);