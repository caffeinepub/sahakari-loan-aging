// Import settings helper for offline-only settings during the import flow
import { getSetting, saveSetting } from '@/lib/indexedDb';

const LENIENT_BS_DATE_MODE_KEY = 'import:lenientBSDateMode';

export async function getLenientBSDateMode(): Promise<boolean> {
  try {
    const value = await getSetting(LENIENT_BS_DATE_MODE_KEY);
    // If no setting exists (undefined), default to true (lenient mode enabled)
    if (value === undefined) {
      return true;
    }
    return value === true;
  } catch {
    return true; // Default to lenient mode enabled
  }
}

export async function setLenientBSDateMode(enabled: boolean): Promise<void> {
  await saveSetting(LENIENT_BS_DATE_MODE_KEY, enabled);
}
