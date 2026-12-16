// 网络热词工具：slang_lookup 单词速查、slang_explain 整句解释
// 词库来自 chinese-meme-dict（CC BY 4.0），头部词条叠加人工精修层（curated.ts）
import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { CURATED } from "../data/curated.js";
import { EXTRA_ATTRIBUTION, EXTRA_CURATED, EXTRA_ENTRIES } from "../data/extras.js";
import { SLANG_ATTRIBUTION, SLANG_SOURCE, SLANG_ENTRIES, type SlangEntry } from "../data/slang.js";

// 归一化：全角转半角、去首尾空格、转小写，保证「DeepSeek一下」和「deepseek一下」能对上
const norm = (s: string): string => s.normalize("NFKC").trim().toLowerCase();

// 人工补充词条排在前面：同一词以上人工精修版为准，其余交给上游词库
const ALL_ENTRIES = [...EXTRA_ENTRIES, ...SLANG_ENTRIES];

const INDEX = new Map<string, SlangEntry>();
for (const entry of ALL_ENTRIES) {
  const key = norm(entry.word);
  if (!INDEX.has(key)) INDEX.set(key, entry);
}

// 按词长倒序，整句解释时优先匹配更长的词（比如先认「精神下班」再认「下班」）
const SORTED = [...ALL_ENTRIES].sort((a, b) => b.word.length - a.word.length);

const FOOTER = `\n\n（词条来源：${SLANG_ATTRIBUTION} · ${SLANG_SOURCE}；${EXTRA_ATTRIBUTION}）`;

// 把一个词条排成给人看的文本；精修过的词条会多出情感、风险、英译和例句
function describe(entry: SlangEntry, maxMeaning = 0): string {
  const lines: string[] = [`**${entry.word}**${entry.year ? `（${entry.year} 年）` : ""}`];
  const extra = EXTRA_CURATED[norm(entry.word)] ?? CURATED[norm(entry.word)];
  if (extra) {
    lines.push(`情感色彩：${extra.emotion}　冒犯风险：${extra.risk}`);
    lines.push(`英文翻译建议：${extra.en}`);
    if (extra.example) lines.push(`用法例句：${extra.example}`);
  }
  const meaning = maxMeaning > 0 && entry.meaning.length > maxMeaning ? entry.meaning.slice(0, maxMeaning) + "…" : entry.meaning;
  lines.push(`释义：${meaning}`);
  if (entry.origin) lines.push(`出处：${entry.origin}`);
  if (entry.tags.length) lines.push(`标签：${entry.tags.join("、")}`);
  return lines.join("\n");
}

export interface LookupResult {
  found: boolean;
  text: string;
}

// 单词查询：先精确匹配；查不到再给包含关系的相近词，避免用户卡在「这个词到底有没有」
export function lookupSlang(word: string, limit = 5): LookupResult {
  const query = norm(word);
  if (!query) return { found: false, text: "请提供要查的词。" };

  const exact = INDEX.get(query);
  if (exact) return { found: true, text: describe(exact) + FOOTER };

  const hits = ALL_ENTRIES
    .filter((entry) => {
      const w = norm(entry.word);
      return w.includes(query) || query.includes(w);
    })
    .sort((a, b) => a.word.length - b.word.length || (b.year ?? 0) - (a.year ?? 0))
    .slice(0, limit);

  if (hits.length === 0) {
    return {
      found: false,
      text: `词库里没有「${word}」。可能是刚出现的新梗，或者写法不同；换个说法再查，或用 slang_explain 直接解释整句话。`,
    };
  }

  const lines = hits.map((entry) => {
    const meaning = entry.meaning.length > 90 ? entry.meaning.slice(0, 90) + "…" : entry.meaning;
    return `- **${entry.word}**${entry.year ? `（${entry.year}）` : ""}：${meaning}`;
  });
  return { found: false, text: `没有完全匹配，找到 ${hits.length} 个相近词条：\n${lines.join("\n")}${FOOTER}` };
}

export interface SlangHit {
  word: string;
  year: number | null;
  meaning: string;
}

// 整句解释：从左到右扫一遍，按最长匹配认出句子里的词条（不重叠），按年份从新到旧返回
export function explainSlang(text: string, limit = 20): SlangHit[] {
  const hits = new Map<string, SlangEntry>();
  let i = 0;
  while (i < text.length) {
    const hit = SORTED.find((entry) => entry.word.length >= 2 && text.startsWith(entry.word, i));
    if (hit) {
      hits.set(norm(hit.word), hit);
      i += hit.word.length;
    } else {
      i += 1;
    }
  }
  return [...hits.values()]
    .sort((a, b) => (b.year ?? 0) - (a.year ?? 0))
    .slice(0, limit)
    .map((entry) => ({ word: entry.word, year: entry.year, meaning: entry.meaning }));
}

export function registerSlangTools(server: McpServer): void {
  server.registerTool(
    "slang_lookup",
    {
      title: "中国网络热词速查",
      description:
        "查一个中文网络热词、梗或网络缩写：释义、出处、情感色彩、冒犯风险和英文翻译建议。看到不认识的梗、刷到看不懂的评论、或外国朋友问“这是什么意思”时调用。查不到时会返回相近词条。词库 10,800+ 条，含 2026 年人工补充的 22 个热梗。",
      inputSchema: {
        word: z.string().min(1).describe("要查的词，比如：爱你老己、紫薯精、夯爆了"),
      },
    },
    async ({ word }) => {
      const result = lookupSlang(word);
      return { content: [{ type: "text", text: result.text }] };
    },
  );

  server.registerTool(
    "slang_explain",
    {
      title: "整句热词解释",
      description:
        "给一段中文（评论、弹幕、聊天记录、文章片段），找出里面用到的网络热词并逐个解释，适合整句话看不懂时使用。",
      inputSchema: {
        text: z.string().min(1).describe("要解释的中文句子或段落，最长建议 2000 字"),
      },
    },
    async ({ text }) => {
      const hits = explainSlang(text);
      if (hits.length === 0) {
        return {
          content: [
            {
              type: "text",
              text: "这句话里没有认出名录里的网络热词。可能都是常规表达，也可能是刚出现、还没收录的新梗；可以用 slang_lookup 单独试某个词。",
            },
          ],
        };
      }
      const blocks = hits.map((hit) => {
        const extra = EXTRA_CURATED[norm(hit.word)] ?? CURATED[norm(hit.word)];
        const lines = [`**${hit.word}**${hit.year ? `（${hit.year} 年）` : ""}`];
        if (extra) lines.push(`情感色彩：${extra.emotion}　冒犯风险：${extra.risk}　英译建议：${extra.en}`);
        const meaning = hit.meaning.length > 140 ? hit.meaning.slice(0, 140) + "…" : hit.meaning;
        lines.push(`释义：${meaning}`);
        return lines.join("\n");
      });
      return {
        content: [
          {
            type: "text",
            text: `这段话里认出 ${hits.length} 个词库词条：\n\n${blocks.join("\n\n")}${FOOTER}`,
          },
        ],
      };
    },
  );
}