import { FollowUpItem, FollowUpFilters, FollowUpSortBy } from '../model/followupTypes';

export function filterFollowUps(items: FollowUpItem[], filters: FollowUpFilters): FollowUpItem[] {
  let filtered = [...items];

  if (filters.status && filters.status.length > 0) {
    filtered = filtered.filter((item) => filters.status!.includes(item.status));
  }

  if (filters.searchTerm && filters.searchTerm.trim()) {
    const term = filters.searchTerm.toLowerCase().trim();
    filtered = filtered.filter(
      (item) =>
        item.memberName.toLowerCase().includes(term) ||
        item.loanId.toLowerCase().includes(term) ||
        (item.productCode && item.productCode.toLowerCase().includes(term))
    );
  }

  return filtered;
}

export function sortFollowUps(items: FollowUpItem[], sortBy: FollowUpSortBy): FollowUpItem[] {
  const sorted = [...items];

  if (sortBy === 'dueDate') {
    sorted.sort((a, b) => {
      if (!a.dueDate && !b.dueDate) return 0;
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    });
  } else if (sortBy === 'severity') {
    sorted.sort((a, b) => {
      // Sort by overdue days descending (highest first)
      const severityDiff = b.overdueDays - a.overdueDays;
      if (severityDiff !== 0) return severityDiff;
      // Then by outstanding principal descending
      return b.outstandingPrincipal - a.outstandingPrincipal;
    });
  }

  return sorted;
}
