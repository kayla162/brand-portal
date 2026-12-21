import { useEffect, useRef } from "react";
import { prefersReducedMotion, subscribe } from "../lib/scroll.js";

/**
 * ============================================================================
 *  滾動視差（Parallax）
 * ----------------------------------------------------------------------------
 *  兩種用法：
 *
 *  1. useParallax({ speed, fade })  —— 讓任何元素以不同速度移動
 *       speed > 0  比捲動慢（像遠景，適合背景）
 *       speed < 0  比捲動快（像近景，適合前景文字）
 *       fade       捲離畫面時逐漸淡出（0～1，數字越小淡得越快）
 *
 *  2. <ParallaxImage />  —— 照片在固定大小的框裡上下滑動
 *       照片比框多出上下各 amount 的高度，位移永遠不會超過這段餘裕，
 *       不管框多小、螢幕多高，都不會露出空白邊。
 *
 *  量位置時量的是「外框」而不是被移動的元素本身，
 *  否則元素一移動，量到的位置也跟著變，會越算越歪。
 *
 *  使用者開啟「減少動態效果」時完全不動，照片維持置中。
 * ============================================================================
 */

export function useParallax({ speed = 0.2, fade = 0 } = {}) {
  const ref = useRef(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || prefersReducedMotion()) return undefined;

    const frame = node.parentElement ?? node;

    return subscribe((viewportHeight) => {
      const rect = frame.getBoundingClientRect();
      if (rect.bottom < -200 || rect.top > viewportHeight + 200) return;

      // 元素中心離畫面中心多遠（往下捲，數字越大）
      const delta = viewportHeight / 2 - (rect.top + rect.height / 2);
      node.style.transform = `translate3d(0, ${(delta * speed).toFixed(1)}px, 0)`;

      if (fade > 0) {
        const progress = Math.max(0, delta) / (viewportHeight * fade);
        node.style.opacity = String(Math.max(0, 1 - progress).toFixed(3));
      }
    });
  }, [speed, fade]);

  return ref;
}

export function ParallaxImage({
  src,
  alt = "",
  amount = 0.1,
  className = "",
  imgClassName = "",
  focus,
  priority = false,
  width,
  height,
}) {
  const frameRef = useRef(null);
  const imgRef = useRef(null);

  useEffect(() => {
    const frame = frameRef.current;
    const img = imgRef.current;
    if (!frame || !img || prefersReducedMotion()) return undefined;

    return subscribe((viewportHeight) => {
      const rect = frame.getBoundingClientRect();
      if (rect.bottom < -100 || rect.top > viewportHeight + 100) return;

      // -1（框還在畫面下方）→ 0（框在正中央）→ 1（框已捲到上方）
      const range = viewportHeight / 2 + rect.height / 2;
      const progress = Math.max(
        -1,
        Math.min(1, (viewportHeight / 2 - (rect.top + rect.height / 2)) / range)
      );
      img.style.transform = `translate3d(0, ${(progress * rect.height * amount).toFixed(1)}px, 0)`;
    });
  }, [amount]);

  return (
    <div ref={frameRef} className={`relative overflow-hidden ${className}`}>
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
        style={{
          top: `${-amount * 100}%`,
          height: `${100 + amount * 200}%`,
          objectPosition: focus,
        }}
        className={`absolute inset-x-0 w-full max-w-none object-cover will-change-transform ${imgClassName}`}
      />
    </div>
  );
}
