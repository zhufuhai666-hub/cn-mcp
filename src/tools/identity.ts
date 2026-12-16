// 身份证与手机号校验：纯本地规则，不联网也能查
// - 身份证：GB 11643 校验码、出生日期、性别、年龄、省市归属地
// - 手机号：格式、运营商、号段类型；归属地走 360 公开接口（可选）
import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { fetchJson } from "../http.js";
import { regionOf } from "../data/regions.js";

// ---------- 身份证 ----------

// 校验码权重与对应字符，GB 11643-1999
const WEIGHTS = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
const CHECK_CODES = "10X98765432";

function checksum17(body17: string): string {
  let sum = 0;
  for (let i = 0; i < 17; i++) sum += Number(body17[i]) * WEIGHTS[i];
  return CHECK_CODES[sum % 11];
}

/** 15 位旧证补成 18 位：插入 19，再补校验位 */
function expand15to18(id15: string): string {
  const body = `${id15.slice(0, 6)}19${id15.slice(6)}`;
  return body + checksum17(body);
}

function isRealDate(y: number, m: number, d: number): boolean {
  if (y < 1900 || y > 2100 || m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

function ageOn(birth: Date, now: Date): number {
  let age = now.getFullYear() - birth.getFullYear();
  const monthBefore = now.getMonth() < birth.getMonth();
  const dayBefore = now.getMonth() === birth.getMonth() && now.getDate() < birth.getDate();
  return monthBefore || dayBefore ? age - 1 : age;
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

/** 校验并解析身份证号；返回给人看的文本 */
export function checkIdCard(input: string): string {
  const raw = input.trim().replace(/\s+/g, "").toUpperCase();
  if (!raw) return "❌ 校验失败：身份证号为空";

  let id18: string;
  let convertedFrom15 = false;
  if (/^\d{15}$/.test(raw)) {
    id18 = expand15to18(raw);
    convertedFrom15 = true;
  } else if (/^\d{17}[\dX]$/.test(raw)) {
    id18 = raw;
  } else {
    return [
      "❌ 校验失败：格式不对",
      `   收到 ${raw.length} 个字符（${raw.length > 18 ? "太长" : "太短"}）`,
      "   身份证号应为 18 位（最后一位可以是 X），或 15 位旧证；不能带空格或全角字符",
    ].join("\n");
  }

  const body = id18.slice(0, 17);
  const expect = checksum17(body);
  if (id18[17] !== expect) {
    return [
      `❌ 校验失败：校验位不对（最后一位应为 ${expect}，实际是 ${id18[17]}）`,
      "   常见原因：输错一位数字，或者把 X 写成了小写/全角",
    ].join("\n");
  }

  const y = Number(id18.slice(6, 10));
  const m = Number(id18.slice(10, 12));
  const d = Number(id18.slice(12, 14));
  if (!isRealDate(y, m, d)) {
    return [
      `❌ 校验失败：出生日期 ${id18.slice(6, 14)} 不是真实存在的日期`,
      "   身份证里的生日是 8 位数字（YYYYMMDD），不存在 2 月 30 日这种日期",
    ].join("\n");
  }

  const birth = new Date(y, m - 1, d);
  const age = ageOn(birth, new Date());
  const gender = Number(id18[16]) % 2 === 1 ? "男" : "女";
  const region = regionOf(id18.slice(0, 6));

  const lines = [
    `✅ 校验通过：${id18}`,
    `   出生日期：${y}-${pad(m)}-${pad(d)}（${age} 周岁）`,
    `   性别：${gender}（顺序码 ${id18[14]}${id18[15]}${id18[16]}，第 17 位 ${id18[16]} 为${Number(id18[16]) % 2 === 1 ? "奇" : "偶"}数）`,
    `   归属地：${region}`,
    `   校验位：${id18[17]}`,
  ];
  if (convertedFrom15) {
    lines.splice(1, 0, `   类型：15 位旧证，已补全为 18 位（补全规则是插入 19）`);
  }
  if (region === "未知地区") {
    lines.push("   说明：归属地查不到，可能是港澳台或行政区划调整，不影响号码本身有效性");
  }
  return lines.join("\n");
}

// ---------- 手机号 ----------

type CarrierRange = readonly [carrier: string, from: number, to: number];

// 三大运营商 + 广电的号段；虚拟运营商、物联网卡、卫星电话单独判断
const CARRIER_RANGES: CarrierRange[] = [
  ["中国移动", 134, 139],
  ["中国移动", 147, 147],
  ["中国移动", 150, 152],
  ["中国移动", 157, 159],
  ["中国移动", 172, 172],
  ["中国移动", 178, 178],
  ["中国移动", 182, 184],
  ["中国移动", 187, 188],
  ["中国移动", 195, 195],
  ["中国移动", 197, 198],
  ["中国联通", 130, 132],
  ["中国联通", 145, 145],
  ["中国联通", 155, 156],
  ["中国联通", 166, 166],
  ["中国联通", 175, 176],
  ["中国联通", 185, 186],
  ["中国联通", 196, 196],
  ["中国电信", 133, 133],
  ["中国电信", 149, 149],
  ["中国电信", 153, 153],
  ["中国电信", 173, 173],
  ["中国电信", 177, 177],
  ["中国电信", 180, 181],
  ["中国电信", 189, 191],
  ["中国电信", 193, 193],
  ["中国电信", 199, 199],
  ["中国广电", 192, 192],
];

const MVNO_PREFIXES = new Set(["162", "165", "167", "170", "171"]); // 虚拟运营商
const IOT_PREFIXES = new Set(["140", "141", "144", "146", "148"]); // 物联网卡
const SATELLITE_PREFIX = "174"; // 卫星电话

function carrierOf(prefix3: string): { carrier: string; type: string } {
  if (SATELLITE_PREFIX === prefix3) return { carrier: "中国电信", type: "卫星电话号段" };
  if (MVNO_PREFIXES.has(prefix3)) {
    // 虚拟运营商借用基础运营商网络，具体是哪家看前 4 位；这里只给大类
    return { carrier: "虚拟运营商", type: "虚拟运营商号段（170/171/162/165/167）" };
  }
  if (IOT_PREFIXES.has(prefix3)) return { carrier: "物联网卡", type: "物联网号段（140/141/144/146/148）" };
  for (const [carrier, from, to] of CARRIER_RANGES) {
    const n = Number(prefix3);
    if (n >= from && n <= to) return { carrier, type: "普通手机号" };
  }
  return { carrier: "未知", type: "号段较新或不在常见号段表里" };
}

interface PhoneAreaResponse {
  code: number;
  data?: { province?: string; city?: string; sp?: string };
}

/** 在线查归属地；失败时返回 null，不抛错 */
async function lookupArea(number: string): Promise<string | null> {
  try {
    const res = await fetchJson<PhoneAreaResponse>(
      `https://cx.shouji.360.cn/phonearea.php?number=${encodeURIComponent(number)}`,
      { timeoutMs: 6000, retries: 0 }
    );
    if (res.code !== 0 || !res.data?.province) return null;
    const parts = [res.data.province, res.data.city].filter((x) => x && x !== res.data?.province);
    return parts.length > 1 ? `${parts[0]} ${parts[1]}` : String(res.data.province);
  } catch {
    return null;
  }
}

export async function checkPhone(input: string, lookup: boolean): Promise<string> {
  const number = input.trim().replace(/[\s-]/g, "");
  if (!/^1[3-9]\d{9}$/.test(number)) {
    return [
      "❌ 校验失败：不是合法的中国大陆手机号",
      `   收到 ${number.length} 位（应为 11 位，1 开头，第二位 3-9）`,
      "   常见错误：漏了一位、多了一位的空格/横线、写成座机号",
    ].join("\n");
  }

  const { carrier, type } = carrierOf(number.slice(0, 3));
  const lines = [`✅ 校验通过：${number}`, `   运营商：${carrier}`, `   号段类型：${type}`];

  if (lookup) {
    const area = await lookupArea(number);
    lines.push(area ? `   归属地：${area}（在线查询）` : "   归属地：在线查询失败（网络不可用或接口变动，不影响号码有效性）");
  } else {
    lines.push("   归属地：已跳过（lookup 设为 false）");
  }
  return lines.join("\n");
}

// ---------- 注册工具 ----------

export function registerIdentityTools(server: McpServer): void {
  server.registerTool(
    "id_card",
    {
      title: "身份证校验与解析",
      description:
        "校验中国大陆 18 位身份证号（GB 11643 校验码），并解析出生日期、性别、周岁年龄、省市归属地。" +
        "支持 15 位旧证自动补全。纯本地计算，不联网，不保存号码。",
      inputSchema: { id: z.string().describe("身份证号，18 位（最后一位可以是 X）或 15 位旧证") },
    },
    async ({ id }) => ({ content: [{ type: "text", text: checkIdCard(id) }] })
  );

  server.registerTool(
    "phone",
    {
      title: "手机号校验与归属地",
      description:
        "校验中国大陆 11 位手机号，识别运营商（移动/联通/电信/广电）、虚拟运营商、物联网号段、卫星电话，并可选查询归属地省市。" +
        "归属地查询会把号码发给 360 的公开接口；传 lookup=false 可完全离线。",
      inputSchema: {
        number: z.string().describe("手机号，11 位，可带空格或横线"),
        lookup: z.boolean().optional().describe("是否在线查归属地，默认 true；传 false 则完全离线"),
      },
    },
    async ({ number, lookup }) => ({
      content: [{ type: "text", text: await checkPhone(number, lookup !== false) }],
    })
  );
}
