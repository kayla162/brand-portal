import { useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import Reveal from "./Reveal.jsx";

/**
 * ============================================================================
 *  環境照相簿（度假小屋頁的「環境介紹」區）
 * ----------------------------------------------------------------------------
 *  照片資料來自 src/data/environment.js，這個元件只負責顯示。
 *
 *  為什麼預設只顯示 8 張：
 *    共有 26 張照片，全部攤開的話手機上要滑十幾排才走得到下一區，
 *    後面的訂房按鈕會被埋得太深。預設收起來，想看的人點一下就有。
 *    順序永遠是資料裡的順序，展開只是把後面的接上去，不會重排。
 *
 *  照片統一裁成 4:3 顯示：
 *    原始照片橫幅直幅混雜，若照原比例排，每一排高度都不一樣會很凌亂。
 *    主體偏下方的照片在資料裡用 focus 欄位指定對焦位置，避免被裁掉。
 * ============================================================================
 */

/** 預設顯示張數。改這個數字就能調整「一開始看到幾張」 */
const INITIAL_COUNT = 8;


export default function EnvironmentGallery({ photos, moreLabel, lessLabel }) {
  const [expanded, setExpanded] = useState(false);
  const toggleRef = useRef(null);

  const hasMore = photos.length > INITIAL_COUNT;
  const visiblePhotos = expanded || !hasMore ? photos : photos.slice(0, INITIAL_COUNT);

  function toggle() {
    const next = !expanded;
    setExpanded(next);

    // 收合時上方會突然少掉十幾排，畫面等於瞬間往下跳一大段。
    // 把按鈕捲回視線內，使用者才不會迷路。
    if (!next) {
      requestAnimationFrame(() => {
        toggleRef.current?.scrollIntoView({ block: "center" });
      });
    }
  }

  return (
    <div>
      {/* 偶數欄往下錯開，排起來像攝影集的版面，而不是整齊的縮圖牆 */}
      <ul className="grid grid-cols-2 gap-x-3 gap-y-3 sm:gap-x-5 sm:gap-y-5 lg:grid-cols-4 [&>li:nth-child(even)]:mt-10 sm:[&>li:nth-child(even)]:mt-16">
        {visiblePhotos.map((photo, index) => (
          <li key={photo.id}>
            {/* 進場動畫的延遲最多累積到第 4 張，否則展開後最後一張要等很久才出現 */}
            <Reveal variant="mask" delay={(index % 4) * 90}>
              <figure className="img-zoom overflow-hidden bg-paper">
                <div className="aspect-[4/3]">
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    width={1280}
                    height={960}
                    loading="lazy"
                    decoding="async"
                    style={photo.focus ? { objectPosition: photo.focus } : undefined}
                    className="h-full w-full object-cover"
                  />
                </div>
              </figure>
            </Reveal>
            <p aria-hidden="true" className="numeral mt-2 text-[0.8rem] text-muted">
              {String(index + 1).padStart(2, "0")}
            </p>
          </li>
        ))}
      </ul>

      {hasMore ? (
        <div className="mt-14 flex justify-center">
          <button
            ref={toggleRef}
            type="button"
            onClick={toggle}
            aria-expanded={expanded}
            className="btn btn-outline"
          >
            {expanded
              ? lessLabel
              : moreLabel.replace("{count}", String(photos.length))}
            <ChevronDown
              size={16}
              strokeWidth={2}
              aria-hidden="true"
              className={`transition-transform duration-300 ease-out ${
                expanded ? "rotate-180" : ""
              }`}
            />
          </button>
        </div>
      ) : null}
    </div>
  );
}
