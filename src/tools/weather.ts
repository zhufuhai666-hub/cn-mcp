import { z } from "zod";
import { fetchJson } from "../http.js";
import { cached } from "../cache.js";

// WMO 天气代码 → 中文描述（Open-Meteo 使用 WMO 标准）
const WMO_TEXT: Record<number, string> = {
  0: "晴", 1: "晴间多云", 2: "多云", 3: "阴",
  45: "雾", 48: "雾凇",
  51: "小毛毛雨", 53: "毛毛雨", 55: "大毛毛雨",
  56: "冻毛毛雨", 57: "强冻毛毛雨",
  61: "小雨", 63: "中雨", 65: "大雨",
  66: "冻雨", 67: "强冻雨",
  71: "小雪", 73: "中雪", 75: "大雪",
  77: "雪粒",
  80: "小阵雨", 81: "阵雨", 82: "强阵雨",
  85: "小阵雪", 86: "大阵雪",
  95: "雷暴", 96: "雷暴伴小冰雹", 99: "雷暴伴大冰雹",
};

const WEEK_CN = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];

interface GeoResponse {
  results?: Array<{
    name: string;
    latitude: number;
    longitude: number;
    country?: string;
    admin1?: string;
  }>;
}

interface ForecastResponse {
  current?: {
    temperature_2m: number;
    relative_humidity_2m: number;
    weather_code: number;
    wind_speed_10m: number;
  };
  daily?: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max?: Array<number | null>;
  };
}

export const weatherSchema = {
  city: z.string().min(1).describe("城市名称，中英文均可，例如 北京、杭州、Shanghai"),
  days: z.number().int().min(1).max(7).optional().describe("预报天数，1-7 天，默认 3 天"),
};

// 用 Open-Meteo 地理编码接口把城市名转成经纬度，结果缓存一天
async function geocode(city: string) {
  const geo = await cached(`geo:${city}`, 24 * 3600_000, () =>
    fetchJson<GeoResponse>(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=zh&format=json`,
    ),
  );
  const place = geo.results?.[0];
  if (!place) throw new Error(`没有找到城市「${city}」，换个常见写法试试，例如「北京」「上海」「杭州」`);
  return {
    name: place.name,
    latitude: place.latitude,
    longitude: place.longitude,
    country: place.country ?? "",
    admin1: place.admin1 ?? "",
  };
}

// 查询实时天气 + 未来几天预报
export async function weather(args: { city: string; days?: number }): Promise<string> {
  const days = args.days ?? 3;
  const place = await geocode(args.city);

  const forecast = await cached(`weather:${place.latitude},${place.longitude}:${days}`, 10 * 60_000, () =>
    fetchJson<ForecastResponse>(
      `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}` +
        `&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m` +
        `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max` +
        `&timezone=auto&forecast_days=${days}`,
    ),
  );

  const location = [place.country, place.admin1, place.name].filter(Boolean).join(" · ");
  const lines = [`📍 ${location}`, ""];

  const cur = forecast.current;
  if (cur) {
    lines.push(
      `当前：${WMO_TEXT[cur.weather_code] ?? `天气代码 ${cur.weather_code}`}，${Math.round(cur.temperature_2m)}°C，` +
        `湿度 ${cur.relative_humidity_2m}%，风速 ${cur.wind_speed_10m} km/h`,
    );
    lines.push("");
  }

  const daily = forecast.daily;
  if (daily?.time?.length) {
    lines.push(`未来 ${days} 天：`);
    daily.time.forEach((date, i) => {
      const weekday = WEEK_CN[new Date(`${date}T00:00:00`).getDay()];
      const desc = WMO_TEXT[daily.weather_code[i]] ?? `代码 ${daily.weather_code[i]}`;
      const pop = daily.precipitation_probability_max?.[i];
      const popText = pop == null ? "" : `，降水概率 ${pop}%`;
      lines.push(
        `  ${date.slice(5)} ${weekday}  ${desc}  ` +
          `${Math.round(daily.temperature_2m_min[i])}~${Math.round(daily.temperature_2m_max[i])}°C${popText}`,
      );
    });
  }

  lines.push("", "数据来源：Open-Meteo（https://open-meteo.com）");
  return lines.join("\n");
}
