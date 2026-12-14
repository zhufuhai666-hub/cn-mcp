#!/usr/bin/env node
// cn-mcp 服务入口：通过 stdio 提供一组中文场景常用的 MCP 工具
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { weather, weatherSchema } from "./tools/weather.js";
import { exchangeRate, exchangeSchema } from "./tools/exchange.js";
import { ipLocation, ipSchema } from "./tools/ip.js";
import { holiday, holidaySchema } from "./tools/holiday.js";
import { poetry, poetrySchema } from "./tools/poetry.js";

const VERSION = "0.1.0";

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
  description: "cn-mcp 提供中文场景常用的工具：天气、汇率、IP 归属地、节假日、诗词。",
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
  "poetry",
  {
    title: "今日诗词",
    description: "随机返回一句中国古诗词及出处，适合每日一句、文案灵感或写作素材。数据来自今日诗词 API。",
    inputSchema: poetrySchema,
  },
  async () => runTool(() => poetry()),
);

// 用 stdio 传输启动服务，Claude Desktop / Cursor 等本地客户端都是这种方式
const transport = new StdioServerTransport();
await server.connect(transport);
console.error(`[cn-mcp] 服务已启动 v${VERSION}（stdio），共注册 5 个工具`);
