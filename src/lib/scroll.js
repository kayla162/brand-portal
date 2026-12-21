/**
 * ============================================================================
 *  全站共用的捲動迴圈
 * ----------------------------------------------------------------------------
 *  視差、Header 進度條等都要「每次捲動就算一次位置」。
 *  如果每個元件各自 addEventListener('scroll')，十幾張照片就是十幾個監聽器，
 *  手機上會卡。這裡只註冊一個監聽器，並用 requestAnimationFrame
 *  把同一個畫格內的多次捲動合併成一次計算。
 *
 *  使用方式：
 *    const unsubscribe = subscribe((viewportHeight) => { ...每畫格要做的事 });
 *    // 元件卸載時呼叫 unsubscribe()
 * ============================================================================
 */

const listeners = new Set();
let scheduled = false;

function run() {
  scheduled = false;
  const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
  for (const listener of listeners) listener(viewportHeight);
}

function schedule() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(run);
}

export function subscribe(listener) {
  listeners.add(listener);

  if (listeners.size === 1) {
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
  }

  // 註冊當下就先算一次，避免第一個畫格位置不對而「跳一下」
  schedule();

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    }
  };
}

/** 使用者是否在系統設定「減少動態效果」。是的話就不做視差 */
export function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );
}
