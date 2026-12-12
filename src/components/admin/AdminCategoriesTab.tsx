"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowDown, ArrowUp, ExternalLink, Plus, Trash2 } from "lucide-react";
import { IMAGE_HINTS, ImageInputField } from "@/components/admin/ImageInputField";
import {
  AdminError,
  inputCls,
  labelCls,
  moveArrayItem,
  textareaCls,
  useAdminMutation,
} from "@/components/admin/adminShared";
import { TypeGroupsEditor, cleanTypeGroups } from "@/components/admin/TypeGroupsEditor";
import { getProductTypeValues, getTypeGroups } from "@/lib/productTypes";
import { deleteCategory, saveCategory, saveCategoryOrder } from "@/lib/store";
import { CategoryMeta } from "@/lib/types";
import { useCategories, useProducts } from "@/lib/useStoreData";
import { slugify } from "@/lib/utils";

const EMPTY_CATEGORY: CategoryMeta = {
  id: "",
  name: "",
  nameKz: "",
  shortName: "",
  shortNameKz: "",
  description: "",
  descriptionKz: "",
  image: "",
};

export function AdminCategoriesTab() {
  const [categories] = useCategories();
  const [products] = useProducts();
  const { busy, error, run } = useAdminMutation();
  // isNew — создаём новую категорию (id можно менять), иначе редактируем существующую
  const [editing, setEditing] = useState<{ cat: CategoryMeta; isNew: boolean } | null>(null);
  const [idTouched, setIdTouched] = useState(false);
  const [formError, setFormError] = useState("");

  const countFor = (id: string) => products.filter((p) => p.category === id).length;

  // Сколько товаров выбрали каждый вариант типа — показываем в редакторе
  const typeUsage: Record<string, number> = {};
  if (editing) {
    for (const g of editing.cat.typeGroups ?? []) {
      for (const p of products) {
        if (p.category !== editing.cat.id) continue;
        for (const v of getProductTypeValues(p, g)) {
          typeUsage[`${g.id}:${v}`] = (typeUsage[`${g.id}:${v}`] ?? 0) + 1;
        }
      }
    }
  }

  const startNew = () => {
    setEditing({ cat: { ...EMPTY_CATEGORY, typeGroups: [] }, isNew: true });
    setIdTouched(false);
    setFormError("");
  };

  const setField = (patch: Partial<CategoryMeta>) => {
    if (!editing) return;
    const next = { ...editing.cat, ...patch };
    if (editing.isNew && !idTouched && patch.name !== undefined) {
      next.id = slugify(patch.name);
    }
    setEditing({ ...editing, cat: next });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const cat = editing.cat;
    const id = slugify(cat.id);
    if (!id) {
      setFormError("Укажите адрес страницы латиницей (например, lyustry).");
      return;
    }
    if (editing.isNew && categories.some((c) => c.id === id)) {
      setFormError(`Категория с адресом /catalog/${id} уже есть.`);
      return;
    }
    setFormError("");
    const name = cat.name.trim();
    const clean: CategoryMeta = {
      id,
      name,
      nameKz: cat.nameKz.trim(),
      shortName: cat.shortName.trim() || name,
      shortNameKz: cat.shortNameKz.trim() || cat.nameKz.trim(),
      description: cat.description.trim(),
      descriptionKz: cat.descriptionKz.trim(),
      image: cat.image.trim(),
    };
    // Типы сохраняем, только если их меняли: иначе остаются стандартные
    // (и сохранение работает даже до миграции)
    const original = categories.find((c) => c.id === id);
    const groups = cleanTypeGroups(cat.typeGroups ?? []);
    const changed =
      Boolean(original?.typeGroups) ||
      JSON.stringify(groups) !== JSON.stringify(getTypeGroups(original ?? clean));
    if (changed) clean.typeGroups = groups;
    const idx = categories.findIndex((c) => c.id === id);
    const sortOrder = idx >= 0 ? idx + 1 : categories.length + 1;
    void run(() => saveCategory(clean, sortOrder), () => setEditing(null));
  };

  const handleDelete = (cat: CategoryMeta) => {
    const count = countFor(cat.id);
    if (count > 0) {
      window.alert(
        `В категории «${cat.name}» ${count} товар(ов). Сначала перенесите их в другую категорию (вкладка «Товары» → «Редактировать» → «Категория») или удалите.`
      );
      return;
    }
    if (!window.confirm(`Удалить категорию «${cat.name}»?`)) return;
    void run(() => deleteCategory(cat.id));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-ink">
            Категории каталога ({categories.length})
          </h2>
          <p className="text-sm text-ink-secondary">
            Новые направления (например, «Люстры») сразу появляются в каталоге,
            на главной, в футере и в форме товара. Порядок меняется стрелками.
          </p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-white hover:bg-primary-hover"
        >
          <Plus className="h-4 w-4" />
          Добавить категорию
        </button>
      </div>

      <AdminError message={error} />

      {editing && (
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border border-ink bg-surface p-6"
        >
          <h3 className="text-lg font-semibold text-ink">
            {editing.isNew ? "Новая категория" : `Категория: ${editing.cat.name}`}
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Название (RU) *</label>
              <input
                type="text"
                required
                value={editing.cat.name}
                onChange={(e) => setField({ name: e.target.value })}
                placeholder="Люстры и светильники"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Название (KZ)</label>
              <input
                type="text"
                value={editing.cat.nameKz}
                onChange={(e) => setField({ nameKz: e.target.value })}
                placeholder="Аспалы шамдар"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>
                Короткое название (RU) — для карусели и меню
              </label>
              <input
                type="text"
                value={editing.cat.shortName}
                onChange={(e) => setField({ shortName: e.target.value })}
                placeholder="Люстры"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Короткое название (KZ)</label>
              <input
                type="text"
                value={editing.cat.shortNameKz}
                onChange={(e) => setField({ shortNameKz: e.target.value })}
                className={inputCls}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Адрес страницы *</label>
              <div className="flex items-center gap-2">
                <span className="shrink-0 text-sm text-ink-secondary">/catalog/</span>
                <input
                  type="text"
                  required
                  disabled={!editing.isNew}
                  value={editing.cat.id}
                  onChange={(e) => {
                    setIdTouched(true);
                    setEditing({ ...editing, cat: { ...editing.cat, id: e.target.value } });
                  }}
                  placeholder="lyustry"
                  className={`${inputCls} disabled:opacity-60`}
                />
              </div>
              <p className="mt-1 text-[11px] text-ink-secondary">
                {editing.isNew
                  ? "Заполняется автоматически из названия. После создания не меняется — к нему привязаны товары."
                  : "Адрес существующей категории не меняется — к нему привязаны товары."}
              </p>
            </div>
            <div>
              <label className={labelCls}>Описание (RU)</label>
              <textarea
                rows={3}
                value={editing.cat.description}
                onChange={(e) => setField({ description: e.target.value })}
                className={textareaCls}
              />
            </div>
            <div>
              <label className={labelCls}>Описание (KZ)</label>
              <textarea
                rows={3}
                value={editing.cat.descriptionKz}
                onChange={(e) => setField({ descriptionKz: e.target.value })}
                className={textareaCls}
              />
            </div>
          </div>

          <ImageInputField
            folder="categories"
            label="Фото категории"
            hint={IMAGE_HINTS.category}
            previewAspect="5/4"
            value={editing.cat.image}
            onChange={(image) => setField({ image })}
          />

          <TypeGroupsEditor
            value={editing.cat.typeGroups ?? []}
            onChange={(typeGroups) => setEditing({ ...editing, cat: { ...editing.cat, typeGroups } })}
            usage={typeUsage}
          />

          <AdminError message={formError} />

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={busy}
              className="h-10 rounded-xl bg-primary px-5 text-sm font-semibold text-white disabled:opacity-60"
            >
              {busy ? "Сохранение..." : "Сохранить категорию"}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="h-10 rounded-xl border border-border px-5 text-sm text-ink"
            >
              Отмена
            </button>
          </div>
        </form>
      )}

      <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
        {categories.map((cat, idx) => {
          const count = countFor(cat.id);
          return (
            <div
              key={cat.id}
              className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex shrink-0 flex-col gap-1">
                  <button
                    type="button"
                    disabled={busy || idx === 0}
                    onClick={() =>
                      void run(() => saveCategoryOrder(moveArrayItem(categories, idx, -1)))
                    }
                    aria-label="Выше"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-border text-ink disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={busy || idx === categories.length - 1}
                    onClick={() =>
                      void run(() => saveCategoryOrder(moveArrayItem(categories, idx, 1)))
                    }
                    aria-label="Ниже"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-border text-ink disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="h-14 w-[70px] shrink-0 overflow-hidden rounded-xl bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={cat.image || "/brand/logo-black.png"}
                    alt={cat.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="truncate text-sm font-semibold text-ink">
                      {cat.name}
                    </span>
                    {getTypeGroups(cat).length > 0 && (
                      <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-ink-secondary">
                        типы: {getTypeGroups(cat).map((g) => g.title).join(", ")}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-ink-secondary">
                    /catalog/{cat.id} · товаров: {count}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <Link
                  href={`/catalog/${cat.id}`}
                  target="_blank"
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-border px-3 text-xs font-medium text-ink-secondary hover:border-ink hover:text-ink"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>На сайте</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setEditing({ cat: { ...cat, typeGroups: getTypeGroups(cat) }, isNew: false });
                    setFormError("");
                  }}
                  className="h-9 rounded-lg border border-border px-3 text-xs font-medium text-ink hover:border-ink"
                >
                  Редактировать
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleDelete(cat)}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-border px-3 text-xs font-medium text-sale hover:border-sale disabled:opacity-60"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Удалить</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
