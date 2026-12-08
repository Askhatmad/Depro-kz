"use client";

import { ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

interface HorizontalCarouselProps {
  children: ReactNode;
  ariaLabel: string;
  itemCount: number;
  className?: string;
}

interface ScrollState {
  canPrev: boolean;
  canNext: boolean;
  hasOverflow: boolean;
  thumbWidthPct: number;
  thumbLeftPct: number;
}

const INITIAL_STATE: ScrollState = {
  canPrev: false,
  canNext: false,
  hasOverflow: false,
  thumbWidthPct: 100,
  thumbLeftPct: 0,
};

export function HorizontalCarousel({
  children,
  ariaLabel,
  itemCount,
  className = "",
}: HorizontalCarouselProps) {
  const { t } = useLanguage();
  const trackRef = useRef<HTMLDivElement>(null);
  const [scrollState, setScrollState] = useState<ScrollState>(INITIAL_STATE);

  const updateScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    const hasOverflow = maxScroll > 2;
    const thumbWidthPct =
      el.scrollWidth > 0
        ? Math.max(16, Math.min(100, (el.clientWidth / el.scrollWidth) * 100))
        : 100;
    const thumbLeftPct =
      maxScroll > 0 ? (el.scrollLeft / maxScroll) * (100 - thumbWidthPct) : 0;

    setScrollState({
      canPrev: el.scrollLeft > 2,
      canNext: el.scrollLeft < maxScroll - 2,
      hasOverflow,
      thumbWidthPct,
      thumbLeftPct,
    });
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    const raf = requestAnimationFrame(updateScrollState);
    const observer = new ResizeObserver(updateScrollState);
    observer.observe(el);
    window.addEventListener("resize", updateScrollState);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("resize", updateScrollState);
    };
  }, [updateScrollState, itemCount]);

  const scrollByDirection = (dir: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(240, Math.round(el.clientWidth * 0.72));
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  const handleTrackClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const maxScroll = el.scrollWidth - el.clientWidth;
    el.scrollTo({ left: ratio * maxScroll, behavior: "smooth" });
  };

  return (
    <div
      className={`relative ${className}`}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
    >
      <div className="relative">
        {scrollState.canPrev && (
          <button
            type="button"
            onClick={() => scrollByDirection(-1)}
            aria-label={t("Прокрутить назад", "Артқа жылжыту")}
            className="absolute left-0 top-1/2 z-10 hidden h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface text-ink shadow-sm transition-all duration-200 hover:border-ink hover:bg-muted md:inline-flex"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}

        <div
          ref={trackRef}
          onScroll={updateScrollState}
          className="no-scrollbar flex gap-3.5 overflow-x-auto scroll-smooth py-1.5 snap-x snap-mandatory md:gap-4"
        >
          {children}
        </div>

        {scrollState.canNext && (
          <button
            type="button"
            onClick={() => scrollByDirection(1)}
            aria-label={t("Прокрутить вперёд", "Алға жылжыту")}
            className="absolute right-0 top-1/2 z-10 hidden h-10 w-10 translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface text-ink shadow-sm transition-all duration-200 hover:border-ink hover:bg-muted md:inline-flex"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        )}
      </div>

      {scrollState.hasOverflow && (
        <div
          onClick={handleTrackClick}
          className="mt-4 h-[3px] w-full cursor-pointer overflow-hidden rounded-full bg-border"
          aria-hidden="true"
        >
          <div
            className="h-full rounded-full bg-ink-secondary/65 transition-[width,transform] duration-150 ease-out"
            style={{
              width: `${scrollState.thumbWidthPct}%`,
              transform: `translateX(${
                scrollState.thumbWidthPct > 0
                  ? (scrollState.thumbLeftPct / scrollState.thumbWidthPct) * 100
                  : 0
              }%)`,
            }}
          />
        </div>
      )}
    </div>
  );
}
