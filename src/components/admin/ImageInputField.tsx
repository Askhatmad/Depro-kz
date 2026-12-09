"use client";

import { useState } from "react";
import { Upload } from "lucide-react";
import { MediaFolder, uploadImageToStorage } from "@/lib/supabase/storage";

interface ImageInputFieldProps {
  value: string;
  onChange: (val: string) => void;
  label?: string;
  placeholder?: string;
  /** Папка в бакете Supabase Storage «media» */
  folder?: MediaFolder;
}

export function ImageInputField({
  value,
  onChange,
  label = "Изображение (URL или файл)",
  placeholder = "/products/... или https://...",
  folder = "general",
}: ImageInputFieldProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || busy) return;
    setBusy(true);
    setError("");
    try {
      const url = await uploadImageToStorage(file, folder);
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
