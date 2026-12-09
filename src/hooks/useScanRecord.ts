import { useEffect, useState } from 'react';
import { getScan } from '@/services/storage/database';
import { useHistoryStore } from '@/store/useHistoryStore';
import type { ScanRecord } from '@/types';

/** A saved scan, read from the in-memory store or, if not there yet, from SQLite. */
export function useScanRecord(id: string | undefined) {
  const cached = useHistoryStore((s) => s.scans.find((x) => x.id === id));
  const [fetched, setFetched] = useState<{ id: string; record: ScanRecord | null } | null>(null);

  useEffect(() => {
    if (cached || !id) return;
    let alive = true;
    getScan(id)
      .then((record) => alive && setFetched({ id, record }))
      .catch(() => alive && setFetched({ id, record: null }));
    return () => {
      alive = false;
    };
  }, [id, cached]);

  const record: ScanRecord | null | undefined = cached ?? (!id ? null : fetched?.id === id ? fetched.record : undefined);
  return { record, loading: record === undefined };
}
