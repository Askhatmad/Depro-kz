"use client";

import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Heading2,
  Image as ImageIcon,
  Plus,
  Search,
  Star,
  Trash2,
  Type,
  Upload,
} from "lucide-react";
import { IMAGE_HINTS, ImageInputField } from "@/components/admin/ImageInputField";
import {
  AdminError,
  moveArrayItem,
  useAdminMutation,
} from "@/components/admin/adminShared";
import { uploadImageToStorage } from "@/lib/supabase/storage";
import { SEED_ABOUT } from "@/lib/seed";
import {
  deleteBlogPost,
  deleteGalleryItem,
  deleteOrder,
  deleteReview,
  deleteSlide,
  saveAbout,
  saveBlogPost,
  saveGalleryItem,
  saveProduct,
  saveReview,
  saveSlide,
  refreshOrders,
  updateOrderStatus,
} from "@/lib/store";
import {
  AboutContent,
  AboutSection,
  BlogBlock,
  BlogPost,
  GalleryItem,
  HeroSlide,
  OrderKind,
  OrderStatus,
  OrderRequest,
  Review,
} from "@/lib/types";
import { ORDER_STATUSES } from "@/lib/orderStatus";
import { useAbout, useBlogPosts, useGallery, useOrders, useProducts, useReviews, useSlides } from "@/lib/useStoreData";
import {
  blogBlocksToContent,
  blogContentToBlocks,
  formatDateRu,
  formatPrice,
  getCategoryName,
  getGalleryImages,
  slugify,
} from "@/lib/utils";
import { TranslationPanel } from "@/components/admin/TranslationPanel";
import {
  aboutFields,
  galleryFields,
  postFields,
  pruneTranslations,
  slideFields,
} from "@/lib/translations";

/* ==================== SLIDES TAB ==================== */
export function AdminSlidesTab() {
  const [slides] = useSlides();
  const [editing, setEditing] = useState<HeroSlide | null>(null);
  const { busy, error, run } = useAdminMutation();

  const startNew = () => {
    setEditing({
      id: `slide-${Date.now()}`,
      image: "",
      title: "",
      subtitle: "",
      buttonText: "Смотреть каталог",
      link: "/catalog",
      order: slides.length + 1,
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    void run(
      () =>
        saveSlide({
          ...editing,
          translations: pruneTranslations(editing.translations, slideFields(editing)),
        }),
      () => setEditing(null)
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-ink">Слайдер на главной</h2>
          <p className="text-sm text-ink-secondary">
            Управляйте баннерами, заголовками, кнопками и порядком показа.
          </p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-white hover:bg-primary-hover"
        >
          <Plus className="h-4 w-4" />
          Добавить слайд
        </button>
      </div>

      <AdminError message={error} />

      {editing && (
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border border-ink bg-surface p-6"
        >
          <h3 className="text-lg font-semibold text-ink">Редактор слайда</h3>
          <ImageInputField
            folder="slides"
            hint={IMAGE_HINTS.slide}
            previewAspect="wide"
            maxWidth={1920}
            value={editing.image}
            onChange={(image) => setEditing({ ...editing, image })}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input
              type="text"
              required
              placeholder="Заголовок *"
              value={editing.title}
              onChange={(e) =>
                setEditing({ ...editing, title: e.target.value })
              }
              className="h-11 rounded-xl border border-border bg-background px-3 text-sm text-ink"
            />
            <input
              type="number"
              required
              placeholder="Порядок"
              value={editing.order}
              onChange={(e) =>
                setEditing({ ...editing, order: Number(e.target.value) || 1 })
              }
              className="h-11 rounded-xl border border-border bg-background px-3 text-sm text-ink"
            />
            <input
              type="text"
              placeholder="Текст кнопки"
              value={editing.buttonText}
              onChange={(e) =>
                setEditing({ ...editing, buttonText: e.target.value })
              }
              className="h-11 rounded-xl border border-border bg-background px-3 text-sm text-ink"
            />
            <input
              type="text"
              placeholder="Ссылка (/catalog, /about...)"
              value={editing.link}
              onChange={(e) => setEditing({ ...editing, link: e.target.value })}
              className="h-11 rounded-xl border border-border bg-background px-3 text-sm text-ink"
            />
          </div>
          <textarea
            rows={2}
            placeholder="Подзаголовок"
            value={editing.subtitle}
            onChange={(e) =>
              setEditing({ ...editing, subtitle: e.target.value })
            }
            className="w-full rounded-xl border border-border bg-background p-3 text-sm text-ink"
          />
          <TranslationPanel
            fields={slideFields(editing)}
            value={editing.translations}
            onChange={(translations) => setEditing({ ...editing, translations })}
            context="баннер-слайдер на главной странице"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={busy}
              className="h-10 rounded-xl bg-primary px-5 text-sm font-semibold text-white disabled:opacity-60"
            >
              {busy ? "Сохранение..." : "Сохранить"}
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

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {slides.map((slide) => (
          <div
            key={slide.id}
            className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-4"
          >
            <div className="flex gap-4">
              <div className="h-24 w-28 shrink-0 overflow-hidden rounded-xl bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={slide.image || "/brand/logo-black.png"}
                  alt={slide.title}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0 space-y-1">
                <span className="text-xs font-semibold text-accent">
                  Порядок: {slide.order}
                </span>
                <h3 className="font-semibold text-ink line-clamp-1">
                  {slide.title}
                </h3>
                <p className="text-xs text-ink-secondary line-clamp-2">
                  {slide.subtitle}
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-border pt-3">
              <button
                type="button"
                onClick={() => setEditing(slide)}
                className="h-9 rounded-lg border border-border px-3 text-xs font-medium text-ink hover:border-ink"
              >
                Изменить
              </button>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm("Удалить слайд?")) void run(() => deleteSlide(slide.id));
                }}
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-border px-3 text-xs font-medium text-sale hover:border-sale"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Удалить
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==================== BESTSELLERS TAB ==================== */
export function AdminBestsellersTab() {
  const [products] = useProducts();
  const [search, setSearch] = useState("");
  const { busy, error, run } = useAdminMutation();

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-semibold text-ink">
            Управление хитами продаж
          </h2>
          <p className="text-sm text-ink-secondary">
            Отметьте модели, которые выводятся в блоке «Хиты продаж» на главной
            и в каталоге.
          </p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-secondary" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Поиск модели..."
            className="h-10 w-full rounded-xl border border-border bg-surface pl-9 pr-3 text-sm"
          />
        </div>
      </div>

      <AdminError message={error} />

      <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
        {filtered.map((p) => (
          <div
            key={p.id}
            className="flex items-center justify-between gap-4 px-4 py-3"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-muted p-1">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.images[0] || "/brand/logo-black.png"}
                  alt={p.name}
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">
                  {p.name}
                </p>
                <p className="text-xs text-ink-secondary">
                  {getCategoryName(p.category)} · {formatPrice(p.price)}
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={busy}
              onClick={() =>
                void run(() =>
                  saveProduct({ ...p, isBestseller: !p.isBestseller })
                )
              }
              className={`h-9 shrink-0 rounded-full px-4 text-xs font-semibold transition-colors ${
                p.isBestseller
                  ? "bg-accent text-white"
                  : "border border-border bg-background text-ink-secondary hover:border-ink hover:text-ink"
              }`}
            >
              {p.isBestseller ? "Хит активен" : "Сделать хитом"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==================== BLOG TAB ==================== */
function makeEmptyBlogBlock(type: BlogBlock["type"]): BlogBlock {
  const id = `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  if (type === "image") return { id, type: "image", url: "", caption: "" };
  if (type === "heading") return { id, type: "heading", text: "" };
  return { id, type: "text", text: "" };
}

export function AdminBlogTab() {
  const [posts] = useBlogPosts();
  const [editing, setEditing] = useState<BlogPost | null>(null);
  const { busy, error, run } = useAdminMutation();
  const [blocks, setBlocks] = useState<BlogBlock[]>([]);

  const startNew = () => {
    setEditing({
      id: `post-${Date.now()}`,
      slug: "",
      title: "",
      excerpt: "",
      content: "",
      metaTitle: "",
      metaDescription: "",
      image: "/products/comfort-balance/5.jpg",
      publishedAt: new Date().toISOString().slice(0, 10),
      readTime: "4 мин",
    });
    setBlocks([makeEmptyBlogBlock("text")]);
  };

  const startEdit = (post: BlogPost) => {
    setEditing(post);
    setBlocks(
      post.blocks && post.blocks.length > 0
        ? post.blocks
        : blogContentToBlocks(post.content)
    );
  };

  const insertBlockAfter = (idx: number, type: BlogBlock["type"]) => {
    const newBlock = makeEmptyBlogBlock(type);
    setBlocks((prev) => {
      const next = [...prev];
      next.splice(idx + 1, 0, newBlock);
      return next;
    });
  };

  const cleanBlocks = blocks.filter((b) =>
    b.type === "image" ? b.url.trim().length > 0 : b.text.trim().length > 0
  );
  const blogTranslationFields = editing
    ? postFields({ ...editing, blocks: cleanBlocks })
    : [];

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const derivedContent = blogBlocksToContent(cleanBlocks);
    const cleanSlug = editing.slug.trim() || slugify(editing.title);

    void run(
      () =>
        saveBlogPost({
          ...editing,
          slug: cleanSlug,
          blocks: cleanBlocks,
          content: derivedContent || editing.content,
          metaTitle:
            editing.metaTitle.trim() || `${editing.title} — DEPRO HOME`,
          metaDescription: editing.metaDescription.trim() || editing.excerpt,
          translations: pruneTranslations(editing.translations, blogTranslationFields),
        }),
      () => {
        setEditing(null);
        setBlocks([]);
      }
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-ink">Статьи блога</h2>
          <p className="text-sm text-ink-secondary">
            Блочный редактор: добавляйте абзацы, подзаголовки и фотографии в
            любое место статьи.
          </p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-white hover:bg-primary-hover"
        >
          <Plus className="h-4 w-4" />
          Добавить статью
        </button>
      </div>

      <AdminError message={error} />

      {editing && (
        <form
          onSubmit={handleSave}
          className="space-y-5 rounded-2xl border border-ink bg-surface p-6"
        >
          <h3 className="text-lg font-semibold text-ink">
            Конструктор статьи
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input
              type="text"
              required
              placeholder="Заголовок статьи *"
              value={editing.title}
              onChange={(e) =>
                setEditing({
                  ...editing,
                  title: e.target.value,
                  slug: editing.slug || slugify(e.target.value),
                })
              }
              className="h-11 rounded-xl border border-border bg-background px-3 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Slug (URL)"
              value={editing.slug}
              onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
              className="h-11 rounded-xl border border-border bg-background px-3 text-sm"
            />
            <input
              type="date"
              value={editing.publishedAt}
              onChange={(e) =>
                setEditing({ ...editing, publishedAt: e.target.value })
              }
              className="h-11 rounded-xl border border-border bg-background px-3 text-sm"
            />
            <input
              type="text"
              placeholder="Время чтения (например, 4 мин)"
              value={editing.readTime}
              onChange={(e) =>
                setEditing({ ...editing, readTime: e.target.value })
              }
              className="h-11 rounded-xl border border-border bg-background px-3 text-sm"
            />
            <input
              type="text"
              placeholder="SEO Meta Title"
              value={editing.metaTitle}
              onChange={(e) =>
                setEditing({ ...editing, metaTitle: e.target.value })
              }
              className="h-11 rounded-xl border border-border bg-background px-3 text-sm"
            />
            <input
              type="text"
              placeholder="SEO Meta Description"
              value={editing.metaDescription}
              onChange={(e) =>
                setEditing({ ...editing, metaDescription: e.target.value })
              }
              className="h-11 rounded-xl border border-border bg-background px-3 text-sm"
            />
          </div>

          <ImageInputField
            folder="blog"
            label="Обложка статьи (для карточки в списке и шапки статьи)"
            hint={IMAGE_HINTS.article}
            previewAspect="16/9"
            value={editing.image}
            onChange={(image) => setEditing({ ...editing, image })}
          />

          <textarea
            rows={2}
            required
            placeholder="Краткий анонс *"
            value={editing.excerpt}
            onChange={(e) =>
              setEditing({ ...editing, excerpt: e.target.value })
            }
            className="w-full rounded-xl border border-border bg-background p-3 text-sm"
          />

          <div className="space-y-3 rounded-2xl border border-border bg-muted/50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-ink">
                  Содержимое статьи (блоки)
                </p>
                <p className="text-xs text-ink-secondary">
                  Перемещайте блоки вверх/вниз или вставляйте фото между абзацами.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setBlocks((prev) => [...prev, makeEmptyBlogBlock("text")])
                  }
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-surface px-2.5 text-xs font-medium text-ink hover:border-ink"
                >
                  <Type className="h-3.5 w-3.5" />+ Текст
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setBlocks((prev) => [
                      ...prev,
                      makeEmptyBlogBlock("heading"),
                    ])
                  }
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-surface px-2.5 text-xs font-medium text-ink hover:border-ink"
                >
                  <Heading2 className="h-3.5 w-3.5" />+ Подзаголовок
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setBlocks((prev) => [...prev, makeEmptyBlogBlock("image")])
                  }
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-surface px-2.5 text-xs font-medium text-ink hover:border-ink"
                >
                  <ImageIcon className="h-3.5 w-3.5" />+ Фото
                </button>
              </div>
            </div>

            {blocks.length === 0 && (
              <p className="rounded-xl border border-dashed border-border bg-surface p-4 text-center text-xs text-ink-secondary">
                Блоков пока нет — добавьте текст, подзаголовок или фото.
              </p>
            )}

            <div className="space-y-3">
              {blocks.map((block, idx) => (
                <div
                  key={block.id}
                  className="space-y-2.5 rounded-xl border border-border bg-surface p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-semibold text-ink-secondary">
                      {idx + 1}.{" "}
                      {block.type === "heading"
                        ? "Подзаголовок"
                        : block.type === "image"
                          ? "Фотография"
                          : "Текстовый абзац"}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          setBlocks((prev) => moveArrayItem(prev, idx, -1))
                        }
                        disabled={idx === 0}
                        title="Вверх"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-border text-ink disabled:opacity-35"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setBlocks((prev) => moveArrayItem(prev, idx, 1))
                        }
                        disabled={idx === blocks.length - 1}
                        title="Вниз"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-border text-ink disabled:opacity-35"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => insertBlockAfter(idx, "image")}
                        title="Вставить фото ниже"
                        className="inline-flex h-7 items-center gap-1 rounded-lg border border-border px-2 text-[11px] font-medium text-ink hover:border-ink"
                      >
                        <ImageIcon className="h-3 w-3" />+ Фото ниже
                      </button>
                      <button
                        type="button"
                        onClick={() => insertBlockAfter(idx, "text")}
                        title="Вставить текст ниже"
                        className="inline-flex h-7 items-center gap-1 rounded-lg border border-border px-2 text-[11px] font-medium text-ink hover:border-ink"
                      >
                        <Type className="h-3 w-3" />+ Текст ниже
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setBlocks((prev) => prev.filter((_, i) => i !== idx))
                        }
                        title="Удалить блок"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-border text-sale hover:border-sale"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {block.type === "heading" && (
                    <input
                      type="text"
                      value={block.text}
                      placeholder="Текст подзаголовка..."
                      onChange={(e) => {
                        const val = e.target.value;
                        setBlocks((prev) =>
                          prev.map((b, i) =>
                            i === idx && b.type === "heading"
                              ? { ...b, text: val }
                              : b
                          )
                        );
                      }}
                      className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm font-semibold"
                    />
                  )}

                  {block.type === "text" && (
                    <textarea
                      rows={3}
                      value={block.text}
                      placeholder="Текст абзаца..."
                      onChange={(e) => {
                        const val = e.target.value;
                        setBlocks((prev) =>
                          prev.map((b, i) =>
                            i === idx && b.type === "text"
                              ? { ...b, text: val }
                              : b
                          )
                        );
                      }}
                      className="w-full rounded-xl border border-border bg-background p-3 text-sm"
                    />
                  )}

                  {block.type === "image" && (
                    <div className="space-y-2">
                      <ImageInputField
                        folder="blog"
                        label="Фотография в статье"
                        hint={IMAGE_HINTS.article}
                        previewAspect="16/9"
                        value={block.url}
                        onChange={(url) =>
                          setBlocks((prev) =>
                            prev.map((b, i) =>
                              i === idx && b.type === "image"
                                ? { ...b, url }
                                : b
                            )
                          )
                        }
                      />
                      <input
                        type="text"
                        value={block.caption ?? ""}
                        placeholder="Подпись к фото (необязательно)"
                        onChange={(e) => {
                          const caption = e.target.value;
                          setBlocks((prev) =>
                            prev.map((b, i) =>
                              i === idx && b.type === "image"
                                ? { ...b, caption }
                                : b
                            )
                          );
                        }}
                        className="h-9 w-full rounded-lg border border-border bg-background px-3 text-xs"
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <TranslationPanel
            fields={blogTranslationFields}
            value={editing.translations}
            onChange={(translations) => setEditing({ ...editing, translations })}
            context="статья-совет в блоге магазина мебели и матрасов"
          />

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={busy}
              className="h-10 rounded-xl bg-primary px-5 text-sm font-semibold text-white disabled:opacity-60"
            >
              {busy ? "Сохранение..." : "Сохранить"}
            </button>
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setBlocks([]);
              }}
              className="h-10 rounded-xl border border-border px-5 text-sm text-ink"
            >
              Отмена
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {posts.map((post) => (
          <div
            key={post.id}
            className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-surface p-5"
          >
            <div className="space-y-1.5">
              <p className="text-xs text-ink-secondary">
                {formatDateRu(post.publishedAt)} · /{post.slug}
              </p>
              <h3 className="font-semibold text-ink">{post.title}</h3>
              <p className="text-xs text-ink-secondary line-clamp-2">
                {post.excerpt}
              </p>
            </div>
            <div className="flex justify-end gap-2 border-t border-border pt-3">
              <button
                type="button"
                onClick={() => startEdit(post)}
                className="h-9 rounded-lg border border-border px-3 text-xs font-medium text-ink"
              >
                Изменить
              </button>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm("Удалить статью?")) void run(() => deleteBlogPost(post.id));
                }}
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-border px-3 text-xs font-medium text-sale"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Удалить
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==================== ABOUT TAB ==================== */
export function AdminAboutTab() {
  const [storedAbout] = useAbout();
  const [savedMsg, setSavedMsg] = useState(false);

  return (
    <AdminAboutForm
      key={JSON.stringify(storedAbout)}
      initial={storedAbout}
      savedMsg={savedMsg}
      onSaved={() => {
        setSavedMsg(true);
        setTimeout(() => setSavedMsg(false), 2500);
      }}
    />
  );
}

function AdminAboutForm({
  initial,
  savedMsg,
  onSaved,
}: {
  initial: AboutContent;
  savedMsg: boolean;
  onSaved: () => void;
}) {
  const initialSections: AboutSection[] =
    initial.sections && initial.sections.length > 0
      ? initial.sections
      : SEED_ABOUT.sections ?? [];

  const [form, setForm] = useState<AboutContent>({
    ...initial,
    sections: initialSections,
  });

  const sections = form.sections ?? [];

  const { busy, error, run } = useAdminMutation();

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    void run(
      () =>
        saveAbout({
          ...form,
          translations: pruneTranslations(form.translations, aboutFields(form)),
        }),
      onSaved
    );
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-ink">
            Страница «О компании»
          </h2>
          <p className="text-sm text-ink-secondary">
            Заголовок страницы и секции с фото в шахматном порядке. Блок
            «Анатомия комфорта» и адреса шоурумов — в отдельных вкладках.
          </p>
        </div>
        <button
          type="submit"
          disabled={busy}
          className="h-11 rounded-xl bg-primary px-6 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-60"
        >
          {busy
            ? "Сохранение..."
            : savedMsg
              ? "Сохранено ✓"
              : "Сохранить изменения"}
        </button>
      </div>

      <AdminError message={error} />

      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-border bg-surface p-6 md:grid-cols-2">
        <div className="md:col-span-2">
          <label className="mb-1 block text-xs font-medium text-ink-secondary">
            Заголовок страницы
          </label>
          <input
            type="text"
            value={form.heroTitle}
            onChange={(e) => setForm({ ...form, heroTitle: e.target.value })}
            className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm"
          />
        </div>
        <div className="md:col-span-2">
          <label className="mb-1 block text-xs font-medium text-ink-secondary">
            Подзаголовок
          </label>
          <textarea
            rows={2}
            value={form.heroSubtitle}
            onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })}
            className="w-full rounded-xl border border-border bg-background p-3 text-sm"
          />
        </div>
      </div>

      {/* Секции в шахматном порядке */}
      <div className="space-y-4 rounded-2xl border border-border bg-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-semibold text-ink">
              Секции «О компании» (шахматный порядок)
            </h3>
            <p className="text-xs text-ink-secondary">
              Нечётные секции (1, 3, 5): слева текст, справа фото. Чётные (2,
              4, 6): слева фото, справа текст.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setForm({
                ...form,
                sections: [
                  ...sections,
                  {
                    id: `sec-${Date.now()}`,
                    eyebrow: "",
                    title: "",
                    text: "",
                    image: "/hero/slide-3.jpg",
                  },
                ],
              })
            }
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-border px-3 text-xs font-medium hover:border-ink"
          >
            <Plus className="h-3.5 w-3.5" />
            Добавить секцию
          </button>
        </div>

        <div className="space-y-4">
          {sections.map((sec, idx) => (
            <div
              key={sec.id}
              className="space-y-3 rounded-xl border border-border bg-background p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-surface px-3 py-1 text-[11px] font-semibold text-accent border border-border">
                  Секция {idx + 1} ·{" "}
                  {idx % 2 === 0
                    ? "Слева текст · Справа фото"
                    : "Слева фото · Справа текст"}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() =>
                      setForm({
                        ...form,
                        sections: moveArrayItem(sections, idx, -1),
                      })
                    }
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface text-ink disabled:opacity-35"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === sections.length - 1}
                    onClick={() =>
                      setForm({
                        ...form,
                        sections: moveArrayItem(sections, idx, 1),
                      })
                    }
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface text-ink disabled:opacity-35"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        sections: sections.filter((_, i) => i !== idx),
                      })
                    }
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface text-sale hover:border-sale"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  value={sec.eyebrow ?? ""}
                  placeholder="Надзаголовок (например, Наше производство)"
                  onChange={(e) => {
                    const next = [...sections];
                    next[idx] = { ...sec, eyebrow: e.target.value };
                    setForm({ ...form, sections: next });
                  }}
                  className="h-10 rounded-lg border border-border bg-surface px-3 text-xs"
                />
                <input
                  type="text"
                  value={sec.title}
                  placeholder="Заголовок секции *"
                  onChange={(e) => {
                    const next = [...sections];
                    next[idx] = { ...sec, title: e.target.value };
                    setForm({ ...form, sections: next });
                  }}
                  className="h-10 rounded-lg border border-border bg-surface px-3 text-sm font-medium"
                />
              </div>

              <textarea
                rows={3}
                value={sec.text}
                placeholder="Текст секции..."
                onChange={(e) => {
                  const next = [...sections];
                  next[idx] = { ...sec, text: e.target.value };
                  setForm({ ...form, sections: next });
                }}
                className="w-full rounded-lg border border-border bg-surface p-2.5 text-xs"
              />

              <ImageInputField
                folder="about"
                label="Фотография секции"
                hint={IMAGE_HINTS.content}
                previewAspect="4/3"
                value={sec.image}
                onChange={(image) => {
                  const next = [...sections];
                  next[idx] = { ...sec, image };
                  setForm({ ...form, sections: next });
                }}
              />
            </div>
          ))}
        </div>
      </div>

      <TranslationPanel
        fields={aboutFields(form, "about")}
        value={form.translations}
        onChange={(translations) => setForm({ ...form, translations })}
        context="страница «О компании» сайта мебельной фабрики"
      />
    </form>
  );
}

/* ==================== REVIEWS TAB ==================== */
export function AdminReviewsTab() {
  const [reviews] = useReviews();
  const [editing, setEditing] = useState<Review | null>(null);
  const { busy, error, run } = useAdminMutation();

  const startNew = () => {
    setEditing({
      id: `rev-${Date.now()}`,
      author: "",
      city: "Алматы",
      rating: 5,
      text: "",
      date: new Date().toISOString().slice(0, 10),
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    void run(() => saveReview(editing), () => setEditing(null));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-ink">Отзывы покупателей</h2>
          <p className="text-sm text-ink-secondary">
            Добавление, редактирование и удаление отзывов.
          </p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-white hover:bg-primary-hover"
        >
          <Plus className="h-4 w-4" />
          Добавить отзыв
        </button>
      </div>

      <AdminError message={error} />

      {editing && (
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border border-ink bg-surface p-6"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <input
              type="text"
              required
              placeholder="Имя автора *"
              value={editing.author}
              onChange={(e) =>
                setEditing({ ...editing, author: e.target.value })
              }
              className="h-11 rounded-xl border border-border bg-background px-3 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Город *"
              value={editing.city}
              onChange={(e) => setEditing({ ...editing, city: e.target.value })}
              className="h-11 rounded-xl border border-border bg-background px-3 text-sm"
            />
            <select
              value={editing.rating}
              onChange={(e) =>
                setEditing({ ...editing, rating: Number(e.target.value) })
              }
              className="h-11 rounded-xl border border-border bg-background px-3 text-sm"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} звёзд
                </option>
              ))}
            </select>
            <input
              type="date"
              value={editing.date}
              onChange={(e) => setEditing({ ...editing, date: e.target.value })}
              className="h-11 rounded-xl border border-border bg-background px-3 text-sm"
            />
          </div>
          <textarea
            rows={3}
            required
            placeholder="Текст отзыва *"
            value={editing.text}
            onChange={(e) => setEditing({ ...editing, text: e.target.value })}
            className="w-full rounded-xl border border-border bg-background p-3 text-sm"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={busy}
              className="h-10 rounded-xl bg-primary px-5 text-sm font-semibold text-white disabled:opacity-60"
            >
              {busy ? "Сохранение..." : "Сохранить"}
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

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {reviews.map((r) => (
          <div
            key={r.id}
            className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-surface p-5"
          >
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-semibold text-ink">
                  {r.author} · {r.city}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-accent">
                  <Star className="h-3.5 w-3.5 fill-accent" />
                  {r.rating}
                </span>
              </div>
              <p className="text-sm text-ink-secondary">{r.text}</p>
            </div>
            <div className="flex items-center justify-between border-t border-border pt-3 text-xs">
              <span className="text-ink-secondary">{formatDateRu(r.date)}</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(r)}
                  className="h-8 rounded-lg border border-border px-3 font-medium text-ink"
                >
                  Изменить
                </button>
                <button
                  type="button"
                  onClick={() => {
                  if (window.confirm("Удалить отзыв?")) void run(() => deleteReview(r.id));
                }}
                  className="h-8 rounded-lg border border-border px-3 font-medium text-sale"
                >
                  Удалить
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==================== GALLERY TAB ==================== */
export function AdminGalleryTab() {
  const [items] = useGallery();
  const [editing, setEditing] = useState<GalleryItem | null>(null);
  const [photos, setPhotos] = useState<string[]>([]);
  const [newUrl, setNewUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const { busy, error, run } = useAdminMutation();

  const startNew = () => {
    setEditing({
      id: `gal-${Date.now()}`,
      title: "",
      category: "",
      image: "",
      images: [],
      description: "",
    });
    setPhotos([]);
    setNewUrl("");
  };

  const startEdit = (item: GalleryItem) => {
    setEditing(item);
    setPhotos(getGalleryImages(item));
    setNewUrl("");
  };

  const handleAddUrl = () => {
    const trimmed = newUrl.trim();
    if (!trimmed) return;
    setPhotos((prev) => [...prev, trimmed]);
    setNewUrl("");
  };

  const handleUploadFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setUploading(true);
    setUploadError("");
    try {
      const urls = await Promise.all(
        files.map((f) => uploadImageToStorage(f, "gallery"))
      );
      setPhotos((prev) => [...prev, ...urls]);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Не удалось загрузить фото."
      );
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const cleanPhotos = photos.map((p) => p.trim()).filter(Boolean);
    void run(
      () =>
        saveGalleryItem({
          ...editing,
          image: cleanPhotos[0] ?? "",
          images: cleanPhotos,
          translations: pruneTranslations(editing.translations, galleryFields(editing)),
        }),
      () => {
        setEditing(null);
        setPhotos([]);
      }
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-ink">Примеры работ</h2>
          <p className="text-sm text-ink-secondary">
            Показываются на странице «Мебель на заказ» и в галерее. По полю
            «Категория» строятся вкладки (Кухни, Шкафы…) — пишите одну и ту же
            категорию одинаково. Загружайте сразу несколько фото на проект.
          </p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-white hover:bg-primary-hover"
        >
          <Plus className="h-4 w-4" />
          Добавить работу
        </button>
      </div>

      <AdminError message={error} />

      {editing && (
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border border-ink bg-surface p-6"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input
              type="text"
              required
              placeholder="Название проекта *"
              value={editing.title}
              onChange={(e) =>
                setEditing({ ...editing, title: e.target.value })
              }
              className="h-11 rounded-xl border border-border bg-background px-3 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Категория (Кухни, Шкафы, Гардеробные...)"
              list="gallery-categories"
              value={editing.category}
              onChange={(e) =>
                setEditing({ ...editing, category: e.target.value })
              }
              className="h-11 rounded-xl border border-border bg-background px-3 text-sm"
            />
          </div>

          <datalist id="gallery-categories">
            {[
              ...new Set([
                "Кухни",
                "Шкафы",
                "Гардеробные",
                "Кровати",
                ...items.map((g) => g.category.trim()).filter(Boolean),
              ]),
            ].map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>

          <div className="space-y-3 rounded-2xl border border-border bg-muted/50 p-4">
            <p className="text-xs font-semibold text-ink">
              Фотографии проекта ({photos.length})
            </p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                placeholder="Вставьте URL (/products/... или https://...)"
                className="h-10 flex-1 rounded-xl border border-border bg-surface px-3 text-sm"
              />
              <button
                type="button"
                onClick={handleAddUrl}
                className="h-10 rounded-xl border border-ink bg-surface px-4 text-xs font-semibold text-ink hover:bg-ink hover:text-white"
              >
                Добавить URL
              </button>
              <label className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-primary px-4 text-xs font-semibold text-white hover:bg-primary-hover">
                <Upload className="h-4 w-4" />
                <span>
                  {uploading ? "Сжатие и загрузка..." : "Загрузить файлы"}
                </span>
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
            <p className="text-[11px] text-ink-secondary">{IMAGE_HINTS.content}</p>
            <AdminError message={uploadError} />

            {photos.length > 0 && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {photos.map((src, idx) => (
                  <div
                    key={`${src.slice(0, 24)}-${idx}`}
                    className="space-y-1.5 rounded-xl border border-border bg-surface p-2"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden rounded-lg bg-muted">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={src}
                        alt={`Фото ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[11px] font-medium text-ink-secondary">
                        #{idx + 1}
                      </span>
                      <div className="flex gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() =>
                            setPhotos((prev) => moveArrayItem(prev, idx, -1))
                          }
                          className="inline-flex h-6 w-6 items-center justify-center rounded border border-border text-ink disabled:opacity-35"
                        >
                          <ArrowUp className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === photos.length - 1}
                          onClick={() =>
                            setPhotos((prev) => moveArrayItem(prev, idx, 1))
                          }
                          className="inline-flex h-6 w-6 items-center justify-center rounded border border-border text-ink disabled:opacity-35"
                        >
                          <ArrowDown className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setPhotos((prev) =>
                              prev.filter((_, i) => i !== idx)
                            )
                          }
                          className="inline-flex h-6 w-6 items-center justify-center rounded border border-border text-sale"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <textarea
            rows={2}
            placeholder="Краткое описание"
            value={editing.description ?? ""}
            onChange={(e) =>
              setEditing({ ...editing, description: e.target.value })
            }
            className="w-full rounded-xl border border-border bg-background p-3 text-sm"
          />
          <TranslationPanel
            fields={galleryFields(editing)}
            value={editing.translations}
            onChange={(translations) => setEditing({ ...editing, translations })}
            context="работа в галерее выполненных проектов мебели"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={busy || uploading}
              className="h-10 rounded-xl bg-primary px-5 text-sm font-semibold text-white disabled:opacity-60"
            >
              {busy ? "Сохранение..." : "Сохранить"}
            </button>
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setPhotos([]);
              }}
              className="h-10 rounded-xl border border-border px-5 text-sm text-ink"
            >
              Отмена
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => {
          const itemPhotos = getGalleryImages(item);
          return (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-surface p-4"
            >
              <div className="space-y-2">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={itemPhotos[0] || "/brand/logo-black.png"}
                    alt={item.title}
                    className="h-full w-full object-cover"
                  />
                  {itemPhotos.length > 1 && (
                    <span className="absolute bottom-2 right-2 rounded-full bg-surface/95 px-2 py-0.5 text-[10px] font-semibold text-ink border border-border">
                      {itemPhotos.length} фото
                    </span>
                  )}
                </div>
                <p className="text-xs font-semibold text-accent">
                  {item.category}
                </p>
                <p className="text-sm font-semibold text-ink">{item.title}</p>
              </div>
              <div className="flex justify-end gap-2 border-t border-border pt-2">
                <button
                  type="button"
                  onClick={() => startEdit(item)}
                  className="h-8 rounded-lg border border-border px-3 text-xs font-medium"
                >
                  Изменить
                </button>
                <button
                  type="button"
                  onClick={() => {
                  if (window.confirm("Удалить работу галереи?")) void run(() => deleteGalleryItem(item.id));
                }}
                  className="h-8 rounded-lg border border-border px-3 text-xs font-medium text-sale"
                >
                  Удалить
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ==================== ORDERS TAB ==================== */
export function AdminOrdersTab() {
  const [orders, , loadError] = useOrders();
  const { busy, error, run } = useAdminMutation();
  const [kindFilter, setKindFilter] = useState<"all" | OrderKind>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | OrderStatus>("all");
  const byKind =
    kindFilter === "all" ? orders : orders.filter((o) => o.kind === kindFilter);
  const visibleOrders =
    statusFilter === "all" ? byKind : byKind.filter((o) => o.status === statusFilter);
  const kindCount = (k: OrderKind) => orders.filter((o) => o.kind === k).length;
  const statusCount = (st: OrderStatus) => byKind.filter((o) => o.status === st).length;

  useEffect(() => {
    // Заявки приходят с витрины в любой момент — всегда подтягиваем свежий список
    void refreshOrders().catch(() => undefined);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-ink">Заявки с сайта</h2>
          <p className="text-sm text-ink-secondary">
            Заявки из корзины, быстрого заказа и раздела «Мебель на заказ».
            Оплата на сайте не принимается — менеджер согласует доставку и
            выставляет счёт. Новые заявки также приходят в Telegram.
          </p>
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={() => void run(() => refreshOrders())}
          className="h-10 rounded-xl border border-border bg-surface px-4 text-xs font-semibold text-ink hover:border-ink disabled:opacity-60"
        >
          {busy ? "Обновление..." : "Обновить"}
        </button>
      </div>

      <AdminError message={error || loadError || ""} />

      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "all", label: `Все (${orders.length})` },
            { id: "order", label: `Заказы (${kindCount("order")})` },
            { id: "custom", label: `Мебель на заказ (${kindCount("custom")})` },
          ] as const
        ).map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setKindFilter(f.id)}
            className={`h-9 rounded-full px-4 text-xs font-medium transition-colors ${
              kindFilter === f.id
                ? "bg-primary text-white"
                : "border border-border bg-surface text-ink hover:border-ink"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-ink-secondary">
          Статус:
        </span>
        <button
          type="button"
          onClick={() => setStatusFilter("all")}
          className={`h-8 rounded-full px-3.5 text-xs font-medium transition-colors ${
            statusFilter === "all"
              ? "bg-primary text-white"
              : "border border-border bg-surface text-ink hover:border-ink"
          }`}
        >
          Все ({byKind.length})
        </button>
        {ORDER_STATUSES.map((st) => (
          <button
            key={st.id}
            type="button"
            onClick={() => setStatusFilter((prev) => (prev === st.id ? "all" : st.id))}
            className={`h-8 rounded-full border px-3.5 text-xs font-medium transition-colors ${
              statusFilter === st.id
                ? "border-primary bg-primary text-white"
                : `${st.badge} hover:border-ink`
            }`}
          >
            {st.label} ({statusCount(st.id)})
          </button>
        ))}
      </div>

      {visibleOrders.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-8 text-center text-sm text-ink-secondary">
          {orders.length === 0 ? "Заявок пока нет." : "Нет заявок с выбранными фильтрами."}
        </div>
      ) : (
        <div className="space-y-3">
          {visibleOrders.map((o) => (
            <div
              key={o.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-5 md:flex-row md:items-center"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                      o.kind === "custom"
                        ? "bg-accent/15 text-accent"
                        : "bg-muted text-ink-secondary"
                    }`}
                  >
                    {o.kind === "custom" ? "Мебель на заказ" : "Заказ"}
                  </span>
                  <span className="text-base font-semibold text-ink">
                    {o.customerName}
                  </span>
                  <span className="text-sm font-medium text-accent tabular-nums">
                    {o.phone}
                  </span>
                  <span className="text-xs text-ink-secondary">
                    {formatDateRu(o.createdAt)}
                  </span>
                </div>
                {o.kind === "custom" ? (
                  <p className="text-sm font-medium text-ink">{o.productName}</p>
                ) : o.items && o.items.length > 0 ? (
                  <ul className="space-y-0.5 text-sm text-ink">
                    {o.items.map((item, i) => (
                      <li key={i}>
                        • {item.name}
                        {item.sizeLabel ? ` (${item.sizeLabel})` : ""} × {item.quantity}{" "}
                        —{" "}
                        <span className="tabular-nums">{formatPrice(item.lineTotal)}</span>
                      </li>
                    ))}
                    <li className="pt-1 font-semibold">
                      Итого: <span className="tabular-nums">{formatPrice(o.price)}</span>
                    </li>
                  </ul>
                ) : (
                  <p className="text-sm font-medium text-ink">
                    {o.productName}
                    {o.sizeLabel ? ` (${o.sizeLabel})` : ""} ·{" "}
                    <span className="font-bold tabular-nums">
                      {formatPrice(o.price)}
                    </span>
                  </p>
                )}
                {o.city && (
                  <p className="text-xs text-ink">
                    <span className="text-ink-secondary">Город доставки:</span> {o.city}
                  </p>
                )}
                {o.comment && (
                  <p className="whitespace-pre-line text-xs text-ink-secondary">
                    «{o.comment}»
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={o.status}
                  disabled={busy}
                  onChange={(e) => {
                    const status = e.target.value as OrderRequest["status"];
                    void run(() => updateOrderStatus(o.id, status));
                  }}
                  className={`h-10 rounded-xl border px-3 text-xs font-semibold ${
                    ORDER_STATUSES.find((st) => st.id === o.status)?.badge ?? ""
                  }`}
                  aria-label="Статус заявки"
                >
                  {ORDER_STATUSES.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    if (window.confirm(`Удалить заявку от ${o.customerName}?`)) {
                      void run(() => deleteOrder(o.id));
                    }
                  }}
                  aria-label="Удалить заявку"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border text-sale hover:border-sale"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
