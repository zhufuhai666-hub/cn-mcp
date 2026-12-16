// 热词工具单元测试：直接测编译后的函数，覆盖精确命中、相近词、整句识别和空输入
import test from "node:test";
import assert from "node:assert/strict";
import { explainSlang, lookupSlang } from "../src/tools/slang.js";

test("精确查词命中 2026 新词并带人工精修字段", () => {
  const result = lookupSlang("爱你老己");
  assert.equal(result.found, true);
  assert.match(result.text, /2026/);
  assert.match(result.text, /情感色彩/);
  assert.match(result.text, /CC BY 4\.0/);
});

test("查不到时给相近词而不是直接放弃", () => {
  const result = lookupSlang("紫薯");
  assert.equal(result.found, false);
  assert.match(result.text, /紫薯精/);
});

test("整句解释能同时认出多个词", () => {
  const hits = explainSlang("今天精神下班了，紫薯精又在群里甩锅");
  const words = hits.map((hit) => hit.word);
  assert.ok(words.includes("精神下班"), `没认出「精神下班」，实际：${words.join("、")}`);
  assert.ok(words.includes("紫薯精"), `没认出「紫薯精」，实际：${words.join("、")}`);
});

test("普通句子不会误报", () => {
  assert.deepEqual(explainSlang("abcdef ghi"), []);
});

test("空输入不崩溃", () => {
  const result = lookupSlang("   ");
  assert.equal(result.found, false);
  assert.ok(result.text.length > 0);
});