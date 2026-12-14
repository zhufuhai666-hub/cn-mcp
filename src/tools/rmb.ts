import { z } from "zod";

const DIGITS = ["零", "壹", "贰", "叁", "肆", "伍", "陆", "柒", "捌", "玖"];
const UNITS4 = ["", "拾", "佰", "仟"];
const GROUPS = ["", "万", "亿", "万亿"];

// 把 0~9999 的千位以内数字转成大写，含组内“零”的处理
function groupToChinese(group: number): string {
  const padded = String(group).padStart(4, "0");
  let out = "";
  let zeroPending = false;
  for (let i = 0; i < 4; i++) {
    const digit = Number(padded[i]);
    if (digit === 0) {
      if (out) zeroPending = true;
      continue;
    }
    if (zeroPending) {
      out += "零";
      zeroPending = false;
    }
    out += DIGITS[digit] + UNITS4[3 - i];
  }
  return out;
}

// 整数部分转大写，按“万 / 亿”分组处理，处理跨组的零
function integerToChinese(value: number): string {
  if (value === 0) return "零";
  const groups: number[] = [];
  let rest = value;
  while (rest > 0) {
    groups.push(rest % 10000);
    rest = Math.floor(rest / 10000);
  }

  let out = "";
  for (let i = groups.length - 1; i >= 0; i--) {
    const group = groups[i];
    if (group === 0) {
      // 整组为零时，若后面还有非零组且当前结果不以零结尾，补一个零
      const hasLower = groups.slice(0, i).some((g) => g > 0);
      if (hasLower && out && !out.endsWith("零")) out += "零";
      continue;
    }
    // 当前组不足千位且不是最高组时，前面需要补零（如 100001 → 壹拾万零壹）
    if (out && group < 1000 && i < groups.length - 1 && !out.endsWith("零")) out += "零";
    out += groupToChinese(group) + GROUPS[i];
  }
  return out;
}

// 人民币金额转中文大写，例如 1234.56 → 壹仟贰佰叁拾肆元伍角陆分
export function rmbUppercase(input: string | number): string {
  const cleaned = String(input).replace(/[,\s￥¥元]/g, "");
  if (!/^\d+(\.\d+)?$/.test(cleaned)) throw new Error(`金额格式不正确：${input}，请传数字，例如 1234.56`);

  const value = Number(cleaned);
  if (!Number.isFinite(value)) throw new Error(`金额格式不正确：${input}`);
  if (value >= 1e12) throw new Error("金额过大，暂时只支持 1 万亿元以内");

  const cents = Math.round(value * 100);
  const integer = Math.floor(cents / 100);
  const jiao = Math.floor((cents % 100) / 10);
  const fen = cents % 10;

  if (integer === 0 && jiao === 0 && fen === 0) return "零元整";

  let out = integer > 0 ? `${integerToChinese(integer)}元` : "";
  if (jiao > 0) out += `${DIGITS[jiao]}角`;
  if (fen > 0) {
    if (integer > 0 && jiao === 0) out += "零";
    out += `${DIGITS[fen]}分`;
  }
  if (jiao === 0 && fen === 0) out += "整";
  return out;
}

export const rmbSchema = {
  amount: z.union([z.string(), z.number()]).describe('金额，例如 1234.56 或 "888元"'),
};

export async function rmb(args: { amount: string | number }): Promise<string> {
  const text = rmbUppercase(args.amount);
  return [
    `小写：${args.amount}`,
    `大写：${text}`,
    "",
    "说明：按银行票据写法，支持到“万亿”，保留角分，本地计算无需联网。",
  ].join("\n");
}
