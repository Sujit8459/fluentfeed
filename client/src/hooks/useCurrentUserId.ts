import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "fluentfeed:userId";

export function useCurrentUserId() {
  const [userId, setUserIdState] = useState<string | null>(() =>
    localStorage.getItem(STORAGE_KEY)
  );

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setUserIdState(e.newValue);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const setUserId = useCallback((id: string | null) => {
    if (id) localStorage.setItem(STORAGE_KEY, id);
    else localStorage.removeItem(STORAGE_KEY);
    setUserIdState(id);
  }, []);

  return { userId, setUserId };
}
