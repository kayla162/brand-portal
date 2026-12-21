import { ArrowUpRight } from "lucide-react";
import { foodCategories } from "../data/food.js";

/**
 * 美食店家卡片。
 * 度假小屋頁的「度假小屋主人推薦」和美食地圖頁都用這一個元件。
 *
 * 版面與 AttractionCard（附近景點卡片）一致：
 * 分類 + 最推薦標籤 → 店名 → 介紹 → 查看地圖。
 *
 * 刻意不放照片：這些都是真實店家，用示意圖會誤導。
 * 分類用文字標示而不是 emoji 圖示，版面比較安靜、有質感。
 *
 * 資料來自 src/data/food.js，這個元件只負責顯示。
 */
export default function FoodCard({ shop }) {
  const { name, category, description, highlight, mapUrl } = shop;

  // 從分類代號找出要顯示的名稱
  const categoryInfo = foodCategories.find((item) => item.id === category);

  return (
    <article className="card p-7 sm:p-8">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[0.75rem] tracking-[0.2em] text-muted">
          {categoryInfo?.label}
        </p>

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
