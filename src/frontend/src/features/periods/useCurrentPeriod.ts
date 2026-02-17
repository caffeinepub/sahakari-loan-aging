import { create } from 'zustand';
import { Period, createPeriod as createPeriodStore, loadPeriod, listPeriods } from './periodStore';

interface CurrentPeriodState {
  currentPeriod: Period | null;
  isReady: boolean;
  setCurrentPeriod: (period: Period | null) => void;
  createPeriod: (name: string, data: any[], metadata: any) => Promise<void>;
  loadPeriodById: (id: string) => Promise<void>;
  clearPeriod: () => void;
}

export const useCurrentPeriod = create<CurrentPeriodState>((set) => ({
  currentPeriod: null,
  isReady: false,
  setCurrentPeriod: (period) => set({ currentPeriod: period, isReady: !!period }),
  createPeriod: async (name, data, metadata) => {
    const period = await createPeriodStore(name, data, metadata);
    set({ currentPeriod: period, isReady: true });
  },
  loadPeriodById: async (id) => {
    const period = await loadPeriod(id);
    set({ currentPeriod: period, isReady: !!period });
  },
  clearPeriod: () => set({ currentPeriod: null, isReady: false }),
}));
