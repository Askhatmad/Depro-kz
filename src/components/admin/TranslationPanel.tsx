"use client";

import { useState } from "react";
import { Languages, Loader2, RefreshCw } from "lucide-react";
import { AdminError } from "@/components/admin/adminShared";
import { translateToKz } from "@/lib/store";
import {
  TranslatableField,
  TranslationStatus,
  getTranslationStatus,
} from "@/lib/translations";
import { Translations } from "@/lib/types";

const STATUS_BADGE: Record<TranslationStatus, { text: string; cls: string }> = {
  empty: { text: "нет перевода", cls: "border-border text-ink-secondary" },
  fresh: { text: "переведено", cls: "border-emerald-300 bg-emerald-50 text-emerald-700" },
  stale: { text: "русский текст изменился", cls: "border-amber-300 bg-amber-50 text-amber-700" },
};

/**
 * Блок «Казахский перевод» в редакторах админки.
 * Показывает русский текст каждого поля и поле для казахского;
 * кнопка «Перевести» заполняет пустые и устаревшие поля автоматически.
 */
export function TranslationPanel({
  fields,
  value,
  onChange,
  context,
  defaultOpen = false,
}: {
  fields: TranslatableField[];
  value?: Translations;
  onChange: (next: Translations) => void;
  /** Что переводим — подсказка переводчику, например «карточка товара» */
  context: string;
  defaultOpen?: boolean;
}) {
  const [busyPaths, setBusyPaths] = useState<string[]>([]);
  const [error, setError] = useState("");

  const statuses = fields.map((f) => getTranslationStatus(f, value));
  const done = statuses.filter((s) => s === "fresh").length;
  const stale = statuses.filter((s) => s === "stale").length;
  const busy = busyPaths.length > 0;

  const write = (patch: Record<string, string>, sources: Record<string, string>) => {
    onChange({
      kz: { ...(value?.kz ?? {}), ...patch },
      kzSource: { ...(value?.kzSource ?? {}), ...sources },
    });
  };

  const setManual = (f: TranslatableField, text: string) => {
    write({ [f.path]: text }, { [f.path]: f.ru });
  };

  const translate = async (targets: TranslatableField[]) => {
    if (targets.length === 0 || busy) return;
    setError("");
    setBusyPaths(targets.map((f) => f.path));
    try {
      const result = await translateToKz(
        Object.fromEntries(targets.map((f) => [f.path, f.ru])),
        context
      );
      const patch: Record<string, string> = {};
      const sources: Record<string, string> = {};
      for (const f of targets) {
        if (result[f.path]) {
          patch[f.path] = result[f.path];
          sources[f.path] = f.ru;
        }
      }
      write(patch, sources);
      if (Object.keys(patch).length < targets.length) {
        setError("Часть полей не перевелась — нажмите «Перевести» ещё раз или заполните вручную.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось выполнить перевод.");
    } finally {
      setBusyPaths([]);
    }
  };

  const pending = fields.filter((_, i) => statuses[i] !== "fresh");

  if (fields.length === 0) return null;

  return (
    <details
      open={defaultOpen}
      className="group rounded-2xl border border-border bg-surface open:bg-background"
    >
      <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-2 p-4">
        <span className="inline-flex items-center gap-2 text-sm font-semibold text-ink">
          <Languages className="h-4 w-4 text-accent" />
          Казахский перевод
        </span>
        <span className="flex flex-wrap items-center gap-2 text-xs">
          <span
            className={`rounded-full border px-2.5 py-0.5 font-medium ${
              done === fields.length ? STATUS_BADGE.fresh.cls : "border-border text-ink-secondary"
            }`}
          >
            {done} из {fields.length}
          </span>
          {stale > 0 && (
            <span className={`rounded-full border px-2.5 py-0.5 font-medium ${STATUS_BADGE.stale.cls}`}>
              устарело: {stale}
            </span>
          )}
          <span className="text-ink-secondary group-open:hidden">Развернуть ▾</span>
        </span>
      </summary>

      <div className="space-y-4 border-t border-border p-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={busy || pending.length === 0}
            onClick={() => void translate(pending)}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-50"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Languages className="h-4 w-4" />}
            {busy
              ? "Переводим..."
              : pending.length === 0
                ? "Всё переведено"
                : `Перевести автоматически (${pending.length})`}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              if (window.confirm("Перевести все поля заново? Ручные правки перевода будут заменены.")) {
                void translate(fields);
              }
            }}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-border px-4 text-sm font-medium text-ink hover:border-ink disabled:opacity-50"
          >
            <RefreshCw className="h-4 w-4" />
            Перевести всё заново
          </button>
          <p className="w-full text-xs text-ink-secondary">
            Это машинный перевод (DeepL / Google / Яндекс) — проверьте его и при необходимости поправьте. Изменения
            сохранятся кнопкой «Сохранить». Если поле пустое или русский текст изменился после
            перевода, на казахской версии сайта показывается русский текст.
          </p>
        </div>

        <AdminError message={error} />

        <div className="space-y-3">
          {fields.map((f, i) => {
            const status = statuses[i];
            const rowBusy = busyPaths.includes(f.path);
            const kz = value?.kz?.[f.path] ?? "";
            return (
              <div key={f.path} className="space-y-1.5 rounded-xl border border-border bg-surface p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-ink">{f.label}</span>
                  <span className="flex items-center gap-1.5">
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${STATUS_BADGE[status].cls}`}
                    >
                      {STATUS_BADGE[status].text}
                    </span>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void translate([f])}
                      title="Перевести это поле"
                      aria-label={`Перевести поле «${f.label}»`}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-border text-ink-secondary hover:border-ink hover:text-ink disabled:opacity-40"
                    >
                      {rowBusy ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <RefreshCw className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </span>
                </div>
                <p className="line-clamp-3 whitespace-pre-line text-xs text-ink-secondary">
                  <span className="font-medium">RU:</span> {f.ru}
                </p>
                {f.multiline ? (
                  <textarea
                    rows={Math.min(8, Math.max(2, Math.ceil(f.ru.length / 90)))}
                    value={kz}
                    onChange={(e) => setManual(f, e.target.value)}
                    placeholder="Қазақша мәтін"
                    className="w-full rounded-lg border border-border bg-background p-2.5 text-sm text-ink outline-none focus:border-ink"
                  />
                ) : (
                  <input
                    type="text"
                    value={kz}
                    onChange={(e) => setManual(f, e.target.value)}
                    placeholder="Қазақша мәтін"
                    className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-ink outline-none focus:border-ink"
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </details>
  );
}
