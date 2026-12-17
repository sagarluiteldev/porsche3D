"use client";

import { useEffect, useRef } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";

declare global {
  interface Window {
    __lenis?: Lenis | null;
  }
}

export function smoothScrollTo(target: number | HTMLElement, offset = 0) {
  if (typeof window === "undefined") return;
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (window.__lenis && !prefersReduced) {
    window.__lenis.scrollTo(target, { offset, duration: 1.05 });
    return;
  }

  if (typeof target === "number") {
    window.scrollTo({
      top: target + offset,
      behavior: prefersReduced ? "auto" : "smooth",
    });
  } else {
    const top = target.getBoundingClientRect().top + window.scrollY + offset;
    window.scrollTo({
      top,
      behavior: prefersReduced ? "auto" : "smooth",
    });
  }
}

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      window.__lenis = null;
      return;
    }

    const lenis = new Lenis({
      lerp: 0.085,
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.4,
    });

    lenisRef.current = lenis;
    window.__lenis = lenis;

    gsap.ticker.lagSmoothing(0);

    const update = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(update);

    return () => {
      gsap.ticker.remove(update);
      lenis.destroy();
      lenisRef.current = null;
      window.__lenis = null;
    };
  }, []);

  return <>{children}</>;
}
