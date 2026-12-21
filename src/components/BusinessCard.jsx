import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { businessTypes } from "../data/businesses.js";
import { ParallaxImage, useParallax } from "./Parallax.jsx";
import Reveal from "./Reveal.jsx";
import SocialLinks from "./SocialLinks.jsx";

/**
 * ============================================================================
 *  品牌列（首頁的一個品牌）
 * ----------------------------------------------------------------------------
 *  只接收一筆 business 資料物件，完全不知道有幾個品牌、也不知道品牌叫什麼。
 *  未來新增賣場只要在 businesses.js 加資料，這個元件不用改。
 *
 *  reversed：照片放右邊、文字放左邊（BusinessGrid 會讓每一列左右交替）
 *
 *  視差：照片在框內緩慢位移，大編號則比頁面捲得慢一點，
 *        兩者速度不同，捲動時會產生前後的層次。
 * ============================================================================
 */

/**
 * 卡片上的連結。
 * 資料裡有 page（例如度假小屋的 "/stay"）就用 React Router 的 <Link> 切換站內頁面，
 * 不會整頁重新載入；沒有 page 就用一般 <a> 開外部網址。
 */
function CardLink({ page, href, className, ariaLabel, tabIndex, children }) {
  if (page) {
    return (
      <Link to={page} className={className} aria-label={ariaLabel} tabIndex={tabIndex}>
        {children}
      </Link>
    );
  }

  const isExternal = /^https?:\/\//i.test(href);

  return (
    <a
      href={href}
      className={className}
      aria-label={ariaLabel}
      tabIndex={tabIndex}
      {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
    </a>
  );
}

export default function BusinessCard({ business, index = 0, reversed = false }) {
  const {
    name,
    type,
    category,
    description,
    image,
    imageAlt,
    links = {},
    primary,
    primaryLabel = "前往",
    page,
  } = business;

  const typeLabel = businessTypes[type]?.label ?? category;
  const primaryHref = links[primary] ?? "#";
  const isExternal = !page;
  const CtaIcon = isExternal ? ArrowUpRight : ArrowRight;

  const numeralRef = useParallax({ speed: 0.18 });

  return (
    <article className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
      {/* ---------- 照片 ---------- */}
      <div
        className={`relative lg:col-span-7 ${reversed ? "lg:order-2 lg:col-start-6" : ""}`}
      >
        <Reveal variant="mask">
          {/* 照片本身也可以點，但鍵盤使用者只需要停在文字連結上一次就好 */}
          <CardLink
            page={page}
            href={primaryHref}
            tabIndex={-1}
            ariaLabel={`${primaryLabel}：${name}`}
            className="img-zoom block"
          >
            <ParallaxImage
              src={image}
              alt={imageAlt ?? name}
              amount={0.1}
              width={1600}
              height={900}
              className="aspect-[4/3] bg-paper sm:aspect-[16/10]"
            />
          </CardLink>
        </Reveal>

        {/* 類型標籤 */}
        <span className="tag absolute left-4 top-4 border-white/60 bg-ink/45 text-white backdrop-blur-sm sm:left-5 sm:top-5">
          {typeLabel}
        </span>
      </div>

      {/* ---------- 文字 ---------- */}
      <div
        className={`relative lg:col-span-5 ${
          reversed ? "lg:order-1 lg:col-start-1 lg:pr-6" : "lg:pl-6"
        }`}
      >
        {/* 大編號：比頁面捲得慢，像壓在紙下的浮水印 */}
        <span
          ref={numeralRef}
          aria-hidden="true"
          className="numeral pointer-events-none absolute -top-16 right-0 select-none text-[clamp(6rem,14vw,11rem)] leading-none text-brass/15 will-change-transform sm:-top-24"
        >
          {String(index + 1).padStart(2, "0")}
        </span>

        <Reveal>
          <p className="eyebrow">{category}</p>
        </Reveal>

        <Reveal delay={80}>
          <h3 className="mt-6 text-[clamp(2rem,4vw,3rem)] tracking-[0.08em]">
            <CardLink
              page={page}
              href={primaryHref}
              className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat transition-[background-size] duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] hover:bg-[length:100%_1px]"
            >
              {name}
            </CardLink>
          </h3>
        </Reveal>

        <Reveal delay={160}>
          <p className="mt-5 max-w-md text-[0.98rem] leading-[1.95] text-muted">
            {description}
          </p>
        </Reveal>

        {/* ---------- 連結區 ---------- */}
        <Reveal delay={240}>
          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-5 border-t border-hairline pt-6">
            <CardLink
              page={page}
              href={primaryHref}
              ariaLabel={`${primaryLabel}：${name}`}
              className="btn btn-solid w-full sm:w-auto"
            >
              {primaryLabel}
              <CtaIcon size={16} strokeWidth={1.75} aria-hidden="true" />
            </CardLink>

            <SocialLinks links={links} label={name} className="sm:ml-auto" />
          </div>
        </Reveal>
      </div>
    </article>
  );
}
