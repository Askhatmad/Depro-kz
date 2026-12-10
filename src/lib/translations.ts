import {
  AboutContent,
  BlogPost,
  GalleryItem,
  HeroSlide,
  Locale,
  Product,
  Translations,
} from "@/lib/types";

/**
 * Переводы контента из админки.
 *
 * Казахский текст хранится в колонке `translations` (jsonb) рядом с русским:
 *   { kz: { "name": "...", "specs.0.value": "..." }, kzSource: { "name": "<русский текст на момент перевода>" } }
 * Ключ — путь к полю. kzSource нужен, чтобы понять, что русский текст поменялся
 * после перевода: такой перевод считается устаревшим и на сайте не показывается
 * (вместо него — русский), а в админке подсвечивается.
 */

export interface TranslatableField {
  path: string;
  label: string;
  ru: string;
  multiline?: boolean;
}

export type TranslationStatus = "empty" | "fresh" | "stale";

function field(path: string, label: string, ru: unknown, multiline = false): TranslatableField[] {
  return typeof ru === "string" && ru.trim() ? [{ path, label, ru, multiline }] : [];
}

/* ---------- Какие поля переводятся ---------- */

export function productFields(p: Product): TranslatableField[] {
  return [
    ...field("name", "Название", p.name),
    ...field("description", "Описание", p.description, true),
    ...p.specs.flatMap((s, i) => [
      ...field(`specs.${i}.key`, `Характеристика ${i + 1}: название`, s.key),
      ...field(`specs.${i}.value`, `Характеристика ${i + 1}: значение`, s.value),
    ]),
  ];
}

export function postFields(p: BlogPost): TranslatableField[] {
  const blocks = p.blocks ?? [];
  return [
    ...field("title", "Заголовок", p.title),
    ...field("excerpt", "Анонс", p.excerpt, true),
    ...(blocks.length > 0
      ? blocks.flatMap((b, i) =>
          b.type === "image"
            ? field(`blocks.#${b.id}.caption`, `Блок ${i + 1}: подпись к фото`, b.caption)
            : field(
                `blocks.#${b.id}.text`,
                `Блок ${i + 1}: ${b.type === "heading" ? "подзаголовок" : "текст"}`,
                b.text,
                b.type === "text"
              )
        )
      : field("content", "Текст статьи", p.content, true)),
    ...field("metaTitle", "SEO-заголовок", p.metaTitle),
    ...field("metaDescription", "SEO-описание", p.metaDescription, true),
  ];
}

export function slideFields(s: HeroSlide): TranslatableField[] {
  return [
    ...field("title", "Заголовок", s.title),
    ...field("subtitle", "Подзаголовок", s.subtitle, true),
    ...field("buttonText", "Текст кнопки", s.buttonText),
  ];
}

export function galleryFields(g: GalleryItem): TranslatableField[] {
  return [
    ...field("title", "Название", g.title),
    ...field("category", "Категория", g.category),
    ...field("description", "Описание", g.description, true),
  ];
}

/** Части раздела «О компании»: каждая вкладка админки переводит свою часть */
export type AboutPart = "about" | "materials" | "contacts" | "advantages" | "customPage";

export function aboutFields(a: AboutContent, part?: AboutPart): TranslatableField[] {
  const about: TranslatableField[] = [
    ...field("heroTitle", "Заголовок страницы", a.heroTitle),
    ...field("heroSubtitle", "Подзаголовок страницы", a.heroSubtitle, true),
    ...field("story", "История компании", a.story, true),
    ...field("warrantyText", "Текст о гарантии", a.warrantyText, true),
    ...field("productionText", "Текст о производстве", a.productionText, true),
    ...(a.sections ?? []).flatMap((s, i) => [
      ...field(`sections.#${s.id}.eyebrow`, `Секция ${i + 1}: надзаголовок`, s.eyebrow),
      ...field(`sections.#${s.id}.title`, `Секция ${i + 1}: заголовок`, s.title),
      ...field(`sections.#${s.id}.text`, `Секция ${i + 1}: текст`, s.text, true),
    ]),
  ];
  const materials: TranslatableField[] = [
    ...field("materialsBlock.eyebrow", "Надзаголовок блока", a.materialsBlock?.eyebrow),
    ...field("materialsBlock.title", "Заголовок блока", a.materialsBlock?.title),
    ...field("materialsBlock.description", "Описание блока", a.materialsBlock?.description, true),
    ...a.materials.flatMap((m, i) => [
      ...field(`materials.#${m.id}.title`, `Карточка ${i + 1}: название`, m.title),
      ...field(`materials.#${m.id}.subtitle`, `Карточка ${i + 1}: подзаголовок`, m.subtitle),
      ...field(`materials.#${m.id}.description`, `Карточка ${i + 1}: описание`, m.description, true),
    ]),
  ];
  const contacts: TranslatableField[] = [
    ...field("workHours", "Режим работы (основной)", a.workHours),
    ...(a.showrooms ?? []).flatMap((r, i) => [
      ...field(`showrooms.#${r.id}.city`, `Шоурум ${i + 1}: город`, r.city),
      ...field(`showrooms.#${r.id}.title`, `Шоурум ${i + 1}: название`, r.title),
      ...field(`showrooms.#${r.id}.address`, `Шоурум ${i + 1}: адрес`, r.address),
      ...field(`showrooms.#${r.id}.workHours`, `Шоурум ${i + 1}: режим работы`, r.workHours),
    ]),
  ];
  const adv = a.advantages;
  const advantages: TranslatableField[] = adv
    ? [
        ...field("advantages.eyebrow", "Надзаголовок", adv.eyebrow),
        ...field("advantages.title", "Заголовок", adv.title),
        ...adv.items.flatMap((it, i) => [
          ...field(`advantages.items.#${it.id}.title`, `Карточка ${i + 1}: заголовок`, it.title),
          ...field(
            `advantages.items.#${it.id}.description`,
            `Карточка ${i + 1}: текст`,
            it.description,
            true
          ),
        ]),
      ]
    : [];
  const cp = a.customPage;
  const customPage: TranslatableField[] = cp
    ? [
        ...field("customPage.eyebrow", "Надзаголовок страницы", cp.eyebrow),
        ...field("customPage.title", "Заголовок страницы", cp.title),
        ...field("customPage.subtitle", "Подзаголовок страницы", cp.subtitle, true),
        ...cp.banners.flatMap((b, i) => [
          ...field(`customPage.banners.#${b.id}.title`, `Баннер ${i + 1}: заголовок`, b.title),
          ...field(`customPage.banners.#${b.id}.subtitle`, `Баннер ${i + 1}: текст`, b.subtitle, true),
          ...field(`customPage.banners.#${b.id}.buttonText`, `Баннер ${i + 1}: кнопка`, b.buttonText),
        ]),
        ...field("customPage.worksEyebrow", "Примеры работ: надзаголовок", cp.worksEyebrow),
        ...field("customPage.worksTitle", "Примеры работ: заголовок", cp.worksTitle),
        ...field("customPage.worksSubtitle", "Примеры работ: описание", cp.worksSubtitle, true),
      ]
    : [];
  if (part === "about") return about;
  if (part === "materials") return materials;
  if (part === "contacts") return contacts;
  if (part === "advantages") return advantages;
  if (part === "customPage") return customPage;
  return [...about, ...materials, ...contacts, ...advantages, ...customPage];
}

/* ---------- Статусы и чистка ---------- */

export function getTranslationStatus(
  f: TranslatableField,
  translations?: Translations
): TranslationStatus {
  const kz = translations?.kz?.[f.path]?.trim();
  if (!kz) return "empty";
  const source = translations?.kzSource?.[f.path];
  return source === undefined || source === f.ru ? "fresh" : "stale";
}

/** Оставляет переводы только для существующих полей — чтобы в базе не копился мусор */
export function pruneTranslations(
  translations: Translations | undefined,
  fields: TranslatableField[],
  keepPaths?: (path: string) => boolean
): Translations | undefined {
  if (!translations) return undefined;
  const allowed = new Set(fields.map((f) => f.path));
  const keep = (path: string) => allowed.has(path) || Boolean(keepPaths?.(path));
  const kz: Record<string, string> = {};
  const kzSource: Record<string, string> = {};
  for (const [path, value] of Object.entries(translations.kz ?? {})) {
    if (keep(path) && value.trim()) {
      kz[path] = value;
      const src = translations.kzSource?.[path];
      if (src !== undefined) kzSource[path] = src;
    }
  }
  // Пустой объект (а не undefined), чтобы удалённые переводы тоже сохранились в базе
  return { kz, kzSource };
}

/* ---------- Подстановка перевода на сайте ---------- */

/**
 * Путь: "name", "specs.0.value" (индекс) или "blocks.#blk-1.text" (#id элемента —
 * перевод не «съезжает», если блоки переставили или добавили новый в середину).
 */
function setPath(target: unknown, path: string, value: string) {
  const parts = path.split(".");
  let node: unknown = target;
  for (let i = 0; i < parts.length - 1; i++) {
    if (!node || typeof node !== "object") return;
    const part = parts[i];
    node =
      part.startsWith("#") && Array.isArray(node)
        ? node.find((item) => (item as { id?: unknown })?.id === part.slice(1))
        : (node as Record<string, unknown>)[part];
  }
  if (node && typeof node === "object") {
    (node as Record<string, unknown>)[parts[parts.length - 1]] = value;
  }
}

function applyKz<T extends { translations?: Translations }>(
  entity: T,
  fields: TranslatableField[]
): T {
  const kz = entity.translations?.kz;
  if (!kz) return entity;
  const fresh = fields.filter((f) => getTranslationStatus(f, entity.translations) === "fresh");
  if (fresh.length === 0) return entity;
  const copy = structuredClone(entity);
  for (const f of fresh) setPath(copy, f.path, kz[f.path]);
  return copy;
}

export function localizeProduct(p: Product, locale: Locale): Product {
  return locale === "kz" ? applyKz(p, productFields(p)) : p;
}

export function localizePost(p: BlogPost, locale: Locale): BlogPost {
  return locale === "kz" ? applyKz(p, postFields(p)) : p;
}

export function localizeSlide(s: HeroSlide, locale: Locale): HeroSlide {
  return locale === "kz" ? applyKz(s, slideFields(s)) : s;
}

export function localizeGalleryItem(g: GalleryItem, locale: Locale): GalleryItem {
  return locale === "kz" ? applyKz(g, galleryFields(g)) : g;
}

export function localizeAbout(a: AboutContent, locale: Locale): AboutContent {
  return locale === "kz" ? applyKz(a, aboutFields(a)) : a;
}

/* ---------- Колонка в базе ---------- */

export function readTranslations(raw: unknown): Translations | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const r = raw as { kz?: unknown; kzSource?: unknown };
  const toRecord = (v: unknown): Record<string, string> =>
    v && typeof v === "object"
      ? Object.fromEntries(
          Object.entries(v as Record<string, unknown>).filter(
            (e): e is [string, string] => typeof e[1] === "string"
          )
        )
      : {};
  const kz = toRecord(r.kz);
  return Object.keys(kz).length > 0 ? { kz, kzSource: toRecord(r.kzSource) } : undefined;
}

/**
 * Колонку translations отправляем, только если переводы трогали в админке:
 * до миграции сохранение записей без перевода продолжает работать.
 */
export function translationsColumn(t?: Translations): { translations?: Translations | null } {
  if (!t) return {};
  return { translations: Object.keys(t.kz ?? {}).length > 0 ? t : null };
}
