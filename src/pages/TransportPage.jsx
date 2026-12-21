import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, MapPin, Navigation } from "lucide-react";
import { site } from "../data/site.js";
import { stay } from "../data/stay.js";
import { transport } from "../data/transport.js";
import Reveal from "../components/Reveal.jsx";
import SectionHeading from "../components/SectionHeading.jsx";
import TransportCard from "../components/TransportCard.jsx";

/**
 * 交通頁（/transport）
 *
 * 地址從 site.js 讀，導航連結從 stay.js 讀，
 * 這一頁只放「怎麼來」的說明文字，不重複存地址。
 */
export default function TransportPage() {
  useEffect(() => {
    document.title = "交通方式｜和顏悦舍";
  }, []);

  return (
    <section className="pb-28 pt-28 sm:pb-40 sm:pt-36">
      <div className="container-page"><div className="max-w-3xl">
        {/* 返回度假小屋頁 */}
        <Link
          to="/stay"
          className="link-line text-muted"
        >
          <ArrowLeft size={15} strokeWidth={1.75} aria-hidden="true" />
          返回度假小屋
        </Link>

        {/* 頁面標題 */}
        <SectionHeading
          eyebrow="交通方式"
          title={transport.intro.title}
          description={transport.intro.description}
          titleId="transport-heading"
          level={1}
          className="mt-10 sm:mt-14"
        />

        {/* 地址 + 導航 */}
        <Reveal>
          <div className="mt-12 bg-forest p-8 text-white sm:p-10">
            <p className="eyebrow text-white/55">
              地址
            </p>

            <p className="mt-5 flex items-start gap-3 font-serif text-[1.2rem] leading-[1.8] tracking-[0.06em]">
              <MapPin
                size={19}
                strokeWidth={1.75}
                aria-hidden="true"
                className="mt-1 shrink-0 text-white/60"
              />
              {site.contact.address}
            </p>

            <a
              href={stay.location.directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-light mt-8"
            >
              <Navigation size={16} strokeWidth={1.75} aria-hidden="true" />
              開始導航
            </a>
          </div>
        </Reveal>

        {/* 各種交通方式 */}
        <div className="mt-8 flex flex-col gap-5 sm:mt-10 sm:gap-6">
          {transport.routes.map((route, index) => (
            <Reveal key={route.id} delay={index * 80}>
              <TransportCard route={route} index={index} />
            </Reveal>
          ))}
        </div>

        {/* 小提醒 */}
        <Reveal>
          <div className="mt-8 note-box sm:mt-10">
            <h2 className="text-lg tracking-[0.08em]">
              {transport.tip.title}
            </h2>
            <p className="mt-3 text-[0.9rem] leading-relaxed text-muted">
              {transport.tip.text}
            </p>
          </div>
        </Reveal>

        {/* 結尾 */}
        <Reveal>
          <div className="mt-20 border-t border-hairline pt-16 text-center sm:mt-28">
            <h2 className="text-[clamp(1.6rem,3.4vw,2.3rem)] tracking-[0.1em]">
              {transport.closing.title}
            </h2>

            <div className="mt-5 space-y-1.5 text-[0.95rem] leading-relaxed text-muted">
              {transport.closing.lines.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          </div>
        </Reveal>
      </div></div>
    </section>
  );
}
