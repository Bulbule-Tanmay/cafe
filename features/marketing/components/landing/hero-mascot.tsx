"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Coffee } from "lucide-react";

/** Full-viewport flanked hero featuring the animated Cryemic barista mascot. */
export function HeroMascot() {
  const introRef = useRef<HTMLVideoElement | null>(null);
  const shineRef = useRef<HTMLVideoElement | null>(null);
  const [shining, setShining] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const intro = introRef.current;
    const shine = shineRef.current;
    if (reduce || !intro || !shine) return;

    let timer: ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;
    let heroVisible = true;

    const io = new IntersectionObserver(
      (entries) => {
        heroVisible = entries.some((e) => e.isIntersecting);
      },
      { threshold: 0.1 }
    );
    io.observe(intro);

    const triggerShine = () => {
      if (cancelled) return;
      if (!heroVisible) {
        timer = setTimeout(triggerShine, 2000);
        return;
      }
      shine.currentTime = 0;
      shine
        .play()
        .then(() => {
          setShining(true);
        })
        .catch(() => {
          setShining(false);
        });
    };

    const onShineEnded = () => {
      setShining(false);
      timer = setTimeout(triggerShine, 3600);
    };

    const onIntroEnded = () => {
      timer = setTimeout(triggerShine, 1200);
    };

    intro.addEventListener("ended", onIntroEnded);
    shine.addEventListener("ended", onShineEnded);
    intro.play().catch(() => {
      // Poster fallback stays visible if autoplay is blocked.
    });

    return () => {
      cancelled = true;
      io.disconnect();
      if (timer) clearTimeout(timer);
      intro.removeEventListener("ended", onIntroEnded);
      shine.removeEventListener("ended", onShineEnded);
    };
  }, []);

  return (
    <section className="mp-hero" aria-labelledby="hero-title">
      <div className="mp-hero__glow" aria-hidden="true" />

      <h1 id="hero-title" className="mp-hero__title">
        <span className="mp-hero__col mp-hero__col--left">
          <span className="mp-hero__line">Your</span>{" "}
          <span className="mp-hero__line">café</span>
          <br className="mp-hero__br" />
          <span className="mp-hero__line">deserves</span>
          <br className="mp-hero__br" />
        </span>
        <span className="mp-hero__col mp-hero__col--right">
          <span className="mp-hero__line">to run</span>
          <span className="mp-hero__line mp-hero__line--accent">
            <em>smarter.</em>
          </span>
        </span>
      </h1>

      <div className="mp-hero__floor" aria-hidden="true" />

      <div
        className="mp-hero__mascot"
        role="img"
        aria-label="Cryemic barista mascot in sunglasses and apron folding arms"
      >
        <video
          ref={introRef}
          className="mp-hero__video"
          poster="/mascot/poster.webp"
          src="/mascot/intro.webm"
          muted
          playsInline
          preload="auto"
          disablePictureInPicture
          aria-hidden="true"
        />
        <video
          ref={shineRef}
          className={`mp-hero__video mp-hero__video--shine ${shining ? "is-on" : ""}`}
          src="/mascot/shine.webm"
          muted
          playsInline
          preload="none"
          disablePictureInPicture
          aria-hidden="true"
        />
      </div>

      {/* Clean floating action pills at the foot of the hero stage */}
      <div className="mp-hero__actions">
        <Link
          href="/signup"
          className="mp-cta-pill h-11 sm:h-12 px-5 sm:px-7 text-[0.92rem] sm:text-base whitespace-nowrap shadow-[0_14px_34px_-14px_rgba(22,122,0,0.65)]"
        >
          Start free trial
          <ArrowRight className="mp-arrow w-4 h-4" />
        </Link>
        <Link
          href="/cafe-mocha"
          className="inline-flex items-center justify-center gap-1.5 h-11 sm:h-12 px-4 sm:px-6 rounded-full bg-white/95 backdrop-blur-sm border border-[#0f1a0c29] hover:bg-wash text-ink text-xs sm:text-sm font-bold whitespace-nowrap shadow-[0_12px_28px_-16px_rgba(15,26,12,0.45)] transition-colors"
        >
          <Coffee className="w-4 h-4 text-brand-deep" />
          Live demo
        </Link>
      </div>
    </section>
  );
}
