import { ParallaxImage } from "./Parallax.jsx";

/**
 * 滿版視差照片帶：照片在框內緩慢位移，上面疊一層深色與文字。
 * 首頁與度假小屋頁的段落轉場都用這個元件。
 *
 * children 放要疊在照片上的內容（引言、按鈕…），沒給就只是一張照片。
 */
export default function PhotoBand({
  src,
  alt = "",
  focus,
  amount = 0.16,
  overlay = "bg-[rgba(18,24,21,0.45)]",
  className = "min-h-[70svh]",
  children,
}) {
  return (
    <div className={`relative isolate flex items-center overflow-hidden bg-forest text-white ${className}`}>
      <ParallaxImage
        src={src}
        alt={alt}
        focus={focus}
        amount={amount}
        className="absolute! inset-0 -z-20"
      />
      <div aria-hidden="true" className={`absolute inset-0 -z-10 ${overlay}`} />
      {children}
    </div>
  );
}
