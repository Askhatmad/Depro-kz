"use client";

import { useEffect, useState } from "react";
import { STORE_EVENT } from "./store";

export function useStoreData<T>(getter: () => T, initial: T): [T, boolean] {
  const [data, setData] = useState<T>(initial);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const sync = () => {
      setData(getter());
      setHydrated(true);
    };
    sync();

    const onStorage = () => sync();
    window.addEventListener(STORE_EVENT, onStorage);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(STORE_EVENT, onStorage);
      window.removeEventListener("storage", onStorage);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return [data, hydrated];
}
