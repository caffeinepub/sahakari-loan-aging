export interface PortfolioMetrics {
  totalLoans: number;
  totalOutstanding: number;
  par30: number;
  par90: number;
  par30Percentage: number;
  par90Percentage: number;
  weightedDPD: number;
  portfolioAtRisk: number;
}

export function computePortfolioMetrics(records: any[]): PortfolioMetrics {
  let totalLoans = records.length;
  let totalOutstanding = 0;
  let par30Outstanding = 0;
  let par90Outstanding = 0;
  let totalDPDWeighted = 0;

  records.forEach((record) => {
    const outstanding = record.outstanding_principal || 0;
    const overdueDays = record.overdue_days || 0;

    totalOutstanding += outstanding;

    if (overdueDays > 30) {
      par30Outstanding += outstanding;
    }

    if (overdueDays > 90) {
      par90Outstanding += outstanding;
    }

    totalDPDWeighted += overdueDays * outstanding;
  });

  const weightedDPD = totalOutstanding > 0 ? totalDPDWeighted / totalOutstanding : 0;

  return {
    totalLoans,
    totalOutstanding,
    par30: par30Outstanding,
    par90: par90Outstanding,
    par30Percentage: totalOutstanding > 0 ? (par30Outstanding / totalOutstanding) * 100 : 0,
    par90Percentage: totalOutstanding > 0 ? (par90Outstanding / totalOutstanding) * 100 : 0,
    weightedDPD,
    portfolioAtRisk: par30Outstanding,
  };
}

export interface TopBorrower {
  loan_id: string;
  member_name: string;
  outstanding_principal: number;
  overdue_days: number;
  bucket: string;
}

export function getTopBorrowers(records: any[], limit: number = 10): TopBorrower[] {
  return records
    .filter((r) => r.outstanding_principal > 0)
    .sort((a, b) => (b.outstanding_principal || 0) - (a.outstanding_principal || 0))
    .slice(0, limit)
    .map((r) => ({
      loan_id: r.loan_id,
      member_name: r.member_name,
      outstanding_principal: r.outstanding_principal,
      overdue_days: r.overdue_days || 0,
      bucket: r.bucket || 'unknown',
    }));
}
