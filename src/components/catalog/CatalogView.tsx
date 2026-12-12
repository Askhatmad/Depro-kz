"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft, RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import { ProductCard } from "@/components/catalog/ProductCard";
import { BestsellersCarousel } from "@/components/home/BestsellersCarousel";
import { CategoryCarousel } from "@/components/home/CategoryCarousel";
import { translateProductName, useLanguage } from "@/lib/i18n";

import { getProductTypeValues, getTypeGroups, typeLabel } from "@/lib/productTypes";
import { CategoryId, Locale, Product } from "@/lib/types";
import { useCategories, useProducts, useSiteProducts } from "@/lib/useStoreData";
import {
  getCategoryDescription,
  getCategoryMeta,
  getCategoryName,
  getPromoProducts,
} from "@/lib/utils";

interface CatalogViewProps {
  initialCategory?: CategoryId | "all";
}

type SortOption = "default" | "price_asc" | "price_desc" | "bestsellers";

interface FilterDef {
  id: string;
  labelRu: string;
  labelKz: string;
  match: (haystack: string) => boolean;
}

const FIRMNESS_FILTERS: FilterDef[] = [
  {
    id: "soft",
    labelRu: "Мягкая",
    labelKz: "Жұмсақ",
    match: (h) => /мягк/i.test(h),
  },
  {
    id: "medium",
    labelRu: "Средняя",
    labelKz: "Орташа",
    match: (h) => /\bсредняя\b/i.test(h),
  },
  {
    id: "above_medium",
    labelRu: "Выше средней",
    labelKz: "Орташадан жоғары",
    match: (h) => /выше средней/i.test(h),
  },
  {
    id: "hard",
    labelRu: "Жёсткая",
    labelKz: "Қатты",
    match: (h) => /жёстк|жестк/i.test(h),
  },
];

const MATERIAL_FILTERS: FilterDef[] = [
  {
    id: "coconut",
    labelRu: "Кокосовая койра",
    labelKz: "Кокос койрасы",
    match: (h) => /кокос/i.test(h),
  },
  {
    id: "latex",
    labelRu: "Натуральный латекс",
    labelKz: "Табиғи латекс",
    match: (h) => /латекс/i.test(h),
  },
  {
    id: "memory",
    labelRu: "Memory Foam",
    labelKz: "Memory Foam",
    match: (h) => /memory\s*foam/i.test(h),
  },
  {
    id: "foam",
    labelRu: "Orto / Terra Foam",
    labelKz: "Orto / Terra Foam",
    match: (h) => /orto\s*foam|terra\s*foam|ппу/i.test(h),
  },
  {
    id: "timber",
    labelRu: "Брус и фанера / массив",
    labelKz: "Брус және фанер / массив",
    match: (h) => /брус|фанер|массив|дуб|сосн/i.test(h),
  },
  {
    id: "velour",
    labelRu: "Велюр / микровелюр",
    labelKz: "Велюр / микровелюр",
    match: (h) => /велюр/i.test(h),
  },
  {
    id: "boucle",
    labelRu: "Букле",
    labelKz: "Букле",
    match: (h) => /букле/i.test(h),
  },
  {
    id: "matting",
    labelRu: "Рогожка",
    labelKz: "Рогожка",
    match: (h) => /рогожк/i.test(h),
  },
  {
    id: "viscose",
    labelRu: "Вискоза / трикотаж",
    labelKz: "Вискоза / трикотаж",
    match: (h) => /вискоз|трикотаж|жаккард|сатин/i.test(h),
  },
];

const TECH_FILTERS: FilterDef[] = [
  {
    id: "pocket",
    labelRu: "Pocket Spring (512)",
    labelKz: "Pocket Spring (512)",
    match: (h) => /pocket\s*spring/i.test(h),
  },
  {
    id: "multi_pocket",
    labelRu: "Multi Pocket (1024)",
    labelKz: "Multi Pocket (1024)",
    match: (h) => /multi\s*pocket/i.test(h),
  },
  {
    id: "micro_pocket",
    labelRu: "Micro Pocket (2000)",
    labelKz: "Micro Pocket (2000)",
    match: (h) => /micro\s*pocket/i.test(h),
  },
  {
    id: "springless",
    labelRu: "Беспружинный",
    labelKz: "Серіппесіз",
    match: (h) => /беспружин/i.test(h),
  },
  {
    id: "eurotop",
    labelRu: "EuroTop",
    labelKz: "EuroTop",
    match: (h) => /eurotop/i.test(h),
  },
  {
    id: "dual_zone",
    labelRu: "2 зоны жёсткости",
    labelKz: "2 қаттылық аймағы",
    match: (h) => /2\s*зон/i.test(h),
  },
  {
    id: "lift_storage",
    labelRu: "Подъёмный механизм / короб",
    labelKz: "Көтергіш механизм / жәшік",
    match: (h) => /подъёмн|газлифт|короб|бельевым\s*ящиком/i.test(h),
  },
  {
    id: "robot_legs",
    labelRu: "Высокие опоры",
    labelKz: "Биік тіректер",
    match: (h) => /робот-пылесос|опоры/i.test(h),
  },
  {
    id: "transformer",
    labelRu: "Раскладной механизм",
    labelKz: "Жайылатын механизм",
    match: (h) => /тик-так|пантограф|дельфин/i.test(h),
  },
];

function getProductHaystack(product: Product): string {
  const specsStr = product.specs.map((s) => `${s.key} ${s.value}`).join(" ");
  return `${product.name} ${product.description} ${specsStr}`.toLowerCase();
}

function getFirmnessHaystack(product: Product): string {
  const spec = product.specs.find((s) =>
    /жёстк|жестк/i.test(s.key)
  );
  return (spec?.value ?? "").toLowerCase();
}

function toggleInList(list: string[], id: string): string[] {
  return list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
}

function labelFor(def: { labelRu: string; labelKz: string }, locale: Locale) {
  return locale === "kz" ? def.labelKz : def.labelRu;
}

export function CatalogView({ initialCategory = "all" }: CatalogViewProps) {
  const { locale, t } = useLanguage();
  // Фильтры ищут русские слова в описании и характеристиках, поэтому фильтруем
  // исходные (русские) данные, а на экран выводим версию на языке сайта
  const [products] = useProducts();
  const [siteProducts] = useSiteProducts();
  const siteById = useMemo(
    () => new Map(siteProducts.map((p) => [p.id, p])),
    [siteProducts]
  );

  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("default");
  const [filtersOpen, setFiltersOpen] = useState(initialCategory !== "all");

  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);

  // Фильтры по типам категории: { группа: выбранный вариант }
  const [typeFilters, setTypeFilters] = useState<Record<string, string>>({});

  const [selectedFirmness, setSelectedFirmness] = useState<string[]>([]);
  const [selectedMaterials, setSelectedMaterials] = useState<string[]>([]);
  const [selectedTechs, setSelectedTechs] = useState<string[]>([]);

  const [categories] = useCategories();
  const activeMeta =
    initialCategory !== "all"
      ? getCategoryMeta(initialCategory, categories)
      : undefined;
  const typeGroups = useMemo(() => getTypeGroups(activeMeta), [activeMeta]);
  // Разделы каталога — по типу с галочкой «делить на разделы», если по нему не фильтруют
  const sectionGroup = typeGroups.find((g) => g.groupInCatalog);
  const activeTypeFilters = typeGroups.filter((g) => typeFilters[g.id]);
  // Пустые варианты (например, новая коллекция без товаров) в фильтрах не показываем
  const usedTypeOptions = useMemo(() => {
    const used = new Set<string>();
    for (const g of typeGroups) {
      for (const p of products) {
        if (p.category !== initialCategory) continue;
        for (const v of getProductTypeValues(p, g)) used.add(`${g.id}:${v}`);
      }
    }
    return used;
  }, [typeGroups, products, initialCategory]);

  const categoryProducts = useMemo(() => {
    return initialCategory === "all"
      ? products
      : products.filter((p) => p.category === initialCategory);
  }, [products, initialCategory]);

  const availableMaterials = useMemo(() => {
    const haystacks = categoryProducts.map(getProductHaystack);
    return MATERIAL_FILTERS.filter((f) =>
      haystacks.some((h) => f.match(h))
    );
  }, [categoryProducts]);

  const availableTechs = useMemo(() => {
    const haystacks = categoryProducts.map(getProductHaystack);
    return TECH_FILTERS.filter((f) => haystacks.some((h) => f.match(h)));
  }, [categoryProducts]);

  const availableFirmness = useMemo(() => {
    if (initialCategory !== "all" && initialCategory !== "mattresses") {
      return [];
    }
    const haystacks = categoryProducts.map(getFirmnessHaystack);
    return FIRMNESS_FILTERS.filter((f) => haystacks.some((h) => f.match(h)));
  }, [categoryProducts, initialCategory]);

  const activeFilterCount =
    (minPrice.trim() ? 1 : 0) +
    (maxPrice.trim() ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    activeTypeFilters.length +
    selectedFirmness.length +
    selectedMaterials.length +
    selectedTechs.length;

  const hasAnyFilterOrSearch =
    activeFilterCount > 0 || search.trim().length > 0 || sortBy !== "default";

  const resetAllFilters = () => {
    setSearch("");
    setSortBy("default");
    setMinPrice("");
    setMaxPrice("");
    setInStockOnly(false);
    setTypeFilters({});
    setSelectedFirmness([]);
    setSelectedMaterials([]);
    setSelectedTechs([]);
  };

  const filteredRaw = useMemo(() => {
    const q = search.trim().toLowerCase();
    const min = minPrice.trim() ? Number(minPrice) : null;
    const max = maxPrice.trim() ? Number(maxPrice) : null;

    const list = categoryProducts.filter((p) => {
      if (inStockOnly && !p.inStock) return false;
      if (min !== null && !Number.isNaN(min) && p.price < min) return false;
      if (max !== null && !Number.isNaN(max) && p.price > max) return false;

      for (const g of activeTypeFilters) {
        if (!getProductTypeValues(p, g).includes(typeFilters[g.id])) return false;
      }

      if (selectedFirmness.length > 0) {
        const fh = getFirmnessHaystack(p);
        const ok = selectedFirmness.some((id) =>
          FIRMNESS_FILTERS.find((f) => f.id === id)?.match(fh)
        );
        if (!ok) return false;
      }

      const hay = getProductHaystack(p);

      if (selectedMaterials.length > 0) {
        const ok = selectedMaterials.some((id) =>
          MATERIAL_FILTERS.find((f) => f.id === id)?.match(hay)
        );
        if (!ok) return false;
      }

      if (selectedTechs.length > 0) {
        const ok = selectedTechs.some((id) =>
          TECH_FILTERS.find((f) => f.id === id)?.match(hay)
        );
        if (!ok) return false;
      }

      if (!q) return true;
      const kzName = translateProductName(p.name, "kz").toLowerCase();
      const local = siteById.get(p.id);
      return (
        p.name.toLowerCase().includes(q) ||
        kzName.includes(q) ||
        Boolean(local && local !== p && local.name.toLowerCase().includes(q)) ||
        Boolean(local && local !== p && local.description.toLowerCase().includes(q)) ||
        p.description.toLowerCase().includes(q) ||
        p.specs.some(
          (s) =>
            s.key.toLowerCase().includes(q) || s.value.toLowerCase().includes(q)
        )
      );
    });

    if (sortBy === "price_asc") {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === "price_desc") {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sortBy === "bestsellers") {
      return [...list].sort(
        (a, b) => Number(b.isBestseller) - Number(a.isBestseller)
      );
    }
    return list;
  }, [
    categoryProducts,
    inStockOnly,
    minPrice,
    maxPrice,
    activeTypeFilters,
    typeFilters,
    selectedFirmness,
    selectedMaterials,
    selectedTechs,
    search,
    sortBy,
    siteById,
  ]);

  const filteredProducts = useMemo(
    () => filteredRaw.map((p) => siteById.get(p.id) ?? p),
    [filteredRaw, siteById]
  );

  const bestsellers = useMemo(
    () => filteredProducts.filter((p) => p.isBestseller),
    [filteredProducts]
  );

  const promoProducts = useMemo(() => getPromoProducts(filteredProducts), [filteredProducts]);

  const renderGrid = (items: Product[]) => (
    <div className="grid grid-cols-2 gap-3.5 md:grid-cols-3 md:gap-4 lg:grid-cols-4 xl:grid-cols-5">
      {items.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 md:px-8 md:py-14">
      <div className="mb-8 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="eyebrow">{t("Коллекция DEPRO HOME", "DEPRO HOME топтамасы")}</p>
          {initialCategory !== "all" && (
            <Link
              href="/catalog"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-secondary hover:text-ink transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{t("Все категории", "Барлық санаттар")}</span>
            </Link>
          )}
        </div>

        <h1 className="h1-editorial">
          {activeMeta
            ? getCategoryName(activeMeta.id, locale)
            : t("Каталог мебели и матрасов", "Жиһаз және матрастар каталогы")}
        </h1>
        <p className="max-w-2xl text-base text-ink-secondary">
          {activeMeta
            ? getCategoryDescription(activeMeta, locale)
            : t(
                "Ортопедические матрасы, кровати на каркасе из натурального бруса и фанеры, а также мебель для спальни и гостиной.",
                "Ортопедиялық матрастар, табиғи брус пен фанер қаңқалы кереуеттер, сондай-ақ жатын және қонақ бөлмеге арналған жиһаз."
              )}
        </p>
      </div>

      {/* Горизонтальная карусель категорий, как на главной странице */}
      <div className="mb-8">
        <CategoryCarousel activeCategory={initialCategory} />
      </div>

      {/* Типы активной категории (коллекции матрасов, типы диванов, размеры и дизайн кроватей) */}
      {typeGroups.length > 0 && (
        <div className="mb-5 space-y-2.5">
          {typeGroups.map((g) => {
            const options = g.options.filter(
              (o) => usedTypeOptions.has(`${g.id}:${o.id}`) || typeFilters[g.id] === o.id
            );
            if (options.length === 0) return null;
            const selected = typeFilters[g.id] ?? "";
            const chip = (active: boolean) =>
              `h-9 rounded-full border px-3.5 text-xs font-semibold transition-colors sm:px-4 sm:text-sm ${
                active
                  ? "border-primary bg-primary text-white"
                  : "border-border bg-surface text-ink hover:border-ink"
              }`;
            return (
              <div key={g.id} className="flex flex-wrap items-center gap-2">
                <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                  {typeLabel(g, locale)}:
                </span>
                <button
                  type="button"
                  onClick={() => setTypeFilters((prev) => ({ ...prev, [g.id]: "" }))}
                  className={chip(!selected)}
                >
                  {t("Все", "Барлығы")}
                </button>
                {options.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() =>
                      setTypeFilters((prev) => ({
                        ...prev,
                        [g.id]: prev[g.id] === o.id ? "" : o.id,
                      }))
                    }
                    className={chip(selected === o.id)}
                  >
                    {typeLabel(o, locale)}
                  </button>
                ))}
              </div>
            );
          })}
        </div>
      )}

      {/* Панель поиска, сортировки и кнопка фильтров */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-secondary" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t(
              "Поиск по модели, жёсткости, материалу...",
              "Үлгі, қаттылық, материал бойынша іздеу..."
            )}
            className="h-11 w-full rounded-xl border border-border bg-surface pl-10 pr-4 text-sm text-ink outline-none focus:border-ink"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setFiltersOpen((prev) => !prev)}
            className={`inline-flex h-11 items-center gap-2 rounded-xl border px-4 text-sm font-semibold transition-colors ${
              filtersOpen || activeFilterCount > 0
                ? "border-primary bg-primary text-white"
                : "border-border bg-surface text-ink hover:border-ink"
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span>{t("Фильтры", "Сүзгілер")}</span>
            {activeFilterCount > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1.5 text-[11px] font-bold text-primary tabular-nums">
                {activeFilterCount}
              </span>
            )}
          </button>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            aria-label={t("Сортировка", "Сұрыптау")}
            className="h-11 rounded-xl border border-border bg-surface px-3.5 text-sm font-medium text-ink outline-none focus:border-ink"
          >
            <option value="default">{t("По умолчанию", "Әдепкі бойынша")}</option>
            <option value="bestsellers">
              {t("Сначала хиты продаж", "Алдымен хит тауарлар")}
            </option>
            <option value="price_asc">
              {t("Сначала дешевле", "Алдымен арзаны")}
            </option>
            <option value="price_desc">
              {t("Сначала дороже", "Алдымен қымбаты")}
            </option>
          </select>

          {hasAnyFilterOrSearch && (
            <button
              type="button"
              onClick={resetAllFilters}
              className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 text-xs font-semibold text-ink-secondary hover:border-ink hover:text-ink"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t("Сбросить", "Тазалау")}</span>
            </button>
          )}
        </div>
      </div>

      {/* Развёрнутая панель фильтров */}
      {filtersOpen && (
        <div className="mb-8 space-y-5 rounded-2xl border border-border bg-surface p-4 sm:p-6">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <p className="text-sm font-semibold text-ink">
              {t(
                `Найдено моделей: ${filteredProducts.length}`,
                `Табылған үлгілер: ${filteredProducts.length}`
              )}
            </p>
            <button
              type="button"
              onClick={() => setFiltersOpen(false)}
              aria-label={t("Скрыть фильтры", "Сүзгілерді жасыру")}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-secondary hover:bg-muted hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {/* Цена */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                {t("Цена (₸)", "Бағасы (₸)")}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min={0}
                  step={5000}
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  placeholder={t("От, ₸", "Бастап, ₸")}
                  className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm text-ink outline-none focus:border-ink tabular-nums"
                />
                <input
                  type="number"
                  min={0}
                  step={5000}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  placeholder={t("До, ₸", "Дейін, ₸")}
                  className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm text-ink outline-none focus:border-ink tabular-nums"
                />
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 pt-1 text-xs font-medium text-ink">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="h-4 w-4 accent-primary"
                />
                <span>{t("Только в наличии", "Тек қоймада бар")}</span>
              </label>
            </div>

            {/* Жёсткость */}
            {availableFirmness.length > 0 && (
              <div className="space-y-2">
                <span className="block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                  {t("Жёсткость", "Қаттылығы")}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {availableFirmness.map((f) => {
                    const active = selectedFirmness.includes(f.id);
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() =>
                          setSelectedFirmness((prev) =>
                            toggleInList(prev, f.id)
                          )
                        }
                        className={`h-8 rounded-full border px-3 text-xs font-medium transition-colors ${
                          active
                            ? "border-primary bg-primary text-white"
                            : "border-border bg-background text-ink hover:border-ink"
                        }`}
                      >
                        {labelFor(f, locale)}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Технологии и конструкция */}
            {availableTechs.length > 0 && (
              <div className="space-y-2">
                <span className="block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                  {t("Технологии и конструкция", "Технология және құрылым")}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {availableTechs.map((tech) => {
                    const active = selectedTechs.includes(tech.id);
                    return (
                      <button
                        key={tech.id}
                        type="button"
                        onClick={() =>
                          setSelectedTechs((prev) =>
                            toggleInList(prev, tech.id)
                          )
                        }
                        className={`h-8 rounded-full border px-3 text-xs font-medium transition-colors ${
                          active
                            ? "border-primary bg-primary text-white"
                            : "border-border bg-background text-ink hover:border-ink"
                        }`}
                      >
                        {labelFor(tech, locale)}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Материалы */}
          {availableMaterials.length > 0 && (
            <div className="space-y-2 border-t border-border pt-4">
              <span className="block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                {t("Материалы и наполнители", "Материалдар мен толтырғыштар")}
              </span>
              <div className="flex flex-wrap gap-1.5">
                {availableMaterials.map((mat) => {
                  const active = selectedMaterials.includes(mat.id);
                  return (
                    <button
                      key={mat.id}
                      type="button"
                      onClick={() =>
                        setSelectedMaterials((prev) =>
                          toggleInList(prev, mat.id)
                        )
                      }
                      className={`h-8 rounded-full border px-3 text-xs font-medium transition-colors ${
                        active
                          ? "border-primary bg-primary text-white"
                          : "border-border bg-background text-ink hover:border-ink"
                      }`}
                    >
                      {labelFor(mat, locale)}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Результаты */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-10 text-center space-y-3">
          <p className="text-lg font-medium text-ink">
            {t(
              "По заданным фильтрам ничего не найдено",
              "Таңдалған сүзгілер бойынша ештеңе табылмады"
            )}
          </p>
          <p className="text-sm text-ink-secondary">
            {t(
              "Попробуйте смягчить параметры цены или сбросить выбранные фильтры.",
              "Баға аралығын өзгертіп көріңіз немесе сүзгілерді тазалаңыз."
            )}
          </p>
          {hasAnyFilterOrSearch && (
            <button
              type="button"
              onClick={resetAllFilters}
              className="mt-2 inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-white hover:bg-primary-hover"
            >
              <RotateCcw className="h-4 w-4" />
              <span>{t("Сбросить фильтры", "Сүзгілерді тазалау")}</span>
            </button>
          )}
        </div>
      ) : initialCategory === "all" ? (
        <div className="space-y-14 md:space-y-20">
          {!hasAnyFilterOrSearch && bestsellers.length > 0 && (
            <section className="space-y-6">
              <div className="flex items-baseline justify-between border-b border-border pb-3">
                <div>
                  <p className="eyebrow">{t("Лидеры спроса", "Сұраныс көшбасшылары")}</p>
                  <h2 className="h2-editorial mt-1">
                    {t("Хиты продаж", "Сату көшбасшылары")}
                  </h2>
                </div>
                <span className="text-sm text-ink-secondary tabular-nums">
                  {bestsellers.length} {t("мод.", "үлгі")}
                </span>
              </div>
              <BestsellersCarousel products={bestsellers} />
            </section>
          )}

          {!hasAnyFilterOrSearch && promoProducts.length > 0 && (
            <section className="space-y-6">
              <div className="flex items-baseline justify-between border-b border-border pb-3">
                <div>
                  <h2 className="h2-editorial">
                    {t("Акции и распродажа", "Акциялар мен жеңілдіктер")}
                  </h2>
                  <p className="mt-1 text-sm text-ink-secondary">
                    {t(
                      "Выгодные предложения и товары со скидкой",
                      "Тиімді ұсыныстар мен жеңілдікпен тауарлар"
                    )}
                  </p>
                </div>
                <span className="text-sm text-ink-secondary tabular-nums">
                  {promoProducts.length} {t("мод.", "үлгі")}
                </span>
              </div>
              <BestsellersCarousel
                products={promoProducts}
                ariaLabel={t("Акции и распродажа", "Акциялар мен жеңілдіктер")}
              />
            </section>
          )}

          {categories.map((cat) => {
            const catProducts = filteredProducts.filter(
              (p) => p.category === cat.id
            );
            if (catProducts.length === 0) return null;
            return (
              <section key={cat.id} className="space-y-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
                  <div>
                    <h2 className="h2-editorial">
                      {getCategoryName(cat.id, locale)}
                    </h2>
                  </div>
                  <Link
                    href={`/catalog/${cat.id}`}
                    className="text-sm font-medium text-ink-secondary hover:text-ink transition-colors tabular-nums"
                  >
                    {t("Открыть раздел", "Бөлімді ашу")} ({catProducts.length}) →
                  </Link>
                </div>
                {renderGrid(catProducts)}
              </section>
            );
          })}
        </div>
      ) : sectionGroup && !typeFilters[sectionGroup.id] && sortBy === "default" ? (
        <div className="space-y-12 md:space-y-16">
          {[
            ...sectionGroup.options.map((o) => ({
              key: o.id,
              title: typeLabel(o, locale),
              items: filteredProducts.filter((p) =>
                getProductTypeValues(p, sectionGroup).includes(o.id)
              ),
            })),
            {
              key: "__other",
              title: t("Другие модели", "Басқа үлгілер"),
              items: filteredProducts.filter(
                (p) => getProductTypeValues(p, sectionGroup).length === 0
              ),
            },
          ].map((section) =>
            section.items.length === 0 ? null : (
              <section key={section.key} className="space-y-5">
                <div className="flex items-baseline justify-between border-b border-border pb-3">
                  <h2 className="h2-editorial">{section.title}</h2>
                  <span className="text-sm text-ink-secondary tabular-nums">
                    {section.items.length} {t("мод.", "үлгі")}
                  </span>
                </div>
                {renderGrid(section.items)}
              </section>
            )
          )}
        </div>
      ) : (
        renderGrid(filteredProducts)
      )}
    </div>
  );
}
