import { createSupabaseServerClient, isSupabaseServerConfigured } from "@/lib/supabase/server";

interface OrderItemPayload {
  name: string;
  sizeLabel?: string;
  quantity: number;
  lineTotal: number;
}

interface OrderPayload {
  customerName: string;
  phone: string;
  productId: string;
  productName: string;
  sizeLabel?: string;
  price: number;
  comment: string;
  items: OrderItemPayload[];
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function str(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function num(value: unknown): number {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : 0;
}

function formatTenge(value: number): string {
  return `${value.toLocaleString("ru-RU").replace(/ /g, " ")} ₸`;
}

function parsePayload(body: unknown): OrderPayload | string {
  if (!body || typeof body !== "object") return "Некорректный формат заявки.";
  const b = body as Record<string, unknown>;

  const customerName = str(b.customerName, 120);
  const phone = str(b.phone, 40);
  const productId = str(b.productId, 200);
  const productName = str(b.productName, 2000);

  if (!customerName) return "Укажите имя.";
  if (!phone || phone.replace(/\D/g, "").length < 5) {
    return "Укажите корректный номер телефона.";
  }
  if (!productId || !productName) return "Не указан товар.";

  const items: OrderItemPayload[] = Array.isArray(b.items)
    ? b.items.slice(0, 50).flatMap((raw) => {
        if (!raw || typeof raw !== "object") return [];
        const r = raw as Record<string, unknown>;
        const name = str(r.name, 300);
        if (!name) return [];
        return [
          {
            name,
            sizeLabel: str(r.sizeLabel, 100) || undefined,
            quantity: Math.max(1, num(r.quantity)),
            lineTotal: num(r.lineTotal),
          },
        ];
      })
    : [];

  return {
    customerName,
    phone,
    productId,
    productName,
    sizeLabel: str(b.sizeLabel, 100) || undefined,
    price: num(b.price),
    comment: str(b.comment, 2000),
    items,
  };
}

function buildTelegramMessage(order: OrderPayload, id: string): string {
  const lines: string[] = ["<b>🛏 Новая заявка с сайта DEPRO HOME</b>", ""];

  if (order.items.length > 0) {
    lines.push("<b>Состав заказа:</b>");
    for (const item of order.items) {
      const size = item.sizeLabel ? ` (${escapeHtml(item.sizeLabel)})` : "";
      lines.push(
        `• ${escapeHtml(item.name)}${size} × ${item.quantity} — ${formatTenge(item.lineTotal)}`
      );
    }
  } else {
    lines.push(`<b>Товар:</b> ${escapeHtml(order.productName)}`);
    if (order.sizeLabel) {
      lines.push(`<b>Размер:</b> ${escapeHtml(order.sizeLabel)}`);
    }
  }

  lines.push(`<b>Сумма:</b> ${formatTenge(order.price)}`, "");
  lines.push(`<b>Имя:</b> ${escapeHtml(order.customerName)}`);
  lines.push(`<b>Телефон:</b> ${escapeHtml(order.phone)}`);
  if (order.comment) {
    lines.push(`<b>Комментарий:</b> ${escapeHtml(order.comment)}`);
  }

  const date = new Date().toLocaleString("ru-RU", { timeZone: "Asia/Almaty" });
  lines.push("", `<i>${escapeHtml(date)} · ${escapeHtml(id)}</i>`);
  return lines.join("\n");
}

async function sendTelegram(text: string): Promise<string | null> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chatId) {
    return "Telegram не настроен (TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID).";
  }
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: "HTML",
        disable_web_page_preview: true,
      }),
      cache: "no-store",
    });
    if (!res.ok) {
      const data = (await res.json().catch(() => null)) as { description?: string } | null;
      return `Telegram API ${res.status}: ${data?.description ?? "ошибка отправки"}`;
    }
    return null;
  } catch (err) {
    return `Telegram недоступен: ${err instanceof Error ? err.message : String(err)}`;
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Некорректный JSON." }, { status: 400 });
  }

  const parsed = parsePayload(body);
  if (typeof parsed === "string") {
    return Response.json({ ok: false, error: parsed }, { status: 400 });
  }

  const id = `ord-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  // 1. Сохраняем заявку в Supabase (без .select(): anon не имеет права читать orders)
  let dbError: string | null = null;
  if (!isSupabaseServerConfigured()) {
    dbError = "Supabase не настроен на сервере.";
  } else {
    try {
      const supabase = createSupabaseServerClient();
      const { error } = await supabase.from("orders").insert({
        id,
        product_id: parsed.productId,
        product_name: parsed.productName,
        size_label: parsed.sizeLabel ?? null,
        price: parsed.price,
        customer_name: parsed.customerName,
        phone: parsed.phone,
        comment: parsed.comment,
        status: "new",
      });
      if (error) dbError = error.message;
    } catch (err) {
      dbError = err instanceof Error ? err.message : String(err);
    }
  }

  // 2. Уведомление в Telegram (отправляем даже при сбое БД, чтобы заявка не потерялась)
  const telegramError = await sendTelegram(buildTelegramMessage(parsed, id));

  if (dbError) console.error("[api/orders] Supabase insert failed:", dbError);
  if (telegramError) console.error("[api/orders] Telegram failed:", telegramError);

  if (dbError && telegramError) {
    return Response.json(
      {
        ok: false,
        error:
          "Не удалось отправить заявку. Попробуйте ещё раз или свяжитесь с нами по WhatsApp.",
      },
      { status: 500 }
    );
  }

  return Response.json({
    ok: true,
    id,
    saved: !dbError,
    notified: !telegramError,
  });
}
