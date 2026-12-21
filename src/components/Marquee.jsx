/**
 * 一條緩慢橫向流動的地名帶，當作區塊之間的轉場。
 *
 * 內容重複兩次並位移 -50%，接縫處看不出斷點。
 * 純裝飾，所以整條對輔助科技隱藏。
 * 使用者關閉動態效果時，index.css 會讓它停住。
 */
export default function Marquee({ items, className = "" }) {
  const row = items.map((item) => (
    <span key={item} className="flex shrink-0 items-center gap-10 pr-10 sm:gap-16 sm:pr-16">
      <span>{item}</span>
      <span className="numeral text-[0.6em] text-brass">✳</span>
    </span>
  ));

  return (
    <div
      aria-hidden="true"
      className={`overflow-hidden border-y border-hairline py-6 sm:py-8 ${className}`}
    >
      <div className="animate-marquee flex w-max font-serif text-[clamp(1.5rem,4vw,3rem)] font-medium tracking-[0.12em] text-ink/80">
        {row}
        {row}
      </div>
    </div>
  );
}
