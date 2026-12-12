"use client";

import { useState } from "react";
import { TranslationPanel } from "@/components/admin/TranslationPanel";
import { productFields, pruneTranslations } from "@/lib/translations";
import { ArrowDown, ArrowUp, Plus, Trash2, Upload, X } from "lucide-react";
import {
  BedSizeType,
  BedStyle,
  CategoryId,
  MattressSegment,
  PromoTag,
  Product,
  ProductSize,
  ProductSpec,
  Translations,
  SofaType,
} from "@/lib/types";
import { getProductTypeValues, getTypeGroups } from "@/lib/productTypes";
import { IMAGE_HINTS } from "@/components/admin/ImageInputField";
import { uploadImageToStorage } from "@/lib/supabase/storage";
import { useCategories } from "@/lib/useStoreData";
import { slugify } from "@/lib/utils";
import { PROMO_TAGS } from "@/lib/promoTags";

/** Id по времени — вызывается только при сохранении формы */
function timeId(prefix: string): string {
  return `${prefix}-${Date.now()}`;
}

interface ProductEditorModalProps {
  initial?: Product;
  onSave: (product: Product) => Promise<void>;
  onClose: () => void;
}

export function ProductEditorModal({
  initial,
  onSave,
  onClose,
}: ProductEditorModalProps) {
  const [name, setName] = useState(initial?.name ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(initial));
  const [categories] = useCategories();
  const [category, setCategory] = useState<CategoryId>(
    initial?.category ?? categories[0]?.id ?? "mattresses"
  );
  // Выбранные типы товара: { группа: [варианты] }. У старых товаров — из прежних полей
  const [attributes, setAttributes] = useState<Record<string, string[]>>(() => {
    const own = { ...(initial?.attributes ?? {}) };
    if (initial) {
      const meta = categories.find((c) => c.id === initial.category);
      for (const g of getTypeGroups(meta)) {
        if (!own[g.id]) own[g.id] = getProductTypeValues(initial, g);
      }
    }
    return own;
  });
  const typeGroups = getTypeGroups(categories.find((c) => c.id === category));
  // Если категории подгрузились позже открытия формы — берём значения из прежних полей
  const valuesFor = (groupId: string, prev = attributes) => {
    if (prev[groupId]) return prev[groupId];
    const g = typeGroups.find((x) => x.id === groupId);
    return initial && g && initial.category === category ? getProductTypeValues(initial, g) : [];
  };
  const toggleType = (groupId: string, optionId: string, multiple: boolean) =>
    setAttributes((prev) => {
      const current = valuesFor(groupId, prev);
      const next = multiple
        ? current.includes(optionId)
          ? current.filter((x) => x !== optionId)
          : [...current, optionId]
        : optionId
          ? [optionId]
          : [];
      return { ...prev, [groupId]: next };
    });
  const [price, setPrice] = useState(String(initial?.price ?? ""));
  const [oldPrice, setOldPrice] = useState(
    initial?.oldPrice ? String(initial.oldPrice) : ""
  );
  const [description, setDescription] = useState(initial?.description ?? "");
  const [inStock, setInStock] = useState(initial?.inStock ?? true);
  const [isBestseller, setIsBestseller] = useState(
    initial?.isBestseller ?? false
  );
  const [promoTag, setPromoTag] = useState<PromoTag | "">(initial?.promoTag ?? "");
  const [sizes, setSizes] = useState<ProductSize[]>(initial?.sizes ?? []);
  const [specs, setSpecs] = useState<ProductSpec[]>(
    initial?.specs ?? [{ key: "", value: "" }]
  );
  const [images, setImages] = useState<string[]>(initial?.images ?? []);
  const [newImageUrl, setNewImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [translations, setTranslations] = useState<Translations | undefined>(
    initial?.translations
  );

  // Поля для перевода считаем по «чистым» данным — так же, как они сохранятся
  const cleanSpecs = specs
    .filter((s) => s.key.trim() && s.value.trim())
    .map((s) => ({ key: s.key.trim(), value: s.value.trim() }));
  const translationFields = productFields({
    ...(initial ?? ({} as Product)),
    name: name.trim(),
    description: description.trim(),
    specs: cleanSpecs,
  });

  const handleNameChange = (val: string) => {
    setName(val);
    if (!slugTouched) {
      setSlug(slugify(val));
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = newImageUrl.trim();
    if (!trimmed) return;
    setImages((prev) => [...prev, trimmed]);
    setNewImageUrl("");
  };

  const handleUploadFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setUploading(true);
    setUploadError("");
    try {
      const urls = await Promise.all(
        files.map((f) => uploadImageToStorage(f, "products"))
      );
      setImages((prev) => [...prev, ...urls]);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Не удалось загрузить фото."
      );
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const moveImage = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= images.length) return;
    setImages((prev) => {
      const next = [...prev];
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving || uploading) return;
    const cleanName = name.trim();
    const cleanSlug = (slug.trim() || slugify(cleanName)) || timeId("item");
    const parsedPrice = Math.max(0, Number(price) || 0);
    const parsedOld = Number(oldPrice) || undefined;

    const cleanSizes = sizes
      .filter((s) => s.label.trim() && s.price > 0)
      .map((s) => ({
        label: s.label.trim(),
        price: Number(s.price),
        oldPrice:
          s.oldPrice && Number(s.oldPrice) > Number(s.price)
            ? Number(s.oldPrice)
            : undefined,
      }));

    // Сохраняем только типы текущей категории и только существующие варианты
    const cleanAttributes: Record<string, string[]> = {};
    for (const g of typeGroups) {
      const known = new Set(g.options.map((o) => o.id));
      cleanAttributes[g.id] = valuesFor(g.id).filter((v) => known.has(v));
    }
    const first = (id: string) => cleanAttributes[id]?.[0];

    setSaving(true);
    setSaveError("");
    try {
      await onSave({
      id: initial?.id ?? timeId("prod"),
      name: cleanName,
      slug: cleanSlug,
      category,
      // Прежние колонки заполняем для совместимости; основное — attributes
      segment: category === "mattresses" ? (first("segment") as MattressSegment | undefined) : undefined,
      sofaType: category === "sofas" ? (first("sofaType") as SofaType | undefined) : undefined,
      bedStyle: category === "beds" ? (first("bedStyle") as BedStyle | undefined) : undefined,
      bedSizeTypes:
        category === "beds" && (cleanAttributes.bedSize?.length ?? 0) > 0
          ? (cleanAttributes.bedSize as BedSizeType[])
          : undefined,
      attributes: typeGroups.length > 0 ? cleanAttributes : undefined,
      description: description.trim(),
      price: parsedPrice,
      oldPrice: parsedOld,
      sizes: cleanSizes.length > 0 ? cleanSizes : undefined,
      specs: cleanSpecs,
      images,
      inStock,
      isBestseller,
      // null снимает тег в базе; undefined — колонку не трогаем (тега не было и нет)
      promoTag: promoTag || (initial?.promoTag ? null : undefined),
      isDemo: initial?.isDemo,
      createdAt: initial?.createdAt ?? new Date().toISOString(),
      translations: pruneTranslations(translations, translationFields),
      });
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : "Не удалось сохранить товар."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/55 p-4 py-8"
      role="dialog"
      aria-modal="true"
      aria-label={initial ? "Редактировать товар" : "Добавить товар"}
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-3xl space-y-6 rounded-2xl border border-border bg-surface p-6 shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-border pb-4">
          <h2 className="text-xl font-semibold text-ink">
            {initial ? `Редактирование: ${initial.name}` : "Новый товар"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-ink-secondary hover:bg-muted hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-secondary">
              Название товара *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="Например, Матрас Comfort PLUS"
              className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm text-ink outline-none focus:border-ink"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-ink-secondary">
              Slug (URL-имя, транслит) *
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(e.target.value);
                }}
                placeholder="matras-comfort-plus"
                className="h-11 min-w-0 flex-1 rounded-xl border border-border bg-background px-3 text-sm text-ink outline-none focus:border-ink"
              />
              <button
                type="button"
                onClick={() => {
                  setSlugTouched(false);
                  setSlug(slugify(name));
                }}
                className="h-11 rounded-xl border border-border px-3 text-xs font-medium text-ink hover:border-ink"
              >
                Авто
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-ink-secondary">
              Категория *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as CategoryId)}
              className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm text-ink outline-none focus:border-ink"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
              {!categories.some((c) => c.id === category) && (
                <option value={category}>{category} (категория удалена)</option>
              )}
            </select>
          </div>

          {typeGroups.length > 0 && (
            <div className="space-y-3 rounded-xl border border-border bg-muted/40 p-4 sm:col-span-2">
              <p className="text-[11px] text-ink-secondary">
                Типы товара — по ним работают фильтры и разделы каталога. Список типов и
                вариантов настраивается во вкладке «Категории».
              </p>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {typeGroups.map((g) => {
                  const selected = valuesFor(g.id);
                  return (
                    <div key={g.id}>
                      <span className="mb-1 block text-xs font-medium text-ink-secondary">
                        {g.title}
                        {g.multiple ? " (можно несколько)" : ""}
                      </span>
                      {g.multiple ? (
                        <div className="flex flex-wrap gap-x-4 gap-y-2 pt-1.5">
                          {g.options.map((o) => (
                            <label
                              key={o.id}
                              className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-ink"
                            >
                              <input
                                type="checkbox"
                                checked={selected.includes(o.id)}
                                onChange={() => toggleType(g.id, o.id, true)}
                                className="h-4 w-4 accent-primary"
                              />
                              <span>{o.label}</span>
                            </label>
                          ))}
                        </div>
                      ) : (
                        <select
                          value={selected[0] ?? ""}
                          onChange={(e) => toggleType(g.id, e.target.value, false)}
                          className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm text-ink outline-none focus:border-ink"
                        >
                          <option value="">— не выбрано —</option>
                          {g.options.map((o) => (
                            <option key={o.id} value={o.id}>
                              {o.label}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium text-ink-secondary">
              Базовая цена (₸) *
            </label>
            <input
              type="number"
              required
              min={0}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="149990"
              className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm text-ink outline-none focus:border-ink tabular-nums"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-ink-secondary">
              Старая цена (₸, для скидки −N%)
            </label>
            <input
              type="number"
              min={0}
              value={oldPrice}
              onChange={(e) => setOldPrice(e.target.value)}
              placeholder="179990"
              className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm text-ink outline-none focus:border-ink tabular-nums"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-6">
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-ink">
            <input
              type="checkbox"
              checked={inStock}
              onChange={(e) => setInStock(e.target.checked)}
              className="h-4 w-4 accent-primary"
            />
            В наличии
          </label>
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-ink">
            <input
              type="checkbox"
              checked={isBestseller}
              onChange={(e) => setIsBestseller(e.target.checked)}
              className="h-4 w-4 accent-accent"
            />
            Хит продаж
          </label>
          <label className="inline-flex items-center gap-2 text-sm font-medium text-ink">
            Тег на карточке:
            <select
              value={promoTag}
              onChange={(e) => setPromoTag(e.target.value as PromoTag | "")}
              className="rounded-lg border border-border bg-surface px-2 py-1 text-sm"
            >
              <option value="">— нет —</option>
              {(Object.keys(PROMO_TAGS) as PromoTag[]).map((tag) => (
                <option key={tag} value={tag}>
                  {PROMO_TAGS[tag].label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <p className="-mt-2 text-xs text-ink-secondary">
          Товары с тегом «Акция» или «Распродажа», а также со старой ценой, показываются на
          главной в блоке «Акции и распродажа».
        </p>

        <div>
          <label className="mb-1 block text-xs font-medium text-ink-secondary">
            Описание *
          </label>
          <textarea
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-border bg-background p-3 text-sm text-ink outline-none focus:border-ink"
          />
        </div>

        {/* Размеры с ценами */}
        <div className="space-y-2.5 rounded-xl border border-border bg-background p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-ink">
              Размеры и цены (опционально)
              <span className="block text-[11px] font-normal text-ink-secondary">
                Старая цена у размера — для зачёркнутой цены и скидки −N%
              </span>
            </span>
            <button
              type="button"
              onClick={() =>
                setSizes((prev) => [...prev, { label: "", price: Number(price) || 0 }])
              }
              className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-ink hover:border-ink"
            >
              <Plus className="h-3.5 w-3.5" />
              Добавить размер
            </button>
          </div>
          {sizes.map((s, idx) => (
            <div key={idx} className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={s.label}
                onChange={(e) =>
                  setSizes((prev) =>
                    prev.map((item, i) =>
                      i === idx ? { ...item, label: e.target.value } : item
                    )
                  )
                }
                placeholder="160×200 см"
                className="h-10 flex-1 min-w-[120px] rounded-lg border border-border bg-surface px-3 text-sm text-ink"
              />
              <input
                type="number"
                value={s.price || ""}
                onChange={(e) =>
                  setSizes((prev) =>
                    prev.map((item, i) =>
                      i === idx
                        ? { ...item, price: Number(e.target.value) || 0 }
                        : item
                    )
                  )
                }
                placeholder="Цена ₸"
                aria-label="Цена размера"
                className="h-10 w-32 rounded-lg border border-border bg-surface px-3 text-sm text-ink tabular-nums"
              />
              <input
                type="number"
                min={0}
                value={s.oldPrice || ""}
                onChange={(e) =>
                  setSizes((prev) =>
                    prev.map((item, i) =>
                      i === idx
                        ? { ...item, oldPrice: Number(e.target.value) || undefined }
                        : item
                    )
                  )
                }
                placeholder="Старая ₸"
                aria-label="Старая цена размера (для скидки)"
                className="h-10 w-32 rounded-lg border border-border bg-surface px-3 text-sm text-ink tabular-nums"
              />
              <button
                type="button"
                onClick={() =>
                  setSizes((prev) => prev.filter((_, i) => i !== idx))
                }
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-ink-secondary hover:bg-muted hover:text-sale"
                aria-label="Удалить размер"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        {/* Характеристики */}
        <div className="space-y-2.5 rounded-xl border border-border bg-background p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-ink">
              Характеристики
            </span>
            <button
              type="button"
              onClick={() =>
                setSpecs((prev) => [...prev, { key: "", value: "" }])
              }
              className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-ink hover:border-ink"
            >
              <Plus className="h-3.5 w-3.5" />
              Добавить строку
            </button>
          </div>
          {specs.map((spec, idx) => (
            <div key={idx} className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={spec.key}
                onChange={(e) =>
                  setSpecs((prev) =>
                    prev.map((item, i) =>
                      i === idx ? { ...item, key: e.target.value } : item
                    )
                  )
                }
                placeholder="Параметр (например, Высота)"
                className="h-10 flex-1 min-w-[140px] rounded-lg border border-border bg-surface px-3 text-sm text-ink"
              />
              <input
                type="text"
                value={spec.value}
                onChange={(e) =>
                  setSpecs((prev) =>
                    prev.map((item, i) =>
                      i === idx ? { ...item, value: e.target.value } : item
                    )
                  )
                }
                placeholder="Значение (например, 24 см)"
                className="h-10 flex-1 min-w-[160px] rounded-lg border border-border bg-surface px-3 text-sm text-ink"
              />
              <button
                type="button"
                onClick={() =>
                  setSpecs((prev) => prev.filter((_, i) => i !== idx))
                }
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-ink-secondary hover:bg-muted hover:text-sale"
                aria-label="Удалить характеристику"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        {/* Фотографии с изменением порядка */}
        <div className="space-y-3 rounded-xl border border-border bg-background p-4">
          <span className="block text-sm font-semibold text-ink">
            Фотографии (первое — главное)
          </span>
          <p className="text-[11px] text-ink-secondary">{IMAGE_HINTS.product}</p>

          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={newImageUrl}
              onChange={(e) => setNewImageUrl(e.target.value)}
              placeholder="URL картинки или путь /products/..."
              className="h-10 flex-1 rounded-xl border border-border bg-surface px-3 text-sm text-ink"
            />
            <button
              type="button"
              onClick={handleAddImageUrl}
              className="h-10 rounded-xl border border-border bg-surface px-4 text-xs font-semibold text-ink hover:border-ink"
            >
              Добавить URL
            </button>
            <label className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-ink bg-surface px-4 text-xs font-semibold text-ink hover:bg-ink hover:text-white">
              <Upload className="h-4 w-4" />
              <span>{uploading ? "Сжатие и загрузка..." : "Загрузить файл"}</span>
              <input
                type="file"
                accept="image/*"
                multiple
                disabled={uploading}
                onChange={handleUploadFiles}
                className="hidden"
              />
            </label>
          </div>
          {uploadError && (
            <p role="alert" className="text-xs font-medium text-sale">
              {uploadError}
            </p>
          )}

          {images.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {images.map((img, idx) => (
                <div
                  key={`${img.slice(0, 24)}-${idx}`}
                  className="flex flex-col gap-2 rounded-xl border border-border bg-surface p-2"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-muted p-1">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img}
                      alt={`Фото ${idx + 1}`}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveImage(idx, -1)}
                      aria-label="Сдвинуть левее"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-ink disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5 -rotate-90" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === images.length - 1}
                      onClick={() => moveImage(idx, 1)}
                      aria-label="Сдвинуть правее"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-ink disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5 -rotate-90" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setImages((prev) => prev.filter((_, i) => i !== idx))
                      }
                      aria-label="Удалить фото"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-sale hover:bg-muted"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <TranslationPanel
          fields={translationFields}
          value={translations}
          onChange={setTranslations}
          context="карточка товара в каталоге мебели и матрасов"
        />

        {saveError && (
          <p
            role="alert"
            className="rounded-xl border border-sale/30 bg-sale/5 p-3 text-xs font-medium text-sale"
          >
            {saveError}
          </p>
        )}

        <div className="flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="h-11 rounded-xl border border-border px-5 text-sm font-medium text-ink hover:border-ink"
          >
            Отмена
          </button>
          <button
            type="submit"
            disabled={saving || uploading}
            className="h-11 rounded-xl bg-primary px-6 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-60"
          >
            {saving ? "Сохранение..." : "Сохранить товар"}
          </button>
        </div>
      </form>
    </div>
  );
}
