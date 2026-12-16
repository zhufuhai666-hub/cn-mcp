// 编译后把 data/ 下的 JSON（词库、行政区划表）复制到 dist/data，保证 dist/src 里的 import 能按相对路径找到它
import { copyFileSync, mkdirSync, readdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const from = resolve(root, "data");
const to = resolve(root, "dist/data");
mkdirSync(to, { recursive: true });

// 只复制数据文件，不动目录里的说明
for (const name of readdirSync(from)) {
  if (!name.endsWith(".json")) continue;
  copyFileSync(resolve(from, name), resolve(to, name));
  console.log(`已复制 ${name} → dist/data/${name}`);
}