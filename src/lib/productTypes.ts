import { CategoryMeta, CategoryTypeGroup, Locale, Product } from "@/lib/types";
import {
  getBedSizeTypes,
  getBedStyle,
  getMattressSegment,
  getSofaType,
} from "@/lib/utils";

/**
 * Типы товаров (подкатегории) внутри категории: «Тип дивана», «Дизайн модели» и т.п.
 * Настраиваются в админке (вкладка «Категории»). Пока у категории их не сохраняли,
 * используются стандартные — те, что были на сайте раньше.
 */
export const DEFAULT_TYPE_GROUPS: Record<string, CategoryTypeGroup[]> = {
  mattresses: [
    {
      id: "segment",
      title: "Коллекция",
      titleKz: "Топтама",
      multiple: false,
      groupInCatalog: true,
      options: [
        { id: "comfort", label: "Comfort", labelKz: "Comfort" },
        { id: "elite", label: "Elite", labelKz: "Elite" },
        { id: "luxe", label: "Luxe", labelKz: "Luxe" },
        { id: "luxe-hotel", label: "Luxe Hotel", labelKz: "Luxe Hotel" },
      ],
    },
  ],
  sofas: [
    {
      id: "sofaType",
      title: "Форма дивана",
      titleKz: "Диван түрі",
      multiple: false,
      groupInCatalog: true,
      options: [
        { id: "straight", label: "Прямые", labelKz: "Тік дивандар" },
        { id: "modular", label: "Модульные", labelKz: "Модульді дивандар" },
        { id: "corner", label: "Угловые", labelKz: "Бұрышты дивандар" },
      ],
    },
  ],
  beds: [
    {
      id: "bedSize",
      title: "Спальное место",
      titleKz: "Ұйықтайтын орын",
      multiple: true,
      groupInCatalog: false,
      options: [
        { id: "single", label: "Односпальные", labelKz: "Бір орындық" },
        { id: "semi", label: "Полуторные", labelKz: "Бір жарым орындық" },
        { id: "double", label: "Двуспальные", labelKz: "Екі орындық" },
      ],
    },
    {
      id: "bedStyle",
      title: "Дизайн модели",
      titleKz: "Үлгі дизайны",
      multiple: false,
      groupInCatalog: true,
      options: [
        { id: "puffy", label: "Дутые модели", labelKz: "Үлпілдек үлгілер" },
        { id: "designer", label: "Дизайнерские сложные", labelKz: "Дизайнерлік күрделі" },
        { id: "classic", label: "Классические", labelKz: "Классикалық" },
      ],
    },
  ],
};

export function getTypeGroups(category?: CategoryMeta): CategoryTypeGroup[] {
  if (!category) return [];
  if (Array.isArray(category.typeGroups)) return category.typeGroups.map(upgradeLegacyGroup);
  return structuredClone(DEFAULT_TYPE_GROUPS[category.id] ?? []);
}

/** Прежние русские названия коллекций матрасов → новые английские */
const LEGACY_SEGMENT_LABELS: Record<string, string> = {
  Комфорт: "Comfort",
  Элитный: "Elite",
  Люкс: "Luxe",
};

/**
 * Если типы матрасов уже сохранены в базе со старым названием «Сегмент»
 * (админ их не переименовывал) — показываем как «Коллекция» с английскими
 * названиями и пустой Luxe Hotel. Изменённые админом группы не трогаем.
 */
function upgradeLegacyGroup(group: CategoryTypeGroup): CategoryTypeGroup {
  if (group.id !== "segment" || group.title !== "Сегмент") return group;
  const options = group.options.map((o) => {
    const label = LEGACY_SEGMENT_LABELS[o.label];
    return label ? { ...o, label, labelKz: label } : o;
  });
  if (!options.some((o) => o.id === "luxe-hotel")) {
    options.push({ id: "luxe-hotel", label: "Luxe Hotel", labelKz: "Luxe Hotel" });
  }
  return { ...group, title: "Коллекция", titleKz: "Топтама", options };
}

/** Старые поля товара (до настраиваемых типов) — чтобы ничего не потерялось */
const LEGACY_VALUES: Record<string, (p: Product) => string[]> = {
  segment: (p) => [getMattressSegment(p)].filter((v): v is NonNullable<typeof v> => Boolean(v)),
  sofaType: (p) => [getSofaType(p)].filter((v): v is NonNullable<typeof v> => Boolean(v)),
  bedStyle: (p) => [getBedStyle(p)].filter((v): v is NonNullable<typeof v> => Boolean(v)),
  bedSize: (p) => getBedSizeTypes(p),
};

/** Выбранные у товара варианты типа (id вариантов) */
export function getProductTypeValues(product: Product, group: CategoryTypeGroup): string[] {
  const own = product.attributes?.[group.id];
  const values = own ?? LEGACY_VALUES[group.id]?.(product) ?? [];
  const known = new Set(group.options.map((o) => o.id));
  return values.filter((v) => known.has(v));
}

export function typeLabel(
  item: { label?: string; labelKz?: string; title?: string; titleKz?: string },
  locale: Locale
): string {
  const ru = item.label ?? item.title ?? "";
  const kz = item.labelKz ?? item.titleKz ?? "";
  return locale === "kz" && kz.trim() ? kz : ru;
}

export function makeTypeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}
