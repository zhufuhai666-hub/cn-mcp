import { fetchJson } from "../http.js";

interface JinrishiciResponse {
  status?: string;
  data?: {
    content: string;
    origin?: { title?: string; dynasty?: string; author?: string };
  };
}

// 接口不可用时的本地兜底诗句，保证工具始终有输出
const FALLBACK = [
  "「三更灯火五更鸡，正是男儿读书时。」—— 唐·颜真卿《劝学》",
  "「长风破浪会有时，直挂云帆济沧海。」—— 唐·李白《行路难》",
  "「海内存知己，天涯若比邻。」—— 唐·王勃《送杜少府之任蜀州》",
  "「千磨万击还坚劲，任尔东西南北风。」—— 清·郑燮《竹石》",
  "「纸上得来终觉浅，绝知此事要躬行。」—— 宋·陆游《冬夜读书示子聿》",
  "「会当凌绝顶，一览众山小。」—— 唐·杜甫《望岳》",
  "「问渠那得清如许？为有源头活水来。」—— 宋·朱熹《观书有感》",
];

export const poetrySchema = {};

// 随机返回一句中国古诗词及出处
export async function poetry(): Promise<string> {
  try {
    const data = await fetchJson<JinrishiciResponse>("https://v2.jinrishici.com/one.json");
    const poem = data.data;
    if (!poem?.content) throw new Error("接口没有返回诗句");
    const o = poem.origin ?? {};
    const origin = [o.dynasty, o.author].filter(Boolean).join("·");
    return `「${poem.content}」\n—— ${origin}${o.title ? `《${o.title}》` : ""}\n数据来源：今日诗词（jinrishici.com）`;
  } catch (err) {
    // 外部接口失败时用本地诗句兜底，并在末尾说明原因
    const pick = FALLBACK[Math.floor(Math.random() * FALLBACK.length)];
    const reason = err instanceof Error ? err.message : String(err);
    return `${pick}\n（今日诗词接口暂时不可用：${reason}，已使用本地诗句）`;
  }
}
