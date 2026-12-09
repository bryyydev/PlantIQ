/**
 * Small persistent key-value settings (onboarding flag, etc.), backed by SQLite
 * via expo-sqlite/kv-store. Synchronous reads let the splash screen decide where
 * to go without waiting.
 */
import Storage from 'expo-sqlite/kv-store';

const KEYS = {
  onboardingDone: 'plantiq.onboardingDone',
} as const;

export const settingsStorage = {
  isOnboardingDone(): boolean {
    return Storage.getItemSync(KEYS.onboardingDone) === 'true';
  },
  setOnboardingDone(done: boolean): void {
    Storage.setItemSync(KEYS.onboardingDone, done ? 'true' : 'false');
  },
};
