import {
  Award,
  Clock,
  Factory,
  Heart,
  Leaf,
  type LucideIcon,
  Ruler,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";
import { aboutFields } from "@/lib/translations";
import {
  AboutContent,
  AdvantageIcon,
  AdvantagesBlock,
  CustomPageContent,
  Locale,
  Translations,
} from "@/lib/types";

/* ---------- «Почему DEPRO HOME» ---------- */

export const ADVANTAGE_ICONS: Record<AdvantageIcon, { label: string; Icon: LucideIcon }> = {
  factory: { label: "Фабрика", Icon: Factory },
  clock: { label: "Часы / сроки", Icon: Clock },
  truck: { label: "Доставка", Icon: Truck },
  shield: { label: "Гарантия", Icon: ShieldCheck },
  ruler: { label: "Размеры", Icon: Ruler },
  award: { label: "Качество", Icon: Award },
  leaf: { label: "Натуральные материалы", Icon: Leaf },
  sparkles: { label: "Дизайн", Icon: Sparkles },
  heart: { label: "Забота", Icon: Heart },
  star: { label: "Звезда", Icon: Star },
};

export function isAdvantageIcon(v: unknown): v is AdvantageIcon {
  return typeof v === "string" && v in ADVANTAGE_ICONS;
}

const ADVANTAGES_RU: AdvantagesBlock = {
  eyebrow: "Почему DEPRO HOME",
  title: "Собственный стандарт тишины и качества",
  items: [
    {
      id: "adv-factory",
      icon: "factory",
      title: "Производство СТ-KZ в Алматы",
      description:
        "Полный цикл без посредников: от навивки независимых пружин до каркасов кроватей из натурального бруса и берёзовой фанеры.",
    },
    {
      id: "adv-24h",
      icon: "clock",
      title: "Любые размеры за 24 часа",
      description:
        "Изготовим матрас по индивидуальным меркам вашей кровати за одни сутки с сохранением полной заводской гарантии.",
    },
    {
      id: "adv-delivery",
      icon: "truck",
      title: "Бесплатная доставка и сборка",
      description:
        "По Алматы — доставка и профессиональная сборка кроватей бесплатно. Бережная логистика по всему Казахстану.",
    },
    {
      id: "adv-warranty",
      icon: "shield",
      title: "Гарантия до 10 лет и хранение",
      description:
        "Честная гарантия производителя. Если ремонт ещё не окончен — бесплатно сохраним ваш заказ на нашем складе.",
    },
  ],
};

const ADVANTAGES_KZ: AdvantagesBlock = {
  eyebrow: "Неліктен DEPRO HOME",
  title: "Тыныштық пен сапаның меншікті стандарты",
  items: [
    {
      id: "adv-factory",
      icon: "factory",
      title: "Алматыдағы СТ-KZ өндірісі",
      description:
        "Делдалсыз толық цикл: тәуелсіз серіппелерді ораудан бастап, табиғи брус пен қайың фанерінен кереует қаңқасын жасауға дейін.",
    },
    {
      id: "adv-24h",
      icon: "clock",
      title: "Кез келген өлшем 24 сағатта",
      description:
        "Кереуетіңіздің жеке өлшемдері бойынша толық зауыттық кепілдікті сақтай отырып, бір тәулік ішінде матрас жасап береміз.",
    },
    {
      id: "adv-delivery",
      icon: "truck",
      title: "Тегін жеткізу және жинау",
      description:
        "Алматы бойынша жеткізу және кереуеттерді кәсіби жинау тегін. Бүкіл Қазақстан бойынша ұқыпты жеткізу.",
    },
    {
      id: "adv-warranty",
      icon: "shield",
      title: "10 жылға дейін кепілдік және сақтау",
      description:
        "Өндірушінің адал кепілдігі. Егер жөндеу әлі аяқталмаса — тапсырысыңызды қоймамызда тегін сақтаймыз.",
    },
  ],
};

/** Блок для сайта: из админки, а пока его не сохраняли — стандартный текст */
export function getAdvantages(about: AboutContent, locale: Locale): AdvantagesBlock {
  if (about.advantages && Array.isArray(about.advantages.items)) {
    return {
      ...about.advantages,
      items: about.advantages.items.map((it) => ({
        ...it,
        icon: isAdvantageIcon(it.icon) ? it.icon : "star",
      })),
    };
  }
  return structuredClone(locale === "kz" ? ADVANTAGES_KZ : ADVANTAGES_RU);
}

/* ---------- Страница «Мебель на заказ» ---------- */

const CUSTOM_PAGE_RU: CustomPageContent = {
  eyebrow: "Индивидуальное производство",
  title: "Мебель на заказ",
  subtitle:
    "Кухни, шкафы, гардеробные, кровати и другая мебель по вашим размерам. Собственная фабрика в Алматы, заводская гарантия и доставка по всему Казахстану.",
  banners: [
    {
      id: "cp-banner-1",
      image: "/hero/slide-2.jpg",
      title: "Мебель точно по размерам вашего дома",
      subtitle:
        "Проектируем и изготавливаем на собственной фабрике в Алматы. Ответьте на несколько вопросов — рассчитаем стоимость и сроки бесплатно.",
      buttonText: "Рассчитать стоимость",
      link: "#quiz",
      order: 1,
    },
  ],
  worksEyebrow: "Реализованные проекты",
  worksTitle: "Примеры наших работ",
  worksSubtitle: "Выберите тип мебели и нажмите на карточку, чтобы полистать фотографии проекта.",
};

const CUSTOM_PAGE_KZ: CustomPageContent = {
  eyebrow: "Жеке өндіріс",
  title: "Тапсырыс бойынша жиһаз",
  subtitle:
    "Ас үйлер, шкафтар, киім бөлмелері, кереуеттер және сіздің өлшемдеріңіз бойынша басқа жиһаз. Алматыдағы өз фабрикамыз, зауыттық кепілдік және бүкіл Қазақстан бойынша жеткізу.",
  banners: [
    {
      id: "cp-banner-1",
      image: "/hero/slide-2.jpg",
      title: "Үйіңіздің өлшеміне дәл келетін жиһаз",
      subtitle:
        "Алматыдағы өз фабрикамызда жобалап, жасаймыз. Бірнеше сұраққа жауап беріңіз — құны мен мерзімін тегін есептейміз.",
      buttonText: "Құнын есептеу",
      link: "#quiz",
      order: 1,
    },
  ],
  worksEyebrow: "Іске асырылған жобалар",
  worksTitle: "Жұмыстарымыздың үлгілері",
  worksSubtitle: "Жиһаз түрін таңдап, жоба фотоларын парақтау үшін картаны басыңыз.",
};

export function getCustomPage(about: AboutContent, locale: Locale): CustomPageContent {
  if (about.customPage && Array.isArray(about.customPage.banners)) return about.customPage;
  return structuredClone(locale === "kz" ? CUSTOM_PAGE_KZ : CUSTOM_PAGE_RU);
}

/* ---------- Казахский текст стандартных блоков для админки ---------- */

/**
 * Пока блок ни разу не сохраняли, в админке подставляем казахский текст
 * стандартного блока как готовый перевод — после сохранения он не потеряется.
 */
export function defaultKzTranslations(
  part: "advantages" | "customPage",
  about: AboutContent
): Translations {
  const ru =
    part === "advantages"
      ? { ...about, advantages: ADVANTAGES_RU }
      : { ...about, customPage: CUSTOM_PAGE_RU };
  const kz =
    part === "advantages"
      ? { ...about, advantages: ADVANTAGES_KZ }
      : { ...about, customPage: CUSTOM_PAGE_KZ };
  const kzByPath = new Map(aboutFields(kz, part).map((f) => [f.path, f.ru]));
  const result: Translations = {
    kz: { ...(about.translations?.kz ?? {}) },
    kzSource: { ...(about.translations?.kzSource ?? {}) },
  };
  for (const f of aboutFields(ru, part)) {
    const text = kzByPath.get(f.path);
    if (text && !result.kz![f.path]) {
      result.kz![f.path] = text;
      result.kzSource![f.path] = f.ru;
    }
  }
  return result;
}

export const DEFAULT_ADVANTAGES = ADVANTAGES_RU;
export const DEFAULT_CUSTOM_PAGE = CUSTOM_PAGE_RU;
