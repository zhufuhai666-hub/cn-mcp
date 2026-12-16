// 编译后把词库 JSON 复制到 dist/data，保证 dist/src 里的 import 能按相对路径找到它
import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
mkdirSync(resolve(root, "dist/data"), { recursive: true });
copyFileSync(resolve(root, "data/slang.json"), resolve(root, "dist/data/slang.json"));
console.log("词库已复制到 dist/data/slang.json");