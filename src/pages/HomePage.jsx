import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import BusinessGrid from "../components/BusinessGrid.jsx";
import Hero from "../components/Hero.jsx";
import HomeIntro from "../components/HomeIntro.jsx";
import Marquee from "../components/Marquee.jsx";
import PhotoBand from "../components/PhotoBand.jsx";
import Reveal from "../components/Reveal.jsx";
import { site } from "../data/site.js";

/** 地名帶：都是度假小屋附近真實的地方 */
const PLACES = ["長濱", "金剛大道", "長光梯田", "太平洋", "八仙洞", "海岸山脈", "三仙台"];

/**
 * 首頁：
 *   Hero（滿版照片）→ 開場文字與照片拼貼 → 地名帶 → 品牌 → 滿版照片轉場
 */
export default function HomePage() {
  useEffect(() => {
    document.title = "和顏悦舍｜官方品牌入口";
  }, []);

  return (
    <>
      <Hero />
      <HomeIntro />
      <Marquee items={PLACES} className="mb-24 sm:mb-32" />
      <BusinessGrid />

      <PhotoBand
        src="/images/stay/23.webp"
        alt="草坪上的遮陽棚與白色桌椅，遠方是海平線"
        className="min-h-[80svh]"
      >
        <div className="container-page py-24 text-center">
          <Reveal>
            <p className="mx-auto max-w-3xl font-serif text-[clamp(1.9rem,5vw,3.75rem)] font-medium leading-[1.45] tracking-[0.1em]">
              {site.tagline.replace(/\s*\/\s*/g, "／")}
            </p>
          </Reveal>
          <Reveal delay={150}>
            <Link to="/stay" className="btn btn-ghost-light mt-12">
              走進度假小屋
              <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
            </Link>
          </Reveal>
        </div>
      </PhotoBand>
    </>
  );
}
