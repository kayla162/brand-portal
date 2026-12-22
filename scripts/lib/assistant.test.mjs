import test from "node:test";
import assert from "node:assert/strict";
import { detectProvider, friendlyError } from "../../src/lib/assistant/providers.js";

test("金鑰辨識：Claude 的 sk-ant- 不能被誤認成 OpenAI", () => {
  assert.equal(detectProvider("sk-ant-api03-abc"), "anthropic");
  assert.equal(detectProvider("sk-proj-abc"), "openai");
  assert.equal(detectProvider("sk-abc"), "openai");
  assert.equal(detectProvider("AIzaSyAbc"), "gemini");
  assert.equal(detectProvider("AQ.Ab8RN6abc"), "gemini");
});

test("金鑰辨識：前後空白不影響，認不出來回傳 null", () => {
  assert.equal(detectProvider("  AIzaSyAbc \n"), "gemini");
  assert.equal(detectProvider("hello"), null);
  assert.equal(detectProvider(""), null);
  assert.equal(detectProvider(undefined), null);
});

test("錯誤訊息：用狀態碼轉成中文，使用者自己按停止不顯示錯誤", () => {
  assert.match(friendlyError({ status: 401 }), /金鑰無效/);
  assert.match(friendlyError({ status: 429 }), /額度/);
  assert.match(friendlyError({ status: 503 }), /太忙/);
  assert.equal(friendlyError({ name: "AbortError" }), null);
});

test("金鑰清理：去掉複製時帶到的空白、換行與引號", async () => {
  const { cleanKey } = await import("../../src/lib/assistant/providers.js");
  assert.equal(cleanKey(' "AIzaSyAbc"\n'), "AIzaSyAbc");
  assert.equal(cleanKey("sk-ant- abc"), "sk-ant-abc");
  assert.equal(detectProvider('"AIzaSyAbc"'), "gemini");
});

test("錯誤細節：取出 JSON 裡的說明，並遮掉像金鑰的字串", async () => {
  const { errorDetail } = await import("../../src/lib/assistant/providers.js");
  const err = { status: 429, message: 'got status: 429 . {"error":{"code":429,"message":"Quota exceeded for key AIzaSyABCDEFGHIJ"}}' };
  assert.equal(errorDetail(err), "Quota exceeded for key ***");
  assert.match(friendlyError(err), /額度[\s\S]*服務商訊息 429：Quota exceeded/);
});

test("錯誤細節：Gemini 把 JSON 包在 JSON 字串裡也拆得開", async () => {
  const { errorDetail } = await import("../../src/lib/assistant/providers.js");
  const inner = JSON.stringify({ error: { code: 401, message: "API key not valid. Please pass a valid API key." } }, null, 1);
  const err = { status: 401, message: JSON.stringify({ message: inner, status: "Unauthorized" }) };
  assert.equal(errorDetail(err), "API key not valid. Please pass a valid API key.");
});

test("Gemini 重試：503 直接換下一個模型，不浪費時間重試忙碌的模型", async () => {
  const { withModelFallback } = await import("../../src/lib/assistant/providers.js");
  const calls = [];
  const used = await withModelFallback(["a", "b"], undefined, async (model) => {
    calls.push(model);
    if (model === "a") throw { status: 503 };
  }, 0);
  assert.deepEqual(calls, ["a", "b"]);
  assert.equal(used, "b");
});

test("Gemini 重試：上次成功的模型排第一個", async () => {
  const { preferFirst } = await import("../../src/lib/assistant/providers.js");
  assert.deepEqual(preferFirst(["a", "b", "c"], "c"), ["c", "a", "b"]);
  assert.deepEqual(preferFirst(["a", "b"], null), ["a", "b"]);
  assert.deepEqual(preferFirst(["a", "b"], "舊模型"), ["a", "b"]);
});

test("Gemini 重試：模型不能用（429）直接換下一個，不重試同模型", async () => {
  const { withModelFallback } = await import("../../src/lib/assistant/providers.js");
  const calls = [];
  await withModelFallback(["a", "b"], undefined, async (model) => {
    calls.push(model);
    if (model === "a") throw { status: 429 };
  }, 0);
  assert.deepEqual(calls, ["a", "b"]);
});

test("Gemini 重試：金鑰錯誤（401）、已開始回答、或全部都失敗時，把錯誤丟出來", async () => {
  const { withModelFallback } = await import("../../src/lib/assistant/providers.js");
  await assert.rejects(withModelFallback(["a", "b"], undefined, async () => { throw { status: 401 }; }, 0), { status: 401 });
  await assert.rejects(
    withModelFallback(["a", "b"], undefined, async (_m, started) => { started(); throw { status: 503 }; }, 0),
    { status: 503 },
  );
  const calls = [];
  await assert.rejects(
    withModelFallback(["a", "b"], undefined, async (m) => { calls.push(m); throw { status: 503 }; }, 0),
    { status: 503 },
  );
  // 只有最後一個模型會再重試一次
  assert.deepEqual(calls, ["a", "b", "b"]);
});

test("金鑰清理：從設定檔整行複製也認得出來", async () => {
  const { cleanKey } = await import("../../src/lib/assistant/providers.js");
  assert.equal(cleanKey("GEMINI_API_KEY=AQ.Ab8abc"), "AQ.Ab8abc");
  assert.equal(cleanKey('export OPENAI_API_KEY="sk-proj-abc"'), "sk-proj-abc");
  assert.equal(cleanKey("ANTHROPIC_API_KEY: sk-ant-abc"), "sk-ant-abc");
  assert.equal(detectProvider("GOOGLE_API_KEY=AQ.Ab8abc"), "gemini");
  // 金鑰本身不受影響
  assert.equal(cleanKey("AQ.Ab8abc"), "AQ.Ab8abc");
});

test("金鑰清理：夾帶看不見的字元或全形符號也認得出來", () => {
  assert.equal(detectProvider("\u200BAQ.Ab8abc"), "gemini");
  assert.equal(detectProvider("\uFEFFAQ.Ab8abc\u200B"), "gemini");
  assert.equal(detectProvider("AQ．Ab8abc"), "gemini");
});

test("Gemini 重試：逾時（504）當成忙碌，換下一個模型", async () => {
  const { withModelFallback } = await import("../../src/lib/assistant/providers.js");
  const calls = [];
  const used = await withModelFallback(["a", "b"], undefined, async (model, _started, isLast) => {
    calls.push([model, isLast]);
    if (model === "a") throw { status: 504, timedOut: true };
  }, 0);
  assert.deepEqual(calls, [["a", false], ["b", true]]);
  assert.equal(used, "b");
});
