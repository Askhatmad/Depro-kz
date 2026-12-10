"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { HeroSlide } from "@/lib/types";

const SLIDE_KZ: Record<
  string,
  { title: string; subtitle: string; buttonText: string }
> = {
  "slide-1": {
    title: "DEPRO 2026 матрастар мен кереуеттер топтамасы",
    subtitle:
      "Алматыдағы толық циклді меншікті өндіріс. СТ-KZ сапа стандарттары, табиғи латекс, кокос және ДСП-сыз брус қаңқалар.",
    buttonText: "Каталогты көру",
  },
  "slide-2": {
    title: "Алматы бойынша тегін жеткізу және жинау",
    subtitle:
      "Кереует пен матрасты жеткізіп, зауыттық стандарт бойынша ұқыпты жинап береміз. Қолма-қол төлем кезінде кереуеттерге 10%, матрастарға 5% жеңілдік.",
    buttonText: "Кереует таңдау",
  },
  "slide-3": {
    title: "Стандарттан тыс өлшемдер 24 сағатта",
    subtitle:
      "Кереуетіңізге дәл келетін матрасты бір тәулікте жасаймыз. Ал жөндеу әлі жүріп жатса — тапсырысты қоймамызда тегін сақтаймыз.",
    buttonText: "Матрас таңдау",
  },
};

interface HeroSliderProps {
  slides: HeroSlide[];
  /** "banner" — пониже и в скруглённой рамке, для баннера внутри страницы */
  variant?: "hero" | "banner";
  /** Заголовок слайда как h1 (главная) или h2 (когда у страницы уже есть h1) */
  titleAs?: "h1" | "h2";
}

export function HeroSlider({ slides, variant = "hero", titleAs = "h1" }: HeroSliderProps) {
  const Title = titleAs;
  const isBanner = variant === "banner";
  const { locale, t } = useLanguage();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const count = slides.length;
  const safeIndex = count > 0 ? index % count : 0;

  const goNext = useCallback(() => {
    if (count <= 1) return;
    setIndex((prev) => (prev + 1) % count);
  }, [count]);

  const goPrev = useCallback(() => {
    if (count <= 1) return;
    setIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  useEffect(() => {
    if (paused || count <= 1) return;
    const timer = setInterval(goNext, 5500);
    return () => clearInterval(timer);
  }, [paused, count, goNext]);

  if (count === 0) return null;

  return (
    <section
      className={`relative w-full overflow-hidden bg-[#141414] ${isBanner ? "rounded-3xl" : ""}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
        const delta = endX - touchStartX.current;
        if (Math.abs(delta) > 45) {
          if (delta < 0) goNext();
          else goPrev();
        }
        touchStartX.current = null;
      }}
      aria-roledescription="carousel"
      aria-label={t("Акции и новости DEPRO", "DEPRO акциялары мен жаңалықтары")}
    >
      <div
        className={`relative w-full ${
          isBanner ? "h-[420px] sm:h-[440px] lg:h-[480px]" : "h-[460px] sm:h-[520px] lg:h-[580px]"
        }`}
      >
        {slides.map((slide, i) => {
          const active = i === safeIndex;
          const kz = locale === "kz" ? SLIDE_KZ[slide.id] : undefined;
          const slideTitle = kz?.title ?? slide.title;
          const slideSubtitle = kz?.subtitle ?? slide.subtitle;
          const slideButton = kz?.buttonText ?? slide.buttonText;
          return (
            <div
              key={slide.id}
              className={`absolute inset-0 transition-opacity duration-500 ease-out ${
                active ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
              }`}
              aria-hidden={!active}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={slide.image}
                alt={slideTitle}
                className="absolute inset-0 h-full w-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/55 to-black/35" />

              <div
                className={`relative z-10 mx-auto flex h-full max-w-[1280px] items-center ${
                  isBanner ? "px-6 md:px-14" : "px-4 md:px-16"
                }`}
              >
                <div className="max-w-2xl space-y-5 text-white">
                  <p className="eyebrow text-[#D8B994]">DEPRO HOME · {t("Алматы", "Алматы")}</p>
                  {slideTitle && (
                    <Title
                      className={`font-semibold leading-[1.15] tracking-[-0.02em] text-white ${
                        isBanner
                          ? "text-[28px] md:text-[40px] lg:text-[46px]"
                          : "text-[32px] md:text-[48px] lg:text-[56px]"
                      }`}
                    >
                      {slideTitle}
                    </Title>
                  )}
                  <p className="max-w-xl text-base leading-relaxed text-white/85 md:text-lg">
                    {slideSubtitle}
                  </p>
                  {slideButton && slide.link && (
                    <div className="pt-2">
                      <Link
                        href={slide.link}
                        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-white px-7 text-base font-semibold text-ink transition-colors duration-200 hover:bg-muted sm:w-auto"
                      >
                        <span>{slideButton}</span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {count > 1 && (
        <>
          <button
            type="button"
            onClick={goPrev}
            aria-label={t("Предыдущий слайд", "Алдыңғы слайд")}
            className="absolute left-3 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/35 text-white backdrop-blur transition-colors hover:bg-black/60 md:inline-flex"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label={t("Следующий слайд", "Келесі слайд")}
            className="absolute right-3 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/35 text-white backdrop-blur transition-colors hover:bg-black/60 md:inline-flex"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`${t("Слайд", "Слайд")} ${i + 1}`}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i === safeIndex ? "w-8 bg-white" : "w-2 bg-white/45 hover:bg-white/75"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
