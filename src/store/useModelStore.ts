import { create } from 'zustand';
import { loadModel } from '@/services/tensorflow/modelService';

type ModelStatus = 'idle' | 'loading' | 'ready' | 'error';

interface ModelState {
  status: ModelStatus;
  error: string | null;
  loadMs: number | null;
  /** Loads the bundled TFLite model into memory (idempotent). */
  warmUp: () => Promise<void>;
}

export const useModelStore = create<ModelState>((set, get) => ({
  status: 'idle',
  error: null,
  loadMs: null,
  warmUp: async () => {
    if (get().status === 'loading' || get().status === 'ready') return;
    set({ status: 'loading', error: null });
    const start = performance.now();
    try {
      await loadModel();
      set({ status: 'ready', loadMs: performance.now() - start });
    } catch (e) {
      set({ status: 'error', error: (e as Error).message });
    }
  },
}));
