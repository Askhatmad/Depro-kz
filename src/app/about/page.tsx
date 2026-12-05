"use client";

import Link from "next/link";
import {
  Award,
  Clock,
  Factory,
  Hammer,
  Layers,
  Leaf,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { FadeInSection } from "@/components/ui/FadeInSection";
import { SEED_ABOUT } from "@/lib/seed";
import { getAbout } from "@/lib/store";
import { useStoreData } from "@/lib/useStoreData";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Layers,
  Leaf,
  Sparkles,
  ShieldCheck,
  Hammer,
  Award,
  Factory,
};

export default function AboutPage() {
  const [about] = useStoreData(getAbout, SEED_ABOUT);

  return (
    <div>
      {/* Hero */}
      <section className="border-b border-border bg-muted py-12 md:py-20">
        <div className="mx-auto max-w-[1280px] px-4 md:px-8">
          <div className="max-w-3xl space-y-4">
            <p className="eyebrow">О компании DEPRO HOME</p>
            <h1 className="h1-editorial">{about.heroTitle}</h1>
            <p className="text-base leading-relaxed text-ink-secondary md:text-lg">
              {about.heroSubtitle}
            </p>
          </div>
        </div>
      </section>

      {/* Производство и история */}
      <section className="mx-auto max-w-[1280px] px-4 py-14 md:px-8 md:py-20">
        <FadeInSection>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-4 lg:col-span-7">
              <p className="eyebrow">Производство полного цикла</p>
              <h2 className="h2-editorial">
                Эволюция вашего сна: контроль каждого миллиметра
              </h2>
              <p className="whitespace-pre-line text-base leading-relaxed text-ink">
                {about.story}
              </p>
              <p className="whitespace-pre-line text-base leading-relaxed text-ink-secondary">
                {about.productionText}
              </p>
            </div>

            <div className="space-y-4 lg:col-span-5">
              <div className="rounded-2xl border border-border bg-surface p-6 space-y-3">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-muted text-accent">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <h3 className="text-xl font-semibold text-ink">
                  Честная гарантия и сервис
                </h3>
                <p className="whitespace-pre-line text-sm leading-relaxed text-ink-secondary">
                  {about.warrantyText}
                </p>
              </div>

              <div className="rounded-2xl bg-[#141414] p-6 text-white space-y-3">
                <p className="eyebrow text-[#D8B994]">Шоу-рум в Алматы</p>
                <div className="space-y-2.5 text-sm text-white/85">
                  <p className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    <span>{about.address}</span>
                  </p>
                  <p className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 shrink-0 text-accent" />
                    <a
                      href={`tel:${about.phone.replace(/[^+\d]/g, "")}`}
                      className="font-semibold text-white tabular-nums hover:text-accent"
                    >
                      {about.phone}
                    </a>
                  </p>
                  <p className="flex items-center gap-2.5">
                    <Clock className="h-4 w-4 shrink-0 text-accent" />
                    <span>{about.workHours}</span>
                  </p>
                </div>
                <div className="pt-2">
                  <a
                    href={`https://wa.me/${about.whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-ink hover:bg-muted transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Записаться в шоу-рум</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </FadeInSection>
      </section>

      {/* Материалы и технологии */}
      <section className="border-t border-border bg-muted py-14 md:py-24">
        <div className="mx-auto max-w-[1280px] px-4 md:px-8">
          <FadeInSection>
            <div className="mb-10 max-w-2xl space-y-2">
              <p className="eyebrow">Анатомия комфорта DEPRO</p>
              <h2 className="h2-editorial">Материалы и технологии</h2>
              <p className="text-base text-ink-secondary">
                Сертифицированные компоненты, используемые в каталогах матрасов
                и кроватей DEPRO коллекции 2026 года.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {about.materials.map((mat) => {
                const Icon = ICON_MAP[mat.icon] ?? Layers;
                return (
                  <div
                    key={mat.id}
                    className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-6"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-muted text-accent">
                        <Icon className="h-6 w-6" />
                      </div>
                      <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-ink-secondary">
                        {mat.subtitle}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-ink">
                      {mat.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-ink-secondary">
                      {mat.description}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-12 flex flex-col items-start justify-between gap-4 rounded-2xl border border-border bg-surface p-6 sm:flex-row sm:items-center sm:p-8">
              <div>
                <h3 className="text-xl font-semibold text-ink">
                  Готовы выбрать свою модель?
                </h3>
                <p className="mt-1 text-sm text-ink-secondary">
                  Посмотрите характеристики и актуальные цены на все 16
                  матрасов и 27 кроватей в каталоге.
                </p>
              </div>
              <Link
                href="/catalog"
                className="inline-flex h-12 w-full shrink-0 items-center justify-center rounded-xl bg-primary px-6 text-sm font-semibold text-white hover:bg-primary-hover sm:w-auto"
              >
                Перейти в каталог
              </Link>
            </div>
          </FadeInSection>
        </div>
      </section>
    </div>
  );
}
