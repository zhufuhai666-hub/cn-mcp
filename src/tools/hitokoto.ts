import { z } from "zod";
import { fetchJson } from "../http.js";

interface HitokotoResponse {
  hitokoto: string;
  from?: string;
  from_who?: string | null;
}

// 中文分类 → 一言 API 的类型代码
const CATEGORY_CODE: Record<string, string> = {
  动画: "a", 漫画: "b", 游戏: "c", 文学: "d", 原创: "e", 网络: "f",
  影视: "h", 诗词: "i", 网易云: "j", 哲学: "k", 抖机灵: "l",
};

// 接口不可用时的本地兜底句子
const FALLBACK = [
  "「生活的理想，就是为了理想的生活。」—— 张闻天",
  "「路漫漫其修远兮，吾将上下而求索。」—— 屈原《离骚》",
  "「为中华之崛起而读书。」—— 周恩来",
];

export const hitokotoSchema = {
  category: z
    .enum(["动画", "漫画", "游戏", "文学", "原创", "网络", "影视", "诗词", "网易云", "哲学", "抖机灵"])
    .optional()
    .describe("句子类型，不填则随机"),
};

// 随机返回一句金句 / 名言 / 诗词
export async function hitokoto(args: { category?: string }): Promise<string> {
  const code = args.category ? CATEGORY_CODE[args.category] : undefined;
  const url = code ? `https://v1.hitokoto.cn/?c=${code}` : "https://v1.hitokoto.cn/";
  try {
    const data = await fetchJson<HitokotoResponse>(url, { timeoutMs: 6_000 });
    if (!data?.hitokoto) throw new Error("接口没有返回句子");
    const author = data.from_who ? `${data.from_who} ` : "";
    const from = data.from ? `《${data.from}》` : "";
    return `「${data.hitokoto}」\n—— ${author}${from || "佚名"}\n数据来源：一言（hitokoto.cn）`;
  } catch (err) {
    // 外部接口失败时用本地句子兜底，保证工具始终有输出
    const pick = FALLBACK[Math.floor(Math.random() * FALLBACK.length)];
    const reason = err instanceof Error ? err.message : String(err);
    return `${pick}\n（一言接口暂时不可用：${reason}，已使用本地句子）`;
  }
}
