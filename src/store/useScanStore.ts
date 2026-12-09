import { create } from 'zustand';
import type { ImageQualityReport, ImageSource } from '@/types';

/** The photo currently moving through camera → preview → analysis. */
export interface ScanDraft {
  uri: string;
  source: ImageSource;
  width: number;
  height: number;
}

export interface PreparedInput {
  tensor: Float32Array;
  quality: ImageQualityReport;
  preprocessMs: number;
}

interface ScanState {
  draft: ScanDraft | null;
  prepared: PreparedInput | null;
  setDraft: (draft: ScanDraft) => void;
  setPrepared: (prepared: PreparedInput | null) => void;
  reset: () => void;
}

export const useScanStore = create<ScanState>((set) => ({
  draft: null,
  prepared: null,
  setDraft: (draft) => set({ draft, prepared: null }),
  setPrepared: (prepared) => set({ prepared }),
  reset: () => set({ draft: null, prepared: null }),
}));
