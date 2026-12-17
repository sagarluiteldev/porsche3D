"use client";

import type { CSSProperties, PointerEvent } from "react";
import { useCallback, useEffect, useState } from "react";
import type { FeaturedSlide, SiteDictionary } from "@/content/site";
import {
  ModelStage,
  type ArViewerState,
  type ModelLoadStatus,
} from "@/components/ModelStage";

type GarageViewerProps = {
  slide: FeaturedSlide;
  copy: SiteDictionary["garage"];
};

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export function GarageViewer({ slide, copy }: GarageViewerProps) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const [viewerStatus, setViewerStatus] = useState<{
    modelStatus: ModelLoadStatus;
    arState: ArViewerState;
    canActivateAR: boolean;
  }>({
    modelStatus: slide.modelPath ? "loading" : "ready",
    arState: slide.modelPath ? "loading" : "unsupported",
    canActivateAR: false,
  });

  const usesModel = Boolean(slide.modelPath);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 860px)");
    const update = () => setIsMobileViewport(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const handleStatusChange = useCallback(
    (status: {
      modelStatus: ModelLoadStatus;
      arState: ArViewerState;
      canActivateAR: boolean;
    }) => {
      setViewerStatus(status);
    },
    [],
  );

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (usesModel || !dragging) {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const offsetX = (event.clientX - rect.left) / rect.width;
    const offsetY = (event.clientY - rect.top) / rect.height;

    setTilt({
      x: clamp((0.5 - offsetY) * 10, -9, 9),
      y: clamp((offsetX - 0.5) * 24, -18, 18),
    });
  };

  const resetTilt = () => {
    if (usesModel) return;
    setTilt({ x: 0, y: 0 });
    setDragging(false);
  };

  const arStatusText = (() => {
    if (viewerStatus.modelStatus === "loading") {
      return copy.arStatusLoading;
    }
    if (viewerStatus.arState === "active") {
      return copy.arStatusActive;
    }
    if (viewerStatus.arState === "failed") {
      return copy.arStatusFailed;
    }
    if (viewerStatus.canActivateAR) {
      return copy.arStatusReady;
    }
    return isMobileViewport ? copy.arStatusUnsupported : copy.arStatusDesktop;
  })();

  const arTone =
    viewerStatus.modelStatus === "loading"
      ? "is-loading"
      : viewerStatus.arState === "failed"
        ? "is-warning"
        : viewerStatus.canActivateAR || viewerStatus.arState === "active"
          ? "is-ready"
          : "is-desktop";

  const style = {
    "--garage-top": slide.accent.top,
    "--garage-haze": slide.accent.haze,
    "--garage-glow": slide.accent.glow,
    "--garage-tilt-x": `${tilt.x}deg`,
    "--garage-tilt-y": `${tilt.y}deg`,
  } as CSSProperties;

  return (
    <div
      className="garage-scene"
      style={style}
      data-lenis-prevent="true"
      onPointerDown={() => {
        if (!usesModel) setDragging(true);
      }}
      onPointerUp={() => {
        if (!usesModel) setDragging(false);
      }}
      onPointerCancel={resetTilt}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
    >
      <div className="garage-light" />
      <div className="garage-floor-glow" />

      <div className="garage-hud">
        <span className="garage-badge">{copy.badge}</span>
        <span className={`ar-status-pill ${arTone}`} role="status" aria-live="polite">
          <span className="ar-status-dot" aria-hidden="true" />
          <span>{arStatusText}</span>
        </span>
      </div>

      {viewerStatus.modelStatus === "loading" && (
        <div className="garage-loading-indicator" aria-hidden="true">
          <span className="garage-loading-bar" />
        </div>
      )}

      <div className={`garage-vehicle ${usesModel ? "is-model" : "is-tiltable"}`}>
        <ModelStage
          slide={slide}
          variant="garage"
          arButtonLabel={copy.arButton}
          onStatusChange={handleStatusChange}
        />
      </div>
    </div>
  );
}
