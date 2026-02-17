import { savePeriod, getPeriod, getAllPeriods, deletePeriod } from '@/lib/indexedDb';

// Generate UUID v4 using native crypto API
function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export interface Period {
  id: string;
  name: string;
  createdAt: Date;
  recordCount: number;
  data: any[];
  metadata: any;
  encrypted: boolean;
}

export async function createPeriod(name: string, data: any[], metadata: any): Promise<Period> {
  const period: Period = {
    id: generateUUID(),
    name,
    createdAt: new Date(),
    recordCount: data.length,
    data,
    metadata,
    encrypted: false,
  };

  await savePeriod(period);
  return period;
}

export async function loadPeriod(id: string): Promise<Period | null> {
  const period = await getPeriod(id);
  return period || null;
}

export async function listPeriods(): Promise<Period[]> {
  const periods = await getAllPeriods();
  return periods.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function removePeriod(id: string): Promise<void> {
  await deletePeriod(id);
}
