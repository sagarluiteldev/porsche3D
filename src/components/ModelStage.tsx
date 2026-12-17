"use client";

import Image from "next/image";
import { createElement, useEffect, useRef, useState } from "react";
import type { FeaturedSlide } from "@/content/site";

export type ModelLoadStatus = "loading" | "ready" | "error";
export type ArViewerState = "loading" | "ready" | "active" | "unsupported" | "failed";

let modelViewerPromise: Promise<unknown> | null = null;

function ensureModelViewerLoaded(): Promise<unknown> {
  if (typeof window === "undefined") {
    return Promise.resolve();
  }
  if (!modelViewerPromise) {
    modelViewerPromise = import(
      /* webpackPreload: true */
      "@google/model-viewer"
    );
  }
  return modelViewerPromise;
}

if (typeof window !== "undefined") {
  void ensureModelViewerLoaded();
}

type ModelViewerElement = HTMLElement & {
  cameraOrbit: string;
  canActivateAR?: boolean;
  activateAR?: () => Promise<void> | void;
};

type ModelStageProps = {
  slide: FeaturedSlide;
  priority?: boolean;
  variant?: "hero" | "collection" | "garage";
  hoverRotation?: boolean;
  /** Scroll-driven rotation offset for hero (degrees, 0 = default side view) */
  scrollRotation?: number;
  arButtonLabel?: string;
  onLoadProgress?: (progress: number) => void;
  onStatusChange?: (status: {
    modelStatus: ModelLoadStatus;
    arState: ArViewerState;
    canActivateAR: boolean;
  }) => void;
};

export function ModelStage({
  slide,
  priority = false,
  variant = "hero",
  hoverRotation = false,
  scrollRotation = 0,
  arButtonLabel = "View in Your Space",
  onLoadProgress,
  onStatusChange,
}: ModelStageProps) {
  const [viewerReady, setViewerReady] = useState(false);
  const [hasModelError, setHasModelError] = useState(false);
  const [modelStatus, setModelStatus] = useState<ModelLoadStatus>("loading");
  const [shouldMountViewer, setShouldMountViewer] = useState(variant !== "collection");

  const containerRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<ModelViewerElement | null>(null);
  const onStatusChangeRef = useRef(onStatusChange);
  const onLoadProgressRef = useRef(onLoadProgress);
  onStatusChangeRef.current = onStatusChange;
  onLoadProgressRef.current = onLoadProgress;

  const shouldUseModel = Boolean(slide.modelPath);
  const className = `model-viewer model-viewer-${variant}`;
  const imageClassName = `stage-image stage-image-${variant}`;

  const imageSize =
    variant === "garage"
      ? { width: 980, height: 560 }
      : variant === "collection"
        ? { width: 760, height: 400 }
        : { width: 1600, height: 800 };

  // Defer WebGL context creation for off-screen collection cards until near viewport
  useEffect(() => {
    if (variant !== "collection" || shouldMountViewer) return;
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setShouldMountViewer(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldMountViewer(true);
          observer.disconnect();
        }
      },
      { rootMargin: "450px 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [variant, shouldMountViewer]);

  useEffect(() => {
    setHasModelError(false);
    setModelStatus(shouldUseModel ? "loading" : "ready");
    if (shouldUseModel) {
      onStatusChangeRef.current?.({
        modelStatus: "loading",
        arState: "loading",
        canActivateAR: false,
      });
    }
  }, [slide.modelPath, shouldUseModel]);

  useEffect(() => {
    if (!shouldUseModel || !shouldMountViewer) return;
    let mounted = true;
    void ensureModelViewerLoaded().then(() => {
      if (mounted) setViewerReady(true);
    });
    return () => {
      mounted = false;
    };
  }, [shouldUseModel, shouldMountViewer]);

  useEffect(() => {
    const el = viewerRef.current;
    if (!el || !shouldUseModel || !viewerReady || !shouldMountViewer) return;

    const syncReadyState = () => {
      const canAr = Boolean(el.canActivateAR);
      setHasModelError(false);
      setModelStatus("ready");
      onLoadProgressRef.current?.(1);
      onStatusChangeRef.current?.({
        modelStatus: "ready",
        arState: canAr ? "ready" : "unsupported",
        canActivateAR: canAr,
      });
    };

    const handleProgress = (event: Event) => {
      const detail = (event as CustomEvent<{ totalProgress?: number }>).detail;
      if (typeof detail?.totalProgress === "number") {
        onLoadProgressRef.current?.(detail.totalProgress);
      }
    };

    const handleError = () => {
      setHasModelError(true);
      setModelStatus("error");
      onLoadProgressRef.current?.(1);
      onStatusChangeRef.current?.({
        modelStatus: "error",
        arState: "failed",
        canActivateAR: false,
      });
    };

    const handleArStatus = (event: Event) => {
      const detail = (event as CustomEvent<{ status?: string }>).detail;
      const status = detail?.status;
      const canAr = Boolean(el.canActivateAR);

      if (status === "session-started" || status === "object-placed") {
        onStatusChangeRef.current?.({
          modelStatus: "ready",
          arState: "active",
          canActivateAR: canAr,
        });
      } else if (status === "failed") {
        onStatusChangeRef.current?.({
          modelStatus: "ready",
          arState: "failed",
          canActivateAR: canAr,
        });
      } else {
        onStatusChangeRef.current?.({
          modelStatus: "ready",
          arState: canAr ? "ready" : "unsupported",
          canActivateAR: canAr,
        });
      }
    };

    el.addEventListener("progress", handleProgress);
    el.addEventListener("error", handleError);
    el.addEventListener("load", syncReadyState);
    el.addEventListener("ar-status", handleArStatus);

    // If cached model already loaded before listener attached
    if ((el as unknown as { loaded?: boolean }).loaded) {
      syncReadyState();
    }

    return () => {
      el.removeEventListener("progress", handleProgress);
      el.removeEventListener("error", handleError);
      el.removeEventListener("load", syncReadyState);
      el.removeEventListener("ar-status", handleArStatus);
    };
  }, [shouldUseModel, viewerReady, shouldMountViewer, slide.modelPath]);

  // Scroll-driven rotation for hero variant
  useEffect(() => {
    const el = viewerRef.current;
    if (!el || !viewerReady || variant !== "hero") return;
    el.cameraOrbit = `${270 + scrollRotation}deg 72deg 55%`;
  }, [scrollRotation, viewerReady, variant]);

  // Hover rotation for collection variant
  useEffect(() => {
    const el = viewerRef.current;
    if (!el || !viewerReady || !shouldMountViewer || variant !== "collection") return;
    el.cameraOrbit = hoverRotation ? "282deg 72deg 94%" : "250deg 74deg 98%";
  }, [hoverRotation, viewerReady, shouldMountViewer, variant]);

  if (shouldUseModel && !hasModelError && shouldMountViewer) {
    const props: Record<string, unknown> = {
      src: slide.modelPath ?? undefined,
      alt: slide.alt,
      "interpolation-decay": "180",
      "touch-action": "pan-y",
      "shadow-intensity": "1.6",
      "shadow-softness": "0.7",
      exposure: "1.15",
      "environment-image": "neutral",
      "interaction-prompt": "none",
      "interaction-prompt-style": "basic",
      ref: viewerRef,
      className,
    };

    if (variant === "hero") {
      props["disable-zoom"] = "";
      props["camera-orbit"] = "270deg 72deg 55%";
      props["min-camera-orbit"] = "auto auto auto";
      props["max-camera-orbit"] = "auto auto auto";
      props["field-of-view"] = "16deg";
      props["loading"] = "eager";
      props["reveal"] = "auto";
    } else if (variant === "garage") {
      props["camera-controls"] = "";
      props["disable-pan"] = "";
      props["camera-orbit"] = "250deg 72deg 102%";
      props["min-camera-orbit"] = "auto 25deg auto";
      props["max-camera-orbit"] = "auto 88deg auto";
      props["min-field-of-view"] = "14deg";
      props["max-field-of-view"] = "34deg";
      props["field-of-view"] = "24deg";
      props["loading"] = "eager";
      props["reveal"] = "auto";
      props["ar"] = "";
      props["ar-modes"] = "webxr scene-viewer quick-look";
      props["ar-placement"] = "floor";
      props["ar-scale"] = "auto";
    } else {
      props["disable-zoom"] = "";
      props["poster"] = slide.imagePath;
      props["camera-orbit"] = "250deg 74deg 98%";
      props["field-of-view"] = "22deg";
      props["loading"] = "lazy";
      props["reveal"] = "auto";
    }

    const arButton =
      variant === "garage" ? (
        <button slot="ar-button" type="button" className="custom-ar-button">
          <svg
            className="ar-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M4 18v3h3M20 18v3h-3M4 6V3h3M20 6V3h-3" />
            <path d="M12 8l-6 3.5v7l6 3.5 6-3.5v-7L12 8z" />
            <path d="M12 8v14M6 11.5l6 3.5 6-3.5" />
          </svg>
          <span>{arButtonLabel}</span>
        </button>
      ) : undefined;

    return (
      <div
        ref={containerRef}
        className={`model-stage-host model-stage-host-${variant} ${modelStatus === "loading" ? "is-loading" : "is-ready"}`}
      >
        {createElement("model-viewer", props, arButton)}
      </div>
    );
  }

  return (
    <div ref={containerRef} className={`model-stage-host model-stage-host-${variant}`}>
      <Image
        src={slide.imagePath}
        alt={slide.alt}
        width={imageSize.width}
        height={imageSize.height}
        priority={priority}
        className={imageClassName}
      />
    </div>
  );
}
