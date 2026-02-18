import { getDB } from '@/lib/indexedDb';
import { FollowUpItem, FollowUpStatus, ActivityLogEntry } from './model/followupTypes';

function generateId(): string {
  return crypto.randomUUID();
}

export async function createFollowUp(data: {
  loanId: string;
  memberName: string;
  outstandingPrincipal: number;
  overdueDays: number;
  productCode?: string;
  riskCategory?: string;
  periodId?: string;
  periodName?: string;
}): Promise<FollowUpItem> {
  const now = new Date();
  const followUp: FollowUpItem = {
    id: generateId(),
    loanId: data.loanId,
    memberName: data.memberName,
    outstandingPrincipal: data.outstandingPrincipal,
    overdueDays: data.overdueDays,
    productCode: data.productCode,
    riskCategory: data.riskCategory,
    status: 'New',
    activityLog: [],
    periodId: data.periodId,
    periodName: data.periodName,
    createdAt: now,
    updatedAt: now,
  };

  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['followups'], 'readwrite');
    const store = transaction.objectStore('followups');
    const request = store.add(followUp);

    request.onsuccess = () => resolve(followUp);
    request.onerror = () => reject(request.error);
  });
}

export async function updateFollowUp(
  id: string,
  updates: {
    status?: FollowUpStatus;
    nextAction?: string;
    dueDate?: Date;
    notes?: string;
  }
): Promise<void> {
  const db = await getDB();
  const followUp = await getFollowUp(id);
  if (!followUp) throw new Error('Follow-up not found');

  const updated: FollowUpItem = {
    ...followUp,
    ...updates,
    updatedAt: new Date(),
  };

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['followups'], 'readwrite');
    const store = transaction.objectStore('followups');
    const request = store.put(updated);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function addActivityLogEntry(id: string, note: string): Promise<void> {
  const db = await getDB();
  const followUp = await getFollowUp(id);
  if (!followUp) throw new Error('Follow-up not found');

  const entry: ActivityLogEntry = {
    timestamp: new Date(),
    note,
  };

  const updated: FollowUpItem = {
    ...followUp,
    activityLog: [...followUp.activityLog, entry],
    updatedAt: new Date(),
  };

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['followups'], 'readwrite');
    const store = transaction.objectStore('followups');
    const request = store.put(updated);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function getFollowUp(id: string): Promise<FollowUpItem | undefined> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['followups'], 'readonly');
    const store = transaction.objectStore('followups');
    const request = store.get(id);

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function getAllFollowUps(): Promise<FollowUpItem[]> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['followups'], 'readonly');
    const store = transaction.objectStore('followups');
    const request = store.getAll();

    request.onsuccess = () => resolve(request.result || []);
    request.onerror = () => reject(request.error);
  });
}

export async function deleteFollowUp(id: string): Promise<void> {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['followups'], 'readwrite');
    const store = transaction.objectStore('followups');
    const request = store.delete(id);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function checkDuplicateFollowUp(loanId: string, periodId?: string): Promise<FollowUpItem | undefined> {
  const allFollowUps = await getAllFollowUps();
  return allFollowUps.find(
    (f) => f.loanId === loanId && (!periodId || f.periodId === periodId) && f.status !== 'Closed'
  );
}
