"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Images, X } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

import { GalleryItem } from "@/lib/types";
import { useGallery, useSiteGallery } from "@/lib/useStoreData";
import { getGalleryImages } from "@/lib/utils";

interface WorksGalleryProps {
  /** Вкладки по категориям («Кухни», «Шкафы»…) */
  withTabs?: boolean;
  /** Сколько карточек показать до кнопки «Смотреть все» */
  initialVisible?: number;
}

const ALL = "__all";

/** Примеры работ: карточки проектов с просмотром фото. Данные — вкладка «Примеры работ» в админке */
export function WorksGallery({ withTabs = false, initialVisible = 8 }: WorksGalleryProps) {
  const { t } = useLanguage();
  const [rawItems] = useGallery();
  const [siteItems] = useSiteGallery();
  const [tab, setTab] = useState(ALL);
  const [showAll, setShowAll] = useState(false);

  // Вкладки строим по русской категории (она одинаковая у всех работ группы),
  // а подпись берём на языке сайта
  const rawCategory = useMemo(
    () => new Map(rawItems.map((g) => [g.id, g.category.trim()])),
    [rawItems]
  );
  const tabs = useMemo(() => {
    const seen = new Map<string, string>();
    for (const g of siteItems) {
      const key = rawCategory.get(g.id) ?? g.category.trim();
      if (key && !seen.has(key)) seen.set(key, g.category.trim() || key);
    }
    return [...seen.entries()].map(([key, label]) => ({ key, label }));
  }, [siteItems, rawCategory]);
  const activeTab = tabs.some((x) => x.key === tab) ? tab : ALL;
  const items =
    withTabs && activeTab !== ALL
      ? siteItems.filter((g) => (rawCategory.get(g.id) ?? g.category.trim()) === activeTab)
      : siteItems;
  const [activeItem, setActiveItem] = useState<GalleryItem | null>(null);
  const [photoIndex, setPhotoIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const visibleItems = showAll ? items : items.slice(0, initialVisible);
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

  if (siteItems.length === 0) return null;

  return (
    <div>
      {withTabs && tabs.length > 1 && (
        <div
          role="tablist"
          aria-label={t("Тип мебели", "Жиһаз түрі")}
          className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0"
        >
          {[{ key: ALL, label: t("Все работы", "Барлық жұмыстар") }, ...tabs].map((x) => {
            const active = x.key === activeTab;
            return (
              <button
                key={x.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setTab(x.key);
                  setShowAll(false);
                }}
                className={`h-10 shrink-0 rounded-full border px-5 text-sm font-semibold transition-colors ${
                  active
                    ? "border-ink bg-ink text-white"
                    : "border-border bg-surface text-ink hover:border-ink"
                }`}
              >
                {x.label}
              </button>
            );
          })}
        </div>
      )}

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
              <div className="media-frame relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={cover}
                  alt={item.title}
                  loading="lazy"
                  className="transition-transform duration-300 group-hover:scale-[1.03]"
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

      {!showAll && items.length > initialVisible && (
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
