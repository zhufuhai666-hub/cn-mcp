// 冒烟测试：以真实 MCP 客户端身份拉起编译后的服务，逐个调用工具并检查返回
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

interface Call {
  name: string;
  args: Record<string, unknown>;
}

const CALLS: Call[] = [
  { name: "weather", args: { city: "北京", days: 3 } },
  { name: "air_quality", args: { city: "上海" } },
  { name: "exchange_rate", args: { base: "CNY", symbols: ["USD", "JPY", "EUR"] } },
  { name: "ip_location", args: { ip: "8.8.8.8" } },
  { name: "holiday", args: { year: 2026 } },
  { name: "lunar_date", args: { date: "2026-12-15" } },
  { name: "poetry", args: {} },
  { name: "hitokoto", args: { category: "诗词" } },
  { name: "pinyin", args: { text: "重庆银行" } },
  { name: "rmb_uppercase", args: { amount: "1234.56" } },
  { name: "slang_lookup", args: { word: "爱你老己" } },
  { name: "slang_explain", args: { text: "今天精神下班了，紫薯精又甩锅" } },
  { name: "id_card", args: { id: "11010519491231002X" } },
  { name: "phone", args: { number: "13800138000", lookup: false } },
];

// 给单次调用加超时，避免某个接口卡住导致测试一直挂着
function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error(`${label} 超时 ${ms}ms`)), ms)),
  ]);
}

const transport = new StdioClientTransport({
  command: process.execPath,
  args: ["dist/src/index.js"],
  stderr: "inherit",
});

const client = new Client({ name: "cn-mcp-smoke", version: "0.0.1" });
await client.connect(transport);

const { tools } = await client.listTools();
console.log(`\n可用工具（${tools.length} 个）：${tools.map((t) => t.name).join(", ")}\n`);

let failed = 0;
for (const call of CALLS) {
  console.log(`===== ${call.name} ${JSON.stringify(call.args)} =====`);
  try {
    const res = await withTimeout(client.callTool({ name: call.name, arguments: call.args }), 20_000, call.name);
    const text = (res.content as Array<{ type: string; text?: string }>).map((c) => c.text ?? "").join("");
    console.log(text || "(空结果)");
    if (res.isError) {
      failed++;
      console.log("❌ 工具返回错误");
    }
  } catch (err) {
    failed++;
    console.log(`❌ ${err instanceof Error ? err.message : String(err)}`);
  }
  console.log("");
}

await client.close();
console.log(failed === 0 ? "✅ 全部工具调用成功" : `❌ 失败 ${failed} 个`);
process.exit(failed > 0 ? 1 : 0);
