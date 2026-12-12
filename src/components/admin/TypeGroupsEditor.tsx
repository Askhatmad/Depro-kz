"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { moveArrayItem } from "@/components/admin/adminShared";
import { makeTypeId } from "@/lib/productTypes";
import { CategoryTypeGroup, CategoryTypeOption } from "@/lib/types";

const smallInput =
  "h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs text-ink outline-none focus:border-ink";
const iconBtn =
  "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-ink disabled:opacity-35";

interface TypeGroupsEditorProps {
  value: CategoryTypeGroup[];
  onChange: (groups: CategoryTypeGroup[]) => void;
  /** Сколько товаров выбрали каждый вариант: «группа:вариант» → число */
  usage?: Record<string, number>;
}

/** Редактор типов (подкатегорий) категории: «Тип дивана» → Прямой, Угловой… */
export function TypeGroupsEditor({ value, onChange, usage = {} }: TypeGroupsEditorProps) {
  const updateGroup = (idx: number, patch: Partial<CategoryTypeGroup>) =>
    onChange(value.map((g, i) => (i === idx ? { ...g, ...patch } : g)));

  const updateOption = (gIdx: number, oIdx: number, patch: Partial<CategoryTypeOption>) =>
    updateGroup(gIdx, {
      options: value[gIdx].options.map((o, i) => (i === oIdx ? { ...o, ...patch } : o)),
    });

  const removeGroup = (idx: number) => {
    const g = value[idx];
    const used = g.options.reduce((sum, o) => sum + (usage[`${g.id}:${o.id}`] ?? 0), 0);
    const msg = used
      ? `Удалить тип «${g.title || "без названия"}»? Он выбран у товаров: ${used}. Фильтр по нему исчезнет из каталога.`
      : `Удалить тип «${g.title || "без названия"}»?`;
    if (window.confirm(msg)) onChange(value.filter((_, i) => i !== idx));
  };

  const removeOption = (gIdx: number, oIdx: number) => {
    const g = value[gIdx];
    const o = g.options[oIdx];
    const used = usage[`${g.id}:${o.id}`] ?? 0;
    if (
      used &&
      !window.confirm(`Вариант «${o.label}» выбран у товаров: ${used}. У них он пропадёт. Удалить?`)
    ) {
      return;
    }
    updateGroup(gIdx, { options: g.options.filter((_, i) => i !== oIdx) });
  };

  return (
    <div className="space-y-4 rounded-2xl border border-border bg-muted/40 p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-ink">Типы товаров (подкатегории)</p>
          <p className="text-[11px] text-ink-secondary">
            Например «Тип дивана»: Прямой, Модульный, Угловой. В каталоге это кнопки-фильтры,
            а в карточке товара — выбор типа.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            onChange([
              ...value,
              {
                id: makeTypeId("type"),
                title: "",
                titleKz: "",
                multiple: false,
                groupInCatalog: false,
                options: [{ id: makeTypeId("opt"), label: "", labelKz: "" }],
              },
            ])
          }
          className="inline-flex h-9 items-center gap-1 rounded-lg border border-border bg-surface px-3 text-xs font-medium hover:border-ink"
        >
          <Plus className="h-3.5 w-3.5" />
          Добавить тип
        </button>
      </div>

      {value.length === 0 && (
        <p className="text-xs text-ink-secondary">
          Типов нет — в каталоге этой категории будут только общие фильтры (цена, наличие).
        </p>
      )}

      {value.map((g, gIdx) => (
        <div key={g.id} className="space-y-3 rounded-xl border border-border bg-background p-4">
          <div className="flex items-start gap-2">
            <div className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-2">
              <input
                type="text"
                value={g.title}
                placeholder="Название типа (RU) *, например «Тип дивана»"
                onChange={(e) => updateGroup(gIdx, { title: e.target.value })}
                className={`${smallInput} font-medium`}
              />
              <input
                type="text"
                value={g.titleKz}
                placeholder="Название типа (KZ)"
                onChange={(e) => updateGroup(gIdx, { titleKz: e.target.value })}
                className={smallInput}
              />
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={gIdx === 0}
                onClick={() => onChange(moveArrayItem(value, gIdx, -1))}
                aria-label="Выше"
                className={iconBtn}
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={gIdx === value.length - 1}
                onClick={() => onChange(moveArrayItem(value, gIdx, 1))}
                aria-label="Ниже"
                className={iconBtn}
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => removeGroup(gIdx)}
                aria-label="Удалить тип"
                className={`${iconBtn} text-sale hover:border-sale`}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-ink">
              <input
                type="checkbox"
                checked={g.multiple}
                onChange={(e) => updateGroup(gIdx, { multiple: e.target.checked })}
                className="h-4 w-4 accent-primary"
              />
              Товар может иметь несколько вариантов (как размеры кровати)
            </label>
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-ink">
              <input
                type="checkbox"
                checked={g.groupInCatalog}
                onChange={(e) =>
                  onChange(
                    value.map((x, i) => ({
                      ...x,
                      // Делить каталог на разделы можно только по одному типу
                      groupInCatalog: i === gIdx ? e.target.checked : e.target.checked ? false : x.groupInCatalog,
                    }))
                  )
                }
                className="h-4 w-4 accent-primary"
              />
              Делить каталог категории на разделы по этому типу
            </label>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary">
              Варианты ({g.options.length})
            </p>
            {g.options.map((o, oIdx) => {
              const used = usage[`${g.id}:${o.id}`] ?? 0;
              return (
                <div key={o.id} className="flex items-center gap-2">
                  <div className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      value={o.label}
                      placeholder="Вариант (RU) *, например «Угловой»"
                      onChange={(e) => updateOption(gIdx, oIdx, { label: e.target.value })}
                      className={smallInput}
                    />
                    <input
                      type="text"
                      value={o.labelKz}
                      placeholder="Вариант (KZ)"
                      onChange={(e) => updateOption(gIdx, oIdx, { labelKz: e.target.value })}
                      className={smallInput}
                    />
                  </div>
                  <span
                    className="hidden w-16 shrink-0 text-right text-[11px] text-ink-secondary tabular-nums sm:block"
                    title="Сколько товаров выбрали этот вариант"
                  >
                    {used} тов.
                  </span>
                  <button
                    type="button"
                    disabled={oIdx === 0}
                    onClick={() => updateGroup(gIdx, { options: moveArrayItem(g.options, oIdx, -1) })}
                    aria-label="Выше"
                    className={iconBtn}
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={oIdx === g.options.length - 1}
                    onClick={() => updateGroup(gIdx, { options: moveArrayItem(g.options, oIdx, 1) })}
                    aria-label="Ниже"
                    className={iconBtn}
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeOption(gIdx, oIdx)}
                    aria-label="Удалить вариант"
                    className={`${iconBtn} text-sale hover:border-sale`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
            <button
              type="button"
              onClick={() =>
                updateGroup(gIdx, {
                  options: [...g.options, { id: makeTypeId("opt"), label: "", labelKz: "" }],
                })
              }
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-dashed border-border px-3 text-xs font-medium text-ink-secondary hover:border-ink hover:text-ink"
            >
              <Plus className="h-3.5 w-3.5" />
              Добавить вариант
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

/** Убирает пустые варианты и типы без названия */
export function cleanTypeGroups(groups: CategoryTypeGroup[]): CategoryTypeGroup[] {
  return groups
    .map((g) => ({
      ...g,
      title: g.title.trim(),
      titleKz: g.titleKz.trim(),
      options: g.options
        .map((o) => ({ ...o, label: o.label.trim(), labelKz: o.labelKz.trim() }))
        .filter((o) => o.label),
    }))
    .filter((g) => g.title && g.options.length > 0);
}
