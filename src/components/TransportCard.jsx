import RouteSteps from "./RouteSteps.jsx";

/**
 * 交通路線卡片（從玉里 / 花蓮 / 台東 / 機場來、自己開車）。
 * 資料來自 src/data/transport.js，這個元件只負責顯示。
 */
export default function TransportCard({ route, index = 0 }) {
  const { title, recommended, steps, alongTheWay, notes } = route;

  return (
    <article className="card p-7 sm:p-9">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-baseline gap-4 text-[1.35rem] tracking-[0.06em] sm:text-[1.5rem]">
          <span aria-hidden="true" className="numeral text-xl text-brass">
            {String(index + 1).padStart(2, "0")}
          </span>
          {title}
        </h2>

        {recommended ? (
          <span className="tag text-brass">最推薦</span>
        ) : null}
      </div>

      {steps.length > 0 ? (
        <div className="mt-6 border-t border-hairline pt-6">
          <RouteSteps steps={steps} />
        </div>
      ) : null}

      {alongTheWay ? (
        <div className="mt-5">
          <p className="text-[0.72rem] font-medium tracking-[0.28em] text-brass">
            沿途可以順遊
          </p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {alongTheWay.map((place) => (
              <li
                key={place}
                className="border border-hairline px-3 py-1.5 text-[0.85rem] tracking-[0.04em] text-ink"
              >
                {place}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {notes.length > 0 ? (
        <ul className="mt-5 space-y-2">
          {notes.map((note) => (
            <li
              key={note}
              className="flex items-start gap-2.5 text-[0.875rem] leading-relaxed text-muted"
            >
              <span aria-hidden="true" className="mt-[0.8em] h-px w-3 shrink-0 bg-brass" />
              {note}
            </li>
          ))}
        </ul>
      ) : null}
    </article>
  );
}
