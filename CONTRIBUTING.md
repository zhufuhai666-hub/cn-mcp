# 贡献指南

感谢你想为 cn-mcp 做贡献！下面是最少必要的信息。

## 环境

- Node.js >= 18
- 不需要任何 API Key，所有数据源都是免费公开接口

## 本地开发

```bash
npm install
npm run build      # 编译到 dist/
npm test           # 编译 + 冒烟测试（真实调用 10 个工具）+ 单元测试
```

调试单个工具：

```bash
npm run dev        # tsx 直接运行 src/index.ts，可配合 MCP Inspector
```

## 新增一个工具

1. 在 `src/tools/` 下新建文件，导出一个 `registerXxxTool(server)` 函数
2. 用 `server.registerTool(name, { title, description, inputSchema }, handler)` 注册
3. 网络请求统一走 `fetchJson()`（`src/http.ts`，自带超时和重试）
4. 在 `src/index.ts` 里调用注册函数
5. 在 `test/smoke.ts` 里加一条调用
6. 更新 `README.md` 的工具表格

## 要求

- 单个数据源失败不能影响整体服务，要有降级或明确报错
- 网络请求必须设置超时
- 新增逻辑至少覆盖一个边界用例（参数错误 / 接口超时 / 空结果）
- 提交前跑一遍 `npm test`，确认通过

## 提交信息

用中文简洁说明做了什么，例如：

```
新增空气质量工具，支持按城市查询 AQI
修复汇率接口超时导致进程卡住的问题
```

## 开源协议

提交的代码默认按 MIT 协议授权。
