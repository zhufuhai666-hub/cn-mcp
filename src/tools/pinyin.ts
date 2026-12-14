import { z } from "zod";
import { pinyin } from "pinyin-pro";

export const pinyinSchema = {
  text: z.string().min(1).max(500).describe("要转换的汉字文本，例如「重庆银行」"),
  tone: z.boolean().optional().describe("是否带声调，默认 true"),
};

// 汉字转拼音：返回带声调、无声调、首字母三种结果
export async function toPinyin(args: { text: string; tone?: boolean }): Promise<string> {
  const text = args.text.trim();
  const withTone = pinyin(text, { toneType: "symbol", nonZh: "consecutive" });
  const noTone = pinyin(text, { toneType: "none", nonZh: "consecutive" });
  const initials = pinyin(text, { pattern: "first", toneType: "none", nonZh: "removed" });

  const lines = [`原文：${text}`, ""];
  if (args.tone !== false) lines.push(`带声调：${withTone}`);
  lines.push(`不带声调：${noTone}`);
  lines.push(`首字母：${initials.replace(/\s+/g, "").toUpperCase()}`);
  lines.push("", "说明：多音字按常用读音处理，结果仅供参考。");
  return lines.join("\n");
}
