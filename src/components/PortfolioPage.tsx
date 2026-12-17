"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import QRCode from "qrcode";
import { CrestIcon } from "@/components/CrestIcon";
import { GarageViewer } from "@/components/GarageViewer";
import { ModelStage } from "@/components/ModelStage";
import { RacingPreloader } from "@/components/RacingPreloader";
import { smoothScrollTo } from "@/components/SmoothScroll";
import {
  dictionaries,
  featuredSlides,
  localeLabels,
  locales,
  type Locale,
} from "@/content/site";

type PortfolioPageProps = {
  locale: Locale;
};

type SectionLink = {
  id: string;
  label: string;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

const revealVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  },
};

export function PortfolioPage({ locale }: PortfolioPageProps) {
  const copy = dictionaries[locale];
  const heroRef = useRef<HTMLElement>(null);
  const overviewRef = useRef<HTMLElement>(null);
  const slideRefs = useRef<Array<HTMLDivElement | null>>([]);
  const activeIndexRef = useRef(0);

  const [activeIndex, setActiveIndex] = useState(0);
  const [garageIndex, setGarageIndex] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [languageOpen, setLanguageOpen] = useState(false);
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [heroProgress, setHeroProgress] = useState(0);
  const [heroReady, setHeroReady] = useState(false);

  const lastIndex = featuredSlides.length - 1;
  const activeSlide = featuredSlides[activeIndex];
  const garageSlide = featuredSlides[garageIndex];

  // Sync <html lang> with active locale for accessibility and screen readers
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  // Read optional ?car=ID query param (e.g. from desktop AR QR handoff)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const carId = params.get("car");
    if (carId) {
      const index = featuredSlides.findIndex((slide) => slide.id === carId);
      if (index !== -1) {
        setGarageIndex(index);
        const timer = window.setTimeout(() => {
          const section = document.getElementById("garage");
          if (section) {
            smoothScrollTo(section);
          }
        }, 450);
        return () => window.clearTimeout(timer);
      }
    }
  }, [locale]);

  // Generate QR code locally pointing to the dedicated fast mobile 3D/AR route
  useEffect(() => {
    if (typeof window === "undefined") return;
    const url = `${window.location.origin}/${locale}/ar?car=${garageSlide.id}`;
    let cancelled = false;

    void QRCode.toDataURL(url, {
      width: 192,
      margin: 1,
      color: {
        dark: "#0a0a0a",
        light: "#ffffff",
      },
    })
      .then((dataUrl) => {
        if (!cancelled) setQrDataUrl(dataUrl);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl("");
      });

    return () => {
      cancelled = true;
    };
  }, [locale, garageSlide.id]);

  const sectionLinks = useMemo<SectionLink[]>(
    () => [
      { id: "overview", label: copy.nav.about },
      { id: "garage", label: copy.nav.garage },
      { id: "collection", label: copy.nav.collection },
      { id: "details", label: copy.nav.details },
    ],
    [copy.nav.about, copy.nav.collection, copy.nav.details, copy.nav.garage],
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const vehicles = featuredSlides
      .map((slide, index) => ({
        kind: "vehicle" as const,
        id: slide.id,
        title: slide.title,
        subtitle: `${slide.subtitle} · ${slide.price}`,
        index,
      }))
      .filter(
        (item) =>
          !q ||
          item.title.toLowerCase().includes(q) ||
          item.id.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q),
      );

    const sections = sectionLinks
      .map((sec) => ({
        kind: "section" as const,
        id: sec.id,
        title: sec.label,
        subtitle: copy.nav.searchHint,
      }))
      .filter((item) => !q || item.title.toLowerCase().includes(q) || item.id.toLowerCase().includes(q));

    return [...vehicles, ...sections];
  }, [copy.nav.searchHint, searchQuery, sectionLinks]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setSearchOpen(false);
        setLanguageOpen(false);
        return;
      }

      const target = event.target as HTMLElement | null;
      const isEditing =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if (event.key === "/" && !isEditing) {
        event.preventDefault();
        setMenuOpen(false);
        setLanguageOpen(false);
        setSearchOpen(true);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest("[data-language-switcher]")) {
        setLanguageOpen(false);
      }
      if (!target.closest("[data-menu-shell]")) {
        setMenuOpen(false);
      }
      if (!target.closest("[data-search-shell]")) {
        setSearchOpen(false);
      }
    };

    document.addEventListener("click", onPointerDown);
    return () => {
      document.removeEventListener("click", onPointerDown);
    };
  }, []);

  // Direct DOM/ref scroll choreography for hero stage (avoids 60fps React re-renders)
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;

    const applyHeroVisuals = () => {
      frame = 0;
      const viewport = window.innerHeight || 1;
      const rect = hero.getBoundingClientRect();
      const trackRange = Math.max(hero.offsetHeight - viewport, 1);
      const motionRange = Math.max(trackRange - viewport * 0.35, 1);
      const travelled = clamp(-rect.top, 0, trackRange);
      const motion = clamp((travelled / motionRange) * lastIndex, 0, lastIndex);
      const nextActive = Math.round(motion);

      if (nextActive !== activeIndexRef.current) {
        activeIndexRef.current = nextActive;
        setActiveIndex(nextActive);
      }

      slideRefs.current.forEach((slideEl, index) => {
        if (!slideEl) return;
        const distance = index - motion;
        const isCurrent = index === nextActive;

        if (isCurrent) {
          const progress = clamp(Math.abs(distance) * 2, 0, 1);
          const eased = (1 - Math.cos(progress * Math.PI)) / 2;
          const opacity = 1 - eased;
          const translateY = prefersReduced ? 0 : distance * 130;
          const scale = prefersReduced ? 1 : 1 - eased * 0.05;
          const scrollTurn = prefersReduced ? 0 : distance * 22;

          slideEl.style.opacity = String(opacity);
          slideEl.style.transform = `translate3d(0, ${translateY}px, 0) scale(${scale})`;
          slideEl.style.visibility = "visible";
          slideEl.style.pointerEvents = "auto";
          slideEl.style.zIndex = "50";

          const viewer = slideEl.querySelector("model-viewer") as
            | (HTMLElement & { cameraOrbit?: string })
            | null;
          if (viewer && "cameraOrbit" in viewer) {
            viewer.cameraOrbit = `${270 + scrollTurn}deg 72deg 55%`;
          }
        } else {
          const translateY = prefersReduced ? 0 : distance > 0 ? 130 : -130;
          slideEl.style.opacity = "0";
          slideEl.style.transform = `translate3d(0, ${translateY}px, 0) scale(0.95)`;
          slideEl.style.visibility = "hidden";
          slideEl.style.pointerEvents = "none";
          slideEl.style.zIndex = "10";
        }
      });
    };

    const onScroll = () => {
      if (frame !== 0) return;
      frame = window.requestAnimationFrame(applyHeroVisuals);
    };

    applyHeroVisuals();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      if (frame !== 0) {
        window.cancelAnimationFrame(frame);
      }
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [lastIndex]);

  const jumpToSlide = useCallback(
    (index: number) => {
      const hero = heroRef.current;
      if (!hero) return;

      const viewport = window.innerHeight || 1;
      const trackRange = Math.max(hero.offsetHeight - viewport, 1);
      const motionRange = Math.max(trackRange - viewport * 0.35, 1);
      const perSlide = motionRange / Math.max(lastIndex, 1);
      const heroTop = hero.getBoundingClientRect().top + window.scrollY;
      const nextTop = heroTop + perSlide * clamp(index, 0, lastIndex);

      smoothScrollTo(nextTop);
    },
    [lastIndex],
  );

  const jumpToSection = useCallback((id: string) => {
    setMenuOpen(false);
    setSearchOpen(false);
    setLanguageOpen(false);
    const section = document.getElementById(id);
    if (section) {
      smoothScrollTo(section);
    }
  }, []);

  const openGarage = useCallback(
    (index: number) => {
      setGarageIndex(index);
      jumpToSection("garage");
    },
    [jumpToSection],
  );

  const handleSelectSearchResult = (
    item: (typeof searchResults)[number],
  ) => {
    setSearchOpen(false);
    setSearchQuery("");
    if (item.kind === "vehicle") {
      openGarage(item.index);
    } else {
      jumpToSection(item.id);
    }
  };

  const handleHeroProgress = useCallback((p: number) => {
    setHeroProgress(p);
  }, []);

  const handleHeroStatus = useCallback((status: { modelStatus: string }) => {
    if (status.modelStatus === "ready" || status.modelStatus === "error") {
      setHeroReady(true);
    }
  }, []);

  const handlePreloaderComplete = useCallback(() => {
    setPreloaderDone(true);
  }, []);

  const heroStyle = {
    "--accent-top": activeSlide.accent.top,
    "--accent-haze": activeSlide.accent.haze,
    "--accent-glow": activeSlide.accent.glow,
    "--hero-stop-count": String(featuredSlides.length + 0.4),
  } as CSSProperties;

  const garageStyle = {
    "--garage-accent-top": garageSlide.accent.top,
    "--garage-accent-haze": garageSlide.accent.haze,
    "--garage-accent-glow": garageSlide.accent.glow,
  } as CSSProperties;

  return (
    <>
      {!preloaderDone && (
        <RacingPreloader
          slide={featuredSlides[0]}
          copy={copy.preloader}
          loadProgress={heroProgress}
          modelReady={heroReady}
          onComplete={handlePreloaderComplete}
        />
      )}

      <main className="page-shell">
      <section
        ref={heroRef}
        className="hero-track"
        aria-label="Featured showcase"
        style={heroStyle}
      >
        <div className="hero-sticky">
          <div className="frame-shell">
            <header className="frame-nav">
              <div className="brand-block">
                <Link href={`/${locale}`} className="brand-wordmark" aria-label="porsche. home">
                  porsche.
                </Link>
                <span className="brand-tag">{copy.brandTag}</span>
              </div>

              <motion.div
                layout
                transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
                className={`menu-launcher ${menuOpen ? "is-open" : ""}`}
                data-menu-shell
              >
                <button
                  type="button"
                  className={`icon-button ghost-button menu-trigger ${menuOpen ? "is-open" : ""}`}
                  aria-label={copy.nav.menu}
                  aria-expanded={menuOpen}
                  aria-controls="primary-nav-menu"
                  onClick={() => {
                    setSearchOpen(false);
                    setLanguageOpen(false);
                    setMenuOpen((value) => !value);
                  }}
                >
                  <span className="menu-icon" aria-hidden="true" />
                </button>

                <AnimatePresence>
                  {menuOpen && (
                    <motion.nav
                      id="primary-nav-menu"
                      initial={{ opacity: 0, width: 0, paddingRight: 0 }}
                      animate={{ opacity: 1, width: "auto", paddingRight: 16 }}
                      exit={{ opacity: 0, width: 0, paddingRight: 0 }}
                      className="menu-pill-nav"
                      aria-label={copy.nav.menu}
                    >
                      {sectionLinks.map((section, index) => (
                        <motion.button
                          key={`menu-${section.id}`}
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -8 }}
                          transition={{ delay: 0.03 * index }}
                          type="button"
                          className="menu-pill-link"
                          onClick={() => jumpToSection(section.id)}
                        >
                          {section.label}
                        </motion.button>
                      ))}
                    </motion.nav>
                  )}
                </AnimatePresence>
              </motion.div>

              <div className="nav-spacer" />

              <div className="search-shell" data-search-shell>
                <motion.div
                  layout
                  transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
                  className={`search-launcher ${searchOpen ? "is-open" : ""}`}
                >
                  <AnimatePresence>
                    {searchOpen && (
                      <motion.form
                        initial={{ opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: 210 }}
                        exit={{ opacity: 0, width: 0 }}
                        className="search-pill-input-wrap"
                        onSubmit={(event) => {
                          event.preventDefault();
                          if (searchResults.length > 0) {
                            handleSelectSearchResult(searchResults[0]);
                          }
                        }}
                      >
                        <input
                          type="search"
                          value={searchQuery}
                          onChange={(event) => setSearchQuery(event.target.value)}
                          placeholder={copy.nav.searchPlaceholder}
                          aria-label={copy.nav.searchPlaceholder}
                          className="search-pill-input"
                          autoFocus
                        />
                      </motion.form>
                    )}
                  </AnimatePresence>

                  <button
                    type="button"
                    className={`icon-button ghost-button ${searchOpen ? "is-active" : ""}`}
                    aria-label={copy.nav.quickLinks}
                    aria-expanded={searchOpen}
                    onClick={() => {
                      setMenuOpen(false);
                      setLanguageOpen(false);
                      setSearchOpen((v) => !v);
                    }}
                  >
                    <span
                      className={searchOpen ? "menu-icon is-close" : "search-icon"}
                      aria-hidden="true"
                    />
                  </button>
                </motion.div>

                <AnimatePresence>
                  {searchOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.98 }}
                      transition={{ duration: 0.18 }}
                      className="search-results-popover"
                      role="region"
                      aria-label={copy.nav.quickLinks}
                    >
                      {searchResults.length === 0 ? (
                        <p className="search-empty">{copy.nav.searchNoResults}</p>
                      ) : (
                        searchResults.map((item) => (
                          <button
                            key={`${item.kind}-${item.id}`}
                            type="button"
                            className="search-result-item"
                            onClick={() => handleSelectSearchResult(item)}
                          >
                            <strong>{item.title}</strong>
                            <span>{item.subtitle}</span>
                          </button>
                        ))
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div
                className={`language-switcher ${languageOpen ? "is-open" : ""}`}
                data-language-switcher
              >
                <button
                  type="button"
                  className="language-button"
                  aria-label={copy.nav.language}
                  aria-expanded={languageOpen}
                  aria-haspopup="menu"
                  onClick={() => {
                    setMenuOpen(false);
                    setSearchOpen(false);
                    setLanguageOpen((open) => !open);
                  }}
                >
                  <span>{locale.toUpperCase()}</span>
                  <span className="caret" aria-hidden="true" />
                </button>

                <AnimatePresence>
                  {languageOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -6, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.97 }}
                      transition={{ duration: 0.16 }}
                      className="language-menu"
                      role="menu"
                      aria-label={copy.nav.language}
                    >
                      {locales.map((loc) => (
                        <Link
                          key={loc}
                          href={`/${loc}`}
                          role="menuitem"
                          className={`language-option ${loc === locale ? "is-active" : ""}`}
                          onClick={() => setLanguageOpen(false)}
                        >
                          <span>{localeLabels[loc]}</span>
                          <small>{loc.toUpperCase()}</small>
                        </Link>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </header>

            <aside className="hero-side-nav" aria-label="Slide navigation">
              <button
                type="button"
                className="side-arrow side-arrow-up"
                aria-label={copy.hero.previous}
                disabled={activeIndex === 0}
                onClick={() => jumpToSlide(activeIndex - 1)}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                  className="side-arrow-icon"
                >
                  <path d="M12 18V6" />
                  <path d="M7 11L12 6L17 11" />
                </svg>
              </button>

              <button
                type="button"
                className="side-arrow side-arrow-down"
                aria-label={copy.hero.next}
                onClick={() => {
                  if (activeIndex < lastIndex) {
                    jumpToSlide(activeIndex + 1);
                    return;
                  }
                  if (overviewRef.current) {
                    smoothScrollTo(overviewRef.current);
                  }
                }}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                  className="side-arrow-icon"
                >
                  <path d="M12 6V18" />
                  <path d="M7 13L12 18L17 13" />
                </svg>
              </button>

              <div className="slide-indicator" aria-live="polite">
                <span>{activeSlide.id}</span>
                <small>{copy.hero.scrollHint}</small>
              </div>
            </aside>

            <div className="hero-body">
              <div className="hero-emblem">
                <CrestIcon className="crest-mark" />
              </div>

              <div className="hero-copy">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeSlide.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    className="hero-copy-panel"
                  >
                    <h1>{activeSlide.title}</h1>
                    <p className="hero-subtitle">{activeSlide.subtitle}</p>
                  </motion.div>
                </AnimatePresence>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSlide.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3, ease: "easeInOut" }}
                  className="hero-side-copy"
                >
                  <strong>{activeSlide.price}</strong>
                  <p>{activeSlide.location}</p>
                </motion.div>
              </AnimatePresence>

              <div className="hero-stage">
                <div className="hero-pedestal" />
                <div className="stage-haze" />

                {featuredSlides.map((slide, index) => (
                  <div
                    key={slide.id}
                    ref={(el) => {
                      slideRefs.current[index] = el;
                    }}
                    className="stage-slide"
                    style={{
                      opacity: index === 0 ? 1 : 0,
                      zIndex: index === 0 ? 50 : 10,
                      transform: index === 0 ? "translate3d(0, 0, 0) scale(1)" : "translate3d(0, 130px, 0) scale(0.95)",
                      pointerEvents: index === 0 ? "auto" : "none",
                      visibility: index === 0 ? "visible" : "hidden",
                    }}
                    aria-hidden={index !== activeIndex}
                  >
                    <ModelStage
                      slide={slide}
                      priority={index === 0}
                      variant="hero"
                      onLoadProgress={index === 0 ? handleHeroProgress : undefined}
                      onStatusChange={index === 0 ? handleHeroStatus : undefined}
                    />
                  </div>
                ))}
              </div>
            </div>

            <footer className="hero-rail">
              <div className="hero-count">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={activeSlide.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22, ease: "easeInOut" }}
                  >
                    {activeSlide.id}
                  </motion.span>
                </AnimatePresence>
              </div>

              <div className="hero-stats">
                <div className="hero-stat">
                  <div className="hero-stat-value">
                    <AnimatePresence mode="wait">
                      <motion.strong
                        key={activeSlide.specs.year}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.22, ease: "easeInOut" }}
                      >
                        {activeSlide.specs.year}
                      </motion.strong>
                    </AnimatePresence>
                  </div>
                  <span>{copy.labels.year}</span>
                </div>
                <div className="hero-stat">
                  <div className="hero-stat-value">
                    <AnimatePresence mode="wait">
                      <motion.strong
                        key={activeSlide.specs.mileage}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.22, ease: "easeInOut" }}
                      >
                        {activeSlide.specs.mileage}
                      </motion.strong>
                    </AnimatePresence>
                  </div>
                  <span>{copy.labels.mileage}</span>
                </div>
                <div className="hero-stat">
                  <div className="hero-stat-value">
                    <AnimatePresence mode="wait">
                      <motion.strong
                        key={activeSlide.specs.horsepower}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.22, ease: "easeInOut" }}
                      >
                        {activeSlide.specs.horsepower}
                      </motion.strong>
                    </AnimatePresence>
                  </div>
                  <span>{copy.labels.horsepower}</span>
                </div>
              </div>

              <button
                type="button"
                className="details-link"
                onClick={() => jumpToSection("collection")}
              >
                <span>{copy.hero.fullDetails}</span>
                <span aria-hidden="true">→</span>
              </button>
            </footer>
          </div>
        </div>
      </section>

      <section ref={overviewRef} id="overview" className="content-section overview-section">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={revealVariants}
          className="section-inner"
        >
          <div className="section-heading">
            <span className="section-chip">{copy.overview.kicker}</span>
            <h2>{copy.overview.title}</h2>
            <p className="section-body">{copy.overview.body}</p>
          </div>

          <div className="overview-grid">
            {copy.overview.cards.map((card, idx) => (
              <motion.article
                key={card.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.08, duration: 0.55 }}
                className="overview-card"
              >
                <h3>{card.title}</h3>
                <p>{card.body}</p>
              </motion.article>
            ))}
          </div>
        </motion.div>
      </section>

      <section id="garage" className="content-section garage-section" style={garageStyle}>
        <div className="section-inner garage-inner">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={revealVariants}
            className="garage-copy section-heading"
          >
            <span className="section-chip">{copy.garage.kicker}</span>
            <h2>{copy.garage.title}</h2>
            <p className="section-body">{copy.garage.body}</p>

            <div className="garage-selector-wrap">
              <span className="selector-label">{copy.garage.selectorLabel}</span>
              <div className="garage-selector">
                {featuredSlides.map((slide, index) => (
                  <button
                    key={`garage-${slide.id}`}
                    type="button"
                    className={`garage-option ${index === garageIndex ? "is-active" : ""}`}
                    aria-pressed={index === garageIndex}
                    onClick={() => setGarageIndex(index)}
                  >
                    <span className="garage-option-id">{slide.id}</span>
                    <span className="garage-option-copy">
                      <strong>{slide.title}</strong>
                      <small>{slide.subtitle}</small>
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <p className="garage-hint">{copy.garage.viewHint}</p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={revealVariants}
            className="garage-stage-wrap"
          >
            <GarageViewer slide={garageSlide} copy={copy.garage} />

            {qrDataUrl && (
              <div className="ar-qr-card">
                <div className="qr-header">
                  <svg
                    className="qr-phone-icon"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
                    <line x1="12" y1="18" x2="12.01" y2="18" />
                  </svg>
                  <span>{copy.garage.qrHeader}</span>
                </div>
                <div className="qr-code-wrap">
                  <img
                    src={qrDataUrl}
                    alt={`${copy.garage.qrHeader} QR — ${garageSlide.title}`}
                    width={96}
                    height={96}
                    className="qr-image"
                  />
                </div>
                <span className="qr-hint">{copy.garage.qrHint}</span>
              </div>
            )}

            <div className="garage-info">
              <div className="garage-meta">
                <div>
                  <h3>{garageSlide.title}</h3>
                  <p>{garageSlide.subtitle}</p>
                </div>

                <div className="garage-price">
                  <strong>{garageSlide.price}</strong>
                  <span>{garageSlide.location}</span>
                </div>
              </div>

              <div className="garage-specs">
                <div className="garage-spec">
                  <strong>{garageSlide.specs.year}</strong>
                  <span>{copy.labels.year}</span>
                </div>
                <div className="garage-spec">
                  <strong>{garageSlide.specs.mileage}</strong>
                  <span>{copy.labels.mileage}</span>
                </div>
                <div className="garage-spec">
                  <strong>{garageSlide.specs.horsepower}</strong>
                  <span>{copy.labels.horsepower}</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section id="collection" className="content-section collection-section">
        <div className="section-inner">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={revealVariants}
            className="section-heading collection-heading"
          >
            <span className="section-chip">{copy.collection.kicker}</span>
            <h2>{copy.collection.title}</h2>
            <p className="section-body">{copy.collection.body}</p>
          </motion.div>

          <div className="collection-grid">
            {featuredSlides.map((slide, index) => (
              <motion.article
                key={`collection-${slide.id}`}
                initial={{ opacity: 0, scale: 0.97 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.6 }}
                className={`collection-card ${index === activeIndex ? "is-active" : ""}`}
                onMouseEnter={() => setHoveredCard(index)}
                onMouseLeave={() => setHoveredCard(null)}
              >
                <div
                  className="collection-visual"
                  style={{ "--card-tint": slide.accent.top } as CSSProperties}
                >
                  <ModelStage
                    slide={slide}
                    variant="collection"
                    hoverRotation={hoveredCard === index}
                  />
                </div>

                <div className="collection-content">
                  <div className="collection-header">
                    <span className="collection-badge">{slide.id}</span>
                    <div className="collection-header-text">
                      <h3>{slide.title}</h3>
                      <p>{slide.subtitle}</p>
                    </div>
                  </div>

                  <div className="collection-meta-row">
                    <span>{copy.labels.price}</span>
                    <strong>{slide.price}</strong>
                  </div>
                  <div className="collection-meta-row">
                    <span>{copy.labels.location}</span>
                    <strong>{slide.location}</strong>
                  </div>

                  <div className="collection-spec-grid">
                    <div className="collection-spec">
                      <strong>{slide.specs.year}</strong>
                      <span>{copy.labels.year}</span>
                    </div>
                    <div className="collection-spec">
                      <strong>{slide.specs.mileage}</strong>
                      <span>{copy.labels.mileage}</span>
                    </div>
                    <div className="collection-spec">
                      <strong>{slide.specs.horsepower}</strong>
                      <span>{copy.labels.horsepower}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="collection-action"
                    onClick={() => openGarage(index)}
                  >
                    <span>{copy.collection.garageAction}</span>
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <section id="details" className="content-section details-section">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={revealVariants}
          className="section-inner details-inner"
        >
          <div className="section-heading">
            <span className="section-chip">{copy.details.kicker}</span>
            <h2>{copy.details.title}</h2>
            <p className="section-body">{copy.details.body}</p>
          </div>

          <div className="details-actions">
            <button
              type="button"
              className="primary-button"
              onClick={() => openGarage(activeIndex)}
            >
              {copy.details.primary}
            </button>
            <button
              type="button"
              className="secondary-button"
              onClick={() => smoothScrollTo(0)}
            >
              {copy.details.secondary}
            </button>
          </div>
        </motion.div>
      </section>

      <footer id="footer" className="content-section footer-section">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="section-inner footer-inner"
        >
          <div className="footer-brand">
            <span className="brand-wordmark">porsche.</span>
            <p>{copy.footer.note}</p>
          </div>

          <div className="footer-links">
            {sectionLinks.map((section) => (
              <button
                key={section.id}
                type="button"
                className="footer-link"
                onClick={() => jumpToSection(section.id)}
              >
                {section.label}
              </button>
            ))}
          </div>

          <div className="footer-meta">
            <p>{copy.footer.builtWith}</p>
            <p>{copy.footer.rights}</p>
          </div>
        </motion.div>
      </footer>
    </main>
    </>
  );
}
