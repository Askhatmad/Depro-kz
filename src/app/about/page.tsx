"use client";

import Link from "next/link";
import { FadeInSection } from "@/components/ui/FadeInSection";
import { useLanguage } from "@/lib/i18n";
import { SEED_ABOUT } from "@/lib/seed";

import { AboutSection } from "@/lib/types";
import { useSiteAbout } from "@/lib/useStoreData";
import { DEFAULT_MATERIALS_BLOCK } from "@/lib/utils";

export default function AboutPage() {
  const { t } = useLanguage();
  const [about] = useSiteAbout();
  const block = about.materialsBlock;

  const sections: AboutSection[] =
    about.sections && about.sections.length > 0
      ? about.sections
      : [
          {
            id: "sec-legacy-1",
            eyebrow: "Производство полного цикла",
            title: "Эволюция вашего сна: контроль каждого миллиметра",
            text: `${about.story}\n\n${about.productionText}`.trim(),
            image: "/hero/slide-1.jpg",
          },
          {
            id: "sec-legacy-2",
            eyebrow: "Сроки, сервис и гарантия",
            title: "Нестандартные размеры за 24 часа и гарантия до 10 лет",
            text: about.warrantyText,
            image: "/hero/slide-2.jpg",
          },
        ];

  return (
    <div>
      {/* Hero */}
      <section className="border-b border-border bg-muted py-12 md:py-20">
        <div className="mx-auto max-w-[1280px] px-4 md:px-8">
          <div className="max-w-3xl space-y-4">
            <p className="eyebrow">
              {t("О компании DEPRO HOME", "DEPRO HOME компаниясы туралы")}
            </p>
            <h1 className="h1-editorial">{about.heroTitle}</h1>
            <p className="text-base leading-relaxed text-ink-secondary md:text-lg">
              {about.heroSubtitle}
            </p>
          </div>
        </div>
      </section>

      {/* Секции в шахматном порядке */}
      <section className="mx-auto max-w-[1280px] space-y-14 px-4 py-14 md:space-y-20 md:px-8 md:py-20">
        {sections.map((section, idx) => {
          const isImageLeft = idx % 2 === 1;
          return (
            <FadeInSection key={section.id}>
              <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
                <div
                  className={`space-y-4 lg:col-span-6 ${
                    isImageLeft ? "lg:order-2" : "lg:order-1"
                  }`}
                >
                  {section.eyebrow && (
                    <p className="eyebrow">{section.eyebrow}</p>
                  )}
                  <h2 className="h2-editorial">{section.title}</h2>
                  <p className="whitespace-pre-line text-base leading-relaxed text-ink-secondary">
                    {section.text}
                  </p>
                </div>

                <div
                  className={`lg:col-span-6 ${
                    isImageLeft ? "lg:order-1" : "lg:order-2"
                  }`}
                >
                  <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl border border-border bg-muted">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={section.image || "/hero/slide-1.jpg"}
                      alt={section.title}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </FadeInSection>
          );
        })}
      </section>

      {/* Материалы и технологии */}
      <section className="border-t border-border bg-muted py-14 md:py-24">
        <div className="mx-auto max-w-[1280px] px-4 md:px-8">
          <FadeInSection>
            <div className="mb-10 max-w-2xl space-y-2">
              {/* Тексты блока редактируются в админке («Анатомия комфорта»); до первого
                  сохранения показываем стандартные RU/KZ-формулировки */}
              <p className="eyebrow">
                {block?.eyebrow ||
                  t(DEFAULT_MATERIALS_BLOCK.eyebrow, "DEPRO жайлылық анатомиясы")}
              </p>
              <h2 className="h2-editorial">
                {block?.title ||
                  t(DEFAULT_MATERIALS_BLOCK.title, "Материалдар мен технологиялар")}
              </h2>
              {(block ? block.description : true) && (
                <p className="text-base text-ink-secondary">
                  {block?.description ||
                    t(
                      DEFAULT_MATERIALS_BLOCK.description,
                      "2026 жылғы DEPRO матрастар мен кереуеттер каталогтарында қолданылатын сертификатталған компоненттер."
                    )}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {about.materials.map((mat, idx) => {
                const fallbackImage =
                  SEED_ABOUT.materials.find((m) => m.id === mat.id)?.image ??
                  SEED_ABOUT.materials[idx % SEED_ABOUT.materials.length]
                    ?.image ??
                  "/about/springs.jpg";
                const cardImage = mat.image || fallbackImage;

                return (
                  <div
                    key={mat.id}
                    className="flex flex-col overflow-hidden rounded-2xl border border-border bg-surface"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-muted">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={cardImage}
                        alt={mat.title}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex flex-1 flex-col gap-2.5 p-6">
                      {mat.subtitle && (
                        <span className="inline-flex w-fit rounded-full bg-muted px-3 py-1 text-xs font-medium text-ink-secondary">
                          {mat.subtitle}
                        </span>
                      )}
                      <h3 className="text-lg font-semibold text-ink">
                        {mat.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-ink-secondary">
                        {mat.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-2xl border border-border bg-surface p-6 sm:flex-row sm:items-center sm:p-8">
              <div>
                <h3 className="text-xl font-semibold text-ink">
                  {t("Готовы выбрать свою модель?", "Өз үлгіңізді таңдауға дайынсыз ба?")}
                </h3>
                <p className="mt-1 text-sm text-ink-secondary">
                  {t(
                    "Посмотрите характеристики и актуальные цены на матрасы, кровати и мебель в каталоге.",
                    "Каталогтағы матрастар, кереуеттер мен жиһаздың сипаттамалары мен өзекті бағаларын қараңыз."
                  )}
                </p>
              </div>
              <Link
                href="/catalog"
                className="inline-flex h-12 w-full shrink-0 items-center justify-center rounded-xl bg-primary px-6 text-sm font-semibold text-white hover:bg-primary-hover sm:w-auto"
              >
                {t("Перейти в каталог", "Каталогқа өту")}
              </Link>
            </div>
          </FadeInSection>
        </div>
      </section>
    </div>
  );
}
