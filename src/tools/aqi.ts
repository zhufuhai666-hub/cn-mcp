import { z } from "zod";
import { fetchJson } from "../http.js";
import { cached } from "../cache.js";
import { geocode, formatPlace } from "../geo.js";

interface AirQualityResponse {
  current?: {
    us_aqi?: number;
    pm10?: number;
    pm2_5?: number;
    carbon_monoxide?: number;
    nitrogen_dioxide?: number;
    sulphur_dioxide?: number;
    ozone?: number;
  };
}

export const aqiSchema = {
  city: z.string().min(1).describe("城市名称，中英文均可，例如 北京、Shanghai"),
};

// 美国 AQI 分级（Open-Meteo 返回 us_aqi）
function aqiLevel(aqi: number): string {
  if (aqi <= 50) return "优";
  if (aqi <= 100) return "良";
  if (aqi <= 150) return "轻度污染";
  if (aqi <= 200) return "中度污染";
  if (aqi <= 300) return "重度污染";
  return "严重污染";
}

function fmt(value?: number): string {
  return value == null ? "—" : String(Math.round(value * 10) / 10);
}

// 查询城市实时空气质量与主要污染物浓度
export async function airQuality(args: { city: string }): Promise<string> {
  const place = await geocode(args.city);
  const data = await cached(`aqi:${place.latitude},${place.longitude}`, 30 * 60_000, () =>
    fetchJson<AirQualityResponse>(
      `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${place.latitude}&longitude=${place.longitude}` +
        `&current=us_aqi,pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone&timezone=auto`,
    ),
  );

  const current = data.current;
  if (!current || current.us_aqi == null) throw new Error("空气质量接口没有返回有效数据，请稍后再试");

  return [
    `📍 ${formatPlace(place)}`,
    "",
    `空气质量：AQI ${Math.round(current.us_aqi)}（${aqiLevel(current.us_aqi)}）`,
    "",
    `PM2.5：${fmt(current.pm2_5)} μg/m³`,
    `PM10：${fmt(current.pm10)} μg/m³`,
    `臭氧 O₃：${fmt(current.ozone)} μg/m³`,
    `二氧化氮 NO₂：${fmt(current.nitrogen_dioxide)} μg/m³`,
    `二氧化硫 SO₂：${fmt(current.sulphur_dioxide)} μg/m³`,
    `一氧化碳 CO：${fmt(current.carbon_monoxide)} μg/m³`,
    "",
    "说明：AQI 采用美国标准（US AQI），数据来自 Open-Meteo 空气质量 API。",
  ].join("\n");
}
