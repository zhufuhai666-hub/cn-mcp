// 城市名 → 经纬度的公共逻辑，天气和空气质量工具共用
import { fetchJson } from "./http.js";
import { cached } from "./cache.js";

interface GeoResponse {
  results?: Array<{
    name: string;
    latitude: number;
    longitude: number;
    country?: string;
    admin1?: string;
  }>;
}

export interface Place {
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  admin1: string;
}

// 用 Open-Meteo 地理编码接口把城市名转成经纬度，结果缓存一天
export async function geocode(city: string): Promise<Place> {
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

// 拼成「国家 · 省 · 城市」的展示文本
export function formatPlace(place: Place): string {
  return [place.country, place.admin1, place.name].filter(Boolean).join(" · ");
}
