# cn-mcp · 中文场景 MCP 工具集

[![npm](https://img.shields.io/npm/v/cn-mcp.svg)](https://www.npmjs.com/package/cn-mcp)
[![Node](https://img.shields.io/badge/node-%3E%3D18-green.svg)](https://nodejs.org)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

> 让 Claude、Cursor、Cherry Studio 等 AI 客户端一句话查天气、汇率、IP 归属地、法定节假日和古诗词。

## 为什么做这个

MCP（Model Context Protocol）生态里的工具以英文场景为主，中文用户的高频需求——**法定节假日与调休**、**人民币汇率**、**中文诗词**——缺少开箱即用的实现。cn-mcp 的目标是：

- **零配置**：全部使用免费公开数据源，不需要申请 API Key；
- **中文优先**：工具描述、返回内容、错误提示都是中文，模型和用户都容易理解；
- **一条命令**：`npx -y cn-mcp` 即可接入，不需要 clone 代码。

## 工具列表

| 工具 | 说明 | 数据源 | 需要 Key |
| --- | --- | --- | --- |
| `weather` | 实时天气 + 未来 1~7 天预报，中国城市直接写中文名 | [Open-Meteo](https://open-meteo.com) | 否 |
| `exchange_rate` | 实时汇率换算，默认人民币基准，三数据源自动切换 | exchangerate-api / 欧洲央行 / currency-api | 否 |
| `ip_location` | IPv4 / IPv6 归属地：国家、省市、运营商、时区 | [ip-api.com](https://ip-api.com) | 否 |
| `holiday` | 中国法定节假日与调休安排：哪天放假、哪天补班 | [timor.tech](https://timor.tech) | 否 |
| `poetry` | 随机一句中国古诗词及出处，接口不可用时本地兜底 | [今日诗词](https://www.jinrishici.com) | 否 |

## 快速开始

### 前提

- Node.js >= 18（`node -v` 检查）

### Claude Desktop

编辑配置文件（Windows：`%APPDATA%\Claude\claude_desktop_config.json`；macOS：`~/Library/Application Support/Claude/claude_desktop_config.json`）：

```json
{
  "mcpServers": {
    "cn-mcp": {
      "command": "npx",
      "args": ["-y", "cn-mcp"]
    }
  }
}
```

### Cursor

编辑 `~/.cursor/mcp.json`，内容同上。

### 其他 MCP 客户端

Cherry Studio、Cline、Continue 等客户端都支持「命令 + 参数」方式的 MCP 服务器，填入：

- 命令：`npx`
- 参数：`-y cn-mcp`

## 示例输出

```text
📍 中国 · 北京市 · 北京

当前：多云，-10°C，湿度 47%，风速 6.8 km/h

未来 3 天：
  12-15 周二  阴  -12~-3°C，降水概率 0%
  12-16 周三  阴  -10~-1°C，降水概率 0%
  12-17 周四  多云  -8~3°C，降水概率 0%
```

```text
💱 基准货币：CNY
更新时间：2026-12-13

  1 CNY = 0.1497 USD    100 CNY = 14.97 USD
  1 CNY = 24.1253 JPY    100 CNY = 2412.53 JPY
  1 CNY = 0.1388 EUR    100 CNY = 13.88 EUR
```

```text
🗓️ 2026 年节假日安排

放假（33 天）：
  2026-01-01 周四  元旦（三倍工资）
  ...
调休上班（6 天）：
  2026-01-04 周日  元旦后补班
  ...
```

## 本地开发

```bash
git clone https://github.com/<your-name>/cn-mcp.git
cd cn-mcp
npm install
npm run build
npm test        # 以真实 MCP 客户端身份调用全部工具，验证返回
```

调试单个工具：

```bash
npm run dev     # 用 tsx 直接运行，配合 MCP Inspector 使用
```

## 数据源与免责说明

- 天气：Open-Meteo，全球免费开放，无需 Key；
- 汇率：优先 exchangerate-api，失败自动切到欧洲央行（frankfurter）或开源 currency-api，汇率为**每日参考价**，不构成交易建议；
- IP 归属地：ip-api.com 免费版，限 **45 次/分钟**，仅支持 http；
- 节假日：timor.tech 公开接口，以国务院办公厅正式通知为准；
- 诗词：今日诗词 API，失败时使用内置诗句兜底。

## Roadmap

- [x] 5 个中文场景工具
- [ ] 补齐到 10 个工具（快递查询、名言、农历/黄历、微博热搜、单位换算……）
- [ ] 支持 Streamable HTTP 远程部署
- [ ] 配套 `mcp-doctor`：检查 MCP 服务器配置、性能与兼容性

## Contributing

欢迎提 Issue 和 PR。新工具请附带至少一个边界用例（参数错误 / 接口超时），保证单个数据源故障不影响整体服务。

## License

[MIT](LICENSE)

---

## English

**cn-mcp** is a collection of China-focused MCP tools for AI assistants: weather, exchange rates, IP geolocation, Chinese public holidays, and classical poetry. All tools use free public data sources and require no API keys.

```json
{
  "mcpServers": {
    "cn-mcp": { "command": "npx", "args": ["-y", "cn-mcp"] }
  }
}
```