import {
  AboutContent,
  CustomQuiz,
  QuizOption,
  QuizQuestion,
  QuizQuestionType,
  QuizRange,
} from "@/lib/types";

/** Служебный id варианта «Не знаю…» в ответах */
export const QUIZ_UNKNOWN = "__unknown";

export const QUIZ_TYPE_LABELS: Record<QuizQuestionType, string> = {
  single: "Один вариант",
  multi: "Несколько вариантов",
  range: "Ползунок (число)",
  text: "Свободный ответ",
};

export const DEFAULT_QUIZ_RANGE: QuizRange = {
  min: 1,
  max: 8,
  step: 0.1,
  defaultValue: 3,
  unit: "м",
};

export const DEFAULT_CUSTOM_QUIZ: CustomQuiz = {
  title: "Рассчитать мебель на заказ",
  titleKz: "Тапсырыс бойынша жиһазды есептеу",
  subtitle: "Ответьте на несколько вопросов — менеджер рассчитает стоимость и сроки бесплатно.",
  subtitleKz: "Бірнеше сұраққа жауап беріңіз — менеджер құны мен мерзімін тегін есептейді.",
  questions: [
    {
      id: "q-furniture",
      type: "multi",
      title: "Какая мебель вам нужна?",
      titleKz: "Сізге қандай жиһаз қажет?",
      hint: "Можно выбрать несколько вариантов",
      hintKz: "Бірнеше нұсқаны таңдауға болады",
      required: true,
      options: [
        { id: "opt-kitchen", label: "Кухня", labelKz: "Ас үй" },
        { id: "opt-wardrobe", label: "Шкаф / гардеробная", labelKz: "Шкаф / киім бөлмесі" },
        { id: "opt-hallway", label: "Прихожая", labelKz: "Дәліз" },
        { id: "opt-kids", label: "Детская", labelKz: "Балалар бөлмесі" },
        { id: "opt-bed", label: "Кровать / мягкая мебель", labelKz: "Кереует / жұмсақ жиһаз" },
        { id: "opt-other", label: "Другое", labelKz: "Басқа" },
      ],
    },
    {
      id: "q-kitchen-length",
      type: "range",
      title: "Какая длина кухни?",
      titleKz: "Ас үйдің ұзындығы қандай?",
      hint: "Общая длина по стенам. Если не уверены — приедем на замер.",
      hintKz: "Қабырға бойымен жалпы ұзындығы. Сенімді болмасаңыз — өлшеуге келеміз.",
      required: true,
      options: [],
      range: { ...DEFAULT_QUIZ_RANGE },
      unknownLabel: "Не знаю, нужен замер",
      unknownLabelKz: "Білмеймін, өлшеу керек",
      showIf: { questionId: "q-furniture", optionId: "opt-kitchen" },
    },
    {
      id: "q-facades",
      type: "single",
      title: "Из чего делаем фасады?",
      titleKz: "Фасадтарды неден жасаймыз?",
      required: true,
      options: [
        { id: "opt-ldsp", label: "ЛДСП", labelKz: "ЛДСП" },
        { id: "opt-mdf-film", label: "МДФ в плёнке", labelKz: "Үлбірдегі МДФ" },
        { id: "opt-mdf-enamel", label: "МДФ крашеный (эмаль)", labelKz: "Боялған МДФ (эмаль)" },
        { id: "opt-acrylic", label: "Пластик / акрил", labelKz: "Пластик / акрил" },
        { id: "opt-wood", label: "Массив дерева", labelKz: "Табиғи ағаш" },
      ],
      unknownLabel: "Не знаю, посоветуйте",
      unknownLabelKz: "Білмеймін, кеңес беріңіз",
    },
    {
      id: "q-budget",
      type: "single",
      title: "На какой бюджет ориентируетесь?",
      titleKz: "Қандай бюджетке бағдарланасыз?",
      required: true,
      options: [
        { id: "opt-b1", label: "До 500 000 ₸", labelKz: "500 000 ₸ дейін" },
        { id: "opt-b2", label: "500 000 – 1 000 000 ₸", labelKz: "500 000 – 1 000 000 ₸" },
        { id: "opt-b3", label: "1 – 2 млн ₸", labelKz: "1 – 2 млн ₸" },
        { id: "opt-b4", label: "Более 2 млн ₸", labelKz: "2 млн ₸-ден жоғары" },
      ],
      unknownLabel: "Пока не знаю",
      unknownLabelKz: "Әзірге білмеймін",
    },
    {
      id: "q-deadline",
      type: "single",
      title: "Когда нужна мебель?",
      titleKz: "Жиһаз қашан қажет?",
      required: true,
      options: [
        { id: "opt-asap", label: "Как можно скорее", labelKz: "Мүмкіндігінше тезірек" },
        { id: "opt-month", label: "В течение месяца", labelKz: "Бір ай ішінде" },
        { id: "opt-3months", label: "Через 1–3 месяца", labelKz: "1–3 айдан кейін" },
        { id: "opt-later", label: "Пока присматриваюсь", labelKz: "Әзірге қарастырып жүрмін" },
      ],
    },
  ],
};

export function makeQuizId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

function cleanStr(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function cleanNum(value: unknown, fallback: number): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

/** Приводит данные из базы к рабочему виду (защита от пустых/битых полей) */
export function normalizeQuiz(raw: unknown): CustomQuiz {
  if (!raw || typeof raw !== "object") return DEFAULT_CUSTOM_QUIZ;
  const r = raw as Record<string, unknown>;
  const questions: QuizQuestion[] = (Array.isArray(r.questions) ? r.questions : []).flatMap(
    (q): QuizQuestion[] => {
      if (!q || typeof q !== "object") return [];
      const x = q as Record<string, unknown>;
      const type: QuizQuestionType =
        x.type === "multi" || x.type === "range" || x.type === "text" ? x.type : "single";
      const title = cleanStr(x.title).trim();
      if (!title) return [];
      const options: QuizOption[] = (Array.isArray(x.options) ? x.options : []).flatMap(
        (o): QuizOption[] => {
          if (!o || typeof o !== "object") return [];
          const y = o as Record<string, unknown>;
          const label = cleanStr(y.label).trim();
          return label
            ? [{ id: cleanStr(y.id) || makeQuizId("opt"), label, labelKz: cleanStr(y.labelKz) }]
            : [];
        }
      );
      const rr = (x.range && typeof x.range === "object" ? x.range : {}) as Record<string, unknown>;
      const min = cleanNum(rr.min, DEFAULT_QUIZ_RANGE.min);
      const max = Math.max(min, cleanNum(rr.max, DEFAULT_QUIZ_RANGE.max));
      const rawStep = cleanNum(rr.step, DEFAULT_QUIZ_RANGE.step);
      const step = rawStep > 0 ? rawStep : 1;
      const showIf =
        x.showIf && typeof x.showIf === "object"
          ? (x.showIf as { questionId?: unknown; optionId?: unknown })
          : null;
      return [
        {
          id: cleanStr(x.id) || makeQuizId("q"),
          type,
          title,
          titleKz: cleanStr(x.titleKz),
          hint: cleanStr(x.hint),
          hintKz: cleanStr(x.hintKz),
          required: x.required !== false,
          options,
          range:
            type === "range"
              ? {
                  min,
                  max,
                  step,
                  defaultValue: Math.min(max, Math.max(min, cleanNum(rr.defaultValue, min))),
                  unit: cleanStr(rr.unit),
                }
              : undefined,
          unknownLabel: cleanStr(x.unknownLabel),
          unknownLabelKz: cleanStr(x.unknownLabelKz),
          showIf:
            showIf && typeof showIf.questionId === "string" && typeof showIf.optionId === "string"
              ? { questionId: showIf.questionId, optionId: showIf.optionId }
              : undefined,
        },
      ];
    }
  );
  return {
    title: cleanStr(r.title) || DEFAULT_CUSTOM_QUIZ.title,
    titleKz: cleanStr(r.titleKz),
    subtitle: cleanStr(r.subtitle),
    subtitleKz: cleanStr(r.subtitleKz),
    questions,
  };
}

export function getCustomQuiz(about: AboutContent): CustomQuiz {
  return about.customQuiz ? normalizeQuiz(about.customQuiz) : DEFAULT_CUSTOM_QUIZ;
}

/* ---------- Ответы ---------- */
export interface QuizAnswer {
  /** id выбранных вариантов (может включать QUIZ_UNKNOWN) */
  options: string[];
  value?: number;
  text?: string;
}

export type QuizAnswers = Record<string, QuizAnswer>;

export function isQuestionVisible(question: QuizQuestion, answers: QuizAnswers): boolean {
  if (!question.showIf) return true;
  const answer = answers[question.showIf.questionId];
  return Boolean(answer?.options.includes(question.showIf.optionId));
}

export function getVisibleQuestions(quiz: CustomQuiz, answers: QuizAnswers): QuizQuestion[] {
  return quiz.questions.filter((q) => isQuestionVisible(q, answers));
}

export function isQuestionAnswered(question: QuizQuestion, answer?: QuizAnswer): boolean {
  if (!answer) return question.type === "range";
  if (question.type === "text") return Boolean(answer.text?.trim());
  if (question.type === "range") return true;
  return answer.options.length > 0;
}

export function formatRangeValue(value: number, range: QuizRange): string {
  const decimals = String(range.step).includes(".") ? String(range.step).split(".")[1].length : 0;
  const num = value.toLocaleString("ru-RU", {
    minimumFractionDigits: 0,
    maximumFractionDigits: Math.min(decimals, 3),
  });
  return range.unit ? `${num} ${range.unit}` : num;
}

/** Ответ текстом на русском — для Telegram и карточки заявки */
export function formatAnswerRu(question: QuizQuestion, answer?: QuizAnswer): string {
  if (question.type === "text") return answer?.text?.trim() ?? "";
  if (answer?.options.includes(QUIZ_UNKNOWN)) return question.unknownLabel || "Не знаю";
  if (question.type === "range") {
    const range = question.range ?? DEFAULT_QUIZ_RANGE;
    return formatRangeValue(answer?.value ?? range.defaultValue, range);
  }
  return question.options
    .filter((o) => answer?.options.includes(o.id))
    .map((o) => o.label)
    .join(", ");
}
