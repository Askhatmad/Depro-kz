"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, ExternalLink, Plus, Trash2 } from "lucide-react";
import { IMAGE_HINTS, ImageInputField } from "@/components/admin/ImageInputField";
import {
  AdminError,
  inputCls,
  labelCls,
  moveArrayItem,
  textareaCls,
  useAdminMutation,
  useSavedFlash,
} from "@/components/admin/adminShared";
import { TranslationPanel } from "@/components/admin/TranslationPanel";
import {
  ADVANTAGE_ICONS,
  defaultKzTranslations,
  getAdvantages,
  getCustomPage,
} from "@/lib/pageContent";
import { saveAbout } from "@/lib/store";
import { aboutFields, pruneTranslations } from "@/lib/translations";
import {
  AboutContent,
  AdvantageIcon,
  AdvantageItem,
  AdvantagesBlock,
  CustomPageContent,
  HeroSlide,
  Translations,
} from "@/lib/types";
import { useAbout } from "@/lib/useStoreData";

function SaveButton({ busy, saved }: { busy: boolean; saved: boolean }) {
  return (
    <button
      type="submit"
      disabled={busy}
      className="h-11 rounded-xl bg-primary px-6 text-sm font-semibold text-white hover:bg-primary-hover disabled:opacity-60"
    >
      {busy ? "Сохранение..." : saved ? "Сохранено ✓" : "Сохранить изменения"}
    </button>
  );
}

function RowControls({
  idx,
  count,
  onMove,
  onRemove,
  removeLabel,
}: {
  idx: number;
  count: number;
  onMove: (dir: -1 | 1) => void;
  onRemove: () => void;
  removeLabel: string;
}) {
  const btn =
    "inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface text-ink disabled:opacity-35";
  return (
    <div className="flex items-center gap-1">
      <button type="button" disabled={idx === 0} onClick={() => onMove(-1)} aria-label="Выше" className={btn}>
        <ArrowUp className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        disabled={idx === count - 1}
        onClick={() => onMove(1)}
        aria-label="Ниже"
        className={btn}
      >
        <ArrowDown className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        onClick={onRemove}
        aria-label={removeLabel}
        className={`${btn} text-sale hover:border-sale`}
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

/* ==================== «ПОЧЕМУ DEPRO HOME» ==================== */

export function AdminAdvantagesTab() {
  const [about] = useAbout();
  return (
    <AdvantagesForm
      key={JSON.stringify([about.advantages, about.translations])}
      about={about}
    />
  );
}

function AdvantagesForm({ about }: { about: AboutContent }) {
  const [block, setBlock] = useState<AdvantagesBlock>(() => getAdvantages(about, "ru"));
  const [translations, setTranslations] = useState<Translations | undefined>(() =>
    about.advantages ? about.translations : defaultKzTranslations("advantages", about)
  );
  const draft: AboutContent = { ...about, advantages: block, translations };
  const { busy, error, run } = useAdminMutation();
  const { saved, flash } = useSavedFlash();

  const update = (idx: number, patch: Partial<AdvantageItem>) =>
    setBlock((prev) => ({
      ...prev,
      items: prev.items.map((it, i) => (i === idx ? { ...it, ...patch } : it)),
    }));

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const items = block.items.filter((it) => it.title.trim() || it.description.trim());
    const clean: AboutContent = {
      ...draft,
      advantages: {
        eyebrow: block.eyebrow.trim(),
        title: block.title.trim(),
        items: items.map((it) => ({
          ...it,
          title: it.title.trim(),
          description: it.description.trim(),
        })),
      },
    };
    void run(
      () => saveAbout({ ...clean, translations: pruneTranslations(translations, aboutFields(clean)) }),
      flash
    );
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-ink">Блок «Почему DEPRO HOME»</h2>
          <p className="text-sm text-ink-secondary">
            Преимущества на главной странице: заголовок и карточки с иконками. Лучше всего
            смотрятся 3 или 4 карточки. Порядок меняется стрелками.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-border px-4 text-sm font-medium hover:border-ink"
          >
            <ExternalLink className="h-4 w-4" />
            Главная
          </a>
          <SaveButton busy={busy} saved={saved} />
        </div>
      </div>

      <AdminError message={error} />

      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-border bg-surface p-6 md:grid-cols-2">
        <div>
          <label className={labelCls}>Надзаголовок</label>
          <input
            type="text"
            value={block.eyebrow}
            onChange={(e) => setBlock({ ...block, eyebrow: e.target.value })}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Заголовок блока</label>
          <input
            type="text"
            value={block.title}
            onChange={(e) => setBlock({ ...block, title: e.target.value })}
            className={inputCls}
          />
        </div>
      </div>

      <div className="space-y-4 rounded-2xl border border-border bg-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-semibold text-ink">Карточки ({block.items.length})</h3>
          <button
            type="button"
            onClick={() =>
              setBlock((prev) => ({
                ...prev,
                items: [
                  ...prev.items,
                  { id: `adv-${Date.now()}`, icon: "star", title: "", description: "" },
                ],
              }))
            }
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-border px-3 text-xs font-medium hover:border-ink"
          >
            <Plus className="h-3.5 w-3.5" />
            Добавить карточку
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {block.items.map((it, idx) => {
            const Icon = ADVANTAGE_ICONS[it.icon]?.Icon ?? ADVANTAGE_ICONS.star.Icon;
            return (
              <div key={it.id} className="space-y-3 rounded-xl border border-border bg-background p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full border border-border bg-surface px-3 py-1 text-[11px] font-semibold text-accent">
                    Карточка {idx + 1}
                  </span>
                  <RowControls
                    idx={idx}
                    count={block.items.length}
                    onMove={(dir) => setBlock({ ...block, items: moveArrayItem(block.items, idx, dir) })}
                    onRemove={() =>
                      setBlock({ ...block, items: block.items.filter((_, i) => i !== idx) })
                    }
                    removeLabel="Удалить карточку"
                  />
                </div>
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-muted text-accent">
                    <Icon className="h-5 w-5" />
                  </span>
                  <select
                    value={it.icon}
                    onChange={(e) => update(idx, { icon: e.target.value as AdvantageIcon })}
                    className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm"
                    aria-label="Иконка"
                  >
                    {Object.entries(ADVANTAGE_ICONS).map(([id, { label }]) => (
                      <option key={id} value={id}>
                        Иконка: {label}
                      </option>
                    ))}
                  </select>
                </div>
                <input
                  type="text"
                  value={it.title}
                  placeholder="Заголовок *"
                  onChange={(e) => update(idx, { title: e.target.value })}
                  className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm font-medium"
                />
                <textarea
                  rows={3}
                  value={it.description}
                  placeholder="Текст"
                  onChange={(e) => update(idx, { description: e.target.value })}
                  className="w-full rounded-lg border border-border bg-surface p-2.5 text-xs"
                />
              </div>
            );
          })}
        </div>
      </div>

      <TranslationPanel
        fields={aboutFields(draft, "advantages")}
        value={translations}
        onChange={setTranslations}
        context="блок преимуществ мебельной фабрики на главной странице"
      />
    </form>
  );
}

/* ==================== СТРАНИЦА «МЕБЕЛЬ НА ЗАКАЗ» ==================== */

export function AdminCustomPageTab() {
  const [about] = useAbout();
  return (
    <CustomPageForm
      key={JSON.stringify([about.customPage, about.translations])}
      about={about}
    />
  );
}

function CustomPageForm({ about }: { about: AboutContent }) {
  const [page, setPage] = useState<CustomPageContent>(() => getCustomPage(about, "ru"));
  const [translations, setTranslations] = useState<Translations | undefined>(() =>
    about.customPage ? about.translations : defaultKzTranslations("customPage", about)
  );
  const draft: AboutContent = { ...about, customPage: page, translations };
  const { busy, error, run } = useAdminMutation();
  const { saved, flash } = useSavedFlash();

  const updateBanner = (idx: number, patch: Partial<HeroSlide>) =>
    setPage((prev) => ({
      ...prev,
      banners: prev.banners.map((b, i) => (i === idx ? { ...b, ...patch } : b)),
    }));

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const clean: AboutContent = {
      ...draft,
      customPage: {
        ...page,
        banners: page.banners
          .filter((b) => b.image.trim())
          .map((b, i) => ({
            ...b,
            title: b.title.trim(),
            subtitle: b.subtitle.trim(),
            buttonText: b.buttonText.trim(),
            link: b.link.trim() || "#quiz",
            order: i + 1,
          })),
      },
    };
    void run(
      () => saveAbout({ ...clean, translations: pruneTranslations(translations, aboutFields(clean)) }),
      flash
    );
  };

  const text = (key: "eyebrow" | "title" | "worksEyebrow" | "worksTitle", label: string) => (
    <div>
      <label className={labelCls}>{label}</label>
      <input
        type="text"
        value={page[key]}
        onChange={(e) => setPage({ ...page, [key]: e.target.value })}
        className={inputCls}
      />
    </div>
  );

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-ink">Страница «Мебель на заказ»</h2>
          <p className="text-sm text-ink-secondary">
            Заголовок, баннеры под ним и подписи блока «Примеры работ». Сами примеры
            работ — во вкладке «Примеры работ», вопросы — во вкладке «Квиз «На заказ»».
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/custom"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-border px-4 text-sm font-medium hover:border-ink"
          >
            <ExternalLink className="h-4 w-4" />
            Открыть страницу
          </a>
          <SaveButton busy={busy} saved={saved} />
        </div>
      </div>

      <AdminError message={error} />

      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-border bg-surface p-6 md:grid-cols-2">
        <h3 className="text-lg font-semibold text-ink md:col-span-2">Заголовок страницы</h3>
        {text("eyebrow", "Надзаголовок")}
        {text("title", "Заголовок")}
        <div className="md:col-span-2">
          <label className={labelCls}>Подзаголовок</label>
          <textarea
            rows={2}
            value={page.subtitle}
            onChange={(e) => setPage({ ...page, subtitle: e.target.value })}
            className={textareaCls}
          />
        </div>
      </div>

      <div className="space-y-4 rounded-2xl border border-border bg-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-semibold text-ink">Баннеры ({page.banners.length})</h3>
            <p className="text-xs text-ink-secondary">
              Показываются под заголовком как слайдер на главной. Один баннер — без
              переключения. Баннер без фото не сохраняется.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setPage((prev) => ({
                ...prev,
                banners: [
                  ...prev.banners,
                  {
                    id: `cp-banner-${Date.now()}`,
                    image: "",
                    title: "",
                    subtitle: "",
                    buttonText: "Рассчитать стоимость",
                    link: "#quiz",
                    order: prev.banners.length + 1,
                  },
                ],
              }))
            }
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-border px-3 text-xs font-medium hover:border-ink"
          >
            <Plus className="h-3.5 w-3.5" />
            Добавить баннер
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {page.banners.map((b, idx) => (
            <div key={b.id} className="space-y-3 rounded-xl border border-border bg-background p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full border border-border bg-surface px-3 py-1 text-[11px] font-semibold text-accent">
                  Баннер {idx + 1}
                </span>
                <RowControls
                  idx={idx}
                  count={page.banners.length}
                  onMove={(dir) => setPage({ ...page, banners: moveArrayItem(page.banners, idx, dir) })}
                  onRemove={() =>
                    setPage({ ...page, banners: page.banners.filter((_, i) => i !== idx) })
                  }
                  removeLabel="Удалить баннер"
                />
              </div>
              <ImageInputField
                folder="slides"
                label="Фото баннера *"
                hint={IMAGE_HINTS.slide}
                previewAspect="wide"
                maxWidth={1920}
                value={b.image}
                onChange={(image) => updateBanner(idx, { image })}
              />
              <input
                type="text"
                value={b.title}
                placeholder="Заголовок"
                onChange={(e) => updateBanner(idx, { title: e.target.value })}
                className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm font-medium"
              />
              <textarea
                rows={2}
                value={b.subtitle}
                placeholder="Текст"
                onChange={(e) => updateBanner(idx, { subtitle: e.target.value })}
                className="w-full rounded-lg border border-border bg-surface p-2.5 text-xs"
              />
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  value={b.buttonText}
                  placeholder="Текст кнопки (пусто — без кнопки)"
                  onChange={(e) => updateBanner(idx, { buttonText: e.target.value })}
                  className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs"
                />
                <input
                  type="text"
                  value={b.link}
                  placeholder="#quiz"
                  onChange={(e) => updateBanner(idx, { link: e.target.value })}
                  className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs"
                  title="#quiz — к квизу, #works — к примерам работ, или адрес страницы"
                />
              </div>
              <p className="text-[11px] text-ink-secondary">
                Ссылка кнопки: <b>#quiz</b> — к квизу, <b>#works</b> — к примерам работ, или
                адрес страницы, например /catalog.
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-border bg-surface p-6 md:grid-cols-2">
        <h3 className="text-lg font-semibold text-ink md:col-span-2">Блок «Примеры работ»</h3>
        {text("worksEyebrow", "Надзаголовок")}
        {text("worksTitle", "Заголовок")}
        <div className="md:col-span-2">
          <label className={labelCls}>Описание</label>
          <textarea
            rows={2}
            value={page.worksSubtitle}
            onChange={(e) => setPage({ ...page, worksSubtitle: e.target.value })}
            className={textareaCls}
          />
        </div>
      </div>

      <TranslationPanel
        fields={aboutFields(draft, "customPage")}
        value={translations}
        onChange={setTranslations}
        context="страница «Мебель на заказ» мебельной фабрики: заголовок и рекламные баннеры"
      />
    </form>
  );
}
