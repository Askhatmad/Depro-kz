"use client";

import Link from "next/link";
import {
  ArrowRight,
  Clock,
  ExternalLink,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import { FadeInSection } from "@/components/ui/FadeInSection";
import { useLanguage } from "@/lib/i18n";
import { SEED_ABOUT } from "@/lib/seed";
import { getAbout } from "@/lib/store";
import { useStoreData } from "@/lib/useStoreData";

export default function ContactsPage() {
  const { t } = useLanguage();
  const [about] = useStoreData(getAbout, SEED_ABOUT);
  const mapQuery = encodeURIComponent(about.address);

  return (
    <div>
      <section className="border-b border-border bg-muted py-12 md:py-20">
        <div className="mx-auto max-w-[1280px] px-4 md:px-8">
          <div className="max-w-2xl space-y-4">
            <p className="eyebrow">
              {t("Шоу-рум и производство DEPRO HOME", "DEPRO HOME шоу-румы мен өндірісі")}
            </p>
            <h1 className="h1-editorial">{t("Контакты", "Байланыс")}</h1>
            <p className="text-base leading-relaxed text-ink-secondary md:text-lg">
              {t(
                "Приходите протестировать матрасы и оценить ткани кроватей в нашем шоу-руме в Алматы или свяжитесь с консультантом удобным способом.",
                "Алматыдағы шоу-румымызда матрастарды сынап, кереует маталарын таңдаңыз немесе кеңесшімен ыңғайлы тәсілмен байланысыңыз."
              )}
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1280px] px-4 py-12 md:px-8 md:py-20">
        <FadeInSection>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-6">
              <div className="space-y-3">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-muted text-accent">
                  <Phone className="h-5 w-5" />
                </div>
                <h2 className="text-lg font-semibold text-ink">
                  {t("Телефон", "Телефон")}
                </h2>
                <p className="text-sm text-ink-secondary">
                  {t(
                    "Консультация по размерам, жёсткости матрасов и выбору тканей для кроватей.",
                    "Өлшемдер, матрас қаттылығы және кереует маталарын таңдау бойынша кеңес."
                  )}
                </p>
              </div>
              <a
                href={`tel:${about.phone.replace(/[^+\d]/g, "")}`}
                className="text-lg font-bold text-ink hover:text-accent transition-colors tabular-nums"
              >
                {about.phone}
              </a>
            </div>

            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-surface p-6">
              <div className="space-y-3">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-muted text-accent">
                  <MapPin className="h-5 w-5" />
                </div>
                <h2 className="text-lg font-semibold text-ink">
                  {t("Адрес шоу-рума", "Шоу-рум мекенжайы")}
                </h2>
                <p className="text-sm leading-relaxed text-ink">
                  {about.address}
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs text-ink-secondary">
                <Clock className="h-4 w-4 text-accent shrink-0" />
                <span>{about.workHours}</span>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-4 rounded-2xl bg-[#141414] p-6 text-white md:col-span-2 lg:col-span-1">
              <div className="space-y-3">
                <p className="eyebrow text-[#D8B994]">
                  {t("Быстрая связь", "Жылдам байланыс")}
                </p>
                <h2 className="text-xl font-semibold text-white">
                  {t(
                    "Напишите нам в WhatsApp или Instagram",
                    "Бізге WhatsApp немесе Instagram арқылы жазыңыз"
                  )}
                </h2>
                <p className="text-sm text-white/75">
                  {t(
                    "Рассчитаем нестандартный размер, отправим палитру тканей и сориентируем по срокам доставки.",
                    "Стандарттан тыс өлшемді есептеп, мата палитрасын жібереміз және жеткізу мерзімін нақтылаймыз."
                  )}
                </p>
              </div>
              <div className="flex flex-col gap-2.5 pt-2 sm:flex-row lg:flex-col">
                <a
                  href={`https://wa.me/${about.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-ink transition-colors hover:bg-muted"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>{t("Написать в WhatsApp", "WhatsApp-қа жазу")}</span>
                </a>
                <a
                  href={about.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/25 px-5 text-sm font-medium text-white transition-colors hover:bg-white/10"
                >
                  <span>Instagram @depro.home</span>
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-border bg-muted p-6 sm:flex-row sm:items-center sm:p-8">
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-ink">
                {t("Построить маршрут до шоу-рума", "Шоу-румға бағыт құру")}
              </h2>
              <p className="text-sm text-ink-secondary">{about.address}</p>
            </div>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <a
                href={`https://2gis.kz/almaty/search/${mapQuery}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-ink bg-surface px-5 text-sm font-semibold text-ink transition-colors hover:bg-ink hover:text-white"
              >
                <span>{t("Открыть в 2GIS", "2GIS-тен ашу")}</span>
                <ExternalLink className="h-4 w-4" />
              </a>
              <Link
                href="/catalog"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
              >
                <span>{t("Перейти в каталог", "Каталогқа өту")}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </FadeInSection>
      </section>
    </div>
  );
}
