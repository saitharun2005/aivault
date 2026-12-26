"use client";
import { useCallback, useEffect, useState } from "react";
import { list } from "@/lib/store";

/** Load a list of documents and reload it when local data changes. Pass null to skip. */
export function useList<T extends { id: string } = { id: string }>(path: string | null, field?: string, value?: string) {
  const [rows, setRows] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const reload = useCallback(async () => {
    if (!path) {
      setRows([]);
      setLoading(false);
      return;
    }
    try {
      setRows(await list<T>(path, field && value ? [field, value] : undefined));
      setError(false);
    } catch {
      setError(true);
    }
    setLoading(false);
  }, [path, field, value]);

  useEffect(() => {
    reload();
    window.addEventListener("aivault:change", reload);
    return () => window.removeEventListener("aivault:change", reload);
  }, [reload]);

  return { rows, loading, error, reload };
}
