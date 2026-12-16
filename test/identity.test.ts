// 身份证 / 手机号校验的单元测试：固定样例，不联网
import { test } from "node:test";
import assert from "node:assert/strict";
import { checkIdCard, checkPhone } from "../src/tools/identity.js";

test("18 位身份证：校验通过并解析出生日期、性别、归属地", () => {
  const text = checkIdCard("11010519491231002X");
  assert.match(text, /✅ 校验通过/);
  assert.match(text, /1949-12-31/);
  assert.match(text, /性别：女/);
  assert.match(text, /归属地：北京/);
});

test("身份证：校验位错误能指出来", () => {
  const text = checkIdCard("110105194912310021"); // 最后一位应为 X
  assert.match(text, /❌ 校验失败/);
  assert.match(text, /校验位不对/);
});

test("身份证：2 月 30 日这种日期会被拒绝", () => {
  const text = checkIdCard("110105194902300020");
  assert.match(text, /❌ 校验失败/);
  assert.match(text, /出生日期/);
});

test("身份证：15 位旧证自动补全为 18 位", () => {
  const text = checkIdCard("110105491231002");
  assert.match(text, /✅ 校验通过：11010519491231002X/);
  assert.match(text, /15 位旧证，已补全为 18 位/);
});

test("身份证：位数不对时给出格式提示", () => {
  const text = checkIdCard("12345");
  assert.match(text, /❌ 校验失败：格式不对/);
});

test("手机号：移动号段 + 跳过在线查询", async () => {
  const text = await checkPhone("13800138000", false);
  assert.match(text, /✅ 校验通过/);
  assert.match(text, /运营商：中国移动/);
  assert.match(text, /归属地：已跳过/);
});

test("手机号：虚拟运营商号段能识别", async () => {
  const text = await checkPhone("17012345678", false);
  assert.match(text, /虚拟运营商/);
});

test("手机号：长度不对时返回失败", async () => {
  const text = await checkPhone("12345", false);
  assert.match(text, /❌ 校验失败/);
});