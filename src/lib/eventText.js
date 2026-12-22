/**
 * ============================================================================
 *  活動介紹文字的整理（純文字處理，不連網、不需要任何金鑰）
 * ----------------------------------------------------------------------------
 *  觀光署開放資料的介紹有時會在句子中間被截斷，例如：
 *    「新港漁港，這座從日治時期開始興建的漁業重鎮，」
 *  停在逗號看起來像打錯字。這裡的處理方式：
 *    1. 前面有完整的句子（以。！？結尾）→ 只留到那一句為止
 *    2. 一句完整的都沒有 → 把結尾的逗號換成「…」，看起來是刻意的節錄
 *  不會補寫任何原文沒有的內容，所以不會出現錯誤資訊。
 *
 *  想要更完整的介紹 → 到 src/data/events.js 的 descriptionOverrides 自己寫。
 * ============================================================================
 */

/** 句子在這些符號結束就算完整（含引號、括號收尾） */
const COMPLETE_END = /[。！？!?…][」』）)"]*$/;

/** 停在這些符號，代表被截斷了 */
const BROKEN_END = /[，,、；;：:（(「『—-]+$/;

export function tidyDescription(text) {
  // 合併多餘的空白與換行
  const clean = (text ?? "").replace(/\s+/g, " ").trim();
  if (!clean || COMPLETE_END.test(clean) || !BROKEN_END.test(clean)) return clean;

  // 找最後一個完整句子的結尾
  const lastStop = Math.max(...["。", "！", "？", "!", "?"].map((mark) => clean.lastIndexOf(mark)));
  if (lastStop > 0) {
    // 句號後面若緊接著收尾的引號或括號，一起留下
    const tail = clean.slice(lastStop + 1).match(/^[」』）)"]*/)[0];
    return clean.slice(0, lastStop + 1 + tail.length);
  }

  return clean.replace(BROKEN_END, "") + "…";
}
