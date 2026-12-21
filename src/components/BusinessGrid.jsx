import { businesses } from "../data/businesses.js";
import { site } from "../data/site.js";
import BusinessCard from "./BusinessCard.jsx";
import Reveal from "./Reveal.jsx";
import SectionHeading from "./SectionHeading.jsx";

/**
 * 品牌區。
 *
 * 不再是一格一格的卡片，而是像雜誌內頁一樣一列一個品牌：
 *   桌機 → 照片與文字左右並排，每一列左右交替
 *   手機 → 照片在上、文字在下
 *
 * 品牌數量不限，以後加到 4、5、6 個品牌都不用改程式，
 * 左右交替會自動延續下去。
 */
export default function BusinessGrid() {
  const { eyebrow, title, description } = site.brandsSection;

  return (
    <section
      id="brands"
      aria-labelledby="brands-heading"
      className="scroll-mt-20 pb-24 pt-8 sm:pb-36"
    >
      <div className="container-page">
        <Reveal>
          <SectionHeading
            eyebrow={eyebrow}
            title={title}
            description={description}
            titleId="brands-heading"
          />
        </Reveal>

        <div className="mt-16 flex flex-col gap-24 sm:mt-24 sm:gap-32 lg:gap-40">
          {businesses.map((business, index) => (
            <BusinessCard
              key={business.id}
              business={business}
              index={index}
              reversed={index % 2 === 1}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
