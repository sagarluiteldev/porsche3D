"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Suspense,
  createElement,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import {
  dictionaries,
  featuredSlides,
  type Locale,
} from "@/content/site";

type MobileArPageProps = {
  locale: Locale;
};

type ModelViewerEl = HTMLElement & {
  canActivateAR?: boolean;
  loaded?: boolean;
};

let arViewerPromise: Promise<unknown> | null = null;
function loadModelViewer() {
  if (typeof window === "undefined") return Promise.resolve();
  if (!arViewerPromise) {
    arViewerPromise = import(
      /* webpackPreload: true */
      "@google/model-viewer"
    );
  }
  return arViewerPromise;
}

if (typeof window !== "undefined") {
  void loadModelViewer();
}

function MobileArViewerInner({ locale }: MobileArPageProps) {
  const copy = dictionaries[locale];
  const searchParams = useSearchParams();
  const initialCarParam = searchParams.get("car");

  const [selectedIndex, setSelectedIndex] = useState(() => {
    if (!initialCarParam) return 0;
    const idx = featuredSlides.findIndex((s) => s.id === initialCarParam);
    return idx !== -1 ? idx : 0;
  });
  const [viewerReady, setViewerReady] = useState(false);
  const [progress, setProgress] = useState(0);
  const [modelLoaded, setModelLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [canActivateAR, setCanActivateAR] = useState(false);
  const [arStatus, setArStatus] = useState<"idle" | "active" | "failed">("idle");
  const [arScale, setArScale] = useState<"auto" | "fixed">("auto");

  const viewerRef = useRef<ModelViewerEl | null>(null);
  const slide = featuredSlides[selectedIndex];

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  useEffect(() => {
    let active = true;
    void loadModelViewer().then(() => {
      if (active) setViewerReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setModelLoaded(false);
    setHasError(false);
    setProgress(0);
    setArStatus("idle");
  }, [slide.modelPath]);

  useEffect(() => {
    const el = viewerRef.current;
    if (!el || !viewerReady) return;

    const onProgress = (event: Event) => {
      const detail = (event as CustomEvent<{ totalProgress?: number }>).detail;
      if (typeof detail?.totalProgress === "number") {
        setProgress(detail.totalProgress);
      }
    };

    const onLoad = () => {
      setModelLoaded(true);
      setHasError(false);
      setProgress(1);
      setCanActivateAR(Boolean(el.canActivateAR));
    };

    const onError = () => {
      setHasError(true);
      setModelLoaded(true);
      setProgress(1);
      setCanActivateAR(false);
    };

    const onArStatus = (event: Event) => {
      const status = (event as CustomEvent<{ status?: string }>).detail?.status;
      if (status === "session-started" || status === "object-placed") {
        setArStatus("active");
      } else if (status === "failed") {
        setArStatus("failed");
      } else {
        setArStatus("idle");
      }
      setCanActivateAR(Boolean(el.canActivateAR));
    };

    el.addEventListener("progress", onProgress);
    el.addEventListener("load", onLoad);
    el.addEventListener("error", onError);
    el.addEventListener("ar-status", onArStatus);

    if (el.loaded) {
      onLoad();
    }

    return () => {
      el.removeEventListener("progress", onProgress);
      el.removeEventListener("load", onLoad);
      el.removeEventListener("error", onError);
      el.removeEventListener("ar-status", onArStatus);
    };
  }, [viewerReady, slide.modelPath]);

  const selectModel = (index: number) => {
    setSelectedIndex(index);
    const nextId = featuredSlides[index].id;
    const url = new URL(window.location.href);
    url.searchParams.set("car", nextId);
    window.history.replaceState(null, "", url.toString());
  };

  const sceneStyle = {
    "--ar-glow": slide.accent.glow,
    "--ar-top": slide.accent.top,
  } as CSSProperties;

  const statusText = !modelLoaded
    ? copy.garage.arStatusLoading
    : arStatus === "active"
      ? copy.garage.arStatusActive
      : arStatus === "failed"
        ? copy.garage.arStatusFailed
        : canActivateAR
          ? copy.garage.arStatusReady
          : copy.garage.arStatusUnsupported;

  const statusTone = !modelLoaded
    ? "is-loading"
    : arStatus === "failed"
      ? "is-warning"
      : canActivateAR || arStatus === "active"
        ? "is-ready"
        : "is-desktop";

  return (
    <main className="ar-only-shell" style={sceneStyle}>
      <div className="ar-only-glow" aria-hidden="true" />

      <header className="ar-only-header">
        <Link href={`/${locale}`} className="ar-only-back">
          <span aria-hidden="true">←</span>
          <span>{copy.arPage.backToShowcase}</span>
        </Link>

        <div className="ar-only-title">
          <strong>{slide.title}</strong>
          <span>
            {slide.subtitle} · {slide.specs.year}
          </span>
        </div>

        <button
          type="button"
          className={`ar-scale-toggle ${arScale === "fixed" ? "is-locked" : ""}`}
          aria-pressed={arScale === "fixed"}
          onClick={() => setArScale((s) => (s === "auto" ? "fixed" : "auto"))}
        >
          {arScale === "fixed" ? copy.arPage.scaleReal : copy.arPage.scaleFree}
        </button>
      </header>

      <section className="ar-only-stage" aria-label={`${slide.title} 3D & AR Viewer`}>
        <div className="ar-only-status-row">
          <span className={`ar-status-pill ${statusTone}`} role="status" aria-live="polite">
            <span className="ar-status-dot" aria-hidden="true" />
            <span>{statusText}</span>
          </span>
        </div>

        {!modelLoaded && (
          <div className="ar-only-progress-wrap" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)}>
            <div className="ar-only-progress-track">
              <div
                className="ar-only-progress-fill"
                style={{ transform: `scaleX(${Math.max(0.08, progress)})` }}
              />
            </div>
            <span className="ar-only-progress-text">
              {copy.arPage.loadingModel} {Math.round(progress * 100)}%
            </span>
          </div>
        )}

        {hasError ? (
          <div className="ar-only-error">
            <p>{copy.arPage.errorText}</p>
          </div>
        ) : (
          createElement(
            "model-viewer",
            {
              ref: viewerRef,
              src: slide.modelPath ?? undefined,
              poster: slide.imagePath,
              alt: slide.alt,
              className: "ar-only-viewer",
              "camera-controls": "",
              "disable-pan": "",
              "touch-action": "none",
              "camera-orbit": "248deg 74deg 104%",
              "min-camera-orbit": "auto 20deg auto",
              "max-camera-orbit": "auto 88deg auto",
              "field-of-view": "26deg",
              "min-field-of-view": "14deg",
              "max-field-of-view": "38deg",
              "interpolation-decay": "160",
              "shadow-intensity": "1.5",
              "shadow-softness": "0.75",
              exposure: "1.15",
              "environment-image": "neutral",
              "interaction-prompt": "none",
              loading: "eager",
              reveal: "auto",
              ar: "",
              "ar-modes": "webxr scene-viewer quick-look",
              "ar-placement": "floor",
              "ar-scale": arScale,
            },
            <button slot="ar-button" type="button" className="ar-only-launch-button">
              <svg
                className="ar-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M4 18v3h3M20 18v3h-3M4 6V3h3M20 6V3h-3" />
                <path d="M12 8l-6 3.5v7l6 3.5 6-3.5v-7L12 8z" />
                <path d="M12 8v14M6 11.5l6 3.5 6-3.5" />
              </svg>
              <span>{copy.garage.arButton}</span>
            </button>,
          )
        )}

        {modelLoaded && !canActivateAR && (
          <p className="ar-only-fallback-hint">{copy.arPage.unsupportedHint}</p>
        )}
      </section>

      <footer className="ar-only-footer">
        <p className="ar-only-hint">{copy.arPage.hint}</p>
        <div className="ar-only-switcher" role="tablist" aria-label={copy.garage.selectorLabel}>
          {featuredSlides.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={idx === selectedIndex}
              className={`ar-only-tab ${idx === selectedIndex ? "is-active" : ""}`}
              onClick={() => selectModel(idx)}
            >
              <strong>{item.title}</strong>
              <small>{item.specs.horsepower}</small>
            </button>
          ))}
        </div>
      </footer>
    </main>
  );
}

export function MobileArPage({ locale }: MobileArPageProps) {
  return (
    <Suspense fallback={<main className="ar-only-shell" />}>
      <MobileArViewerInner locale={locale} />
    </Suspense>
  );
}
