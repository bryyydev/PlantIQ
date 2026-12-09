import { create } from 'zustand';
import * as db from '@/services/storage/database';
import { deleteAllScanImages, deleteScanImage } from '@/services/storage/imageStore';
import type { ScanRecord } from '@/types';

interface HistoryState {
  scans: ScanRecord[];
  loaded: boolean;
  error: string | null;
  load: () => Promise<void>;
  add: (scan: ScanRecord) => void;
  remove: (id: string) => Promise<void>;
  clear: () => Promise<void>;
}

/** In-memory mirror of the SQLite scans table. SQLite is the source of truth. */
export const useHistoryStore = create<HistoryState>((set, get) => ({
  scans: [],
  loaded: false,
  error: null,

  load: async () => {
    try {
      const scans = await db.getAllScans();
      set({ scans, loaded: true, error: null });
    } catch (e) {
      set({ loaded: true, error: (e as Error).message });
    }
  },

  add: (scan) => set({ scans: [scan, ...get().scans.filter((s) => s.id !== scan.id)] }),

  remove: async (id) => {
    const scan = get().scans.find((s) => s.id === id) ?? (await db.getScan(id));
    await db.deleteScan(id);
    if (scan) deleteScanImage(scan.imageUri);
    set({ scans: get().scans.filter((s) => s.id !== id) });
  },

  clear: async () => {
    await db.deleteAllScans();
    deleteAllScanImages();
    set({ scans: [] });
  },
}));
