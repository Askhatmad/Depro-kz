"use client";

import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useSyncExternalStore,
} from "react";
import { getStoredLocale, setStoredLocale, STORE_EVENT } from "./store";
import { Locale } from "./types";

interface LanguageContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  t: (ru: string, kz: string) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  locale: "ru",
  setLocale: () => {},
  t: (ru) => ru,
});

function subscribeLocale(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => cb();
  window.addEventListener(STORE_EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(STORE_EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

const getServerLocale = (): Locale => "ru";

export function LanguageProvider({ children }: { children: ReactNode }) {
  const locale = useSyncExternalStore(
    subscribeLocale,
    getStoredLocale,
    getServerLocale
  );

  useEffect(() => {
    document.documentElement.lang = locale === "kz" ? "kk" : "ru";
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setStoredLocale(next);
  }, []);

  const t = useCallback(
    (ru: string, kz: string) => (locale === "kz" ? kz : ru),
    [locale]
  );

  return (
    <LanguageContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}

const SPEC_KEY_KZ: Record<string, string> = {
  Высота: "Биіктігі",
  Нагрузка: "Жүктемесі",
  "Макс. нагрузка": "Макс. жүктеме",
  Жёсткость: "Қаттылығы",
  Жесткость: "Қаттылығы",
  Пружины: "Серіппелері",
  "Пружинный блок": "Серіппе блогы",
  Основа: "Негізі",
  "Спальное место": "Ұйықтайтын орын",
  Каркас: "Қаңқасы",
  Крепления: "Бекіткіштері",
  Обивка: "Қаптамасы",
  "Опция хранения": "Сақтау жәшігі",
  "Опоры на выбор": "Тіректері",
  Габариты: "Өлшемдері",
  Механизм: "Механизмі",
  Наполнитель: "Толтырғышы",
  Наполнители: "Толтырғыштары",
  "Чехол и бурлет": "Қап пен бурлет",
  Чехол: "Қабы",
  "Состав слоёв": "Қабат құрамы",
  Гарантия: "Кепілдік",
  Тип: "Түрі",
  Периметр: "Периметрі",
  "Зона 1 / Зона 2": "1-аймақ / 2-аймақ",
  Опоры: "Тіректері",
  Основание: "Негізі",
  "Каркас и ноги": "Қаңқасы мен аяқтары",
  "Размеры / Варианты": "Өлшемдері / Нұсқалары",
  Материал: "Материалы",
  Комплектация: "Жиынтығы",
  Уход: "Күтімі",
};

export function translateSpecKey(key: string, locale: Locale): string {
  if (locale === "ru") return key;
  return SPEC_KEY_KZ[key] ?? key;
}

export function translateSpecValue(value: string, locale: Locale): string {
  if (locale === "ru") return value;
  return value
    .replace(/До\s+(\d+)\s+кг\s*\/\s*место/gi, "$1 кг дейін / орын")
    .replace(/До\s+(\d+)\s+кг\s+на\s+спальное\s+место/gi, "1 орынға $1 кг дейін")
    .replace(/Мягкая/g, "Жұмсақ")
    .replace(/Выше средней/g, "Орташадан жоғары")
    .replace(/Средняя/g, "Орташа")
    .replace(/Жёсткая|Жесткая/g, "Қатты")
    .replace(/односторонний EuroTop/g, "біржақты EuroTop")
    .replace(/формат EuroTop/g, "EuroTop форматы")
    .replace(/2 зоны:/g, "2 аймақ:")
    .replace(/Беспружинный монолит/g, "Серіппесіз монолит")
    .replace(/Усиленный еврокаркас/g, "Күшейтілген еуроқаңқа")
    .replace(/Усиленный/g, "Күшейтілген")
    .replace(/Двусторонний с разной жёсткостью/g, "Әртүрлі қаттылықтағы екі жақты")
    .replace(/Двусторонний с одинаковой жёсткостью/g, "Бірдей қаттылықтағы екі жақты")
    .replace(/на 1 место/g, "1 орынға")
    .replace(/пружин/g, "серіппе")
    .replace(/высота/g, "биіктігі")
    .replace(/с двух сторон/g, "екі жағынан")
    .replace(/кокосовая койра|кокос/gi, "кокос койрасы")
    .replace(/Натуральный латекс|Латекс/g, "Табиғи латекс")
    .replace(/Натуральный брус и берёзовая фанера высшего сорта \(без ДСП\)/g, "Жоғары сұрыпты табиғи брус және қайың фанері (ДСП-сыз)")
    .replace(/Жёсткая силовая болтовая стяжка без скрипов/g, "Сықырламайтын берік болтты біріктіру")
    .replace(/Подъёмный механизм на газлифтах с коробом/g, "Газлифтті көтергіш механизм және жәшік")
    .replace(/(\d+)\s+года?/g, "$1 жыл")
    .replace(/(\d+)\s+лет/g, "$1 жыл");
}

export function translateProductName(name: string, locale: Locale): string {
  if (locale === "ru") return name;
  return name
    .replace(/^Матрас\s+/i, "Матрас ")
    .replace(/^Кровать\s+/i, "Кереует ")
    .replace(/^Диван прямой\s+/i, "Тік диван ")
    .replace(/^Модульный диван\s+/i, "Модульді диван ")
    .replace(/^Угловой диван\s+/i, "Бұрышты диван ")
    .replace(/^Диван\s+/i, "Диван ")
    .replace(/^Кресло для отдыха\s+/i, "Демалыс креслосы ")
    .replace(/^Лаунж-кресло\s+/i, "Лаунж-кресло ")
    .replace(/^Кресло\s+/i, "Кресло ");
}
