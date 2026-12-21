/**
 * 一連串「站點 → 站點 → 站點」的路線。
 * 行程頁（半日遊 / 一日遊）和交通頁都用這個，樣式才會一致。
 *
 * steps 是陣列，每一項 { emoji, name }。
 * emoji 欄位保留在資料裡，但不顯示 —— 改用細線與圓點串起每一站，像路線圖。
 *
 * 手機上直排（一站一行），平板以上橫排並自動換行，不會超出畫面。
 */
export default function RouteSteps({ steps, label = "路線" }) {
  if (!steps || steps.length === 0) return null;

  return (
    <div>
      {label ? (
        <p className="text-[0.72rem] font-medium tracking-[0.28em] text-brass">{label}</p>
      ) : null}

      <ol className="mt-4 flex flex-col gap-0 sm:flex-row sm:flex-wrap sm:items-center sm:gap-y-3">
        {steps.map((step, index) => {
          const isLast = index === steps.length - 1;

          return (
            <li
              key={`${step.name}-${index}`}
              className="relative flex items-center pb-3 pl-6 sm:pb-0 sm:pl-0"
            >
              {/* 手機：左側直線 + 圓點 */}
              <span
                aria-hidden="true"
                className={`absolute left-[5px] top-[0.7rem] w-px bg-hairline sm:hidden ${
                  isLast ? "hidden" : "h-full"
                }`}
              />
              <span
                aria-hidden="true"
                className="absolute left-0 top-[0.45rem] h-[11px] w-[11px] rounded-full border border-forest bg-canvas sm:hidden"
              />

              <span className="text-[0.95rem] tracking-[0.06em] text-ink">{step.name}</span>

              {/* 平板以上：站與站之間一段細線 */}
              {!isLast ? (
                <span
                  aria-hidden="true"
                  className="mx-3 hidden h-px w-6 bg-ink/35 sm:inline-block"
                />
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
