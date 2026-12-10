"use client";

import { WorksGallery } from "@/components/gallery/WorksGallery";
import { useLanguage } from "@/lib/i18n";

export default function GalleryPage() {
  const { t } = useLanguage();
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-10 md:px-8 md:py-16">
      <div className="mb-8 space-y-3 md:mb-10">
        <p className="eyebrow">{t("Реализованные проекты", "Іске асырылған жобалар")}</p>
        <h1 className="h1-editorial">{t("Галерея работ", "Жұмыстар галереясы")}</h1>
        <p className="max-w-2xl text-base text-ink-secondary">
          {t(
            "Мебель DEPRO в домах наших клиентов. Нажмите на любую карточку, чтобы полистать фотографии проекта.",
            "Клиенттеріміздің үйлеріндегі DEPRO жиһазы. Жоба фотоларын парақтау үшін кез келген картаны басыңыз."
          )}
        </p>
      </div>

      <WorksGallery withTabs initialVisible={12} />
    </div>
  );
}
