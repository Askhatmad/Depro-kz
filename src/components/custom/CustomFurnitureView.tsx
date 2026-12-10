"use client";

import {
  ArrowRight,
  Factory,
  Images,
  MessageCircle,
  PencilRuler,
  Phone,
  Ruler,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { CustomQuizForm } from "@/components/custom/CustomQuizForm";
import { WorksGallery } from "@/components/gallery/WorksGallery";
import { HeroSlider } from "@/components/home/HeroSlider";
import { FadeInSection } from "@/components/ui/FadeInSection";
import { useLanguage } from "@/lib/i18n";
import { getCustomPage } from "@/lib/pageContent";
import { useSiteAbout, useSiteGallery } from "@/lib/useStoreData";

const HIGHLIGHTS = [
  { icon: Factory, ru: "Своя фабрика в Алматы", kz: "Алматыдағы өз фабрикамыз" },
  { icon: Ruler, ru: "Точно по вашим размерам", kz: "Өлшеміңізге дәл" },
  { icon: ShieldCheck, ru: "Заводская гарантия", kz: "Зауыттық кепілдік" },
  { icon: Truck, ru: "Доставка по Казахстану", kz: "Қазақстан бойынша жеткізу" },
] as const;

const STEPS = [
  {
    icon: MessageCircle,
    ru: ["Короткий опрос", "Ответьте на несколько вопросов: какая мебель нужна, размеры, материалы, бюджет и сроки. Фото или эскиз можно прислать в WhatsApp."],
    kz: ["Қысқа сауалнама", "Бірнеше сұраққа жауап беріңіз: қандай жиһаз керек, өлшемдері, материалдары, бюджеті мен мерзімі. Фото немесе эскизді WhatsApp-қа жіберуге болады."],
  },
  {
    icon: PencilRuler,
    ru: ["Расчёт и согласование", "Менеджер уточнит детали, подберёт материалы и рассчитает стоимость и сроки."],
    kz: ["Есептеу және келісу", "Менеджер мәліметтерді нақтылап, материалдарды таңдап, құны мен мерзімін есептейді."],
  },
  {
    icon: Ruler,
    ru: ["Производство в Алматы", "Изготавливаем на собственной фабрике полного цикла с заводской гарантией."],
    kz: ["Алматыда өндіру", "Толық циклді өз фабрикамызда зауыттық кепілдікпен жасаймыз."],
  },
  {
    icon: Truck,
    ru: ["Доставка и сборка", "Доставляем и собираем по Алматы, отправляем заказы по всему Казахстану."],
    kz: ["Жеткізу және жинау", "Алматы бойынша жеткізіп, жинаймыз, бүкіл Қазақстанға жібереміз."],
  },
] as const;

export function CustomFurnitureView() {
  const { t, locale } = useLanguage();
  const [about] = useSiteAbout();
  const [gallery] = useSiteGallery();
  const page = getCustomPage(about, locale);
  const banners = [...page.banners]
    .filter((b) => b.image)
    .sort((a, b) => a.order - b.order);
  const hasWorks = gallery.length > 0;

  return (
    <div>
      {/* Заголовок + баннер */}
      <section className="bg-muted pt-10 pb-12 md:pt-16 md:pb-16">
        <div className="mx-auto max-w-[1280px] space-y-8 px-4 md:space-y-10 md:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl space-y-4">
              {page.eyebrow && <p className="eyebrow">{page.eyebrow}</p>}
              <h1 className="h1-editorial">{page.title}</h1>
              {page.subtitle && (
                <p className="text-base leading-relaxed text-ink-secondary md:text-lg">
                  {page.subtitle}
                </p>
              )}
            </div>
            <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row lg:shrink-0">
              <a
                href="#quiz"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
              >
                <span>{t("Рассчитать стоимость", "Құнын есептеу")}</span>
                <ArrowRight className="h-4 w-4" />
              </a>
              {hasWorks && (
                <a
                  href="#works"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-ink bg-surface px-6 text-sm font-semibold text-ink transition-colors hover:bg-ink hover:text-white"
                >
                  <Images className="h-4 w-4" />
                  <span>{t("Смотреть работы", "Жұмыстарды көру")}</span>
                </a>
              )}
            </div>
          </div>

          {banners.length > 0 && <HeroSlider slides={banners} variant="banner" titleAs="h2" />}

          <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {HIGHLIGHTS.map((h) => {
              const Icon = h.icon;
              return (
                <li
                  key={h.ru}
                  className="flex items-center gap-3 rounded-2xl border border-border bg-surface p-3.5 md:p-4"
                >
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-muted text-accent">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-semibold leading-snug text-ink md:text-sm">
                    {locale === "kz" ? h.kz : h.ru}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Примеры работ с вкладками */}
      {hasWorks && (
        <section id="works" className="scroll-mt-24 mx-auto max-w-[1280px] px-4 py-12 md:px-8 md:py-20">
          <FadeInSection>
            <div className="mb-6 space-y-2 md:mb-8">
              {page.worksEyebrow && <p className="eyebrow">{page.worksEyebrow}</p>}
              {page.worksTitle && <h2 className="h2-editorial">{page.worksTitle}</h2>}
              {page.worksSubtitle && (
                <p className="max-w-2xl text-sm text-ink-secondary md:text-base">
                  {page.worksSubtitle}
                </p>
              )}
            </div>
            <WorksGallery withTabs initialVisible={8} />
          </FadeInSection>
        </section>
      )}

      {/* Как работаем + квиз */}
      <section
        id="quiz"
        className={`scroll-mt-24 ${hasWorks ? "border-t border-border bg-surface" : ""}`}
      >
        <div className="mx-auto max-w-[1280px] px-4 py-12 md:px-8 md:py-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            <FadeInSection className="lg:col-span-6">
              <div className="space-y-6">
                <h2 className="h2-editorial">{t("Как мы работаем", "Біз қалай жұмыс істейміз")}</h2>
                <ol className="space-y-4">
                  {STEPS.map((step, idx) => {
                    const Icon = step.icon;
                    const [title, text] = locale === "kz" ? step.kz : step.ru;
                    return (
                      <li
                        key={step.ru[0]}
                        className="flex gap-4 rounded-2xl border border-border bg-background p-5"
                      >
                        <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-muted text-accent">
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="space-y-1">
                          <p className="text-xs font-semibold text-accent tabular-nums">
                            {t("Шаг", "Қадам")} {idx + 1}
                          </p>
                          <h3 className="text-base font-semibold text-ink">{title}</h3>
                          <p className="text-sm leading-relaxed text-ink-secondary">{text}</p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </FadeInSection>

            <FadeInSection className="lg:col-span-6">
              <CustomQuizForm />
            </FadeInSection>
          </div>
        </div>
      </section>

      {/* Быстрая связь */}
      <section className="mx-auto max-w-[1280px] px-4 pb-14 md:px-8 md:pb-24">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-[#141414] p-6 text-white sm:p-10 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-xl font-semibold text-white md:text-2xl">
              {t("Есть фото помещения или эскиз?", "Бөлменің фотосы немесе эскизі бар ма?")}
            </h2>
            <p className="text-sm leading-relaxed text-white/75 md:text-base">
              {t(
                "Пришлите их в WhatsApp или позвоните — подскажем по материалам и сориентируем по стоимости.",
                "Оларды WhatsApp-қа жіберіңіз немесе қоңырау шалыңыз — материалдар бойынша кеңес беріп, бағасын айтамыз."
              )}
            </p>
          </div>
          <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row">
            <a
              href={`https://wa.me/${about.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 text-sm font-semibold text-ink transition-colors hover:bg-muted"
            >
              <MessageCircle className="h-4 w-4" />
              <span>{t("Написать в WhatsApp", "WhatsApp-қа жазу")}</span>
            </a>
            <a
              href={`tel:${about.phone.replace(/[^+\d]/g, "")}`}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-white/25 px-6 text-sm font-semibold text-white tabular-nums transition-colors hover:bg-white/10"
            >
              <Phone className="h-4 w-4" />
              <span>{about.phone}</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
