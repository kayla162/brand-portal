import { ArrowUpRight, CalendarDays, MapPin } from "lucide-react";
import { LOCAL_TOWN } from "../data/events.js";

/**
 * 活動卡片。
 * 版面與附近景點、美食店家一致：狀態標籤 → 名稱 → 日期地點 → 介紹 → 連結。
 *
 * status 由 EventsPage 算好後傳進來（"ongoing" 進行中 / "upcoming" 即將登場），
 * 這個元件只負責顯示，不做日期判斷。
 */

/** 把 "2026-10-05" 顯示成 "2026/10/05" */
function formatDate(isoDate) {
  return isoDate.replaceAll("-", "/");
}

const STATUS_STYLES = {
  ongoing: { label: "進行中", className: "border-forest bg-forest text-canvas" },
  upcoming: { label: "即將登場", className: "text-brass" },
};

export default function EventCard({ event, status }) {
  const { name, town, startDate, endDate, location, description, link, mapUrl } = event;

  const statusInfo = STATUS_STYLES[status] ?? STATUS_STYLES.upcoming;

  // 活動就辦在度假小屋所在的鄉鎮時，多標一個標籤讓客人一眼看到
  const isLocal = town === LOCAL_TOWN;

  // 只有一天的活動就不顯示「起 ～ 迄」
  const dateText =
    startDate === endDate
      ? formatDate(startDate)
      : `${formatDate(startDate)} － ${formatDate(endDate)}`;

  return (
    <article className="card p-7 sm:p-8">
      <div className="flex flex-wrap items-center gap-2">
        <span className={`tag ${statusInfo.className}`}>{statusInfo.label}</span>

        {/* 活動就辦在度假小屋所在的鄉鎮 */}
        {isLocal ? <span className="tag text-muted">{LOCAL_TOWN}</span> : null}
      </div>

      <h2 className="mt-6 text-[1.3rem] leading-[1.45] tracking-[0.05em]">{name}</h2>

      {/* 日期與地點 */}
      <div className="mt-4 space-y-1.5 border-y border-hairline py-3.5 text-[0.85rem] tracking-[0.04em] text-ink/75">
        <p className="flex items-start gap-2">
          <CalendarDays
            size={15}
            strokeWidth={1.5}
            aria-hidden="true"
            className="mt-1 shrink-0 text-brass"
          />
          <span>
            <span className="sr-only">活動日期：</span>
            {dateText}
          </span>
        </p>

        {location ? (
          <p className="flex items-start gap-2">
            <MapPin
              size={15}
              strokeWidth={1.5}
              aria-hidden="true"
              className="mt-1 shrink-0 text-brass"
            />
            <span>
              <span className="sr-only">地點：</span>
              {location}
            </span>
          </p>
        ) : null}
      </div>

      {/* 有些活動描述長達數百字，用 line-clamp 限制行數，卡片才不會爆開 */}
      <p className="mt-4 flex-1 text-[0.9rem] leading-[1.9] text-muted line-clamp-5">
        {description}
      </p>

      {/* 按鈕：兩個都是選填，沒填就不會出現 */}
      {link || mapUrl ? (
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
          {link ? (
            <a
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`前往「${name}」活動頁`}
              className="link-line"
            >
              活動頁
              <ArrowUpRight size={15} strokeWidth={1.75} aria-hidden="true" />
            </a>
          ) : null}

          {mapUrl ? (
            <a
              href={mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`在 Google 地圖查看「${name}」的地點`}
              className="link-line text-muted"
            >
              查看地圖
              <ArrowUpRight size={15} strokeWidth={1.75} aria-hidden="true" />
            </a>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}
