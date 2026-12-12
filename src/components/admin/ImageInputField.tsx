"use client";

import { useState } from "react";
import { Upload } from "lucide-react";
import { MediaFolder, uploadImageToStorage } from "@/lib/supabase/storage";

export type PreviewAspect = "square" | "4/3" | "16/9" | "5/4" | "wide";

const PREVIEW_CLS: Record<PreviewAspect, string> = {
  square: "h-20 w-20 object-contain p-1",
  "4/3": "h-24 w-32 object-cover",
  "16/9": "h-[90px] w-40 object-cover",
  "5/4": "h-24 w-[120px] object-cover",
  wide: "h-20 w-48 object-cover",
};

/** Рекомендуемые размеры фото — показываются под полем загрузки */
export const IMAGE_HINTS = {
  article: "Горизонтальное фото 16:9, рекомендуем 1600×900 px (минимум 1280×720).",
  content: "Горизонтальное фото 4:3, рекомендуем 1600×1200 px (минимум 1200×900).",
  slide: "Широкий баннер 1920×800 px; главное держите в центре кадра.",
  category: "Фото 5:4, рекомендуем 1000×800 px, предмет на светлом фоне.",
  product: "Вертикальное фото 3:4, рекомендуем 1200×1600 px (минимум 900×1200); товар целиком, светлый фон. В карточках каталога фото обрезается до 3:4.",
} as const;

interface ImageInputFieldProps {
  value: string;
  onChange: (val: string) => void;
  label?: string;
  placeholder?: string;
  /** Папка в бакете Supabase Storage «media» */
  folder?: MediaFolder;
  /** Подсказка с рекомендуемым размером */
  hint?: string;
  /** Пропорции превью — как фото будет выглядеть на сайте */
  previewAspect?: PreviewAspect;
  /** Максимальная ширина после сжатия (по умолчанию 1600 px) */
  maxWidth?: number;
}

export function ImageInputField({
  value,
  onChange,
  label = "Изображение (URL или файл)",
  placeholder = "/products/... или https://...",
  folder = "general",
  hint,
  previewAspect = "square",
  maxWidth,
}: ImageInputFieldProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || busy) return;
    setBusy(true);
    setError("");
    try {
      const url = await uploadImageToStorage(file, folder, maxWidth);
      onChange(url);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Не удалось загрузить изображение"
      );
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-xs font-medium text-ink-secondary">
          {label}
        </label>
      )}
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="h-11 flex-1 rounded-xl border border-border bg-background px-3 text-sm text-ink outline-none focus:border-ink"
        />
        <label className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-ink bg-surface px-4 text-xs font-semibold text-ink transition-colors hover:bg-ink hover:text-white shrink-0">
          <Upload className="h-4 w-4" />
          <span>{busy ? "Сжатие и загрузка..." : "Загрузить фото"}</span>
          <input
            type="file"
            accept="image/*"
            disabled={busy}
            onChange={handleFile}
            className="hidden"
          />
        </label>
      </div>
      {hint && <p className="text-[11px] text-ink-secondary">{hint}</p>}
      {error && <p className="text-xs text-sale">{error}</p>}
      {value && (
        <div className="w-fit overflow-hidden rounded-xl border border-border bg-muted">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt="Предпросмотр"
            className={PREVIEW_CLS[previewAspect]}
          />
        </div>
      )}
    </div>
  );
}
