/**
 * 區塊標題（編號 + 小標 + 主標題 + 說明）。
 * 首頁、度假小屋頁與所有子頁面都用同一個，整站標題節奏才會一致。
 *
 * level：
 *   2（預設）→ 用 <h2>，適合頁面中的其中一個區塊
 *   1        → 用 <h1>，適合整個頁面的主標題（子頁面用這個），字級更大
 *
 * index：（選填）區塊編號，例如 1 → 顯示成斜體的「01」
 *
 * emoji：仍接受這個欄位（資料檔裡還留著），但刻意不顯示。
 *   標題前面加 emoji 是模板網站最常見的樣子，
 *   改用編號與細線來分段，整體才有編排過的質感。
 *
 * 其他欄位都可以不給：沒給就不會顯示。
 */
export default function SectionHeading({
  index,
  eyebrow,
  title,
  description,
  titleId,
  level = 2,
  tone = "dark",
  className = "",
}) {
  const Heading = level === 1 ? "h1" : "h2";
  const isLight = tone === "light";

  return (
    <div className={`max-w-3xl ${className}`}>
      {index !== undefined || eyebrow ? (
        <div className="flex items-baseline gap-5">
          {index !== undefined ? (
            <span
              aria-hidden="true"
              className={`numeral text-2xl ${isLight ? "text-white/60" : "text-brass"}`}
            >
              {String(index).padStart(2, "0")}
            </span>
          ) : null}
          {eyebrow ? (
            <p className={`eyebrow ${isLight ? "text-white/70" : ""}`}>{eyebrow}</p>
          ) : null}
        </div>
      ) : null}

      <Heading
        id={titleId}
        className={[
          level === 1
            ? "text-[clamp(2.4rem,6vw,4.25rem)] leading-[1.15]"
            : "text-[clamp(1.9rem,4.2vw,3.1rem)] leading-[1.25]",
          "tracking-[0.06em]",
          index !== undefined || eyebrow ? "mt-6" : "",
          isLight ? "text-white" : "",
        ].join(" ")}
      >
        {title}
      </Heading>

      {description ? (
        <p
          className={`mt-6 max-w-xl text-[0.98rem] leading-[1.95] ${
            isLight ? "text-white/70" : "text-muted"
          }`}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
