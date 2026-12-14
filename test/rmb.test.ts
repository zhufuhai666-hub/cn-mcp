// 人民币大写转换的单元测试：覆盖整数、零、角分、万/亿进位等边界
import test from "node:test";
import assert from "node:assert/strict";
import { rmbUppercase } from "../src/tools/rmb.js";

const CASES: Array<[string, string]> = [
  ["0", "零元整"],
  ["1", "壹元整"],
  ["10", "壹拾元整"],
  ["100", "壹佰元整"],
  ["100.05", "壹佰元零伍分"],
  ["1234.56", "壹仟贰佰叁拾肆元伍角陆分"],
  ["0.56", "伍角陆分"],
  ["10001", "壹万零壹元整"],
  ["100000001", "壹亿零壹元整"],
  ["100000000", "壹亿元整"],
  ["100010000", "壹亿零壹万元整"],
  ["20000000000", "贰佰亿元整"],
];

for (const [input, expected] of CASES) {
  test(`rmbUppercase(${input})`, () => {
    assert.equal(rmbUppercase(input), expected);
  });
}

test("非法输入会报错", () => {
  assert.throws(() => rmbUppercase("abc"));
  assert.throws(() => rmbUppercase("-5"));
  assert.throws(() => rmbUppercase("1e12"));
});
