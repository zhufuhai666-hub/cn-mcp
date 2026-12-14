import { z } from "zod";
import { fetchJson } from "../http.js";
import { cached } from "../cache.js";

interface HolidayEntry {
  holiday: boolean;
  name: string;
  wage: number;
  date: string;
}

interface HolidayResponse {
  code: number;
  holiday?: Record<string, HolidayEntry>;
}

const WEEK_CN = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];

export const holidaySchema = {
  year: z.number().int().min(2020).max(2035).optional().describe("年份，默认今年"),
  month: z.number().int().min(1).max(12).optional().describe("只看某个月，1-12"),
};

// 查询中国法定节假日与调休安排：哪天放假、哪天补班
export async function holiday(args: { year?: number; month?: number }): Promise<string> {
  const year = args.year ?? new Date().getFullYear();
  const data = await cached(`holiday:${year}`, 12 * 3600_000, () =>
    fetchJson<HolidayResponse>(`https://timor.tech/api/holiday/year/${year}`),
  );

  if (data.code !== 0 || !data.holiday) {
    throw new Error(`节假日接口返回异常（code=${data.code}），可能暂未收录 ${year} 年的数据`);
  }

  const entries = Object.values(data.holiday)
    .filter((e) => !args.month || Number(e.date.slice(5, 7)) === args.month)
    .sort((a, b) => a.date.localeCompare(b.date));

  if (!entries.length) throw new Error(`${year} 年${args.month ? ` ${args.month} 月` : ""}没有节假日记录`);

  const rest = entries.filter((e) => e.holiday);
  const work = entries.filter((e) => !e.holiday);
  const lines = [`🗓️ ${year} 年节假日安排${args.month ? `（${args.month} 月）` : ""}`, ""];

  lines.push(`放假（${rest.length} 天）：`);
  for (const e of rest) {
    const weekday = WEEK_CN[new Date(`${e.date}T00:00:00`).getDay()];
    const wage = e.wage === 3 ? "三倍工资" : e.wage === 2 ? "两倍工资" : "";
    lines.push(`  ${e.date} ${weekday}  ${e.name}${wage ? `（${wage}）` : ""}`);
  }

  if (work.length) {
    lines.push("", `调休上班（${work.length} 天）：`);
    for (const e of work) {
      const weekday = WEEK_CN[new Date(`${e.date}T00:00:00`).getDay()];
      lines.push(`  ${e.date} ${weekday}  ${e.name}`);
    }
  }

  lines.push("", "数据来源：timor.tech");
  return lines.join("\n");
}
