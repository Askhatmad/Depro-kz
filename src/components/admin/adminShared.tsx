"use client";

import { useState } from "react";

export function moveArrayItem<T>(list: T[], idx: number, dir: -1 | 1): T[] {
  const target = idx + dir;
  if (target < 0 || target >= list.length) return list;
  const next = [...list];
  [next[idx], next[target]] = [next[target], next[idx]];
  return next;
}

/** Shared async-mutation state for admin tabs: busy flag + readable error */
export function useAdminMutation() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const run = async (
    action: () => Promise<unknown>,
    onSuccess?: () => void
  ): Promise<boolean> => {
    setBusy(true);
    setError("");
    try {
      await action();
      onSuccess?.();
      return true;
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Не удалось сохранить изменения."
      );
      return false;
    } finally {
      setBusy(false);
    }
  };

  return { busy, error, run };
}

export function AdminError({ message }: { message: string }) {
  if (!message) return null;
  return (
    <p
      role="alert"
      className="rounded-xl border border-sale/30 bg-sale/5 p-3 text-xs font-medium text-sale"
    >
      {message}
    </p>
  );
}

/** Кнопка «Сохранить» с состоянием «Сохранено ✓» */
export function useSavedFlash() {
  const [saved, setSaved] = useState(false);
  const flash = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };
  return { saved, flash };
}

export const inputCls =
  "h-11 w-full rounded-xl border border-border bg-background px-3 text-sm text-ink outline-none focus:border-ink";
export const textareaCls =
  "w-full rounded-xl border border-border bg-background p-3 text-sm text-ink outline-none focus:border-ink";
export const labelCls = "mb-1 block text-xs font-medium text-ink-secondary";
