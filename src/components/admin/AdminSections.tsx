"use client";

import { useState } from "react";
import { Plus, Search, Star, Trash2 } from "lucide-react";
import { ImageInputField } from "@/components/admin/ImageInputField";
import {
  SEED_ABOUT,
  SEED_BLOG_POSTS,
  SEED_GALLERY,
  SEED_ORDERS,
  SEED_PRODUCTS,
  SEED_REVIEWS,
  SEED_SLIDES,
} from "@/lib/seed";
import {
  deleteBlogPost,
  deleteGalleryItem,
  deleteOrder,
  deleteReview,
  deleteSlide,
  getAbout,
  getBlogPosts,
  getGallery,
  getOrders,
  getProducts,
  getReviews,
  getSlides,
  saveAbout,
  saveBlogPost,
  saveGalleryItem,
  saveProduct,
  saveReview,
  saveSlide,
  updateOrderStatus,
} from "@/lib/store";
import {
  AboutContent,
  BlogPost,
  GalleryItem,
  HeroSlide,
  OrderRequest,
  Review,
} from "@/lib/types";
import { useStoreData } from "@/lib/useStoreData";
import { formatDateRu, formatPrice, getCategoryName, slugify } from "@/lib/utils";

/* ==================== SLIDES TAB ==================== */
export function AdminSlidesTab() {
  const [slides] = useStoreData(getSlides, SEED_SLIDES);
  const [editing, setEditing] = useState<HeroSlide | null>(null);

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
    saveSlide(editing);
    setEditing(null);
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

      {editing && (
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border border-ink bg-surface p-6"
        >
          <h3 className="text-lg font-semibold text-ink">Редактор слайда</h3>
          <ImageInputField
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
          <div className="flex gap-2">
            <button
              type="submit"
              className="h-10 rounded-xl bg-primary px-5 text-sm font-semibold text-white"
            >
              Сохранить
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
                onClick={() => deleteSlide(slide.id)}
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
  const [products] = useStoreData(getProducts, SEED_PRODUCTS);
  const [search, setSearch] = useState("");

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
              onClick={() =>
                saveProduct({ ...p, isBestseller: !p.isBestseller })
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
export function AdminBlogTab() {
  const [posts] = useStoreData(getBlogPosts, SEED_BLOG_POSTS);
  const [editing, setEditing] = useState<BlogPost | null>(null);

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
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const cleanSlug = editing.slug.trim() || slugify(editing.title);
    saveBlogPost({
      ...editing,
      slug: cleanSlug,
      metaTitle: editing.metaTitle.trim() || `${editing.title} — DEPRO HOME`,
      metaDescription: editing.metaDescription.trim() || editing.excerpt,
    });
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-ink">Статьи и советы</h2>
          <p className="text-sm text-ink-secondary">
            Публикации для раздела «Советы» с индивидуальными SEO-тегами.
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

      {editing && (
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border border-ink bg-surface p-6"
        >
          <h3 className="text-lg font-semibold text-ink">Редактор статьи</h3>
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
          <textarea
            rows={6}
            required
            placeholder="Текст статьи *"
            value={editing.content}
            onChange={(e) =>
              setEditing({ ...editing, content: e.target.value })
            }
            className="w-full rounded-xl border border-border bg-background p-3 text-sm"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              className="h-10 rounded-xl bg-primary px-5 text-sm font-semibold text-white"
            >
              Сохранить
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
                onClick={() => setEditing(post)}
                className="h-9 rounded-lg border border-border px-3 text-xs font-medium text-ink"
              >
                Изменить
              </button>
              <button
                type="button"
                onClick={() => deleteBlogPost(post.id)}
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
  const [storedAbout] = useStoreData(getAbout, SEED_ABOUT);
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
  const [form, setForm] = useState<AboutContent>(initial);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveAbout(form);
    onSaved();
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-ink">
            Страница «О компании» и контакты
          </h2>
          <p className="text-sm text-ink-secondary">
            Редактирование текстов о производстве, гарантии, контактах и
            технологиях.
          </p>
        </div>
        <button
          type="submit"
          className="h-11 rounded-xl bg-primary px-6 text-sm font-semibold text-white hover:bg-primary-hover"
        >
          {savedMsg ? "Сохранено ✓" : "Сохранить изменения"}
        </button>
      </div>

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
        <div className="md:col-span-2">
          <label className="mb-1 block text-xs font-medium text-ink-secondary">
            О производстве и фабрике
          </label>
          <textarea
            rows={4}
            value={form.story}
            onChange={(e) => setForm({ ...form, story: e.target.value })}
            className="w-full rounded-xl border border-border bg-background p-3 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-ink-secondary">
            Текст о сроках и хранении
          </label>
          <textarea
            rows={3}
            value={form.productionText}
            onChange={(e) =>
              setForm({ ...form, productionText: e.target.value })
            }
            className="w-full rounded-xl border border-border bg-background p-3 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-ink-secondary">
            Текст о гарантии
          </label>
          <textarea
            rows={3}
            value={form.warrantyText}
            onChange={(e) => setForm({ ...form, warrantyText: e.target.value })}
            className="w-full rounded-xl border border-border bg-background p-3 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-ink-secondary">
            Адрес шоу-рума
          </label>
          <input
            type="text"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-ink-secondary">
            Телефон
          </label>
          <input
            type="text"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-ink-secondary">
            WhatsApp (только цифры, 7708...)
          </label>
          <input
            type="text"
            value={form.whatsapp}
            onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
            className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-ink-secondary">
            Режим работы
          </label>
          <input
            type="text"
            value={form.workHours}
            onChange={(e) => setForm({ ...form, workHours: e.target.value })}
            className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm"
          />
        </div>
      </div>

      <div className="space-y-4 rounded-2xl border border-border bg-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-semibold text-ink">
            Материалы и технологии
          </h3>
          <button
            type="button"
            onClick={() =>
              setForm({
                ...form,
                materials: [
                  ...form.materials,
                  {
                    id: `mat-${Date.now()}`,
                    title: "",
                    subtitle: "",
                    description: "",
                    icon: "Layers",
                  },
                ],
              })
            }
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-border px-3 text-xs font-medium"
          >
            <Plus className="h-3.5 w-3.5" />
            Добавить блок
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {form.materials.map((m, idx) => (
            <div
              key={m.id}
              className="space-y-2 rounded-xl border border-border bg-background p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <input
                  type="text"
                  value={m.title}
                  placeholder="Название технологии"
                  onChange={(e) => {
                    const next = [...form.materials];
                    next[idx] = { ...m, title: e.target.value };
                    setForm({ ...form, materials: next });
                  }}
                  className="h-10 min-w-0 flex-1 rounded-lg border border-border bg-surface px-3 text-sm font-medium"
                />
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      materials: form.materials.filter((_, i) => i !== idx),
                    })
                  }
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-sale hover:bg-muted"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <input
                type="text"
                value={m.subtitle}
                placeholder="Подзаголовок / плотность"
                onChange={(e) => {
                  const next = [...form.materials];
                  next[idx] = { ...m, subtitle: e.target.value };
                  setForm({ ...form, materials: next });
                }}
                className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs"
              />
              <textarea
                rows={3}
                value={m.description}
                placeholder="Описание"
                onChange={(e) => {
                  const next = [...form.materials];
                  next[idx] = { ...m, description: e.target.value };
                  setForm({ ...form, materials: next });
                }}
                className="w-full rounded-lg border border-border bg-surface p-2.5 text-xs"
              />
            </div>
          ))}
        </div>
      </div>
    </form>
  );
}

/* ==================== REVIEWS TAB ==================== */
export function AdminReviewsTab() {
  const [reviews] = useStoreData(getReviews, SEED_REVIEWS);
  const [editing, setEditing] = useState<Review | null>(null);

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
    saveReview(editing);
    setEditing(null);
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
              className="h-10 rounded-xl bg-primary px-5 text-sm font-semibold text-white"
            >
              Сохранить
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
                  onClick={() => deleteReview(r.id)}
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
  const [items] = useStoreData(getGallery, SEED_GALLERY);
  const [editing, setEditing] = useState<GalleryItem | null>(null);

  const startNew = () => {
    setEditing({
      id: `gal-${Date.now()}`,
      title: "",
      category: "Кровати",
      image: "",
      description: "",
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    saveGalleryItem(editing);
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-ink">Галерея работ</h2>
          <p className="text-sm text-ink-secondary">
            Фотографии установленных кроватей и матрасов в интерьерах клиентов.
          </p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-white hover:bg-primary-hover"
        >
          <Plus className="h-4 w-4" />
          Добавить фото
        </button>
      </div>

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
              placeholder="Раздел (Кровати, Матрасы...)"
              value={editing.category}
              onChange={(e) =>
                setEditing({ ...editing, category: e.target.value })
              }
              className="h-11 rounded-xl border border-border bg-background px-3 text-sm"
            />
          </div>
          <ImageInputField
            value={editing.image}
            onChange={(image) => setEditing({ ...editing, image })}
          />
          <textarea
            rows={2}
            placeholder="Краткое описание"
            value={editing.description ?? ""}
            onChange={(e) =>
              setEditing({ ...editing, description: e.target.value })
            }
            className="w-full rounded-xl border border-border bg-background p-3 text-sm"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              className="h-10 rounded-xl bg-primary px-5 text-sm font-semibold text-white"
            >
              Сохранить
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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-surface p-4"
          >
            <div className="space-y-2">
              <div className="aspect-square w-full rounded-xl bg-muted p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.image || "/brand/logo-black.png"}
                  alt={item.title}
                  className="h-full w-full object-contain"
                />
              </div>
              <p className="text-xs font-semibold text-accent">
                {item.category}
              </p>
              <p className="text-sm font-semibold text-ink">{item.title}</p>
            </div>
            <div className="flex justify-end gap-2 border-t border-border pt-2">
              <button
                type="button"
                onClick={() => setEditing(item)}
                className="h-8 rounded-lg border border-border px-3 text-xs font-medium"
              >
                Изменить
              </button>
              <button
                type="button"
                onClick={() => deleteGalleryItem(item.id)}
                className="h-8 rounded-lg border border-border px-3 text-xs font-medium text-sale"
              >
                Удалить
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==================== ORDERS TAB ==================== */
export function AdminOrdersTab() {
  const [orders] = useStoreData(getOrders, SEED_ORDERS);

  const statusLabels: Record<OrderRequest["status"], string> = {
    new: "Новая",
    in_progress: "В работе",
    completed: "Выполнена",
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-ink">Заявки с сайта</h2>
        <p className="text-sm text-ink-secondary">
          Все заказы, отправленные через форму «Заказать» на страницах товаров.
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-8 text-center text-sm text-ink-secondary">
          Заявок пока нет.
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <div
              key={o.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-5 md:flex-row md:items-center"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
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
                <p className="text-sm font-medium text-ink">
                  {o.productName}
                  {o.sizeLabel ? ` (${o.sizeLabel})` : ""} ·{" "}
                  <span className="font-bold tabular-nums">
                    {formatPrice(o.price)}
                  </span>
                </p>
                {o.comment && (
                  <p className="text-xs text-ink-secondary">«{o.comment}»</p>
                )}
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={o.status}
                  onChange={(e) =>
                    updateOrderStatus(
                      o.id,
                      e.target.value as OrderRequest["status"]
                    )
                  }
                  className="h-10 rounded-xl border border-border bg-background px-3 text-xs font-medium text-ink"
                >
                  {(
                    Object.keys(statusLabels) as OrderRequest["status"][]
                  ).map((st) => (
                    <option key={st} value={st}>
                      {statusLabels[st]}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => deleteOrder(o.id)}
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
