"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import {
  ExternalLink,
  DatabaseZap,
  Loader2,
  Lock,
  LogOut,
  Plus,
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
import { AdminCategoriesTab } from "@/components/admin/AdminCategoriesTab";
import {
  AdminContactsTab,
  AdminMaterialsTab,
} from "@/components/admin/AdminContactsTabs";
import {
  AdminAdvantagesTab,
  AdminCustomPageTab,
} from "@/components/admin/AdminPageBlocksTabs";
import { AdminQuizTab } from "@/components/admin/AdminQuizTab";
import { ProductEditorModal } from "@/components/admin/ProductEditorModal";

import {
  clearPrivateCache,
  deleteProduct,
  saveProduct,
  seedDatabaseFromDefaults,
} from "@/lib/store";
import {
  getSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import { CategoryId, Product } from "@/lib/types";
import { useCategories, useProducts } from "@/lib/useStoreData";
import { formatPrice, getCategoryName } from "@/lib/utils";
import { PROMO_TAGS } from "@/lib/promoTags";

type AdminTab =
  | "slides"
  | "products"
  | "categories"
  | "bestsellers"
  | "posts"
  | "about"
  | "materials"
  | "contacts"
  | "quiz"
  | "advantages"
  | "customPage"
  | "reviews"
  | "gallery"
  | "orders";

const ADMIN_TABS: { id: AdminTab; label: string }[] = [
  { id: "orders", label: "Заявки" },
  { id: "products", label: "Товары" },
  { id: "categories", label: "Категории" },
  { id: "bestsellers", label: "Хиты" },
  { id: "slides", label: "Слайдер" },
  { id: "advantages", label: "Почему DEPRO HOME" },
  { id: "posts", label: "Блог" },
  { id: "about", label: "О компании" },
  { id: "materials", label: "Анатомия комфорта" },
  { id: "contacts", label: "Контакты и шоурумы" },
  { id: "customPage", label: "Страница «На заказ»" },
  { id: "quiz", label: "Квиз «На заказ»" },
  { id: "reviews", label: "Отзывы" },
  { id: "gallery", label: "Примеры работ" },
];

function translateAuthError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "Неверный email или пароль.";
  if (m.includes("email not confirmed")) return "Email не подтверждён. Подтвердите его в Supabase.";
  if (m.includes("rate limit") || m.includes("too many")) {
    return "Слишком много попыток входа. Подождите немного и попробуйте снова.";
  }
  if (m.includes("failed to fetch") || m.includes("network")) {
    return "Нет соединения с Supabase. Проверьте интернет.";
  }
  return message;
}

export default function AdminPage() {
  const configured = isSupabaseConfigured();
  const [session, setSession] = useState<Session | null>(null);
  const [checkingSession, setCheckingSession] = useState(configured);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [signingIn, setSigningIn] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>("products");

  const [products] = useProducts();
  const [categories] = useCategories();
  const [catFilter, setCatFilter] = useState<CategoryId | "all">("all");
  const [search, setSearch] = useState("");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [creatingProduct, setCreatingProduct] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [actionError, setActionError] = useState("");
  const [actionInfo, setActionInfo] = useState("");

  useEffect(() => {
    if (!configured) return;
    const supabase = getSupabaseBrowserClient();
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      setCheckingSession(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        setSession(nextSession);
        setCheckingSession(false);
        if (!nextSession) clearPrivateCache();
      }
    );

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [configured]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (signingIn) return;
    setSigningIn(true);
    setAuthError("");
    try {
      const { error } = await getSupabaseBrowserClient().auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        setAuthError(translateAuthError(error.message));
      } else {
        setPassword("");
      }
    } catch (err) {
      setAuthError(
        translateAuthError(err instanceof Error ? err.message : String(err))
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleLogout = async () => {
    await getSupabaseBrowserClient().auth.signOut();
    clearPrivateCache();
  };

  const handleSeed = async () => {
    if (
      !window.confirm(
        "Загрузить стартовый каталог в Supabase? Товары, статьи, слайды, отзывы, галерея и «О компании» с такими же id будут перезаписаны стартовыми версиями. Заявки не затрагиваются."
      )
    ) {
      return;
    }
    setSeeding(true);
    setActionError("");
    setActionInfo("");
    try {
      await seedDatabaseFromDefaults();
      setActionInfo("Стартовый каталог загружен в Supabase.");
    } catch (err) {
      setActionError(err instanceof Error ? err.message : String(err));
    } finally {
      setSeeding(false);
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    if (!window.confirm(`Удалить «${product.name}»?`)) return;
    setActionError("");
    try {
      await deleteProduct(product.id);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : String(err));
    }
  };

  if (!configured) {
    return (
      <div className="mx-auto flex max-w-[1280px] items-center justify-center px-4 py-16 md:px-8 md:py-24">
        <div className="w-full max-w-md space-y-3 rounded-2xl border border-border bg-surface p-6 sm:p-8">
          <h1 className="text-2xl font-semibold text-ink">Supabase не настроен</h1>
          <p className="text-sm text-ink-secondary">
            Укажите <code className="text-xs">NEXT_PUBLIC_SUPABASE_URL</code> и{" "}
            <code className="text-xs">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> (или{" "}
            <code className="text-xs">NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>) в{" "}
            <code className="text-xs">.env.local</code> и перезапустите сервер.
          </p>
        </div>
      </div>
    );
  }

  if (checkingSession) {
    return (
      <div className="mx-auto flex max-w-[1280px] items-center justify-center px-4 py-24 md:px-8">
        <Loader2 className="h-8 w-8 animate-spin text-ink-secondary" aria-label="Проверка сессии" />
      </div>
    );
  }

  if (!session) {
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
            <p className="eyebrow">DEPRO HOME</p>
            <h1 className="text-2xl font-semibold text-ink">
              Вход в админ-панель
            </h1>
            <p className="text-sm text-ink-secondary">
              Войдите под учётной записью администратора для управления
              каталогом, контентом и заявками.
            </p>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
              Email
            </label>
            <input
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
              className="h-12 w-full rounded-xl border border-border bg-background px-4 text-sm text-ink outline-none focus:border-ink"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-ink-secondary">
              Пароль
            </label>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-12 w-full rounded-xl border border-border bg-background px-4 text-sm text-ink outline-none focus:border-ink"
            />
          </div>

          {authError && <p className="text-xs font-medium text-sale">{authError}</p>}

          <button
            type="submit"
            disabled={signingIn}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary text-base font-semibold text-white hover:bg-primary-hover disabled:opacity-60"
          >
            {signingIn && <Loader2 className="h-4 w-4 animate-spin" />}
            {signingIn ? "Вход..." : "Войти"}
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
      {/* Информация об администраторе + действия */}
      <div className="mb-6 flex flex-col justify-between gap-4 rounded-2xl border border-border bg-muted p-4 sm:flex-row sm:items-center sm:px-6">
        <p className="text-sm text-ink">
          Вы вошли как{" "}
          <span className="font-semibold">{session.user.email}</span>. Изменения
          сохраняются в Supabase и сразу появляются на витрине.
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSeed}
            disabled={seeding}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 text-xs font-semibold text-ink hover:border-ink disabled:opacity-60"
          >
            {seeding ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <DatabaseZap className="h-3.5 w-3.5" />
            )}
            <span>{seeding ? "Загрузка..." : "Загрузить стартовый каталог"}</span>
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

      {actionError && (
        <p
          role="alert"
          className="mb-6 rounded-xl border border-sale/30 bg-sale/5 p-3 text-xs font-medium text-sale"
        >
          {actionError}
        </p>
      )}
      {actionInfo && (
        <p className="mb-6 rounded-xl border border-accent/30 bg-accent/5 p-3 text-xs font-medium text-ink">
          {actionInfo}
        </p>
      )}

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
                Добавляйте новые модели, меняйте порядок фото, размеры и цены.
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
              {categories.map((c) => (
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
                      {product.promoTag && (
                        <span className="rounded-full bg-sale/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-sale">
                          {PROMO_TAGS[product.promoTag].label}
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
                    onClick={() => void handleDeleteProduct(product)}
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
      {activeTab === "categories" && <AdminCategoriesTab />}
      {activeTab === "about" && <AdminAboutTab />}
      {activeTab === "materials" && <AdminMaterialsTab />}
      {activeTab === "contacts" && <AdminContactsTab />}
      {activeTab === "quiz" && <AdminQuizTab />}
      {activeTab === "advantages" && <AdminAdvantagesTab />}
      {activeTab === "customPage" && <AdminCustomPageTab />}
      {activeTab === "reviews" && <AdminReviewsTab />}
      {activeTab === "gallery" && <AdminGalleryTab />}
      {activeTab === "orders" && <AdminOrdersTab />}

      {(creatingProduct || editingProduct) && (
        <ProductEditorModal
          initial={editingProduct ?? undefined}
          onSave={async (prod) => {
            await saveProduct(prod);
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
