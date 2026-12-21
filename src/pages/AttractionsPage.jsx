import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { attractionGroups, attractions } from "../data/attractions.js";
import AttractionCard from "../components/AttractionCard.jsx";
import Reveal from "../components/Reveal.jsx";
import SectionHeading from "../components/SectionHeading.jsx";

/**
 * 附近景點頁（/attractions）
 *
 * 依 attractions.js 的分組把景點排出來。
 * 沒有篩選按鈕，因為分組本身就是最好讀的排列方式（由近到遠）。
 */
export default function AttractionsPage() {
  useEffect(() => {
    document.title = "附近景點｜和顏悦舍";
  }, []);

  return (
    <section className="pb-28 pt-28 sm:pb-40 sm:pt-36">
      <div className="container-page">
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
          eyebrow="度假小屋主人推薦"
          title="附近景點"
          description="從走路就到的金剛大道，到開車一段路的三仙台，依距離由近到遠整理。"
          titleId="attractions-heading"
          level={1}
          className="mt-10 sm:mt-14"
        />

        {/* 依分組列出景點 */}
        {attractionGroups.map((group) => {
          const groupAttractions = attractions.filter(
            (attraction) => attraction.group === group.id
          );

          if (groupAttractions.length === 0) return null;

          return (
            <div key={group.id} className="mt-20 sm:mt-28">
              <h2 className="flex items-center gap-5 border-b border-ink/80 pb-5 text-[clamp(1.4rem,2.6vw,1.9rem)] tracking-[0.08em]">
                {group.title}
              </h2>

              <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {groupAttractions.map((attraction, index) => (
                  <Reveal
                    key={attraction.id}
                    delay={index * 80}
                    className="h-full"
                  >
                    <AttractionCard attraction={attraction} index={index} />
                  </Reveal>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
