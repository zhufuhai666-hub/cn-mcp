#!/usr/bin/env node
// cn-mcp 服务入口：通过 stdio 提供一组中文场景常用的 MCP 工具
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createRequire } from "node:module";
import { weather, weatherSchema } from "./tools/weather.js";
import { airQuality, aqiSchema } from "./tools/aqi.js";
import { exchangeRate, exchangeSchema } from "./tools/exchange.js";
import { ipLocation, ipSchema } from "./tools/ip.js";
import { holiday, holidaySchema } from "./tools/holiday.js";
import { lunarDate, lunarSchema } from "./tools/lunar.js";
import { poetry, poetrySchema } from "./tools/poetry.js";
import { hitokoto, hitokotoSchema } from "./tools/hitokoto.js";
import { toPinyin, pinyinSchema } from "./tools/pinyin.js";
import { rmb, rmbSchema } from "./tools/rmb.js";
import { registerSlangTools } from "./tools/slang.js";
import { registerIdentityTools } from "./tools/identity.js";

// 版本号直接从 package.json 读取，发版只改一处，避免代码和包版本不一致
const require = createRequire(import.meta.url);
const { version: VERSION } = require("../../package.json") as { version: string };

// 统一包裹工具调用：异常转成 MCP 错误结果，单工具出错不影响整个服务
async function runTool(fn: () => Promise<string>) {
  try {
    return { content: [{ type: "text" as const, text: await fn() }] };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[cn-mcp] 工具执行失败：${message}`);
    return { isError: true, content: [{ type: "text" as const, text: `❌ ${message}` }] };
  }
}

const server = new McpServer({
  name: "cn-mcp",
  version: VERSION,
  description:
    "cn-mcp 提供中文场景常用的 14 个工具：天气、空气质量、汇率、IP 归属地、节假日、农历黄历、诗词、金句、拼音、人民币大写、网络热词速查与整句解释，以及身份证、手机号校验。",
});

server.registerTool(
  "weather",
  {
    title: "天气查询",
    description:
      "查询任意城市（中国城市直接写中文名）的实时天气和未来 1-7 天预报，包含温度、湿度、风速和降水概率。数据来自 Open-Meteo，无需 API Key。",
    inputSchema: weatherSchema,
  },
  async (args) => runTool(() => weather(args)),
);

server.registerTool(
  "air_quality",
  {
    title: "空气质量",
    description:
      "查询城市实时空气质量指数（AQI）与主要污染物浓度，包括 PM2.5、PM10、臭氧、二氧化氮等。数据来自 Open-Meteo，无需 API Key。",
    inputSchema: aqiSchema,
  },
  async (args) => runTool(() => airQuality(args)),
);

server.registerTool(
  "exchange_rate",
  {
    title: "汇率换算",
    description:
      "查询实时汇率，默认以人民币（CNY）为基准，返回常用货币的换算结果；内置三个数据源自动切换，无需 API Key。",
    inputSchema: exchangeSchema,
  },
  async (args) => runTool(() => exchangeRate(args)),
);

server.registerTool(
  "ip_location",
  {
    title: "IP 归属地",
    description: "查询 IPv4 / IPv6 地址的归属地，包含国家、省市、运营商和时区。数据来自 ip-api.com，免费额度每分钟 45 次。",
    inputSchema: ipSchema,
  },
  async (args) => runTool(() => ipLocation(args)),
);

server.registerTool(
  "holiday",
  {
    title: "节假日查询",
    description: "查询中国法定节假日与调休安排：哪天放假、放几天、哪天补班，可指定年份和月份。数据来自 timor.tech。",
    inputSchema: holidaySchema,
  },
  async (args) => runTool(() => holiday(args)),
);

server.registerTool(
  "lunar_date",
  {
    title: "农历黄历",
    description:
      "查询公历日期对应的农历日期、生肖、节气、节日和宜忌，例如 2026-12-15 → 丙午年冬月初七。本地计算，无需联网。",
    inputSchema: lunarSchema,
  },
  async (args) => runTool(() => lunarDate(args)),
);

server.registerTool(
  "poetry",
  {
    title: "今日诗词",
    description: "随机返回一句中国古诗词及出处，适合每日一句、文案灵感或写作素材。数据来自今日诗词 API。",
    inputSchema: poetrySchema,
  },
  async () => runTool(() => poetry()),
);

server.registerTool(
  "hitokoto",
  {
    title: "金句一言",
    description:
      "随机返回一句金句、名言或台词，可按类型筛选（文学、诗词、哲学、影视、网易云等）。数据来自一言（hitokoto.cn）。",
    inputSchema: hitokotoSchema,
  },
  async (args) => runTool(() => hitokoto(args)),
);

server.registerTool(
  "pinyin",
  {
    title: "汉字转拼音",
    description:
      "把汉字转换成拼音，返回带声调、无声调和首字母三种结果，多音字按常用读音处理。本地计算，无需联网。",
    inputSchema: pinyinSchema,
  },
  async (args) => runTool(() => toPinyin(args)),
);

server.registerTool(
  "rmb_uppercase",
  {
    title: "人民币大写",
    description:
      "把数字金额转换成中文大写，用于发票、收据、合同等场景，例如 1234.56 → 壹仟贰佰叁拾肆元伍角陆分。本地计算，无需联网。",
    inputSchema: rmbSchema,
  },
  async (args) => runTool(() => rmb(args)),
);

// 网络热词：10,800+ 条本地词库，查词和整句解释都不联网
registerSlangTools(server);

// 身份证 / 手机号：校验规则写在代码里，身份证全程离线
registerIdentityTools(server);

// 用 stdio 传输启动服务，Claude Desktop / Cursor 等本地客户端都是这种方式
const transport = new StdioServerTransport();
await server.connect(transport);
console.error(`[cn-mcp] 服务已启动 v${VERSION}（stdio），共注册 14 个工具`);
