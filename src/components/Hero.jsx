import { site } from "../data/site.js";
import { useParallax } from "./Parallax.jsx";

/**
 * 首頁 Hero：滿版實景照片 + 大字標題。
 *
 * 視差分三層：
 *   背景照片  捲動速度約 0.6 倍（遠景，往後退）
 *   文字      比捲動略快並逐漸淡出（近景，先離開）
 *   底部資訊列 跟著頁面正常捲動
 *
 * 照片換成別張：改 HERO_IMAGE 即可，建議用橫幅、主體在畫面中下方的照片。
 */
const HERO_IMAGE = {
  src: "/images/stay/09.webp",
  alt: "和顏悦舍的米黃色平房，背後是海岸山脈",
};

/** 度假小屋座標（與 stay.js 的地圖連結同一點），當作版面上的編排細節 */
const COORDINATES = "23°19′27″N　121°26′33″E";

export default function Hero() {
  const { eyebrow, title, subtitle, scrollLabel } = site.hero;
  const backgroundRef = useParallax({ speed: 0.4 });
  const contentRef = useParallax({ speed: -0.12, fade: 0.55 });

  return (
    <section className="relative isolate flex h-[100svh] min-h-[34rem] flex-col overflow-hidden bg-forest text-white">
      {/* ---------- 背景照片 ---------- */}
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <div ref={backgroundRef} className="absolute inset-0 will-change-transform">
          <img
            src={HERO_IMAGE.src}
            alt=""
            width={1280}
            height={960}
            fetchPriority="high"
            decoding="async"
            className="animate-ken-burns h-full w-full object-cover object-[50%_40%]"
          />
        </div>
        {/* 上下加深，讓白字在任何天色下都讀得清楚 */}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(18,24,21,0.55)_0%,rgba(18,24,21,0.12)_32%,rgba(18,24,21,0.18)_60%,rgba(18,24,21,0.72)_100%)]" />
      </div>
      <span className="sr-only">{HERO_IMAGE.alt}</span>

      {/* ---------- 主要文字 ---------- */}
      <div className="container-page flex flex-1 items-end pb-14 pt-28 sm:pb-20">
        <div ref={contentRef} className="w-full will-change-transform">
          <p
            className="eyebrow animate-rise text-white/85"
            style={{ animationDelay: "300ms" }}
          >
            {eyebrow}
          </p>

          <h1 className="mt-6 font-serif text-[clamp(3.5rem,13vw,10.5rem)] font-medium leading-[1] tracking-[0.08em]">
            <span className="line-mask">
              <span style={{ animationDelay: "450ms" }}>{title}</span>
            </span>
          </h1>

          <div className="mt-8 flex flex-col gap-8 sm:mt-10 md:flex-row md:items-end md:justify-between">
            <p
              className="animate-rise max-w-md text-[1.05rem] leading-relaxed tracking-[0.12em] text-white/85 sm:text-lg"
              style={{ animationDelay: "750ms" }}
            >
              {subtitle.trim()}
            </p>

            <p
              className="animate-rise font-display text-sm italic tracking-[0.18em] text-white/60"
              style={{ animationDelay: "900ms" }}
            >
              Changbin, Taitung — {COORDINATES}
            </p>
          </div>
        </div>
      </div>

      {/* ---------- 直書標語（大螢幕才顯示） ---------- */}
      <p
        aria-hidden="true"
        className="animate-fade absolute right-[clamp(1.25rem,5vw,4rem)] top-1/2 hidden -translate-y-1/2 font-serif text-sm tracking-[0.5em] text-white/70 [writing-mode:vertical-rl] lg:block"
        style={{ animationDelay: "1100ms" }}
      >
        {site.tagline.replace(/\s*\/\s*/g, "／")}
      </p>

      {/* ---------- 向下捲動提示 ---------- */}
      <a
        href="#intro"
        className="animate-fade group absolute bottom-0 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 pb-6 text-[0.7rem] tracking-[0.4em] text-white/70 transition-colors duration-500 hover:text-white sm:flex"
        style={{ animationDelay: "1300ms" }}
      >
        {scrollLabel}
        <span className="relative block h-14 w-px overflow-hidden bg-white/20">
          <span className="animate-scroll-cue absolute inset-0 bg-white" />
        </span>
      </a>
    </section>
  );
}
