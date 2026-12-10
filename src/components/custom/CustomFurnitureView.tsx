"use client";

import { MessageCircle, PencilRuler, Ruler, Truck } from "lucide-react";
import { CustomQuizForm } from "@/components/custom/CustomQuizForm";
import { FadeInSection } from "@/components/ui/FadeInSection";
import { useLanguage } from "@/lib/i18n";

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
  return (
    <div>
      <section className="border-b border-border bg-muted py-12 md:py-20">
        <div className="mx-auto max-w-[1280px] px-4 md:px-8">
          <div className="max-w-3xl space-y-4">
            <p className="eyebrow">
              {t("Индивидуальное производство", "Жеке өндіріс")}
            </p>
            <h1 className="h1-editorial">{t("Мебель на заказ", "Тапсырыс бойынша жиһаз")}</h1>
            <p className="text-base leading-relaxed text-ink-secondary md:text-lg">
              {t(
                "Кухни, шкафы, гардеробные, кровати и другая мебель по вашим размерам. Собственная фабрика в Алматы, заводская гарантия и доставка по всему Казахстану.",
                "Ас үйлер, шкафтар, киім бөлмелері, кереуеттер және сіздің өлшемдеріңіз бойынша басқа жиһаз. Алматыдағы өз фабрикамыз, зауыттық кепілдік және бүкіл Қазақстан бойынша жеткізу."
              )}
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1280px] px-4 py-12 md:px-8 md:py-20">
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
                      className="flex gap-4 rounded-2xl border border-border bg-surface p-5"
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
      </section>
    </div>
  );
}
