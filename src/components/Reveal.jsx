import { useEffect, useRef, useState } from "react";

/**
 * ============================================================================
 *  捲動進場動畫的包裝元件
 * ----------------------------------------------------------------------------
 *  元素進入畫面時淡入 + 向上浮起，只播一次，離開畫面不會倒退。
 *
 *  刻意做成 fail-safe：內容「絕對不會」因為動畫沒觸發而永遠看不見。
 *    1. 掛載時先同步判斷是否已在畫面內 → 直接顯示（不必等 observer，也不會閃一下）
 *    2. 其餘交給 IntersectionObserver
 *    3. 若頁面在背景分頁載入（此時瀏覽器不跑 observer 與 rAF），
 *       等分頁回到前景再重新判斷一次
 *    4. 瀏覽器不支援 IntersectionObserver → 直接顯示
 *
 *  variant：
 *    'rise'（預設）淡入 + 向上浮起，適合文字與卡片
 *    'mask'         像幕簾由下往上拉開，裡面的照片同時由略大收回原尺寸
 *
 *  動畫本身寫在 index.css 的 .reveal / .reveal-mask，這裡只負責「何時觸發」。
 *  使用者若在系統關閉動畫（prefers-reduced-motion），index.css 會停用過場效果。
 * ============================================================================
 */
export default function Reveal({
  children,
  delay = 0,
  variant = "rise",
  as: Tag = "div",
  className = "",
}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    // 已經在畫面內（或視窗很高、一次看到整頁）就立刻顯示
    const isOnScreen = () => {
      const rect = node.getBoundingClientRect();
      const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
      return rect.top < viewportHeight * 0.92 && rect.bottom > 0;
    };

    if (isOnScreen()) {
      setVisible(true);
      return;
    }

    // 舊瀏覽器沒有 IntersectionObserver：直接顯示，不要讓內容消失
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const reveal = () => setVisible(true);

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) reveal();
      },
      { threshold: 0.08, rootMargin: "0px 0px -8% 0px" }
    );
    observer.observe(node);

    // 背景分頁載入時瀏覽器不會跑 observer，回到前景時補判斷一次
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible" && isOnScreen()) reveal();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  // mask：被觀察的是外層，裁切（clip-path）放在內層。
  // 若直接裁切被觀察的元素，Chrome 會把「完全被裁掉」視為不在畫面內，
  // IntersectionObserver 與圖片 lazy-load 都永遠不會觸發，照片就一直是空的。
  return (
    <Tag
      ref={ref}
      data-revealed={visible ? "true" : undefined}
      style={delay && variant !== "mask" ? { transitionDelay: `${delay}ms` } : undefined}
      className={`${variant === "mask" ? "reveal-mask" : "reveal"} ${className}`}
    >
      {variant === "mask" ? (
        <div
          className="reveal-mask-inner"
          style={delay ? { transitionDelay: `${delay}ms` } : undefined}
        >
          {children}
        </div>
      ) : (
        children
      )}
    </Tag>
  );
}
