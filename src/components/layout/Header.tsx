"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Heart, Menu, ShoppingBag, X } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { getCart, getFavorites } from "@/lib/store";
import { CartItem } from "@/lib/types";
import { useStoreData } from "@/lib/useStoreData";

const EMPTY_CART: CartItem[] = [];
const EMPTY_FAVS: string[] = [];

export function Header() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const { locale, setLocale, t } = useLanguage();
  const [cart] = useStoreData(getCart, EMPTY_CART);
  const [favorites] = useStoreData(getFavorites, EMPTY_FAVS);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const favCount = favorites.length;

  const navLinks = [
    { href: "/", label: t("Главная", "Басты бет") },
    { href: "/catalog", label: t("Каталог", "Каталог") },
    { href: "/custom", label: t("На заказ", "Тапсырыспен") },
    { href: "/blog", label: t("Советы", "Кеңестер") },
    { href: "/about", label: t("О компании", "Компания туралы") },
    { href: "/reviews", label: t("Отзывы", "Пікірлер") },
    { href: "/gallery", label: t("Галерея работ", "Жұмыстар галереясы") },
    { href: "/contacts", label: t("Контакты", "Байланыс") },
  ];

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-[1280px] items-center justify-between gap-3 px-4 md:h-20 md:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center py-1"
          aria-label={t("DEPRO HOME — на главную", "DEPRO HOME — басты бетке")}
          onClick={() => setMenuOpen(false)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/logo-black.png"
            alt="DEPRO HOME"
            className="h-7 w-auto md:h-8"
          />
        </Link>

        <nav
          className="hidden items-center gap-5 xl:gap-6 lg:flex"
          aria-label={t("Основная навигация", "Негізгі мәзір")}
        >
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`text-sm font-medium transition-colors duration-200 whitespace-nowrap ${
                isActive(item.href)
                  ? "text-ink underline decoration-accent decoration-2 underline-offset-8"
                  : "text-ink-secondary hover:text-ink"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {/* Переключатель языка RU / KZ */}
          <div
            className="inline-flex h-9 items-center rounded-xl border border-border bg-surface p-0.5 text-xs font-semibold"
            role="group"
            aria-label={t("Выбор языка", "Тілді таңдау")}
          >
            <button
              type="button"
              onClick={() => setLocale("ru")}
              className={`h-7.5 rounded-lg px-2.5 transition-colors ${
                locale === "ru"
                  ? "bg-primary text-white"
                  : "text-ink-secondary hover:text-ink"
              }`}
            >
              RU
            </button>
            <button
              type="button"
              onClick={() => setLocale("kz")}
              className={`h-7.5 rounded-lg px-2.5 transition-colors ${
                locale === "kz"
                  ? "bg-primary text-white"
                  : "text-ink-secondary hover:text-ink"
              }`}
            >
              KZ
            </button>
          </div>

          {/* Избранное */}
          <Link
            href="/favorites"
            onClick={() => setMenuOpen(false)}
            aria-label={t("Избранное", "Таңдаулылар")}
            className={`relative inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-colors ${
              isActive("/favorites")
                ? "border-ink bg-ink text-white"
                : "border-border bg-surface text-ink hover:border-ink"
            }`}
          >
            <Heart className="h-4.5 w-4.5" />
            {favCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-white tabular-nums">
                {favCount}
              </span>
            )}
          </Link>

          {/* Корзина */}
          <Link
            href="/cart"
            onClick={() => setMenuOpen(false)}
            aria-label={t("Корзина", "Себет")}
            className={`relative inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-colors ${
              isActive("/cart")
                ? "border-ink bg-ink text-white"
                : "border-border bg-surface text-ink hover:border-ink"
            }`}
          >
            <ShoppingBag className="h-4.5 w-4.5" />
            {cartCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-white tabular-nums">
                {cartCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface text-ink lg:hidden"
            aria-label={menuOpen ? t("Закрыть меню", "Мәзірді жабу") : t("Открыть меню", "Мәзірді ашу")}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-border bg-background lg:hidden">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-1 px-4 py-4">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className={`rounded-xl px-4 py-3 text-base font-medium transition-colors ${
                  isActive(item.href)
                    ? "bg-muted text-ink"
                    : "text-ink-secondary hover:bg-muted/60 hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            ))}

            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border pt-4">
              <Link
                href="/favorites"
                onClick={() => setMenuOpen(false)}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border bg-surface text-sm font-medium text-ink"
              >
                <Heart className="h-4 w-4 text-accent" />
                <span>
                  {t("Избранное", "Таңдаулылар")} ({favCount})
                </span>
              </Link>
              <Link
                href="/cart"
                onClick={() => setMenuOpen(false)}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary text-sm font-medium text-white"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>
                  {t("Корзина", "Себет")} ({cartCount})
                </span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
