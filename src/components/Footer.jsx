import { Mail, MapPin, Phone } from "lucide-react";
import { site } from "../data/site.js";
import Logo from "./Logo.jsx";
import { useParallax } from "./Parallax.jsx";
import SocialLinks from "./SocialLinks.jsx";

/**
 * 頁尾：品牌名稱、社群（Facebook / Instagram / LINE）、聯絡資訊、Copyright，
 * 最底下是一行只露出上半部的超大品牌字，捲到底時帶一點視差。
 * 所有文字都來自 src/data/site.js。
 */
export default function Footer() {
  const { brandName, brandNameLatin, tagline, contact, social, copyrightYear } =
    site;

  const contactItems = [
    contact.phone && {
      key: "phone",
      Icon: Phone,
      label: "電話",
      text: contact.phone,
      href: `tel:${contact.phone.replace(/[^\d+]/g, "")}`,
    },
    contact.email && {
      key: "email",
      Icon: Mail,
      label: "電子郵件",
      text: contact.email,
      href: `mailto:${contact.email}`,
    },
    contact.address && {
      key: "address",
      Icon: MapPin,
      label: "地區",
      text: contact.address,
      href: null,
    },
  ].filter(Boolean);

  const wordmarkRef = useParallax({ speed: 0.12 });

  return (
    <footer className="relative overflow-hidden bg-forest text-white">
      <div className="container-page pt-20 sm:pt-28">
        <div className="grid gap-14 sm:gap-12 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_auto]">
          {/* 品牌 */}
          <div>
            <div className="flex items-center gap-3">
              <Logo className="h-10 w-10" tone="light" />
              <span className="flex flex-col leading-none">
                <span className="font-serif text-lg font-medium tracking-[0.18em]">
                  {brandName}
                </span>
                {brandNameLatin ? (
                  <span className="mt-1.5 font-display text-[0.7rem] tracking-[0.32em] text-white/50">
                    {brandNameLatin}
                  </span>
                ) : null}
              </span>
            </div>
            <p className="mt-8 max-w-xs font-serif text-xl leading-relaxed tracking-[0.1em] text-white/80">
              {tagline}
            </p>
          </div>

          {/* 聯絡資訊 */}
          <div>
            <h2 className="eyebrow text-white/50">聯絡我們</h2>
            <ul className="mt-6 space-y-4">
              {contactItems.map(({ key, Icon, label, text, href }) => (
                <li key={key}>
                  <span className="flex items-start gap-3 text-[0.92rem] leading-relaxed text-white/80">
                    <Icon
                      size={16}
                      strokeWidth={1.5}
                      aria-hidden="true"
                      className="mt-1 shrink-0 text-white/40"
                    />
                    <span className="sr-only">{label}：</span>
                    {href ? (
                      <a
                        href={href}
                        className="-my-2 py-2 tracking-[0.06em] transition-colors duration-300 hover:text-white"
                      >
                        {text}
                      </a>
                    ) : (
                      <span>{text}</span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* 社群（site.js 有設定才顯示） */}
          {social ? (
            <div className="lg:text-right">
              <h2 className="eyebrow text-white/50">追蹤我們</h2>
              <SocialLinks
                links={social}
                label={brandName}
                tone="dark"
                className="mt-4 lg:justify-end"
              />
            </div>
          ) : null}
        </div>

        {/* 版權 */}
        <div className="mt-20 flex flex-col gap-3 border-t border-white/12 py-7 text-[0.75rem] tracking-[0.1em] text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {copyrightYear} {brandName}. All rights reserved.
          </p>
          <p>
            <a
              href="#top"
              className="-my-2 inline-block py-2 transition-colors duration-300 hover:text-white/80"
            >
              回到頁首 ↑
            </a>
          </p>
        </div>
      </div>

      {/* 頁尾大字：只露出上半部，捲到底時緩緩升起 */}
      <div aria-hidden="true" className="pointer-events-none -mb-[0.3em] select-none">
        <p
          ref={wordmarkRef}
          className="whitespace-nowrap text-center font-serif text-[clamp(4rem,21vw,19rem)] font-medium leading-[1] tracking-[0.04em] text-white/[0.06] will-change-transform"
        >
          {brandName}
        </p>
      </div>
    </footer>
  );
}
