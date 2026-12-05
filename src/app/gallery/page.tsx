"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { SEED_GALLERY } from "@/lib/seed";
import { getGallery } from "@/lib/store";
import { useStoreData } from "@/lib/useStoreData";

export default function GalleryPage() {
  const [items] = useStoreData(getGallery, SEED_GALLERY);
  const [categoryFilter, setCategoryFilter] = useState("Все");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(items.map((i) => i.category)));
    return ["Все", ...unique];
  }, [items]);

  const filtered = useMemo(() => {
    if (categoryFilter === "Все") return items;
    return items.filter((i) => i.category === categoryFilter);
  }, [items, categoryFilter]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null);
      else if (e.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % filtered.length
        );
      } else if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + filtered.length) % filtered.length
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIndex, filtered.length]);

  const activeItem =
    lightboxIndex !== null ? filtered[lightboxIndex] ?? null : null;

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 md:px-8 md:py-16">
      <div className="mb-8 space-y-3 md:mb-10">
        <p className="eyebrow">Реализованные проекты</p>
        <h1 className="h1-editorial">Галерея работ</h1>
        <p className="max-w-2xl text-base text-ink-secondary">
          Кровати и матрасы DEPRO в спальнях наших клиентов. Нажмите на любую
          карточку, чтобы рассмотреть детали в полном размере.
        </p>
      </div>

      <div className="mb-8 flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => {
              setCategoryFilter(cat);
              setLightboxIndex(null);
            }}
            className={`inline-flex h-10 items-center rounded-full border px-4 text-sm font-medium transition-colors ${
              categoryFilter === cat
                ? "border-primary bg-primary text-white"
                : "border-border bg-surface text-ink hover:border-ink"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {filtered.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setLightboxIndex(idx)}
            className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface text-left transition-all duration-200 ease-out hover:-translate-y-1 hover:shadow-md"
          >
            <div className="aspect-square w-full bg-muted p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.image}
                alt={item.title}
                loading="lazy"
                className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
              />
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
        ))}
      </div>

      {activeItem && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-black/92 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
        >
          <div className="flex items-center justify-between text-white">
            <div className="min-w-0 pr-4">
              <p className="truncate text-sm font-semibold">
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
              onClick={() => setLightboxIndex(null)}
              aria-label="Закрыть"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="relative my-auto flex flex-1 items-center justify-center py-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activeItem.image}
              alt={activeItem.title}
              className="max-h-[82vh] max-w-full rounded-xl bg-muted object-contain p-2"
            />
            {filtered.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex(
                      (lightboxIndex - 1 + filtered.length) % filtered.length
                    )
                  }
                  aria-label="Предыдущая работа"
                  className="absolute left-2 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white hover:bg-black/80"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((lightboxIndex + 1) % filtered.length)
                  }
                  aria-label="Следующая работа"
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
