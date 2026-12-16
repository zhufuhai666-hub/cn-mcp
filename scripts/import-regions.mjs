// 把国家统计局行政区划数据压成「省份 + 地市」两张小表，供身份证归属地使用
// 输入：temp-regions.json（modood/Administrative-divisions-of-China 的 pcas-code.json）
// 输出：data/regions.json（约 15 KB），提交进仓库，不再依赖源文件
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const raw = JSON.parse(readFileSync(join(root, "temp-regions.json"), "utf8"));

// 结构：[{code:"110000", name:"北京市", children:[{code:"110100", name:"市辖区", children:[...]}]}]
const provinces = {};
const cities = {};

for (const province of raw) {
  const pCode = String(province.code).slice(0, 2);
  const pName = String(province.name).replace(/[省市]$/u, "");
  provinces[pCode] = pName;

  for (const city of province.children ?? []) {
    const cCode = String(city.code).slice(0, 4);
    let cName = String(city.name);
    // 直辖市的「市辖区」没有信息量，直接用省份名
    if (/市辖区|县$|^省直辖县级行政区划$/.test(cName)) cName = pName;
    cities[cCode] = cName;
  }
}

mkdirSync(join(root, "data"), { recursive: true });
const out = {
  note: "身份证前 6 位 = 省(2) + 市(2) + 区县(2)；这里只保留省、市两级，区县不展开",
  source: "https://github.com/modood/Administrative-divisions-of-China (国家统计局行政区划代码)",
  provinces,
  cities,
};
writeFileSync(join(root, "data", "regions.json"), JSON.stringify(out) + "\n", "utf8");
console.log(
  `provinces=${Object.keys(provinces).length} cities=${Object.keys(cities).length} bytes=${JSON.stringify(out).length}`
);