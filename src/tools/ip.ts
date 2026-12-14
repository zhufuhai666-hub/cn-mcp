import { z } from "zod";
import { fetchJson } from "../http.js";
import { cached } from "../cache.js";

interface IpApiResponse {
  status: "success" | "fail";
  message?: string;
  query: string;
  country?: string;
  regionName?: string;
  city?: string;
  isp?: string;
  org?: string;
  as?: string;
  timezone?: string;
}

export const ipSchema = {
  ip: z.string().min(3).describe("要查询的 IPv4 或 IPv6 地址，例如 8.8.8.8、114.114.114.114"),
};

// 查询 IP 归属地：国家、省市、运营商
// 注意：ip-api.com 免费版仅支持 http，且限制 45 次/分钟，所以加了 10 分钟缓存
export async function ipLocation(args: { ip: string }): Promise<string> {
  const ip = args.ip.trim();
  const data = await cached(`ip:${ip}`, 10 * 60_000, () =>
    fetchJson<IpApiResponse>(
      `http://ip-api.com/json/${encodeURIComponent(ip)}` +
        `?lang=zh-CN&fields=status,message,country,regionName,city,isp,org,as,query,timezone`,
    ),
  );

  if (data.status !== "success") {
    throw new Error(`查询失败：${data.message ?? "未知错误"}（免费接口限 45 次/分钟，稍后再试）`);
  }

  const location = [data.country, data.regionName, data.city].filter(Boolean).join(" · ");
  const lines = [
    `🌐 IP：${data.query}`,
    `归属地：${location || "未知"}`,
  ];
  if (data.isp) lines.push(`运营商：${data.isp}`);
  if (data.org && data.org !== data.isp) lines.push(`所属机构：${data.org}`);
  if (data.as) lines.push(`AS 号：${data.as}`);
  if (data.timezone) lines.push(`时区：${data.timezone}`);
  lines.push("", "数据来源：ip-api.com");
  return lines.join("\n");
}
