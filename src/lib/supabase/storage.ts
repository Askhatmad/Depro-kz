import { compressImageToWebP } from "@/lib/utils";
import { getSupabaseBrowserClient } from "./client";

export const MEDIA_BUCKET = "media";

export type MediaFolder =
  | "products"
  | "blog"
  | "slides"
  | "gallery"
  | "about"
  | "categories"
  | "general";

const MAX_SOURCE_BYTES = 20 * 1024 * 1024; // 20 MB

export async function uploadImageToStorage(
  file: File,
  folder: MediaFolder = "general",
  maxWidth = 1600
): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Можно загружать только изображения (JPG, PNG, WebP).");
  }
  if (file.size > MAX_SOURCE_BYTES) {
    throw new Error("Файл слишком большой (максимум 20 МБ до сжатия).");
  }

  const webpBlob = await compressImageToWebP(file, maxWidth, 0.8);
  const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.webp`;
  const storagePath = `${folder}/${uniqueName}`;

  const supabase = getSupabaseBrowserClient();
  const { error: uploadError } = await supabase.storage
    .from(MEDIA_BUCKET)
    .upload(storagePath, webpBlob, {
      contentType: "image/webp",
      cacheControl: "31536000",
      upsert: false,
    });

  if (uploadError) {
    const msg = uploadError.message.toLowerCase();
    if (msg.includes("row-level security") || msg.includes("unauthorized")) {
      throw new Error(
        "Нет прав на загрузку: войдите в админ-панель и проверьте политики Storage."
      );
    }
    if (msg.includes("bucket") && msg.includes("not found")) {
      throw new Error(
        "Бакет Storage «media» не найден. Выполните supabase/schema.sql в Supabase."
      );
    }
    throw new Error(`Ошибка загрузки фото: ${uploadError.message}`);
  }

  const { data } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(storagePath);
  if (!data?.publicUrl) {
    throw new Error("Не удалось получить публичный URL загруженного фото.");
  }

  return data.publicUrl;
}
