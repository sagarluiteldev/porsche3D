"use client";

import { useEffect, useRef, useState } from "react";
import { CrestIcon } from "@/components/CrestIcon";
import type { FeaturedSlide, SiteDictionary } from "@/content/site";

type RacingPreloaderProps = {
  slide: FeaturedSlide;
  copy: SiteDictionary["preloader"];
  loadProgress: number;
  modelReady: boolean;
  onComplete: () => void;
};

const TICK_COUNT = 28;
const ARC_RADIUS = 88;
const ARC_CIRCUMFERENCE = 2 * Math.PI * ARC_RADIUS;
const SWEEP_RATIO = 240 / 360; // 240-degree motorsport tach sweep
const SWEEP_LENGTH = ARC_CIRCUMFERENCE * SWEEP_RATIO;

export function RacingPreloader({
  slide,
  copy,
  loadProgress,
  modelReady,
  onComplete,
}: RacingPreloaderProps) {
  const [displayProgress, setDisplayProgress] = useState(0);
  const [minElapsed, setMinElapsed] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [canSkip, setCanSkip] = useState(false);
  const [exiting, setExiting] = useState(false);
  const completedRef = useRef(false);
  const targetProgressRef = useRef(0);

  targetProgressRef.current = modelReady || timedOut ? 1 : Math.min(0.94, Math.max(0.12, loadProgress));

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const minTimer = window.setTimeout(() => setMinElapsed(true), prefersReduced ? 180 : 950);
    const skipTimer = window.setTimeout(() => setCanSkip(true), 1400);
    const safetyTimer = window.setTimeout(() => setTimedOut(true), 6500);

    return () => {
      window.clearTimeout(minTimer);
      window.clearTimeout(skipTimer);
      window.clearTimeout(safetyTimer);
    };
  }, []);

  // Lock body scroll while preloader covers viewport
  useEffect(() => {
    document.body.classList.add("is-preloading");
    return () => {
      document.body.classList.remove("is-preloading");
    };
  }, []);

  // Smoothly interpolate tachometer needle/arc toward actual loadProgress
  useEffect(() => {
    let raf = 0;
    const step = () => {
      setDisplayProgress((prev) => {
        const target = targetProgressRef.current;
        const diff = target - prev;
        if (Math.abs(diff) < 0.004) {
          return target;
        }
        return prev + diff * 0.14;
      });
      raf = window.requestAnimationFrame(step);
    };
    raf = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(raf);
  }, []);

  // Exit once both real hero model (or safety timeout) and minimum rev sweep complete
  useEffect(() => {
    if (completedRef.current) return;
    if ((modelReady || timedOut) && minElapsed && displayProgress >= 0.985) {
      completedRef.current = true;
      setExiting(true);
      document.body.classList.remove("is-preloading");
      const timer = window.setTimeout(() => {
        onComplete();
      }, 480);
      return () => window.clearTimeout(timer);
    }
  }, [modelReady, timedOut, minElapsed, displayProgress, onComplete]);

  const handleSkip = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    setExiting(true);
    document.body.classList.remove("is-preloading");
    window.setTimeout(() => {
      onComplete();
    }, 320);
  };

  const percent = Math.min(100, Math.round(displayProgress * 100));
  const activeTicks = Math.round(displayProgress * TICK_COUNT);
  const dashOffset = SWEEP_LENGTH * (1 - displayProgress);
  const isReadyState = modelReady && percent >= 99;

  return (
    <div
      className={`racing-preloader ${exiting ? "is-exiting" : ""}`}
      role="status"
      aria-live="polite"
      aria-label={`${slide.title} ${copy.calibrating} ${percent}%`}
    >
      <div className="racing-grid-bg" aria-hidden="true" />
      <div className="racing-track-glow" aria-hidden="true" />

      <div className="racing-preloader-core">
        <div className="racing-tach-wrap">
          <svg className="racing-tach-svg" viewBox="0 0 220 220" aria-hidden="true">
            <defs>
              <linearGradient id="porscheRevGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#e5e7eb" />
                <stop offset="68%" stopColor="#ffffff" />
                <stop offset="100%" stopColor="#e10600" />
              </linearGradient>
            </defs>

            {/* Radial RPM ticks */}
            {Array.from({ length: TICK_COUNT }).map((_, i) => {
              const angleDeg = -210 + (i / (TICK_COUNT - 1)) * 240;
              const isLit = i < activeTicks;
              const isRedline = i >= TICK_COUNT - 5;
              return (
                <line
                  key={i}
                  x1="110"
                  y1="14"
                  x2="110"
                  y2={i % 3 === 0 ? "26" : "21"}
                  transform={`rotate(${angleDeg + 90} 110 110)`}
                  className={`tach-tick ${isLit ? "is-lit" : ""} ${isRedline ? "is-redline" : ""}`}
                />
              );
            })}

            {/* Base arc track */}
            <circle
              cx="110"
              cy="110"
              r={ARC_RADIUS}
              fill="none"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={`${SWEEP_LENGTH} ${ARC_CIRCUMFERENCE}`}
              transform="rotate(150 110 110)"
            />

            {/* Active telemetry sweep arc */}
            <circle
              cx="110"
              cy="110"
              r={ARC_RADIUS}
              fill="none"
              stroke="url(#porscheRevGrad)"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={`${SWEEP_LENGTH} ${ARC_CIRCUMFERENCE}`}
              strokeDashoffset={dashOffset}
              transform="rotate(150 110 110)"
            />
          </svg>

          <div className="racing-tach-center">
            <CrestIcon className="racing-crest" />
            <div className="racing-percent">
              <span>{String(percent).padStart(2, "0")}</span>
              <small>%</small>
            </div>
          </div>
        </div>

        <div className="racing-telemetry-meta">
          <span className="racing-kicker">{copy.telemetryLabel}</span>
          <strong className="racing-car-name">{slide.title}</strong>
          <span className="racing-car-sub">
            {slide.subtitle} · {slide.specs.horsepower}
          </span>
        </div>

        <div className="racing-pit-bar">
          <progress
            className="racing-progress-native"
            value={percent}
            max={100}
            aria-label={copy.calibrating}
          />
          <div className="racing-status-line">
            <span className={`racing-status-dot ${isReadyState ? "is-green" : ""}`} aria-hidden="true" />
            <span>{isReadyState ? copy.ready : copy.calibrating}</span>
          </div>
        </div>

        {canSkip && !exiting && (
          <button type="button" className="racing-skip-btn" onClick={handleSkip}>
            {copy.skip}
          </button>
        )}
      </div>
    </div>
  );
}
