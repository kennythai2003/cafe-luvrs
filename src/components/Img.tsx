import { useState, type ImgHTMLAttributes } from "react";
import { photoUrl } from "../data/photos";

interface Props extends Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "width" | "height"> {
  src: string;
  /** requested pixel width from the image cdn (the element itself is sized with css) */
  w: number;
  /** optional crop height from the cdn */
  h?: number;
  /** a tint shown while the photo loads, and if it fails */
  placeholder?: string;
}

// Lazy, cdn-sized photo with a soft fade-in and a graceful fallback. Style-agnostic: concepts
// size and round it with className.
export function Img({ src, w, h, alt, className = "", placeholder = "rgba(120,100,80,.12)", style, ...rest }: Props) {
  const [state, setState] = useState<"loading" | "ok" | "error">("loading");
  const srcSet = src.startsWith("https://images.unsplash.com") ? `${photoUrl(src, w, h)} 1x, ${photoUrl(src, Math.round(w * 2), h ? Math.round(h * 2) : undefined, 60)} 2x` : undefined;
  return (
    <img
      src={photoUrl(src, w, h)}
      srcSet={srcSet}
      alt={alt}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onLoad={() => setState("ok")}
      onError={() => setState("error")}
      className={`${className} transition-opacity duration-500 ${state === "ok" ? "opacity-100" : "opacity-0"}`}
      style={{ backgroundColor: placeholder, ...style }}
      {...rest}
    />
  );
}
