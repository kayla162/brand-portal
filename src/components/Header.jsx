import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { site } from "../data/site.js";
import { subscribe } from "../lib/scroll.js";
import Logo from "./Logo.jsx";

/**
 * 網站頁首。
 *
 * 三種狀態：
 *   1. 在頁面最上方、底下是滿版照片（首頁、度假小屋頁）→ 透明底、白字
 *   2. 在頁面最上方、底下是米紙底色（其他子頁）→ 透明底、墨色字
 *   3. 往下捲之後 → 米紙底 + 細線，往下捲時收起、往上捲時出現，
 *      不擋住正在閱讀的內容
 *
 * 最下緣有一條極細的閱讀進度線。
 */

/** 這些頁面的 Hero 是滿版照片，頁首在最上方時要用白字 */
const PHOTO_HERO_PATHS = ["/", "/stay"];

export default function Header() {
  const { pathname } = useLocation();
  const isHomePage = pathname === "/";
  const overPhoto = PHOTO_HERO_PATHS.includes(pathname);

  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const progressRef = useRef(null);

  useEffect(() => {
    let lastY = window.scrollY;

    return subscribe((viewportHeight) => {
      const y = window.scrollY;
      // 照片 Hero 要捲過大半張照片才換成實底，否則白字會落在米色底上
      const threshold = overPhoto ? viewportHeight * 0.7 : 16;

      setScrolled(y > threshold);
      // 只在捲動超過 6px 時才判斷方向，避免手指微抖造成頁首閃爍
      if (Math.abs(y - lastY) > 6) {
        setHidden(y > lastY && y > viewportHeight * 0.4);
        lastY = y;
      }

      const max = document.documentElement.scrollHeight - viewportHeight;
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
      }
    });
  }, [overPhoto]);

  // 換頁時頁首一律先出現
  useEffect(() => setHidden(false), [pathname]);

  const light = overPhoto && !scrolled;

  const NavIcon = isHomePage ? ArrowRight : ArrowLeft;
  const navContent = (
    <>
      {isHomePage ? null : <NavIcon size={15} strokeWidth={1.75} aria-hidden="true" />}
      {isHomePage ? "品牌一覽" : "回首頁"}
      {isHomePage ? <NavIcon size={15} strokeWidth={1.75} aria-hidden="true" /> : null}
    </>
  );
  const navClass = `link-line ${light ? "text-white" : "text-ink"}`;

  return (
    <header
      className={[
        "fixed inset-x-0 top-0 z-50 transition-[translate,background-color,color,border-color] duration-700 ease-[cubic-bezier(0.19,1,0.22,1)]",
        hidden ? "-translate-y-full" : "translate-y-0",
        scrolled
          ? "border-b border-hairline bg-canvas/92 backdrop-blur-md"
          : "border-b border-transparent bg-transparent",
      ].join(" ")}
    >
      <div className="container-page flex h-16 items-center gap-5 sm:h-20">
        {/* Logo + 品牌名稱 */}
        <Link
          to="/"
          className={`flex shrink-0 items-center gap-3 transition-colors duration-500 ${
            light ? "text-white" : "text-ink"
          }`}
          aria-label={`${site.brandName} 首頁`}
        >
          <Logo className="h-9 w-9 sm:h-10 sm:w-10" tone={light ? "light" : "dark"} />
          <span className="flex flex-col leading-none">
            <span className="font-serif text-[1.05rem] font-medium tracking-[0.18em] sm:text-lg">
              {site.brandName}
            </span>
            {site.brandNameLatin ? (
              <span
                className={`mt-1.5 hidden font-display text-[0.68rem] tracking-[0.32em] min-[380px]:block ${
                  light ? "text-white/70" : "text-muted"
                }`}
              >
                {site.brandNameLatin}
              </span>
            ) : null}
          </span>
        </Link>

        {/* 品牌標語（空間夠才顯示） */}
        <p
          className={`ml-3 hidden border-l pl-5 text-[0.8rem] tracking-[0.14em] transition-colors duration-500 lg:block ${
            light ? "border-white/30 text-white/80" : "border-hairline text-muted"
          }`}
        >
          {site.tagline}
        </p>

        {/* 導覽 */}
        <nav aria-label="主要導覽" className="ml-auto">
          {isHomePage ? (
            <a href="#brands" className={navClass}>
              {navContent}
            </a>
          ) : (
            <Link to="/" className={navClass}>
              {navContent}
            </Link>
          )}
        </nav>
      </div>

      {/* 閱讀進度 */}
      <div
        ref={progressRef}
        aria-hidden="true"
        className={`absolute inset-x-0 bottom-[-1px] h-px origin-left scale-x-0 bg-brass transition-opacity duration-500 ${
          scrolled ? "opacity-100" : "opacity-0"
        }`}
      />
    </header>
  );
}
