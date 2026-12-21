import { stay } from "../data/stay.js";
import { ParallaxImage, useParallax } from "./Parallax.jsx";
import Reveal from "./Reveal.jsx";

/**
 * 首頁第二屏：一段開場文字 + 兩張錯落的實景照片。
 *
 * 文案直接沿用 stay.js 的環境介紹第一段，不在這裡另寫一份，
 * 改環境介紹時首頁會一起更新。
 *
 * 兩張照片用不同的視差速度，捲動時會彼此錯開，產生前後的景深。
 */
const PHOTOS = {
  wide: {
    src: "/images/stay/13.webp",
    alt: "遼闊的草坪與水泥步道，左側涼棚下擺著白色桌椅，遠方是海平線",
  },
  tall: {
    src: "/images/stay/15.webp",
    alt: "大樹下的木板鞦韆，草坡後方是遠處的太平洋",
  },
};

export default function HomeIntro() {
  const [lead, , moment] = stay.environment.intro;
  const tallRef = useParallax({ speed: -0.12 });

  return (
    <section
      id="intro"
      aria-label="關於和顏悦舍"
      className="scroll-mt-20 py-24 sm:py-32 lg:py-40"
    >
      <div className="container-page grid items-center gap-16 lg:grid-cols-12 lg:gap-10">
        {/* ---------- 文字 ---------- */}
        <div className="lg:col-span-5">
          <Reveal>
            <p className="eyebrow">台東・長濱</p>
          </Reveal>
          <Reveal delay={100}>
            <p className="mt-8 font-serif text-[clamp(1.65rem,3.4vw,2.6rem)] font-medium leading-[1.55] tracking-[0.04em]">
              {lead}
            </p>
          </Reveal>
          <Reveal delay={200}>
            <p className="mt-8 max-w-md text-[0.98rem] leading-[2] text-muted">
              {moment}
            </p>
          </Reveal>
        </div>

        {/* ---------- 照片拼貼 ---------- */}
        <div className="relative lg:col-span-7 lg:col-start-6">
          <Reveal variant="mask" className="ml-auto w-[88%] sm:w-[82%]">
            <ParallaxImage
              src={PHOTOS.wide.src}
              alt={PHOTOS.wide.alt}
              amount={0.12}
              width={1280}
              height={960}
              className="aspect-[4/3]"
            />
          </Reveal>

          <div
            ref={tallRef}
            className="relative -mt-[34%] w-[46%] bg-canvas p-2 will-change-transform sm:w-[40%] sm:p-3"
          >
            <Reveal variant="mask" delay={200}>
              <ParallaxImage
                src={PHOTOS.tall.src}
                alt={PHOTOS.tall.alt}
                amount={0.1}
                width={960}
                height={1280}
                className="aspect-[3/4]"
              />
            </Reveal>
          </div>

          <p className="absolute bottom-0 right-0 max-w-[48%] text-right text-[0.78rem] leading-relaxed tracking-[0.12em] text-muted">
            <span className="numeral mr-2 text-base text-brass">i.</span>
            從草坪望向太平洋
          </p>
        </div>
      </div>
    </section>
  );
}
