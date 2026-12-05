"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, MessageCircle, Phone, X } from "lucide-react";
import { getAbout } from "@/lib/store";
import { SEED_ABOUT } from "@/lib/seed";
import { useStoreData } from "@/lib/useStoreData";

const NAV_LINKS = [
  { href: "/", label: "Главная" },
  { href: "/catalog", label: "Каталог" },
  { href: "/blog", label: "Советы" },
  { href: "/about", label: "О компании" },
  { href: "/reviews", label: "Отзывы" },
  { href: "/gallery", label: "Галерея работ" },
];

export function Header() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [about] = useStoreData(getAbout, SEED_ABOUT);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-[1280px] items-center justify-between gap-4 px-4 md:h-20 md:px-8">
        <Link
          href="/"
          className="flex shrink-0 items-center py-1"
          aria-label="DEPRO HOME — на главную"
          onClick={() => setMenuOpen(false)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/logo-black.png"
            alt="DEPRO HOME"
            className="h-7 w-auto md:h-8"
          />
        </Link>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Основная навигация">
          {NAV_LINKS.map((item) => (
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

        <div className="hidden items-center gap-3 md:flex">
          <a
            href={`tel:${about.phone.replace(/[^+\d]/g, "")}`}
            className="inline-flex items-center gap-2 text-sm font-semibold text-ink hover:text-accent transition-colors tabular-nums whitespace-nowrap"
          >
            <Phone className="h-4 w-4 text-accent" />
            <span>{about.phone}</span>
          </a>
          <a
            href={`https://wa.me/${about.whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-ink px-4 text-sm font-medium text-ink transition-colors hover:bg-ink hover:text-white whitespace-nowrap"
          >
            <MessageCircle className="h-4 w-4" />
            <span>WhatsApp</span>
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface text-ink lg:hidden"
          aria-label={menuOpen ? "Закрыть меню" : "Открыть меню"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t border-border bg-background lg:hidden">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-1 px-4 py-4">
            {NAV_LINKS.map((item) => (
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

            <div className="mt-3 flex flex-col gap-2 border-t border-border pt-4">
              <a
                href={`tel:${about.phone.replace(/[^+\d]/g, "")}`}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-border bg-surface text-base font-semibold text-ink tabular-nums"
              >
                <Phone className="h-4 w-4 text-accent" />
                <span>{about.phone}</span>
              </a>
              <a
                href={`https://wa.me/${about.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary text-base font-medium text-white"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Написать в WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
