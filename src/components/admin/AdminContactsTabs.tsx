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
import { saveAbout } from "@/lib/store";
import { aboutFields, pruneTranslations } from "@/lib/translations";
import {
  AboutContent,
  MaterialsBlock,
  MaterialTech,
  Showroom,
  Translations,
} from "@/lib/types";
import { useAbout } from "@/lib/useStoreData";
import {
  DEFAULT_MATERIALS_BLOCK,
  getShowroomMapUrl,
  getShowrooms,
} from "@/lib/utils";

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

/* ==================== АНАТОМИЯ КОМФОРТА ==================== */
export function AdminMaterialsTab() {
  const [about] = useAbout();
  // key: форма пересоздаётся, когда данные пришли из Supabase или сохранены
  return (
    <MaterialsForm
      key={JSON.stringify([about.materials, about.materialsBlock, about.translations])}
      about={about}
    />
  );
}

function MaterialsForm({ about }: { about: AboutContent }) {
  const [block, setBlock] = useState<MaterialsBlock>(
    about.materialsBlock ?? DEFAULT_MATERIALS_BLOCK
  );
  const [materials, setMaterials] = useState<MaterialTech[]>(about.materials);
  const [translations, setTranslations] = useState<Translations | undefined>(
    about.translations
  );
  const draft: AboutContent = { ...about, materialsBlock: block, materials, translations };
  const { busy, error, run } = useAdminMutation();
  const { saved, flash } = useSavedFlash();

  const update = (idx: number, patch: Partial<MaterialTech>) => {
    setMaterials((prev) => prev.map((m, i) => (i === idx ? { ...m, ...patch } : m)));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    void run(
      () =>
        saveAbout({
          ...draft,
          translations: pruneTranslations(translations, aboutFields(draft)),
        }),
      flash
    );
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-ink">
            Блок «Анатомия комфорта DEPRO»
          </h2>
          <p className="text-sm text-ink-secondary">
            Материалы и технологии на странице «О компании»: заголовок блока и
            карточки с фото. Порядок карточек меняется стрелками.
          </p>
        </div>
        <SaveButton busy={busy} saved={saved} />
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
        <div className="md:col-span-2">
          <label className={labelCls}>Описание блока</label>
          <textarea
            rows={2}
            value={block.description}
            onChange={(e) => setBlock({ ...block, description: e.target.value })}
            className={textareaCls}
          />
        </div>
      </div>

      <div className="space-y-4 rounded-2xl border border-border bg-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-semibold text-ink">
            Карточки материалов ({materials.length})
          </h3>
          <button
            type="button"
            onClick={() =>
              setMaterials((prev) => [
                ...prev,
                { id: `mat-${Date.now()}`, title: "", subtitle: "", description: "", image: "" },
              ])
            }
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-border px-3 text-xs font-medium hover:border-ink"
          >
            <Plus className="h-3.5 w-3.5" />
            Добавить карточку
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {materials.map((m, idx) => (
            <div
              key={m.id}
              className="space-y-3 rounded-xl border border-border bg-background p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full border border-border bg-surface px-3 py-1 text-[11px] font-semibold text-accent">
                  Карточка {idx + 1}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => setMaterials(moveArrayItem(materials, idx, -1))}
                    aria-label="Выше"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface text-ink disabled:opacity-35"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === materials.length - 1}
                    onClick={() => setMaterials(moveArrayItem(materials, idx, 1))}
                    aria-label="Ниже"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface text-ink disabled:opacity-35"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setMaterials(materials.filter((_, i) => i !== idx))}
                    aria-label="Удалить карточку"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface text-sale hover:border-sale"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <input
                type="text"
                value={m.title}
                placeholder="Название технологии *"
                onChange={(e) => update(idx, { title: e.target.value })}
                className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm font-medium"
              />
              <input
                type="text"
                value={m.subtitle}
                placeholder="Подзаголовок / плотность (например, 512 / 1024 пружин)"
                onChange={(e) => update(idx, { subtitle: e.target.value })}
                className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-xs"
              />
              <textarea
                rows={3}
                value={m.description}
                placeholder="Описание"
                onChange={(e) => update(idx, { description: e.target.value })}
                className="w-full rounded-lg border border-border bg-surface p-2.5 text-xs"
              />
              <ImageInputField
                folder="about"
                label="Фото материала"
                hint={IMAGE_HINTS.content}
                previewAspect="4/3"
                value={m.image ?? ""}
                onChange={(image) => update(idx, { image })}
              />
            </div>
          ))}
        </div>
      </div>

      <TranslationPanel
        fields={aboutFields(draft, "materials")}
        value={translations}
        onChange={setTranslations}
        context="блок о материалах и технологиях матрасов на странице «О компании»"
      />
    </form>
  );
}

/* ==================== КОНТАКТЫ И ШОУРУМЫ ==================== */
export function AdminContactsTab() {
  const [about] = useAbout();
  return (
    <ContactsForm
      key={JSON.stringify([
        about.phone,
        about.whatsapp,
        about.instagram,
        about.showrooms,
        about.address,
        about.translations,
      ])}
      about={about}
    />
  );
}

function ContactsForm({ about }: { about: AboutContent }) {
  const [phone, setPhone] = useState(about.phone);
  const [whatsapp, setWhatsapp] = useState(about.whatsapp);
  const [instagram, setInstagram] = useState(about.instagram);
  const [showrooms, setShowrooms] = useState<Showroom[]>(getShowrooms(about));
  const [translations, setTranslations] = useState<Translations | undefined>(
    about.translations
  );
  const { busy, error, run } = useAdminMutation();
  const { saved, flash } = useSavedFlash();
  const [formError, setFormError] = useState("");

  const update = (idx: number, patch: Partial<Showroom>) => {
    setShowrooms((prev) => prev.map((r, i) => (i === idx ? { ...r, ...patch } : r)));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = showrooms
      .map((r) => ({
        ...r,
        city: r.city.trim(),
        title: r.title.trim(),
        address: r.address.trim(),
        workHours: r.workHours.trim(),
        phone: r.phone?.trim() ?? "",
        mapUrl: r.mapUrl?.trim() ?? "",
      }))
      .filter((r) => r.address || r.city);
    if (clean.some((r) => !r.address || !r.city)) {
      setFormError("У каждого шоурума укажите город и адрес.");
      return;
    }
    setFormError("");
    const first = clean[0];
    const next: AboutContent = {
      ...about,
      phone: phone.trim(),
      whatsapp: whatsapp.replace(/\D/g, ""),
      instagram: instagram.trim(),
      showrooms: clean,
      // Старые поля = первый шоурум (для совместимости)
      address: first?.address ?? "",
      workHours: first?.workHours ?? about.workHours,
    };
    void run(
      () =>
        saveAbout({
          ...next,
          translations: pruneTranslations(translations, aboutFields(next)),
        }),
      flash
    );
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-ink">Контакты и шоурумы</h2>
          <p className="text-sm text-ink-secondary">
            Телефоны и мессенджеры для шапки, футера и кнопок «Написать», а также
            список шоурумов / филиалов для страницы «Контакты».
          </p>
        </div>
        <SaveButton busy={busy} saved={saved} />
      </div>

      <AdminError message={error || formError} />

      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-border bg-surface p-6 md:grid-cols-3">
        <div>
          <label className={labelCls}>Основной телефон</label>
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+7-708-699-10-05"
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>WhatsApp (только цифры, 7708...)</label>
          <input
            type="text"
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder="77086991005"
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Instagram (ссылка)</label>
          <input
            type="url"
            value={instagram}
            onChange={(e) => setInstagram(e.target.value)}
            placeholder="https://instagram.com/depro.home"
            className={inputCls}
          />
        </div>
      </div>

      <div className="space-y-4 rounded-2xl border border-border bg-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-semibold text-ink">
              Шоурумы и филиалы ({showrooms.length})
            </h3>
            <p className="text-xs text-ink-secondary">
              Первый в списке — основной: его адрес показывается в футере первым.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setShowrooms((prev) => [
                ...prev,
                {
                  id: `showroom-${Date.now()}`,
                  city: "",
                  title: "Шоурум DEPRO HOME",
                  address: "",
                  workHours: prev[0]?.workHours ?? "",
                  phone: "",
                  mapUrl: "",
                },
              ])
            }
            className="inline-flex h-9 items-center gap-1 rounded-lg border border-border px-3 text-xs font-medium hover:border-ink"
          >
            <Plus className="h-3.5 w-3.5" />
            Добавить шоурум
          </button>
        </div>

        {showrooms.length === 0 && (
          <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-ink-secondary">
            Шоурумов пока нет — нажмите «Добавить шоурум».
          </p>
        )}

        <div className="space-y-4">
          {showrooms.map((room, idx) => (
            <div
              key={room.id}
              className="space-y-3 rounded-xl border border-border bg-background p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full border border-border bg-surface px-3 py-1 text-[11px] font-semibold text-accent">
                  {idx + 1} — {room.city || "город не указан"}
                </span>
                <div className="flex items-center gap-1">
                  <a
                    href={getShowroomMapUrl(room)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-surface px-2.5 text-[11px] font-medium text-ink-secondary hover:border-ink hover:text-ink"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Проверить карту
                  </a>
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => setShowrooms(moveArrayItem(showrooms, idx, -1))}
                    aria-label="Выше"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface text-ink disabled:opacity-35"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === showrooms.length - 1}
                    onClick={() => setShowrooms(moveArrayItem(showrooms, idx, 1))}
                    aria-label="Ниже"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface text-ink disabled:opacity-35"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`Удалить шоурум «${room.city} — ${room.address}»?`)) {
                        setShowrooms(showrooms.filter((_, i) => i !== idx));
                      }
                    }}
                    aria-label="Удалить шоурум"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface text-sale hover:border-sale"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Город *</label>
                  <input
                    type="text"
                    value={room.city}
                    onChange={(e) => update(idx, { city: e.target.value })}
                    placeholder="Астана"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Название</label>
                  <input
                    type="text"
                    value={room.title}
                    onChange={(e) => update(idx, { title: e.target.value })}
                    placeholder="Шоурум DEPRO HOME"
                    className={inputCls}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>Адрес *</label>
                  <input
                    type="text"
                    value={room.address}
                    onChange={(e) => update(idx, { address: e.target.value })}
                    placeholder="ул. Шевченко, 204а, ТД «Саламат-1», 2 этаж"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Режим работы</label>
                  <input
                    type="text"
                    value={room.workHours}
                    onChange={(e) => update(idx, { workHours: e.target.value })}
                    placeholder="Ежедневно с 10:00 до 19:00"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Телефон шоурума (если отличается)</label>
                  <input
                    type="text"
                    value={room.phone ?? ""}
                    onChange={(e) => update(idx, { phone: e.target.value })}
                    className={inputCls}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className={labelCls}>
                    Ссылка на карту (необязательно — иначе поиск адреса в 2GIS)
                  </label>
                  <input
                    type="url"
                    value={room.mapUrl ?? ""}
                    onChange={(e) => update(idx, { mapUrl: e.target.value })}
                    placeholder="https://2gis.kz/astana/firm/..."
                    className={inputCls}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <TranslationPanel
        fields={aboutFields(
          {
            ...about,
            showrooms: showrooms.map((r) => ({
              ...r,
              city: r.city.trim(),
              title: r.title.trim(),
              address: r.address.trim(),
              workHours: r.workHours.trim(),
            })),
            workHours: showrooms[0]?.workHours.trim() ?? about.workHours,
          },
          "contacts"
        )}
        value={translations}
        onChange={setTranslations}
        context="адреса и режим работы шоурумов мебельного магазина"
      />
    </form>
  );
}
