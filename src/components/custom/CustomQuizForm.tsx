"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, MessageCircle } from "lucide-react";
import {
  DEFAULT_QUIZ_RANGE,
  QUIZ_UNKNOWN,
  QuizAnswer,
  QuizAnswers,
  formatAnswerRu,
  formatRangeValue,
  getCustomQuiz,
  getVisibleQuestions,
  isQuestionAnswered,
} from "@/lib/customQuiz";
import { useLanguage } from "@/lib/i18n";
import { submitOrder } from "@/lib/store";
import { QuizQuestion } from "@/lib/types";
import { useAbout } from "@/lib/useStoreData";

function cn(...parts: (string | false | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}

const inputCls =
  "h-12 w-full rounded-xl border border-border bg-background px-4 text-sm text-ink outline-none focus:border-ink";

function OptionButton({
  selected,
  multi,
  label,
  muted,
  onClick,
}: {
  selected: boolean;
  multi: boolean;
  label: string;
  muted?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        "flex min-h-12 w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors",
        selected
          ? "border-ink bg-muted font-semibold text-ink"
          : "border-border bg-background text-ink hover:border-ink",
        muted && !selected && "border-dashed text-ink-secondary"
      )}
    >
      <span
        className={cn(
          "inline-flex h-5 w-5 shrink-0 items-center justify-center border transition-colors",
          multi ? "rounded-md" : "rounded-full",
          selected ? "border-ink bg-ink text-white" : "border-border bg-surface"
        )}
      >
        {selected && <Check className="h-3.5 w-3.5" />}
      </span>
      <span>{label}</span>
    </button>
  );
}

export function CustomQuizForm() {
  const { t, locale } = useLanguage();
  const [about] = useAbout();
  const quiz = useMemo(() => getCustomQuiz(about), [about]);
  const kz = locale === "kz";
  const tr = (ru: string, kzText?: string) => (kz && kzText?.trim() ? kzText : ru);

  const [answers, setAnswers] = useState<QuizAnswers>({});
  const [step, setStep] = useState(0);
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const visible = getVisibleQuestions(quiz, answers);
  const totalSteps = visible.length + 1; // + шаг с контактами
  const current = Math.min(step, visible.length);
  const question: QuizQuestion | undefined = visible[current];
  const answer = question ? answers[question.id] : undefined;
  const canGoNext = question
    ? !question.required || isQuestionAnswered(question, answer)
    : true;

  const setAnswer = (id: string, next: QuizAnswer) => {
    setAnswers((prev) => ({ ...prev, [id]: next }));
    setError("");
  };

  const goNext = () => {
    if (!canGoNext) {
      setError(t("Выберите вариант ответа.", "Жауап нұсқасын таңдаңыз."));
      return;
    }
    setError("");
    setStep(current + 1);
  };

  const goBack = () => {
    setError("");
    setStep(Math.max(0, current - 1));
  };

  const toggleOption = (q: QuizQuestion, optionId: string) => {
    const prev = answers[q.id]?.options ?? [];
    if (q.type === "single" || optionId === QUIZ_UNKNOWN) {
      const isSame = prev.length === 1 && prev[0] === optionId;
      setAnswer(q.id, { ...answers[q.id], options: isSame && q.type !== "single" ? [] : [optionId] });
      if (q.type === "single") {
        // Один вариант — сразу переходим к следующему вопросу
        setTimeout(() => setStep((s) => Math.max(s, current + 1)), 220);
      }
      return;
    }
    const withoutUnknown = prev.filter((id) => id !== QUIZ_UNKNOWN);
    setAnswer(q.id, {
      ...answers[q.id],
      options: withoutUnknown.includes(optionId)
        ? withoutUnknown.filter((id) => id !== optionId)
        : [...withoutUnknown, optionId],
    });
  };

  const reset = () => {
    setAnswers({});
    setStep(0);
    setCustomerName("");
    setPhone("");
    setCity("");
    setError("");
    setSubmitted(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (!customerName.trim() || phone.replace(/\D/g, "").length < 5) {
      setError(t("Укажите имя и телефон.", "Атыңыз бен телефоныңызды көрсетіңіз."));
      return;
    }
    const firstUnanswered = visible.findIndex(
      (q) => q.required && !isQuestionAnswered(q, answers[q.id])
    );
    if (firstUnanswered >= 0) {
      setStep(firstUnanswered);
      setError(t("Ответьте, пожалуйста, на этот вопрос.", "Осы сұраққа жауап беріңіз."));
      return;
    }

    // Всё, что уходит менеджеру, — на русском
    const qa = visible
      .map((q) => ({ question: q.title, answer: formatAnswerRu(q, answers[q.id]) }))
      .filter((item) => item.answer);
    const furniture = visible.find((q) => q.type === "single" || q.type === "multi");
    const furnitureText = furniture ? formatAnswerRu(furniture, answers[furniture.id]) : "";

    setSubmitting(true);
    setError("");
    try {
      await submitOrder({
        kind: "custom",
        productId: "custom",
        productName: furnitureText
          ? `Мебель на заказ: ${furnitureText}`.slice(0, 300)
          : "Мебель на заказ",
        price: 0,
        customerName: customerName.trim(),
        phone: phone.trim(),
        city: city.trim(),
        comment: qa.map((item) => `${item.question} — ${item.answer}`).join("\n"),
        answers: qa,
      });
      setSubmitted(true);
    } catch (err) {
      setError(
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

  if (submitted) {
    return (
      <div className="space-y-4 rounded-2xl border border-border bg-surface p-8 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-accent" />
        <h2 className="text-2xl font-semibold text-ink">
          {t("Заявка принята", "Өтінім қабылданды")}
        </h2>
        <p className="mx-auto max-w-md text-sm text-ink-secondary">
          {t(
            "Менеджер DEPRO HOME свяжется с вами, уточнит детали и рассчитает стоимость. Фото помещения или эскиз можно отправить в WhatsApp.",
            "DEPRO HOME менеджері сізбен байланысып, мәліметтерді нақтылап, құнын есептейді. Бөлменің фотосын немесе эскизді WhatsApp-қа жіберуге болады."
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
            onClick={reset}
            className="h-12 rounded-xl border border-border px-6 text-sm font-medium text-ink hover:border-ink"
          >
            {t("Новая заявка", "Жаңа өтінім")}
          </button>
        </div>
      </div>
    );
  }

  const progress = Math.round(((current + 1) / totalSteps) * 100);

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-2xl border border-border bg-surface p-6 sm:p-8"
    >
      <div className="space-y-3">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold text-ink">{tr(quiz.title, quiz.titleKz)}</h2>
          {quiz.subtitle && (
            <p className="text-sm text-ink-secondary">{tr(quiz.subtitle, quiz.subtitleKz)}</p>
          )}
        </div>
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-medium text-ink-secondary tabular-nums">
            <span>
              {question
                ? `${t("Вопрос", "Сұрақ")} ${current + 1} ${t("из", "/")} ${visible.length}`
                : t("Последний шаг", "Соңғы қадам")}
            </span>
            <span>{progress}%</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-accent transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {question ? (
        <div key={question.id} className="space-y-4">
          <div className="space-y-1">
            <h3 className="text-lg font-semibold text-ink">
              {tr(question.title, question.titleKz)}
              {question.required && <span className="text-accent"> *</span>}
            </h3>
            {question.hint && (
              <p className="text-sm text-ink-secondary">{tr(question.hint, question.hintKz)}</p>
            )}
          </div>

          {(question.type === "single" || question.type === "multi") && (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {question.options.map((opt) => (
                <OptionButton
                  key={opt.id}
                  multi={question.type === "multi"}
                  selected={Boolean(answer?.options.includes(opt.id))}
                  label={tr(opt.label, opt.labelKz)}
                  onClick={() => toggleOption(question, opt.id)}
                />
              ))}
              {question.unknownLabel && (
                <OptionButton
                  multi={false}
                  muted
                  selected={Boolean(answer?.options.includes(QUIZ_UNKNOWN))}
                  label={tr(question.unknownLabel, question.unknownLabelKz)}
                  onClick={() => toggleOption(question, QUIZ_UNKNOWN)}
                />
              )}
            </div>
          )}

          {question.type === "range" && (
            <RangeQuestion
              question={question}
              answer={answer}
              unknownLabel={
                question.unknownLabel
                  ? tr(question.unknownLabel, question.unknownLabelKz)
                  : ""
              }
              onChange={(next) => setAnswer(question.id, next)}
            />
          )}

          {question.type === "text" && (
            <textarea
              rows={4}
              value={answer?.text ?? ""}
              onChange={(e) =>
                setAnswer(question.id, { options: [], text: e.target.value.slice(0, 1000) })
              }
              placeholder={t("Ваш ответ", "Сіздің жауабыңыз")}
              className="w-full rounded-xl border border-border bg-background p-3 text-sm text-ink outline-none focus:border-ink"
            />
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="space-y-1">
            <h3 className="text-lg font-semibold text-ink">
              {t("Куда прислать расчёт?", "Есептеуді қайда жіберейік?")}
            </h3>
            <p className="text-sm text-ink-secondary">
              {t(
                "Менеджер позвонит или напишет в WhatsApp в рабочее время.",
                "Менеджер жұмыс уақытында қоңырау шалады немесе WhatsApp-қа жазады."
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
                autoComplete="name"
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
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+7 (708) 000-00-00"
                className={inputCls}
              />
            </div>
            <div className="sm:col-span-2">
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
          </div>
        </div>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-sale/30 bg-sale/5 p-3 text-xs font-medium text-sale"
        >
          {error}
        </p>
      )}

      <div className="flex items-center gap-3">
        {current > 0 && (
          <button
            type="button"
            onClick={goBack}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-border px-5 text-sm font-medium text-ink hover:border-ink"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{t("Назад", "Артқа")}</span>
          </button>
        )}
        {question ? (
          <button
            type="button"
            onClick={goNext}
            className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-base font-semibold text-white transition-colors hover:bg-primary-hover"
          >
            <span>{t("Далее", "Келесі")}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="submit"
            disabled={submitting}
            className="h-12 flex-1 rounded-xl bg-primary px-6 text-base font-semibold text-white transition-colors hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting
              ? t("Отправка...", "Жіберілуде...")
              : t("Получить расчёт", "Есептеуді алу")}
          </button>
        )}
      </div>
      <p className="text-center text-xs text-ink-secondary">
        {t(
          "Расчёт бесплатный и ни к чему не обязывает.",
          "Есептеу тегін және ешнәрсеге міндеттемейді."
        )}
      </p>
    </form>
  );
}

function RangeQuestion({
  question,
  answer,
  unknownLabel,
  onChange,
}: {
  question: QuizQuestion;
  answer?: QuizAnswer;
  unknownLabel: string;
  onChange: (next: QuizAnswer) => void;
}) {
  const range = question.range ?? DEFAULT_QUIZ_RANGE;
  const value = answer?.value ?? range.defaultValue;
  const unknown = Boolean(answer?.options.includes(QUIZ_UNKNOWN));

  return (
    <div className="space-y-4">
      <div
        className={cn(
          "space-y-3 rounded-xl border border-border bg-background p-5 transition-opacity",
          unknown && "opacity-45"
        )}
      >
        <p className="text-center text-3xl font-semibold text-ink tabular-nums">
          {formatRangeValue(value, range)}
        </p>
        <input
          type="range"
          min={range.min}
          max={range.max}
          step={range.step}
          value={value}
          onChange={(e) => onChange({ options: [], value: Number(e.target.value) })}
          aria-label={question.title}
          className="w-full cursor-pointer accent-[var(--color-accent)]"
        />
        <div className="flex justify-between text-xs text-ink-secondary tabular-nums">
          <span>{formatRangeValue(range.min, range)}</span>
          <span>{formatRangeValue(range.max, range)}</span>
        </div>
      </div>
      {unknownLabel && (
        <OptionButton
          multi={false}
          muted
          selected={unknown}
          label={unknownLabel}
          onClick={() =>
            onChange(unknown ? { options: [], value } : { options: [QUIZ_UNKNOWN], value })
          }
        />
      )}
    </div>
  );
}
