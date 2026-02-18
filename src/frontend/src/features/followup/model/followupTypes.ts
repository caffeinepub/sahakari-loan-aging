export type FollowUpStatus = 'New' | 'In Progress' | 'Promised to Pay' | 'Escalated' | 'Closed';

export interface ActivityLogEntry {
  timestamp: Date;
  note: string;
}

export interface FollowUpItem {
  id: string;
  loanId: string;
  memberName: string;
  outstandingPrincipal: number;
  overdueDays: number;
  productCode?: string;
  riskCategory?: string;
  status: FollowUpStatus;
  nextAction?: string;
  dueDate?: Date;
  notes?: string;
  activityLog: ActivityLogEntry[];
  periodId?: string;
  periodName?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface FollowUpFilters {
  status?: FollowUpStatus[];
  searchTerm?: string;
}

export type FollowUpSortBy = 'dueDate' | 'severity';
