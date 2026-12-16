# cn-mcp · China data tools for AI assistants

[![npm](https://img.shields.io/npm/v/cn-mcp.svg)](https://www.npmjs.com/package/cn-mcp)
[![npm downloads](https://img.shields.io/npm/dm/cn-mcp.svg)](https://www.npmjs.com/package/cn-mcp)
[![GitHub stars](https://img.shields.io/github/stars/zhufuhai666-hub/cn-mcp.svg)](https://github.com/zhufuhai666-hub/cn-mcp/stargazers)
[![Node](https://img.shields.io/badge/node-%3E%3D18-green.svg)](https://nodejs.org)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Glama MCP server](https://glama.ai/mcp/servers/zhufuhai666-hub/cn-mcp/badges/score.svg)](https://glama.ai/mcp/servers/zhufuhai666-hub/cn-mcp)

China-specific data for any MCP client: **public holidays and make-up workdays, lunar calendar & almanac, RMB uppercase, pinyin, weather and air quality for Chinese cities, CNY exchange rates, IP geolocation, 10,800+ Chinese internet slang entries (plus 22 hand-curated 2026 memes), and offline ID card / phone number validation** — free public data, **no API keys, no sign-up**.

```json
{
  "mcpServers": {
    "cn-mcp": { "command": "npx", "args": ["-y", "cn-mcp"] }
  }
}
```

Works with Claude Desktop, Claude Code, Cursor, Cline, Continue, Cherry Studio and any client that speaks stdio MCP (Open WebUI via mcpo). Node.js >= 18.

## What you can ask

- "Is 2027-05-01 a holiday in China? Which weekends are make-up workdays?"
- "Convert 1234.56 CNY to USD, and give the amount in uppercase Chinese for a receipt."
- "What is the lunar date for 2026-12-15? Is it a good day to move house?"
- "Weather and air quality in Shanghai next week — write the answer in English."
- "What does 爱你老己 mean? Is it rude? How would you say it in English?"
- "Explain this comment: 今天精神下班了，紫薯精又甩锅"

## Tools

| Tool | Description | Key required |
| --- | --- | --- |
| `holiday` | China's statutory holidays and make-up workdays: which days are off, which weekends are worked | No |
| `lunar_date` | Gregorian → Chinese lunar date: zodiac, solar terms, festivals, auspicious / inauspicious activities (local) | No |
| `rmb_uppercase` | RMB amount → uppercase Chinese, e.g. 1234.56 → 壹仟贰佰叁拾肆元伍角陆分 (local) | No |
| `pinyin` | Chinese characters → pinyin with / without tones, initials (local) | No |
| `weather` | Current weather + 1–7 day forecast for any city, Chinese city names accepted | No |
| `air_quality` | AQI, PM2.5, PM10, ozone and other pollutants | No |
| `exchange_rate` | FX rates with CNY as the default base, three fallback providers | No |
| `ip_location` | IPv4 / IPv6 geolocation: country, province / city, ISP, timezone | No |
| `poetry` | Random classical Chinese poem with source, built-in fallback | No |
| `hitokoto` | Random quote / movie line / lyric, filterable by category | No |
| `slang_lookup` | Chinese internet slang lookup: meaning, origin, emotional tone, offense risk, English gloss (local, 10,800+ entries + 22 curated) | No |
| `slang_explain` | Scan a Chinese sentence and explain every slang term in it (local) | No |
| `id_card` | Validate a PRC ID number (GB 11643 checksum), extract birth date, gender, age and province / city (fully offline, nothing stored) | No |
| `phone` | Validate an 11-digit mobile number, identify carrier / MVNO / IoT range, optional province lookup (set `lookup: false` to stay offline) | No |

### Chinese internet slang

Chinese comments and chat logs are full of slang that general models translate too literally. `slang_lookup` returns the meaning, origin, emotional tone, offense risk and an English gloss for a single term; `slang_explain` scans a whole sentence and returns every entry it recognizes. Both run fully offline against a 10,800+ entry dictionary, topped up with 22 hand-curated 2026 memes.

```text
$ slang_lookup 爱你老己
**爱你老己**（2026 年）
情感色彩：亲昵、自嘲　冒犯风险：低
英文翻译建议：love yourself, but make it a meme
用法例句：别卷了，先爱一下老己。
释义：把"爱你自己"读成"爱你老己"，谐音里带点土味...
```

The dictionary comes from the [chinese-meme-dict](https://github.com/re-skylar/chinese-meme-dict) project (CC BY 4.0, by sky and 楠). Upstream meanings are drafted by its authors with AI; this project filters, orders and curates the head entries. If you redistribute the data, keep the attribution. The 22 hand-curated 2026 memes are curated from the 十万个梗百科 series by @ageng777.

### Chinese ID card & phone number

Forms and customer-support bots get Chinese ID numbers and mobile numbers daily. `id_card` checks the GB 11643 checksum, converts 15-digit legacy numbers, and extracts birth date, gender, age and province / city without sending anything anywhere. `phone` checks format, tells 中国移动 / 中国联通 / 中国电信 / 中国广电 apart, flags MVNO, IoT and satellite ranges, and can look up the province online.

```text
$ id_card 11010519491231002X
✅ 校验通过：11010519491231002X
   出生日期：1949-12-31（76 周岁）
   性别：女（顺序码 002，第 17 位 2 为偶数）
   归属地：北京
```

## Why another MCP server?

Most MCP servers are built for English-language workflows. China's data breaks generic tools in specific ways: public holidays move with annual State Council notices and include **make-up workdays**; dates map to a **lunar calendar** with solar terms and almanac rules; official amounts use **uppercase Chinese numerals**. cn-mcp packages that logic once, with Chinese and English descriptions, so any AI client can answer these questions without scraping Chinese government sites or guessing.

## Notes

- Data comes from free public APIs (Open-Meteo, ip-api, timor.tech, exchangerate-api / ECB / currency-api); availability follows the upstream service.
- Exchange rates are daily reference rates, not trading advice. The free ip-api tier is limited to 45 requests per minute.
- Everything that can be computed locally — lunar calendar, pinyin, RMB uppercase, the 10,800+ slang dictionary — works offline.
- `id_card` never leaves your machine and nothing is stored; `phone` sends the number to a public lookup service only when `lookup` is true (the default).
- If `npx -y cn-mcp` stalls in China, switch the registry first: `npm config set registry https://registry.npmmirror.com`.
- Listed in the official MCP Registry as `io.github.zhufuhai666-hub/cn-mcp` and on [Glama](https://glama.ai/mcp/servers/zhufuhai666-hub/cn-mcp).

## Development

```bash
git clone https://github.com/zhufuhai666-hub/cn-mcp.git
cd cn-mcp
npm install
npm run build
npm test        # smoke test (real MCP client, 14 tools) + RMB, slang, ID / phone unit tests
```

## License

[MIT](LICENSE)

---

# 中文文档

面向中文场景的 MCP 服务：开箱即用，无需额外 API Key。

天气、空气质量、汇率、IP 归属地、法定节假日、农历黄历、古诗词、金句、拼音、人民币大写、1 万条网络热词，再加身份证、手机号校验，14 个工具覆盖中文用户高频需求，`npx -y cn-mcp` 一条命令接入。

适配客户端：Claude Desktop、Claude Code、Cursor、Cherry Studio、Chatbox、Cline、Continue 等支持 stdio 的 MCP 客户端，Open WebUI 可经 mcpo 桥接。

![cn-mcp 演示：在 AI 客户端里查天气、节假日和人民币大写](docs/demo.gif)

> **依赖与风险说明**：天气、空气质量、汇率、IP 归属地、节假日、诗词、金句、手机号归属地依赖第三方免费公共接口，可用性随外部服务波动；农历、拼音、人民币大写、身份证校验为本地计算，断网也能用。本服务不收集、不存储任何用户数据。

## 为什么做这个

MCP（Model Context Protocol）生态里的工具以英文场景为主，中文用户的高频需求——**法定节假日与调休**、**农历黄历**、**人民币大写**、**汉字拼音**——缺少开箱即用的实现。cn-mcp 的目标是：

- **零配置**：全部使用免费公开数据源，不需要申请 API Key；
- **中文优先**：工具描述、返回内容、错误提示都是中文，模型和用户都容易理解；
- **一条命令**：`npx -y cn-mcp` 即可接入，不需要 clone 代码；
- **能本地算的就不联网**：拼音、农历、人民币大写都是本地计算，断网也能用。

## 工具列表（14 个）

| 工具 | 说明 | 数据源 | 需要 Key |
| --- | --- | --- | --- |
| `weather` | 实时天气 + 未来 1~7 天预报，中国城市直接写中文名 | [Open-Meteo](https://open-meteo.com) | 否 |
| `air_quality` | 实时空气质量 AQI 与 PM2.5、PM10、臭氧等浓度 | [Open-Meteo](https://open-meteo.com) | 否 |
| `exchange_rate` | 实时汇率换算，默认人民币基准，三数据源自动切换 | exchangerate-api / 欧洲央行 / currency-api | 否 |
| `ip_location` | IPv4 / IPv6 归属地：国家、省市、运营商、时区 | [ip-api.com](https://ip-api.com) | 否 |
| `holiday` | 中国法定节假日与调休安排：哪天放假、哪天补班 | [timor.tech](https://timor.tech) | 否 |
| `lunar_date` | 公历转农历：生肖、节气、节日、宜忌（本地计算） | lunar-javascript | 否 |
| `poetry` | 随机一句中国古诗词及出处，接口挂了本地兜底 | [今日诗词](https://www.jinrishici.com) | 否 |
| `hitokoto` | 随机金句 / 名言 / 台词，可按类型筛选 | [一言](https://hitokoto.cn) | 否 |
| `pinyin` | 汉字转拼音：带声调、无声调、首字母（本地计算） | pinyin-pro | 否 |
| `rmb_uppercase` | 人民币金额转中文大写，如 1234.56 → 壹仟贰佰叁拾肆元伍角陆分 | 本地计算 | 否 |
| `slang_lookup` | 网络热词速查：释义、出处、情感色彩、冒犯风险、英文翻译建议（本地 1 万+ 条，另含 2026 年人工补充 22 条） | 本地计算 | 否 |
| `slang_explain` | 整句解释：从一句话里找出所有热词并逐个说明（本地计算） | 本地计算 | 否 |
| `id_card` | 身份证校验与解析：GB 11643 校验位、出生日期、性别、周岁、省市（本地计算，不保存号码） | 本地计算 | 否 |
| `phone` | 手机号校验：运营商、虚拟运营商 / 物联网 / 卫星号段，可选查归属地（`lookup: false` 完全离线） | 本地规则 + 360 归属地接口 | 否 |

热词词条来自 [chinese-meme-dict](https://github.com/re-skylar/chinese-meme-dict)（CC BY 4.0，作者：sky（出力）、楠（出token））。释义由上游作者用 AI 撰写，本项目只做筛选、排序和头部词条的人工精修；再分发时请保留署名。2026 年的 22 个补充词条整理自抖音「十万个梗百科」（@ageng777）。

## 快速开始

### 前提

- Node.js >= 18（`node -v` 检查）
- 任何支持 MCP 的客户端，添加一个 stdio 服务即可：命令 `npx`，参数 `-y cn-mcp`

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

### 国内网络：下载慢或失败怎么办

`npx -y cn-mcp` 卡在下载、或报 `ETIMEDOUT` / `ECONNRESET`，通常是 npm 官方源连不上，换国内镜像再试：

```bash
npm config set registry https://registry.npmmirror.com
```

公司代理环境可先设置 `HTTPS_PROXY`；仍然不行就 `git clone` 仓库后 `npm install && npm run build`，把客户端里的命令改成 `node`、参数改成 `dist/src/index.js` 的绝对路径。

## 示例输出

```text
📍 中国 · 北京市 · 北京
当前：多云，-10°C，湿度 48%，风速 6.6 km/h
未来 3 天：
  12-15 周二  阴  -12~-3°C，降水概率 0%
  ...
```

```text
📍 中国 · 上海市 · 上海
空气质量：AQI 64（良）
PM2.5：25.3 μg/m³
PM10：30.6 μg/m³
```

```text
公历：2026-12-15 周二
农历：丙午年（马）冬月初七
宜：沐浴、冠笄、补垣、塞穴、裁衣、修造
忌：移徙、入宅、嫁娶、祈福、开光、掘井
```

```text
原文：重庆银行
带声调：chóng qìng yín háng
不带声调：chong qing yin hang
首字母：CQYH
```

```text
小写：1234.56
大写：壹仟贰佰叁拾肆元伍角陆分
```

```text
✅ 校验通过：11010519491231002X
   出生日期：1949-12-31（76 周岁）
   性别：女（顺序码 002，第 17 位 2 为偶数）
   归属地：北京
```

```text
✅ 校验通过：13800138000
   运营商：中国移动
   号段类型：普通手机号
   归属地：北京（在线查询）
```

```text
🗓️ 2026 年节假日安排
  放假（33 天）：2026-01-01 周四 元旦（三倍工资）…
  调休上班（6 天）：2026-01-04 周日 元旦后补班…
```

## 本地开发

```bash
git clone https://github.com/zhufuhai666-hub/cn-mcp.git
cd cn-mcp
npm install
npm run build
npm test        # 冒烟测试（真实 MCP 客户端调用 14 个工具）+ 人民币大写、热词、身份证 / 手机号单测
```

调试单个工具：

```bash
npm run dev     # 用 tsx 直接运行，配合 MCP Inspector 使用
```

## 数据源与免责说明

- 天气 / 空气质量：Open-Meteo，全球免费开放，无需 Key；
- 汇率：优先 exchangerate-api，失败自动切到欧洲央行（frankfurter）或开源 currency-api，汇率为**每日参考价**，不构成交易建议；
- IP 归属地：ip-api.com 免费版，限 **45 次/分钟**，仅支持 http；
- 节假日：timor.tech 公开接口，以国务院办公厅正式通知为准；
- 诗词 / 金句：今日诗词、一言 API，失败时使用内置内容兜底；
- 农历 / 拼音 / 人民币大写：本地库计算（lunar-javascript、pinyin-pro），不联网；
- 网络热词：词条来自 chinese-meme-dict（CC BY 4.0），随包内置，查词不联网；新梗要等上游更新后重新导入；2026 年人工补充的 22 条单独存放（data/slang-extras.json），不会被同步覆盖。
- 身份证：GB 11643 校验码规则 + 国家统计局行政区划代码，全部本地计算，不上传、不保存号码；
- 手机号：运营商号段为公开整理，归属地查询走 360 公开接口（`cx.shouji.360.cn`），只有把 `lookup` 设为 true 时才发送号码。

## Roadmap

- [x] 14 个中文场景工具（含 1 万条网络热词 + 2026 年人工补充 22 条、身份证与手机号校验）
- [x] 双语文档（英文在前，中文在后）
- [ ] 支持 Streamable HTTP 远程部署
- [x] 配套 [cn-mcp-doctor](https://github.com/zhufuhai666-hub/cn-mcp-doctor)：检查 MCP 配置为什么起不来

## 相关工具

- [cn-mcp-doctor](https://github.com/zhufuhai666-hub/cn-mcp-doctor)：中文 MCP 配置体检工具。装不上、起不来、改完不生效时，先在终端跑 `npx -y cn-mcp-doctor`，它会告诉你 JSON 哪一行写错、命令是否在 PATH 里、握手是否成功。和 cn-mcp 配合使用：先体检配置，再用工具。

## Contributing

欢迎提 Issue 和 PR。新工具请附带至少一个边界用例（参数错误 / 接口超时），保证单个数据源故障不影响整体服务。
