import { createSupabaseServerClient, isSupabaseServerConfigured } from "@/lib/supabase/server";

/**
 * Автоперевод контента админки с русского на казахский через сервис
 * машинного перевода. Используется первый провайдер, чей ключ задан:
 *   DEEPL_API_KEY                       — DeepL (ключ Free оканчивается на ":fx")
 *   GOOGLE_TRANSLATE_API_KEY            — Google Cloud Translation (v2)
 *   YANDEX_TRANSLATE_API_KEY (+ YANDEX_FOLDER_ID при необходимости) — Яндекс Переводчик
 * Доступно только вошедшему администратору (проверяем токен Supabase),
 * иначе любой мог бы тратить деньги с ключа.
 */

const MAX_ITEMS = 300;
const MAX_TOTAL_CHARS = 100_000;

type Provider = "deepl" | "google" | "yandex";

class TranslateError extends Error {
  constructor(
    message: string,
    public status = 502
  ) {
    super(message);
  }
}

function getProvider(): Provider | null {
  if (process.env.DEEPL_API_KEY?.trim()) return "deepl";
  if (process.env.GOOGLE_TRANSLATE_API_KEY?.trim()) return "google";
  if (process.env.YANDEX_TRANSLATE_API_KEY?.trim()) return "yandex";
  return null;
}

async function isAdmin(request: Request): Promise<boolean> {
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "").trim();
  if (!token || !isSupabaseServerConfigured()) return false;
  try {
    const { data, error } = await createSupabaseServerClient().auth.getUser(token);
    return !error && Boolean(data.user);
  } catch {
    return false;
  }
}

/** Делит тексты на пачки под лимиты провайдера (кол-во строк и символов за запрос) */
function chunk(texts: string[], maxItems: number, maxChars: number): string[][] {
  const batches: string[][] = [];
  let current: string[] = [];
  let chars = 0;
  for (const text of texts) {
    if (current.length > 0 && (current.length >= maxItems || chars + text.length > maxChars)) {
      batches.push(current);
      current = [];
      chars = 0;
    }
    current.push(text);
    chars += text.length;
  }
  if (current.length > 0) batches.push(current);
  return batches;
}

async function translateDeepl(texts: string[], context: string): Promise<string[]> {
  const key = process.env.DEEPL_API_KEY!.trim();
  // Ключи бесплатного тарифа оканчиваются на ":fx" и работают только с api-free
  const host = key.endsWith(":fx") ? "https://api-free.deepl.com" : "https://api.deepl.com";
  const result: string[] = [];
  // Лимит DeepL — 128 КиБ на запрос; кириллица в UTF-8 занимает 2 байта на символ
  for (const batch of chunk(texts, 50, 40_000)) {
    const res = await fetch(`${host}/v2/translate`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `DeepL-Auth-Key ${key}` },
      body: JSON.stringify({
        text: batch,
        source_lang: "RU",
        target_lang: "KK",
        preserve_formatting: true,
        // Контекст помогает с терминами и не тарифицируется
        ...(context ? { context: `Сайт мебельной фабрики DEPRO HOME в Алматы: ${context}.` } : {}),
      }),
      cache: "no-store",
    });
    if (!res.ok) {
      const message = await readError(res);
      console.error("[api/translate] DeepL:", res.status, message, res.headers.get("x-trace-id"));
      if (res.status === 403) {
        throw new TranslateError("DeepL отклонил ключ: проверьте DEEPL_API_KEY.");
      }
      if (res.status === 456) {
        throw new TranslateError("Лимит символов DeepL на этот месяц исчерпан.");
      }
      if (res.status === 429 || res.status === 529) {
        throw new TranslateError("DeepL перегружен запросами — подождите минуту и повторите.", 429);
      }
      if (res.status === 400 && /target_lang|KK/i.test(message)) {
        throw new TranslateError(
          `DeepL не принимает казахский для этого ключа (${message}). Используйте ключ Google или Яндекса.`
        );
      }
      throw new TranslateError(`Ошибка DeepL: ${message}`);
    }
    const data = (await res.json()) as { translations?: { text?: string }[] };
    const translated = data.translations ?? [];
    batch.forEach((_, i) => result.push(translated[i]?.text ?? ""));
  }
  return result;
}

async function readError(res: Response): Promise<string> {
  const data = (await res.json().catch(() => null)) as
    | { error?: { message?: string }; message?: string }
    | null;
  return data?.error?.message || data?.message || `HTTP ${res.status}`;
}

async function translateGoogle(texts: string[]): Promise<string[]> {
  const key = process.env.GOOGLE_TRANSLATE_API_KEY!.trim();
  const result: string[] = [];
  // Лимиты v2: до 128 строк в запросе, рекомендуемый объём — до ~30 тыс. символов
  for (const batch of chunk(texts, 100, 25_000)) {
    const res = await fetch(
      `https://translation.googleapis.com/language/translate/v2?key=${encodeURIComponent(key)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ q: batch, source: "ru", target: "kk", format: "text" }),
        cache: "no-store",
      }
    );
    if (!res.ok) {
      const message = await readError(res);
      console.error("[api/translate] Google:", res.status, message);
      throw new TranslateError(
        res.status === 400 || res.status === 403
          ? `Google Translate отклонил запрос: ${message}. Проверьте ключ и что Cloud Translation API включён в проекте.`
          : `Ошибка Google Translate: ${message}`
      );
    }
    const data = (await res.json()) as {
      data?: { translations?: { translatedText?: string }[] };
    };
    const translated = data.data?.translations ?? [];
    batch.forEach((_, i) => result.push(translated[i]?.translatedText ?? ""));
  }
  return result;
}

async function translateYandex(texts: string[]): Promise<string[]> {
  const key = process.env.YANDEX_TRANSLATE_API_KEY!.trim();
  const folderId = process.env.YANDEX_FOLDER_ID?.trim();
  const result: string[] = [];
  // Лимит Яндекса: до 10 000 символов в одном запросе
  for (const batch of chunk(texts, 100, 9_000)) {
    const res = await fetch("https://translate.api.cloud.yandex.net/translate/v2/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Api-Key ${key}` },
      body: JSON.stringify({
        ...(folderId ? { folderId } : {}),
        sourceLanguageCode: "ru",
        targetLanguageCode: "kk",
        format: "PLAIN_TEXT",
        texts: batch,
      }),
      cache: "no-store",
    });
    if (!res.ok) {
      const message = await readError(res);
      console.error("[api/translate] Yandex:", res.status, message);
      throw new TranslateError(
        res.status === 401 || res.status === 403
          ? `Яндекс Переводчик отклонил ключ: ${message}. Проверьте YANDEX_TRANSLATE_API_KEY и права сервисного аккаунта.`
          : `Ошибка Яндекс Переводчика: ${message}`
      );
    }
    const data = (await res.json()) as { translations?: { text?: string }[] };
    const translated = data.translations ?? [];
    batch.forEach((_, i) => result.push(translated[i]?.text ?? ""));
  }
  return result;
}

function fail(error: string, status: number) {
  return Response.json({ ok: false, error }, { status });
}

export async function POST(request: Request) {
  if (!(await isAdmin(request))) {
    return fail("Войдите в админ-панель заново и повторите перевод.", 401);
  }
  const provider = getProvider();
  if (!provider) {
    return fail(
      "Автоперевод не настроен: добавьте DEEPL_API_KEY (или GOOGLE_TRANSLATE_API_KEY / YANDEX_TRANSLATE_API_KEY) в переменные окружения сервера.",
      503
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail("Некорректный JSON.", 400);
  }
  const rawTexts = (body as { texts?: unknown })?.texts;
  const context = String((body as { context?: unknown })?.context ?? "").slice(0, 300);
  if (!rawTexts || typeof rawTexts !== "object") return fail("Нет текстов для перевода.", 400);

  const items = Object.entries(rawTexts as Record<string, unknown>)
    .filter((e): e is [string, string] => typeof e[1] === "string" && e[1].trim() !== "")
    .slice(0, MAX_ITEMS);
  if (items.length === 0) return fail("Нет текстов для перевода.", 400);
  if (items.reduce((sum, [, text]) => sum + text.length, 0) > MAX_TOTAL_CHARS) {
    return fail("Слишком много текста за один раз — переведите запись частями.", 413);
  }

  try {
    const texts = items.map(([, text]) => text);
    const translated =
      provider === "deepl"
        ? await translateDeepl(texts, context)
        : provider === "google"
          ? await translateGoogle(texts)
          : await translateYandex(texts);
    const translations: Record<string, string> = {};
    items.forEach(([key], i) => {
      if (translated[i]?.trim()) translations[key] = translated[i];
    });
    return Response.json({ ok: true, provider, translations });
  } catch (err) {
    if (err instanceof TranslateError) return fail(err.message, err.status);
    console.error("[api/translate]", err);
    return fail("Сервис перевода недоступен. Попробуйте ещё раз через минуту.", 502);
  }
}
