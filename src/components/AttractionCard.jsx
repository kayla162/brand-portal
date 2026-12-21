import { ArrowUpRight } from "lucide-react";

/**
 * 附近景點卡片。
 *
 * 刻意不放圖片：這些都是真實存在的景點，放示意圖會誤導，
 * 所以用「編號 + 名稱 + 推薦理由 + 地圖連結」的文字卡片。
 *
 * 資料來自 src/data/attractions.js，這個元件只負責顯示。
 * （資料裡的 emoji 欄位保留著，但卡片改用編號，版面比較安靜。）
 */
export default function AttractionCard({ attraction, index = 0 }) {
  const { name, highlight, description, mapUrl } = attraction;

  return (
    <article className="card p-7 sm:p-8">
      <div className="flex items-center justify-between gap-3">
        <span aria-hidden="true" className="numeral text-xl text-brass">
          {String(index + 1).padStart(2, "0")}
        </span>

        {highlight ? <span className="tag text-brass">最推薦</span> : null}
      </div>

      <h3 className="mt-6 text-[1.35rem] tracking-[0.06em]">{name}</h3>

      <p className="mt-3 flex-1 text-[0.92rem] leading-[1.9] text-muted">
        {description}
      </p>

      <a
        href={mapUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`在 Google 地圖查看 ${name}`}
        className="link-line mt-6 w-fit"
      >
        查看地圖
        <ArrowUpRight size={15} strokeWidth={1.75} aria-hidden="true" />
      </a>
    </article>
  );
}
