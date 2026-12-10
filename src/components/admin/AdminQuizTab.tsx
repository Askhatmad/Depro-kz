"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, ExternalLink, Plus, RotateCcw, Trash2 } from "lucide-react";
import {
  AdminError,
  inputCls,
  labelCls,
  moveArrayItem,
  useAdminMutation,
  useSavedFlash,
} from "@/components/admin/adminShared";
import {
  DEFAULT_CUSTOM_QUIZ,
  DEFAULT_QUIZ_RANGE,
  QUIZ_TYPE_LABELS,
  getCustomQuiz,
  makeQuizId,
} from "@/lib/customQuiz";
import { saveAbout } from "@/lib/store";
import {
  AboutContent,
  CustomQuiz,
  QuizOption,
  QuizQuestion,
  QuizQuestionType,
  QuizRange,
} from "@/lib/types";
import { useAbout } from "@/lib/useStoreData";

const smallInput =
  "h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-ink outline-none focus:border-ink";
const iconBtn =
  "inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface text-ink disabled:opacity-35";

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function newQuestion(type: QuizQuestionType): QuizQuestion {
  return {
    id: makeQuizId("q"),
    type,
    title: "",
    titleKz: "",
    hint: "",
    hintKz: "",
    required: true,
    options:
      type === "single" || type === "multi"
        ? [
            { id: makeQuizId("opt"), label: "", labelKz: "" },
            { id: makeQuizId("opt"), label: "", labelKz: "" },
          ]
        : [],
    range: type === "range" ? { ...DEFAULT_QUIZ_RANGE } : undefined,
    unknownLabel: "",
    unknownLabelKz: "",
  };
}

/** Чистит квиз перед сохранением; возвращает текст ошибки или готовый квиз */
function prepareQuiz(quiz: CustomQuiz): CustomQuiz | string {
  const questions: QuizQuestion[] = [];
  for (const [idx, q] of quiz.questions.entries()) {
    const n = idx + 1;
    const title = q.title.trim();
    if (!title) return `Вопрос ${n}: заполните текст вопроса.`;
    const options: QuizOption[] = q.options
      .map((o) => ({ ...o, label: o.label.trim(), labelKz: o.labelKz?.trim() ?? "" }))
      .filter((o) => o.label);
    const hasChoices = q.type === "single" || q.type === "multi";
    if (hasChoices && options.length === 0) {
      return `Вопрос ${n}: добавьте хотя бы один вариант ответа.`;
    }
    let range: QuizRange | undefined;
    if (q.type === "range") {
      const r = q.range ?? DEFAULT_QUIZ_RANGE;
      if (!(r.max > r.min)) return `Вопрос ${n}: максимум должен быть больше минимума.`;
      if (!(r.step > 0)) return `Вопрос ${n}: шаг должен быть больше нуля.`;
      range = {
        ...r,
        unit: r.unit.trim(),
        defaultValue: Math.min(r.max, Math.max(r.min, r.defaultValue)),
      };
    }
    questions.push({
      ...q,
      title,
      titleKz: q.titleKz?.trim() ?? "",
      hint: q.hint?.trim() ?? "",
      hintKz: q.hintKz?.trim() ?? "",
      options: hasChoices ? options : [],
      range,
      unknownLabel: q.type === "text" ? "" : (q.unknownLabel?.trim() ?? ""),
      unknownLabelKz: q.type === "text" ? "" : (q.unknownLabelKz?.trim() ?? ""),
    });
  }
  if (questions.length === 0) return "Добавьте хотя бы один вопрос.";

  // Условие показа: ссылка только на вопрос выше и на существующий вариант
  const cleaned = questions.map((q, idx) => {
    if (!q.showIf) return q;
    const parent = questions.slice(0, idx).find((p) => p.id === q.showIf?.questionId);
    const ok = parent?.options.some((o) => o.id === q.showIf?.optionId);
    return ok ? q : { ...q, showIf: undefined };
  });

  return {
    title: quiz.title.trim() || DEFAULT_CUSTOM_QUIZ.title,
    titleKz: quiz.titleKz?.trim() ?? "",
    subtitle: quiz.subtitle.trim(),
    subtitleKz: quiz.subtitleKz?.trim() ?? "",
    questions: cleaned,
  };
}

export function AdminQuizTab() {
  const [about] = useAbout();
  // key: форма пересоздаётся, когда данные пришли из Supabase или сохранены
  return <QuizForm key={JSON.stringify(about.customQuiz ?? null)} about={about} />;
}

function QuizForm({ about }: { about: AboutContent }) {
  const [quiz, setQuiz] = useState<CustomQuiz>(() => clone(getCustomQuiz(about)));
  const { busy, error, run } = useAdminMutation();
  const { saved, flash } = useSavedFlash();
  const [formError, setFormError] = useState("");

  const setQuestions = (questions: QuizQuestion[]) => setQuiz((prev) => ({ ...prev, questions }));
  const updateQuestion = (idx: number, patch: Partial<QuizQuestion>) =>
    setQuiz((prev) => ({
      ...prev,
      questions: prev.questions.map((q, i) => (i === idx ? { ...q, ...patch } : q)),
    }));

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const prepared = prepareQuiz(quiz);
    if (typeof prepared === "string") {
      setFormError(prepared);
      return;
    }
    setFormError("");
    void run(() => saveAbout({ ...about, customQuiz: prepared }), flash);
  };

  const resetToDefault = () => {
    if (
      window.confirm(
        "Заменить все вопросы на стандартный набор (кухня, фасады, бюджет, сроки)? Изменения применятся после «Сохранить»."
      )
    ) {
      setQuiz(clone(DEFAULT_CUSTOM_QUIZ));
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="max-w-2xl">
          <h2 className="text-xl font-semibold text-ink">Квиз «Мебель на заказ»</h2>
          <p className="text-sm text-ink-secondary">
            Вопросы на странице «На заказ». Клиент отвечает по шагам, в конце
            оставляет имя и телефон — ответы приходят в Telegram и во вкладку
            «Заявки». Казахский текст необязателен: если пусто, покажется русский.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/custom"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-border px-4 text-sm font-medium text-ink hover:border-ink"
          >
            <ExternalLink className="h-4 w-4" />
            Открыть страницу
          </a>
          <button
            type="submit"
            disabled={busy}
            className="h-11 rounded-xl bg-primary px-6 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-60"
          >
            {busy ? "Сохранение..." : saved ? "Сохранено ✓" : "Сохранить изменения"}
          </button>
        </div>
      </div>

      <AdminError message={error || formError} />

      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-border bg-surface p-6 md:grid-cols-2">
        <div>
          <label className={labelCls}>Заголовок формы</label>
          <input
            type="text"
            value={quiz.title}
            onChange={(e) => setQuiz({ ...quiz, title: e.target.value })}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Заголовок (қаз.)</label>
          <input
            type="text"
            value={quiz.titleKz ?? ""}
            onChange={(e) => setQuiz({ ...quiz, titleKz: e.target.value })}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Подзаголовок</label>
          <input
            type="text"
            value={quiz.subtitle}
            onChange={(e) => setQuiz({ ...quiz, subtitle: e.target.value })}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Подзаголовок (қаз.)</label>
          <input
            type="text"
            value={quiz.subtitleKz ?? ""}
            onChange={(e) => setQuiz({ ...quiz, subtitleKz: e.target.value })}
            className={inputCls}
          />
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-semibold text-ink">Вопросы ({quiz.questions.length})</h3>
          <button
            type="button"
            onClick={resetToDefault}
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-border px-3 text-xs font-medium text-ink-secondary hover:border-ink hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Вернуть стандартные вопросы
          </button>
        </div>

        {quiz.questions.map((q, idx) => (
          <QuestionEditor
            key={q.id}
            index={idx}
            question={q}
            total={quiz.questions.length}
            previous={quiz.questions.slice(0, idx)}
            onChange={(patch) => updateQuestion(idx, patch)}
            onMove={(dir) => setQuestions(moveArrayItem(quiz.questions, idx, dir))}
            onDelete={() => {
              if (window.confirm(`Удалить вопрос «${q.title || `Вопрос ${idx + 1}`}»?`)) {
                setQuestions(quiz.questions.filter((_, i) => i !== idx));
              }
            }}
          />
        ))}

        <div className="flex flex-wrap gap-2 rounded-2xl border border-dashed border-border p-4">
          <span className="self-center text-xs font-medium text-ink-secondary">
            Добавить вопрос:
          </span>
          {(Object.keys(QUIZ_TYPE_LABELS) as QuizQuestionType[]).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setQuestions([...quiz.questions, newQuestion(type)])}
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-border bg-surface px-3 text-xs font-medium hover:border-ink"
            >
              <Plus className="h-3.5 w-3.5" />
              {QUIZ_TYPE_LABELS[type]}
            </button>
          ))}
        </div>
      </div>
    </form>
  );
}

function QuestionEditor({
  index,
  question: q,
  total,
  previous,
  onChange,
  onMove,
  onDelete,
}: {
  index: number;
  question: QuizQuestion;
  total: number;
  previous: QuizQuestion[];
  onChange: (patch: Partial<QuizQuestion>) => void;
  onMove: (dir: -1 | 1) => void;
  onDelete: () => void;
}) {
  const hasChoices = q.type === "single" || q.type === "multi";
  const range = q.range ?? DEFAULT_QUIZ_RANGE;
  const conditionSources = previous.filter(
    (p) => (p.type === "single" || p.type === "multi") && p.options.some((o) => o.label.trim())
  );
  const showIfValue = q.showIf ? `${q.showIf.questionId}::${q.showIf.optionId}` : "";

  const updateOption = (optIdx: number, patch: Partial<QuizOption>) =>
    onChange({ options: q.options.map((o, i) => (i === optIdx ? { ...o, ...patch } : o)) });

  const setRange = (patch: Partial<QuizRange>) => onChange({ range: { ...range, ...patch } });

  const changeType = (type: QuizQuestionType) => {
    const choices = type === "single" || type === "multi";
    onChange({
      type,
      options:
        choices && q.options.length === 0
          ? [{ id: makeQuizId("opt"), label: "", labelKz: "" }]
          : q.options,
      range: type === "range" ? (q.range ?? { ...DEFAULT_QUIZ_RANGE }) : q.range,
    });
  };

  return (
    <div className="space-y-4 rounded-2xl border border-border bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="rounded-full border border-border bg-background px-3 py-1 text-[11px] font-semibold text-accent">
          Вопрос {index + 1} · {QUIZ_TYPE_LABELS[q.type]}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => onMove(-1)}
            aria-label="Выше"
            className={iconBtn}
          >
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={index === total - 1}
            onClick={() => onMove(1)}
            aria-label="Ниже"
            className={iconBtn}
          >
            <ArrowDown className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onDelete}
            aria-label="Удалить вопрос"
            className={`${iconBtn} text-sale hover:border-sale`}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div>
          <label className={labelCls}>Тип ответа</label>
          <select
            value={q.type}
            onChange={(e) => changeType(e.target.value as QuizQuestionType)}
            className={inputCls}
          >
            {(Object.keys(QUIZ_TYPE_LABELS) as QuizQuestionType[]).map((type) => (
              <option key={type} value={type}>
                {QUIZ_TYPE_LABELS[type]}
              </option>
            ))}
          </select>
        </div>
        <label className="flex items-center gap-2 self-end pb-3 text-sm text-ink">
          <input
            type="checkbox"
            checked={q.required}
            onChange={(e) => onChange({ required: e.target.checked })}
            className="h-4 w-4 accent-[var(--color-accent)]"
          />
          Обязательный вопрос
        </label>
        <div>
          <label className={labelCls}>Текст вопроса *</label>
          <input
            type="text"
            value={q.title}
            onChange={(e) => onChange({ title: e.target.value })}
            placeholder="Например, Какая длина кухни?"
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Текст вопроса (қаз.)</label>
          <input
            type="text"
            value={q.titleKz ?? ""}
            onChange={(e) => onChange({ titleKz: e.target.value })}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Подсказка под вопросом</label>
          <input
            type="text"
            value={q.hint ?? ""}
            onChange={(e) => onChange({ hint: e.target.value })}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Подсказка (қаз.)</label>
          <input
            type="text"
            value={q.hintKz ?? ""}
            onChange={(e) => onChange({ hintKz: e.target.value })}
            className={inputCls}
          />
        </div>
      </div>

      {hasChoices && (
        <div className="space-y-2 rounded-xl border border-border bg-background p-4">
          <p className="text-xs font-semibold text-ink">Варианты ответа</p>
          {q.options.map((opt, optIdx) => (
            <div key={opt.id} className="flex items-center gap-2">
              <input
                type="text"
                value={opt.label}
                onChange={(e) => updateOption(optIdx, { label: e.target.value })}
                placeholder={`Вариант ${optIdx + 1}`}
                className={smallInput}
              />
              <input
                type="text"
                value={opt.labelKz ?? ""}
                onChange={(e) => updateOption(optIdx, { labelKz: e.target.value })}
                placeholder="қаз."
                className={smallInput}
              />
              <button
                type="button"
                disabled={optIdx === 0}
                onClick={() => onChange({ options: moveArrayItem(q.options, optIdx, -1) })}
                aria-label="Выше"
                className={`${iconBtn} shrink-0`}
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={optIdx === q.options.length - 1}
                onClick={() => onChange({ options: moveArrayItem(q.options, optIdx, 1) })}
                aria-label="Ниже"
                className={`${iconBtn} shrink-0`}
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onChange({ options: q.options.filter((_, i) => i !== optIdx) })}
                aria-label="Удалить вариант"
                className={`${iconBtn} shrink-0 text-sale hover:border-sale`}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() =>
              onChange({
                options: [...q.options, { id: makeQuizId("opt"), label: "", labelKz: "" }],
              })
            }
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-surface px-3 text-xs font-medium hover:border-ink"
          >
            <Plus className="h-3.5 w-3.5" />
            Добавить вариант
          </button>
        </div>
      )}

      {q.type === "range" && (
        <div className="grid grid-cols-2 gap-3 rounded-xl border border-border bg-background p-4 md:grid-cols-5">
          {(
            [
              ["min", "Минимум"],
              ["max", "Максимум"],
              ["step", "Шаг"],
              ["defaultValue", "Значение по умолчанию"],
            ] as const
          ).map(([key, label]) => (
            <div key={key}>
              <label className={labelCls}>{label}</label>
              <input
                type="number"
                step="any"
                value={range[key]}
                onChange={(e) => setRange({ [key]: Number(e.target.value) })}
                className={smallInput}
              />
            </div>
          ))}
          <div>
            <label className={labelCls}>Единица</label>
            <input
              type="text"
              value={range.unit}
              onChange={(e) => setRange({ unit: e.target.value })}
              placeholder="м, см, шт"
              className={smallInput}
            />
          </div>
        </div>
      )}

      {q.type !== "text" && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div>
            <label className={labelCls}>
              Вариант «не знаю» (пусто — не показывать)
            </label>
            <input
              type="text"
              value={q.unknownLabel ?? ""}
              onChange={(e) => onChange({ unknownLabel: e.target.value })}
              placeholder="Не знаю, нужен замер"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Вариант «не знаю» (қаз.)</label>
            <input
              type="text"
              value={q.unknownLabelKz ?? ""}
              onChange={(e) => onChange({ unknownLabelKz: e.target.value })}
              className={inputCls}
            />
          </div>
        </div>
      )}

      <div>
        <label className={labelCls}>Когда показывать вопрос</label>
        <select
          value={showIfValue}
          onChange={(e) => {
            const [questionId, optionId] = e.target.value.split("::");
            onChange({ showIf: questionId && optionId ? { questionId, optionId } : undefined });
          }}
          className={inputCls}
        >
          <option value="">Всегда</option>
          {conditionSources.map((p) => (
            <optgroup key={p.id} label={`Если в «${p.title || "вопрос без текста"}» выбрано:`}>
              {p.options
                .filter((o) => o.label.trim())
                .map((o) => (
                  <option key={o.id} value={`${p.id}::${o.id}`}>
                    {o.label}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
        {q.showIf && !conditionSources.some((p) => p.id === q.showIf?.questionId) && (
          <p className="mt-1 text-[11px] text-sale">
            Вопрос-условие удалён или стоит ниже — при сохранении условие сбросится.
          </p>
        )}
      </div>
    </div>
  );
}
