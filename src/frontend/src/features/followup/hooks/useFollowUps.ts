import { useState, useEffect, useCallback } from 'react';
import { FollowUpItem, FollowUpStatus } from '../model/followupTypes';
import {
  getAllFollowUps,
  createFollowUp as createFollowUpStore,
  updateFollowUp as updateFollowUpStore,
  addActivityLogEntry as addActivityLogEntryStore,
  deleteFollowUp as deleteFollowUpStore,
  checkDuplicateFollowUp,
} from '../followupStore';

export function useFollowUps() {
  const [followUps, setFollowUps] = useState<FollowUpItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadFollowUps = useCallback(async () => {
    setIsLoading(true);
    try {
      const items = await getAllFollowUps();
      setFollowUps(items);
    } catch (error) {
      console.error('Failed to load follow-ups:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFollowUps();
  }, [loadFollowUps]);

  const createFollowUp = useCallback(
    async (data: {
      loanId: string;
      memberName: string;
      outstandingPrincipal: number;
      overdueDays: number;
      productCode?: string;
      riskCategory?: string;
      periodId?: string;
      periodName?: string;
    }) => {
      const newItem = await createFollowUpStore(data);
      await loadFollowUps();
      return newItem;
    },
    [loadFollowUps]
  );

  const updateFollowUp = useCallback(
    async (
      id: string,
      updates: {
        status?: FollowUpStatus;
        nextAction?: string;
        dueDate?: Date;
        notes?: string;
      }
    ) => {
      await updateFollowUpStore(id, updates);
      await loadFollowUps();
    },
    [loadFollowUps]
  );

  const addActivityLogEntry = useCallback(
    async (id: string, note: string) => {
      await addActivityLogEntryStore(id, note);
      await loadFollowUps();
    },
    [loadFollowUps]
  );

  const deleteFollowUp = useCallback(
    async (id: string) => {
      await deleteFollowUpStore(id);
      await loadFollowUps();
    },
    [loadFollowUps]
  );

  const checkDuplicate = useCallback(async (loanId: string, periodId?: string) => {
    return await checkDuplicateFollowUp(loanId, periodId);
  }, []);

  return {
    followUps,
    isLoading,
    createFollowUp,
    updateFollowUp,
    addActivityLogEntry,
    deleteFollowUp,
    checkDuplicate,
    refresh: loadFollowUps,
  };
}
