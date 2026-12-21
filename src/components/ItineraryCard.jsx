import { ArrowUpRight, Clock, TriangleAlert } from "lucide-react";
import { itineraryTypes } from "../data/itineraries.js";
import RouteSteps from "./RouteSteps.jsx";

/**
 * 行程建議卡片（半日遊 / 一日遊）。
 *
 * 路線用一連串「站點」呈現，會自動換行，手機上也讀得順。
 * 資料來自 src/data/itineraries.js，這個元件只負責顯示。
 */
export default function ItineraryCard({ itinerary, index = 0 }) {
  const { type, title, suitableFor, duration, stops, note, warning, mapUrl } =
    itinerary;

  const typeInfo = itineraryTypes[type] ?? itineraryTypes.half;

  return (
    <article className="card p-7 sm:p-10">
      {/* 類型標籤 + 總時間 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="flex items-baseline gap-4">
          <span aria-hidden="true" className="numeral text-2xl text-brass">
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className="tag text-forest">{typeInfo.label}</span>
        </span>

        {duration ? (
          <span className="inline-flex items-center gap-1.5 text-[0.85rem] text-muted">
            <Clock size={15} strokeWidth={1.5} aria-hidden="true" />
            <span className="sr-only">預估總時間</span>
            {duration}
          </span>
        ) : null}
      </div>

      <h2 className="mt-6 text-[clamp(1.4rem,3vw,1.9rem)] leading-[1.4] tracking-[0.06em]">{title}</h2>

      <p className="mt-3 text-[0.92rem] leading-[1.9] text-muted">
        <span className="font-medium text-ink">適合：</span>
        {suitableFor}
      </p>

      {/* 路線 */}
      <div className="mt-7 border-t border-hairline pt-6">
        <RouteSteps steps={stops} />
      </div>

      {/* 補充說明 */}
      {note ? (
        <p className="mt-5 flex items-start gap-2.5 text-[0.875rem] leading-relaxed text-muted">
          <span aria-hidden="true" className="mt-[0.8em] h-px w-3 shrink-0 bg-brass" />
          {note}
        </p>
      ) : null}

      {/* 出發前注意 */}
      {warning ? (
        <p className="note-box mt-5 flex items-start gap-2.5 text-[0.875rem] leading-relaxed text-ink">
          <TriangleAlert
            size={17}
            strokeWidth={2}
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-brass"
          />
          <span>
            <span className="sr-only">出發前注意：</span>
            {warning}
          </span>
        </p>
      ) : null}

      <a
        href={mapUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`在 Google 地圖開啟「${title}」的路線`}
        className="btn btn-outline btn-sm mt-7 w-fit"
      >
        在 Google 地圖開啟路線
        <ArrowUpRight size={15} strokeWidth={1.75} aria-hidden="true" />
      </a>
    </article>
  );
}
