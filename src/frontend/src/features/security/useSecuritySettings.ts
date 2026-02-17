import { create } from 'zustand';

interface SecurityState {
  isEncryptionEnabled: boolean;
  isLocked: boolean;
  setEncryptionEnabled: (enabled: boolean) => void;
  setLocked: (locked: boolean) => void;
}

export const useSecuritySettings = create<SecurityState>((set) => ({
  isEncryptionEnabled: false,
  isLocked: false,
  setEncryptionEnabled: (enabled) => set({ isEncryptionEnabled: enabled }),
  setLocked: (locked) => set({ isLocked: locked }),
}));
