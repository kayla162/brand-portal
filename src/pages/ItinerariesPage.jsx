import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { itineraries } from "../data/itineraries.js";
import ItineraryCard from "../components/ItineraryCard.jsx";
import Reveal from "../components/Reveal.jsx";
import SectionHeading from "../components/SectionHeading.jsx";

/**
 * 半日遊 / 一日遊 行程頁（/itineraries）
 *
 * 行程內容比較長，所以用單欄滿版卡片，讀起來像一份行程建議，
 * 不像景點那樣做成多欄格狀。
 */
export default function ItinerariesPage() {
  useEffect(() => {
    document.title = "半日遊・一日遊｜和顏悦舍";
  }, []);

  return (
    <section className="pb-28 pt-28 sm:pb-40 sm:pt-36">
      <div className="container-page"><div className="max-w-4xl">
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
          title="半日遊・一日遊"
          description="四條從度假小屋出發的路線，從半天的輕鬆拍照，到整天的縱谷深度行程。"
          titleId="itineraries-heading"
          level={1}
          className="mt-10 sm:mt-14"
        />

        {/* 行程卡片 */}
        <div className="mt-14 flex flex-col gap-6 sm:mt-20 sm:gap-8">
          {itineraries.map((itinerary, index) => (
            <Reveal key={itinerary.id} delay={index * 90}>
              <ItineraryCard itinerary={itinerary} index={index} />
            </Reveal>
          ))}
        </div>
      </div></div>
    </section>
  );
}
