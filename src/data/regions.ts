// 行政区划小表：身份证前 2 位定省、前 4 位定市（数据由 scripts/import-regions.mjs 从国家统计局代码生成）
// 港澳台不在统计局表里，这里单独补上
import raw from "../../data/regions.json" with { type: "json" };

interface RegionData {
  note: string;
  source: string;
  provinces: Record<string, string>;
  cities: Record<string, string>;
}

const data = raw as unknown as RegionData;

const SPECIAL_PROVINCES: Record<string, string> = {
  "71": "台湾",
  "81": "香港",
  "82": "澳门",
};

/** 输入身份证前 6 位，返回「省 市」；查不到时返回未知地区而不是报错 */
export function regionOf(code6: string): string {
  const province = data.provinces[code6.slice(0, 2)] ?? SPECIAL_PROVINCES[code6.slice(0, 2)];
  if (!province) return "未知地区";
  const city = data.cities[code6.slice(0, 4)];
  if (!city || city === province) return province;
  return `${province} ${city}`;
}

export const REGION_SOURCE = data.source;