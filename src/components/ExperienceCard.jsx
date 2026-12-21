import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

/**
 * 在地體驗項目（最新活動 / 附近景點 / 一日遊 / 交通）。
 * 資料來自 src/data/experiences.js。
 *
 * 在度假小屋頁排成一列「目錄」：上方一條粗線，每一格用細線分隔，
 * 有 link 的整格都可以點，滑過時底色加深、箭頭往前推。
 *
 * 資料裡有 link 就整格可點；沒有就只顯示文字。
 */
export default function ExperienceCard({ experience, index = 0 }) {
  const { title, description, link } = experience;

  const content = (
    <>
      <span aria-hidden="true" className="numeral text-xl text-brass">
        {String(index + 1).padStart(2, "0")}
      </span>

      <h3 className="mt-8 text-[1.5rem] tracking-[0.08em]">{title}</h3>

      <p className="mt-3 flex-1 text-[0.92rem] leading-[1.9] text-muted">
        {description}
      </p>

      {link ? (
        <span className="mt-8 inline-flex items-center gap-2 text-[0.85rem] font-medium tracking-[0.14em] text-ink">
          查看
          <ArrowRight
            size={15}
            strokeWidth={1.75}
            aria-hidden="true"
            className="transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:translate-x-1.5"
          />
        </span>
      ) : null}
    </>
  );

  const className =
    "group flex h-full flex-col border-b border-hairline px-1 py-9 transition-colors duration-500 sm:border-r sm:px-7";

  return link ? (
    <Link
      to={link}
      aria-label={`查看${title}`}
      className={`${className} hover:bg-paper/70`}
    >
      {content}
    </Link>
  ) : (
    <article className={className}>{content}</article>
  );
}
