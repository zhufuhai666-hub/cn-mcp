import { z } from "zod";
import lunarPkg from "lunar-javascript";

// lunar-javascript 没有类型声明，这里只取用到的部分
const { Solar } = lunarPkg as unknown as {
  Solar: { fromYmd(year: number, month: number, day: number): { getLunar(): LunarLike } };
};

interface LunarLike {
  getYearInGanZhi(): string;
  getYearShengXiao(): string;
  getMonthInChinese(): string;
  getDayInChinese(): string;
  getJieQi(): string;
  getFestivals(): string[];
  getOtherFestivals(): string[];
  getDayYi(): string[];
  getDayJi(): string[];
}

const WEEK_CN = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];

export const lunarSchema = {
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "日期格式应为 YYYY-MM-DD")
    .optional()
    .describe("公历日期，格式 YYYY-MM-DD，默认今天"),
};

// 查询公历日期对应的农历、生肖、节气和宜忌
export async function lunarDate(args: { date?: string }): Promise<string> {
  const target = args.date ?? new Date().toISOString().slice(0, 10);
  const [year, month, day] = target.split("-").map(Number);

  let lunar: LunarLike;
  try {
    lunar = Solar.fromYmd(year, month, day).getLunar();
  } catch {
    throw new Error(`日期「${target}」无效，请检查年月日是否正确`);
  }

  const weekday = WEEK_CN[new Date(`${target}T00:00:00`).getDay()];
  const festivals = [...lunar.getFestivals(), ...lunar.getOtherFestivals()].filter(Boolean);
  const jieqi = lunar.getJieQi();
  const yi = lunar.getDayYi() ?? [];
  const ji = lunar.getDayJi() ?? [];

  const lines = [
    `公历：${target} ${weekday}`,
    `农历：${lunar.getYearInGanZhi()}年（${lunar.getYearShengXiao()}）${lunar.getMonthInChinese()}月${lunar.getDayInChinese()}`,
  ];
  if (jieqi) lines.push(`节气：${jieqi}`);
  if (festivals.length) lines.push(`节日：${festivals.join("、")}`);
  if (yi.length) lines.push(`宜：${yi.slice(0, 6).join("、")}`);
  if (ji.length) lines.push(`忌：${ji.slice(0, 6).join("、")}`);
  lines.push("", "数据来源：lunar-javascript（本地计算，无需联网）");
  return lines.join("\n");
}
