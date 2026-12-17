"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import type { FeaturedSlide, SiteDictionary } from "@/content/site";

type RacingPreloaderProps = {
  slide: FeaturedSlide;
  copy: SiteDictionary["preloader"];
  loadProgress: number;
  modelReady: boolean;
  onComplete: () => void;
};

type SmokePuff = {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  age: number;
  life: number;
  opacity: number;
};

const VIEWBOX_SIZE = 320;
const CENTER = VIEWBOX_SIZE / 2;
const ORBIT_RADIUS = 78;
// Exact world-space radii & angular offsets of rear tires at -28deg slip angle
const OUTER_SKID_RADIUS = 98.3;
const OUTER_TIRE_OFFSET_DEG = -84.9;
const INNER_SKID_RADIUS = 77.1;
const INNER_TIRE_OFFSET_DEG = -73.9;
const SMOKE_POOL_SIZE = 24;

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
  const driftRigRef = useRef<SVGGElement>(null);
  const carChassisRef = useRef<SVGGElement>(null);
  const skidLayerRef = useRef<SVGGElement>(null);
  const smokeRefs = useRef<Array<SVGCircleElement | null>>([]);

  targetProgressRef.current =
    modelReady || timedOut ? 1 : Math.min(0.94, Math.max(0.12, loadProgress));

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const minTimer = window.setTimeout(() => setMinElapsed(true), prefersReduced ? 180 : 1200);
    const skipTimer = window.setTimeout(() => setCanSkip(true), 1500);
    const safetyTimer = window.setTimeout(() => setTimedOut(true), 6500);

    return () => {
      window.clearTimeout(minTimer);
      window.clearTimeout(skipTimer);
      window.clearTimeout(safetyTimer);
    };
  }, []);

  useEffect(() => {
    document.body.classList.add("is-preloading");
    return () => {
      document.body.classList.remove("is-preloading");
    };
  }, []);

  // GSAP-driven SVG car drift donut + synced skid tracks + rear-tire smoke particle pool
  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rig = driftRigRef.current;
    const chassis = carChassisRef.current;
    const skids = skidLayerRef.current;
    if (!rig || !chassis || !skids) return;

    if (prefersReduced) {
      gsap.set(rig, { rotation: -25, svgOrigin: `${CENTER} ${CENTER}` });
      gsap.set(skids, { rotation: -25, svgOrigin: `${CENTER} ${CENTER}` });
      return;
    }

    const state = { angle: 0 };
    const puffs: SmokePuff[] = Array.from({ length: SMOKE_POOL_SIZE }, () => ({
      active: false,
      x: CENTER,
      y: CENTER,
      vx: 0,
      vy: 0,
      radius: 4,
      age: 0,
      life: 0.7,
      opacity: 0,
    }));

    let puffCursor = 0;
    let spawnAccumulator = 0;

    // Subtle throttle / slip-angle sway on the drifting chassis
    const swayTween = gsap.to(chassis, {
      rotation: -30,
      duration: 0.55,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut",
      svgOrigin: `${CENTER} ${CENTER - ORBIT_RADIUS}`,
    });

    const orbitTween = gsap.to(state, {
      angle: -360,
      duration: 1.55,
      repeat: -1,
      ease: "none",
    });

    const spawnPuff = (radiusOffset: number, tireOffsetDeg: number, angleDeg: number) => {
      const puff = puffs[puffCursor];
      puffCursor = (puffCursor + 1) % SMOKE_POOL_SIZE;

      const rad = ((angleDeg + tireOffsetDeg) * Math.PI) / 180;
      const radialX = Math.cos(rad);
      const radialY = Math.sin(rad);
      // Trailing clockwise tangent behind counter-clockwise car motion
      const tangentX = -radialY;
      const tangentY = radialX;

      puff.active = true;
      puff.x = CENTER + radialX * radiusOffset + (Math.random() - 0.5) * 3;
      puff.y = CENTER + radialY * radiusOffset + (Math.random() - 0.5) * 3;
      puff.vx = radialX * (14 + Math.random() * 12) + tangentX * (18 + Math.random() * 14);
      puff.vy = radialY * (14 + Math.random() * 12) + tangentY * (18 + Math.random() * 14);
      puff.radius = 4.2 + Math.random() * 3.2;
      puff.age = 0;
      puff.life = 0.6 + Math.random() * 0.35;
      puff.opacity = 0.8;
    };

    const tick = (_time: number, deltaMs: number) => {
      const dt = Math.min(deltaMs / 1000, 0.05);

      // Sync car rig and dual skid mark arcs to exact orbit angle
      gsap.set(rig, { rotation: state.angle, svgOrigin: `${CENTER} ${CENTER}` });
      gsap.set(skids, { rotation: state.angle, svgOrigin: `${CENTER} ${CENTER}` });

      spawnAccumulator += dt;
      if (spawnAccumulator >= 0.03) {
        spawnAccumulator = 0;
        spawnPuff(OUTER_SKID_RADIUS, OUTER_TIRE_OFFSET_DEG, state.angle);
        spawnPuff(INNER_SKID_RADIUS, INNER_TIRE_OFFSET_DEG, state.angle);
      }

      for (let i = 0; i < SMOKE_POOL_SIZE; i += 1) {
        const puff = puffs[i];
        const el = smokeRefs.current[i];
        if (!el) continue;

        if (!puff.active) {
          el.setAttribute("opacity", "0");
          continue;
        }

        puff.age += dt;
        const t = puff.age / puff.life;
        if (t >= 1) {
          puff.active = false;
          el.setAttribute("opacity", "0");
          continue;
        }

        puff.x += puff.vx * dt;
        puff.y += puff.vy * dt;
        puff.vx *= 0.96;
        puff.vy *= 0.96;

        const curRadius = puff.radius * (1 + t * 2.1);
        const curOpacity = puff.opacity * (1 - t) * (1 - t);

        el.setAttribute("cx", puff.x.toFixed(1));
        el.setAttribute("cy", puff.y.toFixed(1));
        el.setAttribute("r", curRadius.toFixed(1));
        el.setAttribute("opacity", curOpacity.toFixed(2));
      }
    };

    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      swayTween.kill();
      orbitTween.kill();
    };
  }, []);

  // Smoothly interpolate progress readout toward actual hero 3D loadProgress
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

  // Exit once hero 3D model is ready (or timeout) and minimum drift cycle completed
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
  const isReadyState = modelReady && percent >= 99;

  // Dual skid mark arc lengths (~145deg and ~130deg behind rear wheels)
  const outerCircumference = 2 * Math.PI * OUTER_SKID_RADIUS;
  const innerCircumference = 2 * Math.PI * INNER_SKID_RADIUS;

  return (
    <div
      className={`racing-preloader drift-preloader ${exiting ? "is-exiting" : ""}`}
      role="status"
      aria-live="polite"
      aria-label={`${slide.title} ${copy.calibrating} ${percent}%`}
    >
      <div className="drift-asphalt-grain" aria-hidden="true" />

      <div className="racing-preloader-core">
        <div className="drift-stage">
          <svg
            className="drift-svg"
            viewBox={`0 0 ${VIEWBOX_SIZE} ${VIEWBOX_SIZE}`}
            aria-hidden="true"
          >
            <defs>
              {/* Soft fade mask trailing behind the drifting tires */}
              <linearGradient id="skidFadeOuter" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#090b0f" stopOpacity="0.92" />
                <stop offset="55%" stopColor="#090b0f" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#090b0f" stopOpacity="0" />
              </linearGradient>

              <linearGradient id="headlightBeam" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
              </linearGradient>

              <filter id="smokeBlur" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="2.4" />
              </filter>
            </defs>

            {/* Subtle skidpad center ring */}
            <circle
              cx={CENTER}
              cy={CENTER}
              r={ORBIT_RADIUS}
              fill="none"
              stroke="rgba(255, 255, 255, 0.045)"
              strokeWidth="36"
            />
            <circle
              cx={CENTER}
              cy={CENTER}
              r={OUTER_SKID_RADIUS + 16}
              fill="none"
              stroke="rgba(255, 255, 255, 0.05)"
              strokeWidth="1"
              strokeDasharray="6 8"
            />

            {/* Dual rotating tire skid marks locked behind rear wheels */}
            <g ref={skidLayerRef}>
              {/* Outer rear tire rubber streak */}
              <circle
                cx={CENTER}
                cy={CENTER}
                r={OUTER_SKID_RADIUS}
                fill="none"
                stroke="url(#skidFadeOuter)"
                strokeWidth="5.5"
                strokeLinecap="round"
                strokeDasharray={`${outerCircumference * 0.42} ${outerCircumference}`}
                transform={`rotate(${OUTER_TIRE_OFFSET_DEG} ${CENTER} ${CENTER})`}
              />
              {/* Inner rear tire rubber streak */}
              <circle
                cx={CENTER}
                cy={CENTER}
                r={INNER_SKID_RADIUS}
                fill="none"
                stroke="url(#skidFadeOuter)"
                strokeWidth="5.5"
                strokeLinecap="round"
                strokeDasharray={`${innerCircumference * 0.36} ${innerCircumference}`}
                transform={`rotate(${INNER_TIRE_OFFSET_DEG} ${CENTER} ${CENTER})`}
              />
            </g>

            {/* Billowing tire smoke cloud layer */}
            <g filter="url(#smokeBlur)">
              {Array.from({ length: SMOKE_POOL_SIZE }).map((_, idx) => (
                <circle
                  key={idx}
                  ref={(el) => {
                    smokeRefs.current[idx] = el;
                  }}
                  cx={CENTER}
                  cy={CENTER}
                  r="6"
                  fill="#eef2f6"
                  opacity="0"
                />
              ))}
            </g>

            {/* Drifting top-down Porsche sports car */}
            <g ref={driftRigRef}>
              <g
                ref={carChassisRef}
                transform={`translate(${CENTER}, ${CENTER - ORBIT_RADIUS}) rotate(-28)`}
              >
                {/* Ground shadow */}
                <rect
                  x="-31"
                  y="-14"
                  width="64"
                  height="32"
                  rx="13"
                  fill="rgba(0, 0, 0, 0.48)"
                  transform="translate(2, 4)"
                />

                {/* Headlight beams */}
                <polygon
                  points="-30,-9 -72,-20 -72,-2 -30,-5"
                  fill="url(#headlightBeam)"
                />
                <polygon
                  points="-30,9 -72,20 -72,2 -30,5"
                  fill="url(#headlightBeam)"
                />

                {/* Front counter-steered tires (car nose points left -X) */}
                <rect
                  x="-23"
                  y="-15.5"
                  width="11"
                  height="4.5"
                  rx="1.6"
                  fill="#0b0d11"
                  transform="rotate(20 -17.5 -13.2)"
                />
                <rect
                  x="-23"
                  y="11"
                  width="11"
                  height="4.5"
                  rx="1.6"
                  fill="#0b0d11"
                  transform="rotate(20 -17.5 13.2)"
                />

                {/* Rear wide tires */}
                <rect x="11" y="-16" width="12" height="5" rx="1.6" fill="#0b0d11" />
                <rect x="11" y="11" width="12" height="5" rx="1.6" fill="#0b0d11" />

                {/* Sculpted Porsche top-down bodywork */}
                <path
                  d="M -30 -8
                     C -30 -12.5, -24 -14.5, -16 -14.5
                     L 15 -14.5
                     C 24 -14.5, 29 -11.5, 29 -7.5
                     L 29 7.5
                     C 29 11.5, 24 14.5, 15 14.5
                     L -16 14.5
                     C -24 14.5, -30 12.5, -30 8 Z"
                  fill="#f3f5f8"
                  stroke="#cfd5de"
                  strokeWidth="0.9"
                />

                {/* Subtle Porsche racing stripe */}
                <rect x="-27" y="-2.2" width="52" height="4.4" rx="1" fill="#e10600" opacity="0.88" />

                {/* Hood crease lines */}
                <path
                  d="M -26 -6.5 L -11 -8.5 M -26 6.5 L -11 8.5"
                  stroke="rgba(15, 20, 28, 0.16)"
                  strokeWidth="0.9"
                  strokeLinecap="round"
                />

                {/* Side mirrors */}
                <ellipse cx="-10" cy="-15.5" rx="2.2" ry="1.4" fill="#e2e6ec" />
                <ellipse cx="-10" cy="15.5" rx="2.2" ry="1.4" fill="#e2e6ec" />

                {/* Panoramic cabin glass + roof */}
                <path
                  d="M -12 -9.5
                     C -12 -10.5, -6 -11, 2 -10.5
                     L 15 -8.5
                     C 18 -8, 19 -5, 19 0
                     C 19 5, 18 8, 15 8.5
                     L 2 10.5
                     C -6 11, -12 10.5, -12 9.5 Z"
                  fill="#141820"
                />

                {/* Roof glass reflection */}
                <path
                  d="M -5 -7.5 L 11 -6.2 L 11 6.2 L -5 7.5 Z"
                  fill="#202633"
                />
                <path
                  d="M -8 -6.5 C -4 -7.5, 2 -7.5, 6 -6.5"
                  stroke="rgba(255,255,255,0.22)"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  fill="none"
                />

                {/* Rear GT wing */}
                <rect
                  x="24.5"
                  y="-13.5"
                  width="5"
                  height="27"
                  rx="2"
                  fill="#151820"
                  stroke="rgba(255,255,255,0.22)"
                  strokeWidth="0.6"
                />

                {/* Signature Porsche rear lightbar */}
                <rect x="27.2" y="-11" width="1.8" height="22" rx="0.9" fill="#ff1e1e" />

                {/* LED headlights */}
                <ellipse cx="-27.5" cy="-9.5" rx="2" ry="2.6" fill="#ffffff" />
                <ellipse cx="-27.5" cy="9.5" rx="2" ry="2.6" fill="#ffffff" />
              </g>
            </g>
          </svg>
        </div>

        <div className="racing-telemetry-meta">
          <span className="racing-kicker">{copy.telemetryLabel}</span>
          <strong className="racing-car-name">{slide.title}</strong>
          <span className="racing-car-sub">
            {slide.subtitle} · {slide.specs.horsepower} · {String(percent).padStart(2, "0")}%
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
