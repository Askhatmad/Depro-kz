"use client";

import { useState } from "react";
import {
  CheckCircle2,
  MessageCircle,
  PencilRuler,
  Ruler,
  Sofa,
  Truck,
} from "lucide-react";
import { FadeInSection } from "@/components/ui/FadeInSection";
import { useLanguage } from "@/lib/i18n";
import { submitOrder } from "@/lib/store";
import { useAbout } from "@/lib/useStoreData";

const FURNITURE_TYPES = [
  { ru: "Кровать", kz: "Кереует" },
  { ru: "Матрас нестандартного размера", kz: "Стандарттан тыс өлшемдегі матрас" },
  { ru: "Диван", kz: "Диван" },
  { ru: "Кресло", kz: "Кресло" },
  { ru: "Изголовье / мягкие панели", kz: "Бас тұсы / жұмсақ панельдер" },
  { ru: "Другое", kz: "Басқа" },
] as const;

const STEPS = [
  {
    icon: MessageCircle,
    ru: ["Заявка", "Опишите, что нужно: тип мебели, размеры, пожелания по ткани. Можно прислать фото или эскиз в WhatsApp."],
    kz: ["Өтінім", "Не қажет екенін жазыңыз: жиһаз түрі, өлшемдері, мата бойынша тілектер. Фото немесе эскизді WhatsApp-қа жіберуге болады."],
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
  const [about] = useAbout();

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [typeIdx, setTypeIdx] = useState(0);
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || !customerName.trim() || !phone.trim() || !details.trim()) {
      return;
    }
    setSubmitting(true);
    setSubmitError("");
    try {
      await submitOrder({
        kind: "custom",
        productId: "custom",
        // В заявку и Telegram всегда пишем тип по-русски — так удобнее менеджеру
        productName: `Мебель на заказ: ${FURNITURE_TYPES[typeIdx].ru}`,
        price: 0,
        customerName: customerName.trim(),
        phone: phone.trim(),
        city: city.trim(),
        comment: details.trim(),
      });
      setSubmitted(true);
      setCustomerName("");
      setPhone("");
      setCity("");
      setDetails("");
      setTypeIdx(0);
    } catch (err) {
      setSubmitError(
        err instanceof Error && err.message !== "NETWORK"
          ? err.message
          : t(
              "Не удалось отправить заявку. Проверьте интернет и попробуйте ещё раз.",
              "Өтінімді жіберу мүмкін болмады. Интернетті тексеріп, қайталап көріңіз."
            )
      );
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls =
    "h-12 w-full rounded-xl border border-border bg-background px-4 text-sm text-ink outline-none focus:border-ink";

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
                "Изготовим кровать, матрас, диван или кресло по вашим размерам и в выбранной ткани. Собственная фабрика в Алматы, заводская гарантия и доставка по всему Казахстану.",
                "Кереуетті, матрасты, диванды немесе креслоны сіздің өлшемдеріңіз бойынша және таңдаған матамен жасаймыз. Алматыдағы өз фабрикамыз, зауыттық кепілдік және бүкіл Қазақстан бойынша жеткізу."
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
            {submitted ? (
              <div className="space-y-4 rounded-2xl border border-border bg-surface p-8 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-accent" />
                <h2 className="text-2xl font-semibold text-ink">
                  {t("Заявка принята", "Өтінім қабылданды")}
                </h2>
                <p className="mx-auto max-w-md text-sm text-ink-secondary">
                  {t(
                    "Менеджер DEPRO HOME свяжется с вами, уточнит детали и рассчитает стоимость. Фото или эскиз можно отправить в WhatsApp.",
                    "DEPRO HOME менеджері сізбен байланысып, мәліметтерді нақтылап, құнын есептейді. Фото немесе эскизді WhatsApp-қа жіберуге болады."
                  )}
                </p>
                <div className="flex flex-col justify-center gap-3 sm:flex-row">
                  <a
                    href={`https://wa.me/${about.whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-white hover:bg-primary-hover"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>{t("Отправить фото в WhatsApp", "Фотоны WhatsApp-қа жіберу")}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="h-12 rounded-xl border border-border px-6 text-sm font-medium text-ink hover:border-ink"
                  >
                    {t("Новая заявка", "Жаңа өтінім")}
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="space-y-4 rounded-2xl border border-border bg-surface p-6 sm:p-8"
              >
                <div className="space-y-1">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-muted text-accent">
                    <Sofa className="h-5 w-5" />
                  </div>
                  <h2 className="pt-2 text-xl font-semibold text-ink">
                    {t("Рассчитать мебель на заказ", "Тапсырыс бойынша жиһазды есептеу")}
                  </h2>
                  <p className="text-sm text-ink-secondary">
                    {t(
                      "Ответим в рабочее время в течение часа.",
                      "Жұмыс уақытында бір сағат ішінде жауап береміз."
                    )}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-ink">
                      {t("Ваше имя *", "Атыңыз *")}
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder={t("Например, Алия", "Мысалы, Әлия")}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-ink">
                      {t("Телефон / WhatsApp *", "Телефон / WhatsApp *")}
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+7 (708) 000-00-00"
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-ink">
                      {t("Город", "Қала")}
                    </label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder={t("Алматы, Астана...", "Алматы, Астана...")}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-ink">
                      {t("Что изготовить", "Не жасау керек")}
                    </label>
                    <select
                      value={typeIdx}
                      onChange={(e) => setTypeIdx(Number(e.target.value))}
                      className={inputCls}
                    >
                      {FURNITURE_TYPES.map((ft, idx) => (
                        <option key={ft.ru} value={idx}>
                          {locale === "kz" ? ft.kz : ft.ru}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-ink">
                    {t("Описание и размеры *", "Сипаттамасы және өлшемдері *")}
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder={t(
                      "Например: кровать 200×220 см с высоким изголовьем, велюр серого цвета, с подъёмным механизмом",
                      "Мысалы: 200×220 см кереует, биік бас тұсы бар, сұр велюр, көтергіш механизммен"
                    )}
                    className="w-full rounded-xl border border-border bg-background p-3 text-sm text-ink outline-none focus:border-ink"
                  />
                </div>

                {submitError && (
                  <p
                    role="alert"
                    className="rounded-xl border border-sale/30 bg-sale/5 p-3 text-xs font-medium text-sale"
                  >
                    {submitError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="h-12 w-full rounded-xl bg-primary px-6 text-base font-semibold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting
                    ? t("Отправка...", "Жіберілуде...")
                    : t("Отправить заявку", "Өтінім жіберу")}
                </button>
                <p className="text-center text-xs text-ink-secondary">
                  {t(
                    "Расчёт бесплатный и ни к чему не обязывает.",
                    "Есептеу тегін және ешнәрсеге міндеттемейді."
                  )}
                </p>
              </form>
            )}
          </FadeInSection>
        </div>
      </section>
    </div>
  );
}
