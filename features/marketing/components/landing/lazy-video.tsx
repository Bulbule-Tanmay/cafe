"use client";

import { useEffect, useRef } from "react";

interface LazyVideoProps {
  src: string;
  poster: string;
  width: number;
  height: number;
  className?: string;
}

/** Loads and plays below-the-fold looping video only when scrolled near. */
export function LazyVideo({ src, poster, width, height, className }: LazyVideoProps) {
  const ref = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        el.play().catch(() => {});
      },
      { rootMargin: "250px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      width={width}
      height={height}
      muted
      loop
      playsInline
      preload="none"
      disablePictureInPicture
      aria-hidden="true"
      className={className}
    />
  );
}
