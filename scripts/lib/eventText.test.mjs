import test from "node:test";
import assert from "node:assert/strict";
import { tidyDescription } from "../../src/lib/eventText.js";

test("停在逗號、前面沒有完整句子：改成刪節號", () => {
  assert.equal(
    tidyDescription("新港漁港，這座從日治時期開始興建的漁業重鎮，"),
    "新港漁港，這座從日治時期開始興建的漁業重鎮…",
  );
});

test("停在逗號、前面有完整句子：只留到完整的那句", () => {
  assert.equal(tidyDescription("歡迎來玩。活動有市集、"), "歡迎來玩。");
});

test("句號後面的收尾引號要一起留下", () => {
  assert.equal(tidyDescription("主題是「海洋。」接著，"), "主題是「海洋。」");
});

test("本來就完整的不動", () => {
  const text = "「一烈！海派過生活」品牌，輕輕鬆鬆走進部落，用全新的視角認識台灣吧！";
  assert.equal(tidyDescription(text), text);
});

test("像標題一樣沒有標點的不動", () => {
  assert.equal(tidyDescription("2026 東海岸大地藝術節《身即海洋》"), "2026 東海岸大地藝術節《身即海洋》");
});

test("多餘的空白與換行會合併，空值回傳空字串", () => {
  assert.equal(tidyDescription("  海邊\n\n 音樂會。 "), "海邊 音樂會。");
  assert.equal(tidyDescription(undefined), "");
});
