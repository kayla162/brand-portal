import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, Info } from "lucide-react";
import { events, eventsPage, eventsUpdatedAt } from "../data/events.js";
import EventCard from "../components/EventCard.jsx";
import Reveal from "../components/Reveal.jsx";
import SectionHeading from "../components/SectionHeading.jsx";

/**
 * 台東最新活動頁（/events）
 *
 * 活動資訊會過期，所以這一頁的重點是「只顯示還沒結束的活動」：
 * endDate 早於今天的自動隱藏，不用手動刪資料。
 */

/**
 * 取得今天的日期字串，格式 "YYYY-MM-DD"。
 *
 * 這裡刻意不用 toISOString()，因為它會轉成 UTC 時間，
 * 台灣是 UTC+8，晚上八點之後會被算成「昨天」，判斷會差一天。
 */
function getTodayString() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** 把資料更新時間顯示成 "2026/08/31 14:08"（台灣時間） */
function formatUpdatedAt(isoString) {
  const d = new Date(isoString);
  const pad = (n) => String(n).padStart(2, "0");
  return (
    `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} ` +
    `${pad(d.getHours())}:${pad(d.getMinutes())}`
  );
}

export default function EventsPage() {
  useEffect(() => {
    document.title = "台東最新活動｜和顏悦舍";
  }, []);

  const today = getTodayString();

  // 只留下還沒結束的活動，再依開始日期由近到遠排序。
  // 日期是 "YYYY-MM-DD" 格式，字串直接比大小就等於比日期。
  const visibleEvents = events
    .filter((event) => event.endDate >= today)
    .sort((a, b) => a.startDate.localeCompare(b.startDate));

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
          eyebrow={eventsPage.eyebrow}
          title={eventsPage.title}
          description={eventsPage.description}
          titleId="events-heading"
          level={1}
          className="mt-10 sm:mt-14"
        />

        {/* 提醒 */}
        <p className="mt-6 flex max-w-2xl items-start gap-2.5 text-[0.875rem] leading-relaxed text-muted">
          <Info
            size={17}
            strokeWidth={1.75}
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-brass"
          />
          {eventsPage.note}
        </p>

        {/* 活動卡片 */}
        {visibleEvents.length > 0 ? (
          <div className="mt-10 grid gap-6 sm:mt-12 sm:grid-cols-2 lg:grid-cols-3">
            {visibleEvents.map((event, index) => (
              <Reveal key={event.id} delay={index * 80} className="h-full">
                <EventCard
                  event={event}
                  status={event.startDate <= today ? "ongoing" : "upcoming"}
                />
              </Reveal>
            ))}
          </div>
        ) : (
          <p className="mt-10 border-y border-hairline py-10 text-center text-[0.95rem] text-muted sm:mt-12">
            {eventsPage.emptyText}
          </p>
        )}

        {/* 資料更新時間 */}
        {eventsUpdatedAt ? (
          <p className="mt-8 text-[0.8rem] text-muted">
            資料更新時間：{formatUpdatedAt(eventsUpdatedAt)}
          </p>
        ) : null}

        {/* 看完整活動列表 */}
        <Reveal>
          <div className="mt-8 note-box sm:mt-10">
            <h2 className="text-lg tracking-[0.08em]">想看更多台東的活動？</h2>
            <p className="mt-2.5 text-[0.9rem] leading-relaxed text-muted">
              這裡列出的是目前進行中的活動。完整的活動列表可以到官方網站查看。
            </p>
            <a
              href={eventsPage.moreLink.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-solid btn-sm mt-6"
            >
              {eventsPage.moreLink.label}
              <ArrowUpRight size={15} strokeWidth={1.75} aria-hidden="true" />
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
