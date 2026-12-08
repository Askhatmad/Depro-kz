"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Images, X } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { SEED_GALLERY } from "@/lib/seed";
import { getGallery } from "@/lib/store";
import { GalleryItem } from "@/lib/types";
import { useStoreData } from "@/lib/useStoreData";
import { getGalleryImages } from "@/lib/utils";

const INITIAL_VISIBLE = 4;

export default function GalleryPage() {
  const { t } = useLanguage();
  const [items] = useStoreData(getGallery, SEED_GALLERY);
  const [showAll, setShowAll] = useState(false);
  const [activeItem, setActiveItem] = useState<GalleryItem | null>(null);
  const [photoIndex, setPhotoIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const visibleItems = showAll ? items : items.slice(0, INITIAL_VISIBLE);
  const activeImages = activeItem ? getGalleryImages(activeItem) : [];
  const safePhotoIndex =
    activeImages.length > 0 ? photoIndex % activeImages.length : 0;

  useEffect(() => {
    if (!activeItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveItem(null);
      } else if (e.key === "ArrowRight" && activeImages.length > 1) {
        setPhotoIndex((prev) => (prev + 1) % activeImages.length);
      } else if (e.key === "ArrowLeft" && activeImages.length > 1) {
        setPhotoIndex(
          (prev) => (prev - 1 + activeImages.length) % activeImages.length
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeItem, activeImages.length]);

  const openProject = (item: GalleryItem) => {
    setActiveItem(item);
    setPhotoIndex(0);
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 md:px-8 md:py-16">
      <div className="mb-8 space-y-3 md:mb-10">
        <p className="eyebrow">{t("Реализованные проекты", "Іске асырылған жобалар")}</p>
        <h1 className="h1-editorial">{t("Галерея работ", "Жұмыстар галереясы")}</h1>
        <p className="max-w-2xl text-base text-ink-secondary">
          {t(
            "Кровати и матрасы DEPRO в спальнях наших клиентов. Нажмите на любую карточку, чтобы полистать фотографии проекта.",
            "Клиенттеріміздің жатын бөлмелеріндегі DEPRO кереуеттері мен матрастары. Жоба фотоларын парақтау үшін кез келген картаны басыңыз."
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {visibleItems.map((item) => {
          const photos = getGalleryImages(item);
          const cover = photos[0] || "/brand/logo-black.png";
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => openProject(item)}
              className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface text-left transition-all duration-200 ease-out hover:-translate-y-1 hover:shadow-md"
            >
              <div className="relative aspect-square w-full bg-muted p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={cover}
                  alt={item.title}
                  loading="lazy"
                  className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                />
                {photos.length > 1 && (
                  <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full border border-border bg-surface/95 px-2.5 py-1 text-[11px] font-semibold text-ink shadow-sm backdrop-blur">
                    <Images className="h-3 w-3 text-accent" />
                    <span>
                      {photos.length} {t("фото", "фото")}
                    </span>
                  </span>
                )}
              </div>
              <div className="space-y-1 p-4">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-accent">
                  {item.category}
                </span>
                <h2 className="text-sm font-semibold text-ink sm:text-base">
                  {item.title}
                </h2>
                {item.description && (
                  <p className="text-xs text-ink-secondary line-clamp-2">
                    {item.description}
                  </p>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {!showAll && items.length > INITIAL_VISIBLE && (
        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={() => setShowAll(true)}
            className="inline-flex h-12 w-full items-center justify-center rounded-xl border border-ink bg-surface px-8 text-sm font-semibold text-ink transition-colors hover:bg-ink hover:text-white sm:w-auto"
          >
            {t("Смотреть все", "Барлығын көру")} ({items.length})
          </button>
        </div>
      )}

      {activeItem && activeImages.length > 0 && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-black/92 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
        >
          <div className="flex items-center justify-between text-white">
            <div className="min-w-0 pr-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#D8B994]">
                {activeItem.category}
                {activeImages.length > 1
                  ? ` · ${t("Фото", "Фото")} ${safePhotoIndex + 1} ${t("из", "/")} ${activeImages.length}`
                  : ""}
              </p>
              <p className="truncate text-sm font-semibold sm:text-base">
                {activeItem.title}
              </p>
              {activeItem.description && (
                <p className="truncate text-xs text-white/70">
                  {activeItem.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => setActiveItem(null)}
              aria-label={t("Закрыть", "Жабу")}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div
            className="relative my-auto flex flex-1 items-center justify-center py-4"
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null || activeImages.length <= 1) {
                return;
              }
              const endX =
                e.changedTouches[0]?.clientX ?? touchStartX.current;
              const delta = endX - touchStartX.current;
              if (Math.abs(delta) > 40) {
                if (delta < 0) {
                  setPhotoIndex((prev) => (prev + 1) % activeImages.length);
                } else {
                  setPhotoIndex(
                    (prev) =>
                      (prev - 1 + activeImages.length) % activeImages.length
                  );
                }
              }
              touchStartX.current = null;
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeImages[safePhotoIndex]}
              alt={`${activeItem.title} — фото ${safePhotoIndex + 1}`}
              className="max-h-[74vh] max-w-full rounded-xl bg-muted object-contain p-2"
            />
            {activeImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setPhotoIndex(
                      (safePhotoIndex - 1 + activeImages.length) %
                        activeImages.length
                    )
                  }
                  aria-label={t("Предыдущее фото", "Алдыңғы фото")}
                  className="absolute left-2 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white hover:bg-black/80"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setPhotoIndex((safePhotoIndex + 1) % activeImages.length)
                  }
                  aria-label={t("Следующее фото", "Келесі фото")}
                  className="absolute right-2 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white hover:bg-black/80"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}
          </div>

          {activeImages.length > 1 && (
            <div className="mx-auto flex max-w-full items-center gap-2 overflow-x-auto pb-1">
              {activeImages.map((src, idx) => (
                <button
                  key={`${src}-${idx}`}
                  type="button"
                  onClick={() => setPhotoIndex(idx)}
                  aria-label={`Показать фото ${idx + 1}`}
                  className={`h-14 w-14 shrink-0 overflow-hidden rounded-lg border-2 bg-muted p-0.5 transition-all ${
                    idx === safePhotoIndex
                      ? "border-accent scale-105"
                      : "border-white/20 opacity-65 hover:opacity-100"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={src}
                    alt={`Миниатюра ${idx + 1}`}
                    className="h-full w-full object-contain"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
