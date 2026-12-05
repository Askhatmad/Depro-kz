"use client";

import { useState } from "react";
import { Upload } from "lucide-react";
import { compressImageFile } from "@/lib/utils";

interface ImageInputFieldProps {
  value: string;
  onChange: (val: string) => void;
  label?: string;
  placeholder?: string;
}

export function ImageInputField({
  value,
  onChange,
  label = "Изображение (URL или файл)",
  placeholder = "/products/... или https://...",
}: ImageInputFieldProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const dataUrl = await compressImageFile(file, 1200, 0.75);
      onChange(dataUrl);
    } catch {
      setError("Не удалось обработать изображение");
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
          <span>{busy ? "Сжатие..." : "Загрузить фото"}</span>
          <input
            type="file"
            accept="image/*"
            onChange={handleFile}
            className="hidden"
          />
        </label>
      </div>
      {error && <p className="text-xs text-sale">{error}</p>}
      {value && (
        <div className="h-20 w-20 overflow-hidden rounded-xl border border-border bg-muted p-1">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt="Предпросмотр"
            className="h-full w-full object-contain"
          />
        </div>
      )}
    </div>
  );
}
