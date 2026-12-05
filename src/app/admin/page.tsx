"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import {
  ExternalLink,
  Lock,
  LogOut,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from "lucide-react";
import {
  AdminAboutTab,
  AdminBestsellersTab,
  AdminBlogTab,
  AdminGalleryTab,
  AdminOrdersTab,
  AdminReviewsTab,
  AdminSlidesTab,
} from "@/components/admin/AdminSections";
import { ProductEditorModal } from "@/components/admin/ProductEditorModal";
import { SEED_PRODUCTS } from "@/lib/seed";
import {
  deleteProduct,
  getProducts,
  resetDemoData,
  saveProduct,
} from "@/lib/store";
import { CategoryId, Product } from "@/lib/types";
import { useStoreData } from "@/lib/useStoreData";
import { CATEGORIES, formatPrice, getCategoryName } from "@/lib/utils";

type AdminTab =
  | "slides"
  | "products"
  | "bestsellers"
  | "posts"
  | "about"
  | "reviews"
  | "gallery"
  | "orders";

const ADMIN_TABS: { id: AdminTab; label: string }[] = [
  { id: "slides", label: "Слайдер" },
  { id: "products", label: "Товары" },
  { id: "bestsellers", label: "Хиты" },
  { id: "posts", label: "Статьи" },
  { id: "about", label: "О компании" },
  { id: "reviews", label: "Отзывы" },
  { id: "gallery", label: "Галерея" },
  { id: "orders", label: "Заявки" },
];

const SESSION_KEY = "depro_admin_auth";
const AUTH_EVENT = "depro-admin-auth";

function subscribeAuth(cb: () => void) {
  window.addEventListener(AUTH_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(AUTH_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export default function AdminPage() {
  const authorized = useSyncExternalStore(
    subscribeAuth,
    () => window.sessionStorage.getItem(SESSION_KEY) === "1",
    () => false
  );
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [activeTab, setActiveTab] = useState<AdminTab>("products");

  const [products] = useStoreData(getProducts, SEED_PRODUCTS);
  const [catFilter, setCatFilter] = useState<CategoryId | "all">("all");
  const [search, setSearch] = useState("");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [creatingProduct, setCreatingProduct] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.trim() === "admin") {
      window.sessionStorage.setItem(SESSION_KEY, "1");
      window.dispatchEvent(new Event(AUTH_EVENT));
      setAuthError("");
    } else {
      setAuthError("Неверный пароль. Используйте демо-пароль «admin».");
    }
  };

  const handleLogout = () => {
    window.sessionStorage.removeItem(SESSION_KEY);
    window.dispatchEvent(new Event(AUTH_EVENT));
    setPassword("");
  };

  const handleResetDemo = () => {
    if (
      window.confirm(
        "Сбросить все товары, слайды, статьи, отзывы и заявки к исходным демо-данным?"
      )
    ) {
      resetDemoData();
    }
  };

  if (!authorized) {
    return (
      <div className="mx-auto flex max-w-[1280px] items-center justify-center px-4 py-16 md:px-8 md:py-24">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-md space-y-5 rounded-2xl border border-border bg-surface p-6 sm:p-8"
        >
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-muted text-accent">
            <Lock className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <p className="eyebrow">Демо-режим</p>
            <h1 className="text-2xl font-semibold text-ink">
              Вход в админ-панель
            </h1>
            <p className="text-sm text-ink-secondary">
              Введите демо-пароль <code className="font-semibold text-ink">admin</code> для
              управления каталогом и контентом.
            </p>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
              Пароль
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="admin"
              className="h-12 w-full rounded-xl border border-border bg-background px-4 text-sm text-ink outline-none focus:border-ink"
            />
          </div>

          {authError && <p className="text-xs font-medium text-sale">{authError}</p>}

          <button
            type="submit"
            className="h-12 w-full rounded-xl bg-primary text-base font-semibold text-white hover:bg-primary-hover"
          >
            Войти
          </button>
        </form>
      </div>
    );
  }

  const filteredProducts = products.filter((p) => {
    const catOk = catFilter === "all" || p.category === catFilter;
    const q = search.trim().toLowerCase();
    const qOk =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.slug.toLowerCase().includes(q);
    return catOk && qOk;
  });

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 md:px-8 md:py-12">
      {/* Плашка Демо-режим + действия */}
      <div className="mb-6 flex flex-col justify-between gap-4 rounded-2xl border border-accent/30 bg-muted p-4 sm:flex-row sm:items-center sm:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center rounded-full bg-accent px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white">
            Демо-режим
          </span>
          <p className="text-sm text-ink">
            Данные хранятся в браузере (<code className="text-xs">localStorage</code>) и
            сразу обновляются на витрине.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleResetDemo}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 text-xs font-semibold text-ink hover:border-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Сбросить демо-данные</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 text-xs font-semibold text-ink-secondary hover:border-ink hover:text-ink"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Выйти</span>
          </button>
        </div>
      </div>

      {/* Меню разделов */}
      <div className="mb-8 flex flex-wrap gap-2 border-b border-border pb-4">
        {ADMIN_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`h-10 rounded-full px-4 text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? "bg-primary text-white"
                : "border border-border bg-surface text-ink hover:border-ink"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Содержимое активной вкладки */}
      {activeTab === "products" && (
        <div className="space-y-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-semibold text-ink">
                Товары каталога ({products.length})
              </h1>
              <p className="text-sm text-ink-secondary">
                Добавляйте новые модели, меняйте порядок фото, размеры и ссылки
                на Kaspi.kz.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCreatingProduct(true)}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-white hover:bg-primary-hover"
            >
              <Plus className="h-4 w-4" />
              <span>Добавить товар</span>
            </button>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <select
              value={catFilter}
              onChange={(e) =>
                setCatFilter(e.target.value as CategoryId | "all")
              }
              className="h-11 rounded-xl border border-border bg-surface px-3 text-sm text-ink"
            >
              <option value="all">Все категории</option>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-secondary" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Поиск по названию или slug..."
                className="h-11 w-full rounded-xl border border-border bg-surface pl-10 pr-4 text-sm text-ink"
              />
            </div>
          </div>

          <div className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-muted p-1">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={product.images[0] || "/brand/logo-black.png"}
                      alt={product.name}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="truncate text-sm font-semibold text-ink">
                        {product.name}
                      </span>
                      {product.isBestseller && (
                        <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[10px] font-semibold uppercase text-accent">
                          Хит
                        </span>
                      )}
                      {product.isDemo && (
                        <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-ink-secondary">
                          Демо
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-ink-secondary">
                      {getCategoryName(product.category)} ·{" "}
                      <span className="font-semibold text-ink tabular-nums">
                        {formatPrice(product.price)}
                      </span>{" "}
                      · /{product.slug}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Link
                    href={`/product/${product.slug}`}
                    target="_blank"
                    className="inline-flex h-9 items-center gap-1 rounded-lg border border-border px-3 text-xs font-medium text-ink-secondary hover:border-ink hover:text-ink"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>На сайте</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => setEditingProduct(product)}
                    className="h-9 rounded-lg border border-border px-3 text-xs font-medium text-ink hover:border-ink"
                  >
                    Редактировать
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`Удалить «${product.name}»?`)) {
                        deleteProduct(product.id);
                      }
                    }}
                    aria-label="Удалить товар"
                    className="inline-flex h-9 items-center gap-1 rounded-lg border border-border px-3 text-xs font-medium text-sale hover:border-sale"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Удалить</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "slides" && <AdminSlidesTab />}
      {activeTab === "bestsellers" && <AdminBestsellersTab />}
      {activeTab === "posts" && <AdminBlogTab />}
      {activeTab === "about" && <AdminAboutTab />}
      {activeTab === "reviews" && <AdminReviewsTab />}
      {activeTab === "gallery" && <AdminGalleryTab />}
      {activeTab === "orders" && <AdminOrdersTab />}

      {(creatingProduct || editingProduct) && (
        <ProductEditorModal
          initial={editingProduct ?? undefined}
          onSave={(prod) => {
            saveProduct(prod);
            setCreatingProduct(false);
            setEditingProduct(null);
          }}
          onClose={() => {
            setCreatingProduct(false);
            setEditingProduct(null);
          }}
        />
      )}
    </div>
  );
}
