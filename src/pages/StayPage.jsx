import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, CalendarCheck, MapPin, Navigation } from "lucide-react";
import { Facebook, Line } from "../components/icons/BrandIcons.jsx";
import { availability } from "../data/availability.js";
import availabilityData from "../data/availability.generated.json";
import { businesses } from "../data/businesses.js";
import { environmentPhotos } from "../data/environment.js";
import { experiences } from "../data/experiences.js";
import { foodShops } from "../data/food.js";
import { site } from "../data/site.js";
import { stay } from "../data/stay.js";
import AvailabilityCalendar from "../components/AvailabilityCalendar.jsx";
import EnvironmentGallery from "../components/EnvironmentGallery.jsx";
import ExperienceCard from "../components/ExperienceCard.jsx";
import FoodCard from "../components/FoodCard.jsx";
import { ParallaxImage, useParallax } from "../components/Parallax.jsx";
import PhotoBand from "../components/PhotoBand.jsx";
import Reveal from "../components/Reveal.jsx";
import SectionHeading from "../components/SectionHeading.jsx";
import SocialLinks from "../components/SocialLinks.jsx";

/**
 * 度假小屋頁（/stay）
 *
 * 定位不是「度假小屋介紹頁」，而是「體驗中心」：
 *   Hero → 環境介紹 → 房間洽詢 → 空房查詢 → 度假小屋主人推薦
 *   → 美食地圖入口 → 在地體驗 → 我們的位置
 *
 * 版面節奏：文字段落與滿版視差照片交替出現，
 * 讓長頁面讀起來像翻一本旅宿刊物，不是一路滑過同樣的卡片。
 */
export default function StayPage() {
  // 度假小屋的名稱與訂房連結都來自 businesses.js，不在這裡重複寫一次
  const hotel = businesses.find((business) => business.type === "stay");

  // 只顯示標記為 featured 的店家；完整清單在美食地圖頁
  const recommendedShops = foodShops.filter((shop) => shop.featured);

  const heroBackgroundRef = useParallax({ speed: 0.4 });
  const heroContentRef = useParallax({ speed: -0.12, fade: 0.55 });

  useEffect(() => {
    document.title = `${hotel.name}｜住進來，開始探索這座城市`;
  }, [hotel.name]);

  return (
    <>
      {/* ==================== Hero（滿版照片 + 視差） ==================== */}
      <section className="relative isolate flex h-[100svh] min-h-[34rem] flex-col overflow-hidden bg-forest text-white">
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          <div ref={heroBackgroundRef} className="absolute inset-0 will-change-transform">
            <img
              src={hotel.image}
              alt=""
              width={1280}
              height={720}
              fetchPriority="high"
              decoding="async"
              className="animate-ken-burns h-full w-full object-cover object-[40%_50%]"
            />
          </div>
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(18,24,21,0.5)_0%,rgba(18,24,21,0.1)_35%,rgba(18,24,21,0.2)_60%,rgba(18,24,21,0.75)_100%)]" />
        </div>
        <span className="sr-only">{hotel.imageAlt ?? hotel.name}</span>

        <div className="container-page flex flex-1 items-end pb-14 pt-28 sm:pb-20">
          <div ref={heroContentRef} className="w-full will-change-transform">
            <p className="eyebrow animate-rise text-white/85" style={{ animationDelay: "250ms" }}>
              {hotel.category}
            </p>

            <h1 className="mt-6 text-[clamp(3rem,10vw,8rem)] leading-[1.02] tracking-[0.1em]">
              <span className="line-mask">
                <span style={{ animationDelay: "400ms" }}>{hotel.name}</span>
              </span>
            </h1>

            <div className="mt-8 flex flex-col gap-8 sm:mt-10 md:flex-row md:items-end md:justify-between">
              <p
                className="animate-rise max-w-md text-[1.05rem] leading-relaxed tracking-[0.12em] text-white/85 sm:text-lg"
                style={{ animationDelay: "650ms" }}
              >
                {stay.hero.subtitle}
              </p>

              {/* 主要 CTA：導向外部的訂房需求表單 */}
              <div
                className="animate-rise flex flex-wrap items-center gap-x-4 gap-y-4"
                style={{ animationDelay: "800ms" }}
              >
                <a
                  href={hotel.links.booking}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${stay.hero.ctaLabel}：${hotel.name}`}
                  className="btn btn-light"
                >
                  <CalendarCheck size={17} strokeWidth={1.75} aria-hidden="true" />
                  {stay.hero.ctaLabel}
                  <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
                </a>

                <SocialLinks links={hotel.links} label={hotel.name} tone="dark" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== 01 環境介紹 ==================== */}
      <section
        aria-labelledby="environment-heading"
        className="py-24 sm:py-32 lg:py-40"
      >
        <div className="container-page">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
            <Reveal className="lg:col-span-4">
              <SectionHeading
                index={1}
                eyebrow="Environment"
                title={stay.environment.title}
                titleId="environment-heading"
              />
            </Reveal>

            <div className="space-y-6 lg:col-span-7 lg:col-start-6">
              {stay.environment.intro.map((paragraph, index) => (
                <Reveal key={paragraph} delay={index * 80}>
                  <p
                    className={
                      index === 0
                        ? "font-serif text-[clamp(1.35rem,2.6vw,1.85rem)] leading-[1.7] tracking-[0.04em]"
                        : "text-[0.98rem] leading-[2] text-muted"
                    }
                  >
                    {paragraph}
                  </p>
                </Reveal>
              ))}
            </div>
          </div>

          <div className="mt-16 sm:mt-24">
            <EnvironmentGallery
              photos={environmentPhotos}
              moreLabel={stay.environment.gallery.moreLabel}
              lessLabel={stay.environment.gallery.lessLabel}
            />
          </div>

          {/* 基本設施與服務：用細線表格，不做成卡片 */}
          <div className="mt-24 grid gap-12 border-t border-ink/80 pt-10 sm:mt-32 md:grid-cols-2 md:gap-16">
            <Reveal>
              <h3 className="text-xl tracking-[0.1em]">
                {stay.environment.facilities.title}
              </h3>
              <dl className="mt-6">
                {stay.environment.facilities.items.map((item) => (
                  <div
                    key={item.label}
                    className="grid grid-cols-[4.5rem_1fr] gap-4 border-b border-hairline py-4"
                  >
                    <dt className="text-[0.85rem] font-medium tracking-[0.16em] text-brass">
                      {item.label}
                    </dt>
                    <dd className="text-[0.95rem] leading-relaxed text-ink/80">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </Reveal>

            <Reveal delay={100}>
              <h3 className="text-xl tracking-[0.1em]">
                {stay.environment.services.title}
              </h3>
              <ul className="mt-6">
                {stay.environment.services.items.map((item) => (
                  <li
                    key={item}
                    className="border-b border-hairline py-4 text-[0.95rem] leading-relaxed text-ink/80"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ==================== 房間洽詢（滿版視差照片） ==================== */}
      {/* 房間內部照片不放在網站上，這一段把「看不到」轉成「來問我們」 */}
      <PhotoBand
        src="/images/stay/13.webp"
        alt="從草坪望向遠方的海平線"
        focus="50% 70%"
        className="min-h-[85svh]"
      >
        <div className="container-page py-24 text-center">
          <Reveal>
            {/* 引言用 <p> 而不是標題，因為它不是章節標題，只是一句話。

                以全形逗號切開、每段包成 inline-block：
                中文預設可以在任何字之間斷行，手機上會出現「住進一／段慢下來的
                時光」這種把詞拆開的難看斷法。inline-block 是不可分割的行內方塊，
                瀏覽器會優先在段與段之間換行，也就是斷在逗號後面。
                用 split 而不是寫死，換文案也一樣有效。 */}
            <p className="mx-auto max-w-4xl font-serif text-[clamp(1.75rem,4.6vw,3.4rem)] font-medium leading-[1.5] tracking-[0.1em]">
              {stay.environment.roomInquiry.quote
                .split("，")
                .map((clause, index, clauses) => (
                  <span key={clause} className="inline-block">
                    {clause}
                    {index < clauses.length - 1 ? "，" : ""}
                  </span>
                ))}
            </p>
          </Reveal>

          <Reveal delay={120}>
            <p className="mx-auto mt-8 max-w-xl text-[0.98rem] leading-[1.95] text-white/80">
              {stay.environment.roomInquiry.description}
            </p>
          </Reveal>

          {/* 按鈕就放在這句話下面。讀到、動念、能按，要在同一個畫面裡完成。
              LINE 是實心主按鈕、FB 是線框次按鈕 —— 兩顆一樣重等於沒有指路。
              兩顆都給 min-w：手機上會垂直堆疊，寬度一致才不會參差。 */}
          <Reveal delay={220}>
            <div className="mt-12 flex flex-wrap items-center justify-center gap-4">
              <a
                href={hotel.links.line}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${stay.environment.roomInquiry.lineLabel}：${hotel.name}`}
                className="btn btn-light min-w-[14rem]"
              >
                <Line size={17} strokeWidth={1.75} />
                {stay.environment.roomInquiry.lineLabel}
                <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
              </a>

              <a
                href={hotel.links.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${stay.environment.roomInquiry.facebookLabel}：${hotel.name}`}
                className="btn btn-ghost-light min-w-[14rem]"
              >
                <Facebook size={17} strokeWidth={1.75} />
                {stay.environment.roomInquiry.facebookLabel}
                <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
              </a>
            </div>
          </Reveal>
        </div>
      </PhotoBand>

      {/* ==================== 02 空房查詢 ==================== */}
      <section
        aria-labelledby="availability-heading"
        className="py-24 sm:py-32 lg:py-40"
      >
        <div className="container-page">
          <Reveal>
            <SectionHeading
              index={2}
              eyebrow="Availability"
              title={availability.title}
              description={availability.subtitle}
              titleId="availability-heading"
            />
          </Reveal>

          <Reveal>
            <div className="mt-12 sm:mt-16">
              <AvailabilityCalendar
                rooms={availabilityData.rooms}
                booked={availabilityData.booked}
                generatedAt={availabilityData.generatedAt}
                copy={availability}
              />
            </div>
          </Reveal>

          {/* 看完環境才心動的人，在這裡再接一次訂房 */}
          <Reveal>
            <div className="mt-10 flex justify-center">
              <a
                href={hotel.links.booking}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${stay.environment.ctaLabel}：${hotel.name}`}
                className="btn btn-solid"
              >
                <CalendarCheck size={17} strokeWidth={1.75} aria-hidden="true" />
                {stay.environment.ctaLabel}
                <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ==================== 03 度假小屋主人推薦 ==================== */}
      <section
        aria-labelledby="recommend-heading"
        className="border-t border-hairline bg-paper/50 py-24 sm:py-32"
      >
        <div className="container-page">
          <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <Reveal>
              <SectionHeading
                index={3}
                eyebrow="Recommended"
                title={stay.recommend.title}
                description={stay.recommend.subtitle}
                titleId="recommend-heading"
              />
            </Reveal>
            <Reveal delay={100}>
              <Link to="/food-map" className="link-line shrink-0">
                {stay.foodMapEntry.ctaLabel}
                <ArrowRight size={15} strokeWidth={1.75} aria-hidden="true" />
              </Link>
            </Reveal>
          </div>

          <div className="mt-12 grid gap-5 sm:mt-16 sm:grid-cols-2 lg:grid-cols-3">
            {recommendedShops.map((shop, index) => (
              <Reveal key={shop.id} delay={index * 100} className="h-full">
                <FoodCard shop={shop} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== 美食地圖入口（滿版視差照片） ==================== */}
      <PhotoBand
        src="/images/stay/20.webp"
        alt="夜晚的廊道用餐區，暖黃燈光下擺著原木長桌與木凳"
        focus="50% 65%"
        overlay="bg-[rgba(18,24,21,0.55)]"
        className="min-h-[70svh]"
      >
        <div className="container-page py-24">
          <div className="max-w-2xl">
            <Reveal>
              <p className="eyebrow text-white/70">Food Map</p>
            </Reveal>
            <Reveal delay={80}>
              <h2
                id="food-map-entry-heading"
                className="mt-6 text-[clamp(2rem,5vw,3.6rem)] leading-[1.25] tracking-[0.08em] text-white"
              >
                {stay.foodMapEntry.title}
              </h2>
            </Reveal>
            <Reveal delay={160}>
              <p className="mt-6 max-w-lg text-[0.98rem] leading-[1.95] text-white/75">
                {stay.foodMapEntry.description}
              </p>
            </Reveal>
            <Reveal delay={240}>
              <Link to="/food-map" className="btn btn-light mt-10">
                {stay.foodMapEntry.ctaLabel}
                <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
              </Link>
            </Reveal>
          </div>
        </div>
      </PhotoBand>

      {/* ==================== 04 在地體驗 ==================== */}
      <section
        aria-labelledby="experience-heading"
        className="py-24 sm:py-32 lg:py-40"
      >
        <div className="container-page">
          <Reveal>
            <SectionHeading
              index={4}
              eyebrow="Experience"
              title={stay.experience.title}
              description={stay.experience.subtitle}
              titleId="experience-heading"
            />
          </Reveal>

          <div className="mt-12 grid border-t border-ink/80 sm:mt-16 sm:grid-cols-2 sm:border-l sm:border-l-hairline lg:grid-cols-4">
            {experiences.map((experience, index) => (
              <Reveal key={experience.id} delay={index * 90} className="h-full">
                <ExperienceCard experience={experience} index={index} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== 05 我們的位置 ==================== */}
      <section
        aria-labelledby="location-heading"
        className="pb-24 sm:pb-32 lg:pb-40"
      >
        <div className="container-page grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          <Reveal variant="mask" className="lg:col-span-6">
            <ParallaxImage
              src="/images/stay/06.webp"
              alt="從門外看鏤空鐵花大門，門內是草坪與樹，遠方可見海平線"
              amount={0.1}
              width={1280}
              height={960}
              className="aspect-[4/3] bg-paper"
            />
          </Reveal>

          <div className="lg:col-span-5 lg:col-start-8">
            <Reveal>
              <SectionHeading
                index={5}
                eyebrow="Location"
                title={stay.location.title}
                titleId="location-heading"
              />
            </Reveal>

            <Reveal delay={100}>
              <p className="mt-8 flex items-start gap-3 font-serif text-[1.2rem] leading-[1.8] tracking-[0.06em]">
                <MapPin
                  size={18}
                  strokeWidth={1.5}
                  aria-hidden="true"
                  className="mt-1.5 shrink-0 text-brass"
                />
                <span>
                  <span className="sr-only">地址：</span>
                  {site.contact.address}
                </span>
              </p>
            </Reveal>

            <Reveal delay={180}>
              <div className="mt-10 flex flex-wrap gap-3">
                <a
                  href={stay.location.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-solid"
                >
                  <Navigation size={16} strokeWidth={1.75} aria-hidden="true" />
                  開始導航
                </a>

                <a
                  href={stay.location.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline"
                >
                  <MapPin size={16} strokeWidth={1.75} aria-hidden="true" />
                  查看地圖
                </a>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
