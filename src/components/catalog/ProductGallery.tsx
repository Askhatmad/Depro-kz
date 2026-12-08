"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

interface ProductGalleryProps {
  images: string[];
  productName: string;
}

export function ProductGallery({ images, productName }: ProductGalleryProps) {
  const { t } = useLanguage();
  const validImages = images.length > 0 ? images : ["/brand/logo-black.png"];
  const [active, setActive] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const count = validImages.length;
  const safeIndex = active < count ? active : 0;

  const goNext = useCallback(() => {
    setZoomed(false);
    setActive((prev) => (prev + 1) % count);
  }, [count]);

  const goPrev = useCallback(() => {
    setZoomed(false);
    setActive((prev) => (prev - 1 + count) % count);
  }, [count]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxOpen(false);
        setZoomed(false);
      } else if (e.key === "ArrowRight") {
        goNext();
      } else if (e.key === "ArrowLeft") {
        goPrev();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen, goNext, goPrev]);

  return (
    <div className="space-y-3">
      <div
        className="relative aspect-square w-full overflow-hidden rounded-2xl border border-border bg-muted p-4 sm:p-6"
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null || count <= 1) return;
          const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
          const delta = endX - touchStartX.current;
          if (Math.abs(delta) > 40) {
            if (delta < 0) goNext();
            else goPrev();
          }
          touchStartX.current = null;
        }}
      >
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          className="flex h-full w-full cursor-zoom-in items-center justify-center"
          aria-label={t("Увеличить изображение", "Суретті үлкейту")}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={validImages[safeIndex]}
            alt={`${productName} — фото ${safeIndex + 1}`}
            className="h-full w-full object-contain"
          />
        </button>

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label={t("Предыдущее фото", "Алдыңғы фото")}
              className="absolute left-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface/90 text-ink transition-colors hover:bg-surface"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label={t("Следующее фото", "Келесі фото")}
              className="absolute right-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface/90 text-ink transition-colors hover:bg-surface"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}

        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label={t("Открыть в полном размере", "Толық өлшемде ашу")}
          className="absolute bottom-3 right-3 inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface/90 text-ink transition-colors hover:bg-surface"
        >
          <ZoomIn className="h-4 w-4" />
        </button>
      </div>

      {count > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {validImages.map((img, i) => (
            <button
              key={`${img}-${i}`}
              type="button"
              onClick={() => setActive(i)}
              className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border bg-muted p-1.5 transition-all ${
                i === safeIndex
                  ? "border-ink ring-1 ring-ink"
                  : "border-border opacity-70 hover:opacity-100"
              }`}
              aria-label={`Миниатюра ${i + 1}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img}
                alt={`${productName} — миниатюра ${i + 1}`}
                className="h-full w-full object-contain"
              />
            </button>
          ))}
        </div>
      )}

      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-black/92 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Просмотр фото: ${productName}`}
        >
          <div className="flex items-center justify-between text-white">
            <span className="text-sm text-white/80">
              {productName} · {safeIndex + 1} / {count}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3 text-sm text-white hover:bg-white/20"
              >
                {zoomed ? (
                  <>
                    <ZoomOut className="h-4 w-4" />
                    <span className="hidden sm:inline">
                      {t("Обычный размер", "Қалыпты өлшем")}
                    </span>
                  </>
                ) : (
                  <>
                    <ZoomIn className="h-4 w-4" />
                    <span className="hidden sm:inline">
                      {t("Приблизить", "Жақындату")}
                    </span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setLightboxOpen(false);
                  setZoomed(false);
                }}
                aria-label={t("Закрыть просмотр", "Қарауды жабу")}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white hover:bg-white/20"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div
            className="relative my-auto flex flex-1 items-center justify-center overflow-auto py-4"
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null || count <= 1 || zoomed) return;
              const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
              const delta = endX - touchStartX.current;
              if (Math.abs(delta) > 40) {
                if (delta < 0) goNext();
                else goPrev();
              }
              touchStartX.current = null;
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={validImages[safeIndex]}
              alt={`${productName} — фото ${safeIndex + 1}`}
              onClick={() => setZoomed((z) => !z)}
              className={`max-h-[82vh] max-w-full rounded-xl bg-muted object-contain p-2 transition-transform duration-200 ${
                zoomed ? "scale-150 sm:scale-[1.8] cursor-zoom-out" : "cursor-zoom-in"
              }`}
            />

            {count > 1 && !zoomed && (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label={t("Предыдущее фото", "Алдыңғы фото")}
                  className="absolute left-2 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white hover:bg-black/80"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label={t("Следующее фото", "Келесі фото")}
                  className="absolute right-2 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white hover:bg-black/80"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
