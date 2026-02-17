export type RiskCategory = 'Low' | 'Moderate' | 'High' | 'Critical';

export interface RiskScore {
  score: number;
  category: RiskCategory;
  factors: {
    overdueComponent: number;
    sizeComponent: number;
    ageComponent: number;
    productComponent: number;
  };
}

export interface RiskSettings {
  overdueWeight: number;
  sizeWeight: number;
  ageWeight: number;
  productWeight: number;
  thresholds: {
    low: number;
    moderate: number;
    high: number;
  };
}

export const DEFAULT_RISK_SETTINGS: RiskSettings = {
  overdueWeight: 0.5,
  sizeWeight: 0.2,
  ageWeight: 0.2,
  productWeight: 0.1,
  thresholds: {
    low: 30,
    moderate: 50,
    high: 70,
  },
};

export function computeRiskScore(record: any, settings: RiskSettings = DEFAULT_RISK_SETTINGS): RiskScore {
  const overdueDays = record.overdue_days || 0;
  const outstanding = record.outstanding_principal || 0;

  // Overdue component (0-100)
  const overdueComponent = Math.min(100, (overdueDays / 180) * 100);

  // Size component (0-100, normalized by portfolio)
  const sizeComponent = Math.min(100, (outstanding / 10000000) * 100);

  // Age component (placeholder - would need disbursement date)
  const ageComponent = 0;

  // Product component (placeholder)
  const productComponent = 0;

  const score =
    overdueComponent * settings.overdueWeight +
    sizeComponent * settings.sizeWeight +
    ageComponent * settings.ageWeight +
    productComponent * settings.productWeight;

  let category: RiskCategory = 'Low';
  if (score >= settings.thresholds.high) {
    category = 'Critical';
  } else if (score >= settings.thresholds.moderate) {
    category = 'High';
  } else if (score >= settings.thresholds.low) {
    category = 'Moderate';
  }

  return {
    score,
    category,
    factors: {
      overdueComponent,
      sizeComponent,
      ageComponent,
      productComponent,
    },
  };
}

export function computeRiskDistribution(records: any[]): Record<RiskCategory, number> {
  const distribution: Record<RiskCategory, number> = {
    Low: 0,
    Moderate: 0,
    High: 0,
    Critical: 0,
  };

  records.forEach((record) => {
    const risk = computeRiskScore(record);
    distribution[risk.category]++;
  });

  return distribution;
}
