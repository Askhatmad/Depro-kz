"use client";

import Link from "next/link";
import { MapPin, MessageCircle, Phone, Clock } from "lucide-react";
import { useLanguage } from "@/lib/i18n";

import { useSiteAbout, useCategories } from "@/lib/useStoreData";
import { formatShowroomAddress, getShowroomMapUrl, getShowrooms } from "@/lib/utils";

export function Footer() {
  const [about] = useSiteAbout();
  const [categories] = useCategories();
  const { locale, t } = useLanguage();

  const menuLinks = [
    { href: "/", label: t("Главная", "Басты бет") },
    { href: "/catalog", label: t("Каталог", "Каталог") },
    { href: "/custom", label: t("На заказ", "Тапсырыспен") },
    { href: "/blog", label: t("Советы", "Кеңестер") },
    { href: "/about", label: t("О компании", "Компания туралы") },
    { href: "/reviews", label: t("Отзывы", "Пікірлер") },
    { href: "/gallery", label: t("Галерея работ", "Жұмыстар галереясы") },
    { href: "/contacts", label: t("Контакты", "Байланыс") },
    { href: "/admin", label: t("Админ-панель", "Әкімші панелі") },
  ];

  return (
    <footer className="mt-auto bg-[#141414] text-white">
      <div className="mx-auto max-w-[1280px] px-4 py-14 md:px-8 md:py-20">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-5">
            <Link href="/" className="inline-block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/logo-white.png"
                alt="DEPRO HOME"
                className="h-8 w-auto"
              />
            </Link>
            <p className="text-sm leading-relaxed text-white/70">
              {t(
                "Отечественный производитель ортопедических матрасов и интерьерных кроватей полного цикла в Алматы. Стандарты СТ-KZ, честная гарантия и доставка по всему Казахстану.",
                "Алматыдағы ортопедиялық матрастар мен интерьерлік кереуеттердің толық циклді отандық өндірушісі. СТ-KZ стандарттары, адал кепілдік және бүкіл Қазақстан бойынша жеткізу."
              )}
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={`https://wa.me/${about.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white transition-colors hover:border-accent hover:text-accent"
              >
                <MessageCircle className="h-4 w-4" />
              </a>
              <a
                href={about.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white transition-colors hover:border-accent hover:text-accent"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                  aria-hidden="true"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
            </div>
          </div>

          <div>
            <p className="eyebrow mb-4">{t("Навигация", "Навигация")}</p>
            <ul className="space-y-2.5 text-sm">
              {menuLinks.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-white/75 transition-colors hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="eyebrow mb-4">{t("Каталог", "Каталог")}</p>
            <ul className="space-y-2.5 text-sm">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/catalog/${cat.id}`}
                    className="text-white/75 transition-colors hover:text-white"
                  >
                    {locale === "kz" ? cat.nameKz : cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="eyebrow mb-4">
              {t("Шоурумы и контакты", "Шоурумдар және байланыс")}
            </p>
            <ul className="space-y-3.5 text-sm text-white/80">
              {getShowrooms(about).map((room) => (
                <li key={room.id} className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <a
                    href={getShowroomMapUrl(room)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-white"
                  >
                    {formatShowroomAddress(room)}
                  </a>
                </li>
              ))}
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-accent" />
                <a
                  href={`tel:${about.phone.replace(/[^+\d]/g, "")}`}
                  className="font-semibold text-white hover:text-accent transition-colors tabular-nums"
                >
                  {about.phone}
                </a>
              </li>
              {(getShowrooms(about)[0]?.workHours || about.workHours) && (
                <li className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <span>{getShowrooms(about)[0]?.workHours || about.workHours}</span>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-8 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} DEPRO HOME Kazakhstan.{" "}
            {t("Все права защищены.", "Барлық құқықтар қорғалған.")}
          </p>
          <p>
            {t(
              "Официальный каталог · Цены указаны в тенге (₸)",
              "Ресми каталог · Бағалар теңгемен (₸) көрсетілген"
            )}
          </p>
        </div>
      </div>
    </footer>
  );
}
