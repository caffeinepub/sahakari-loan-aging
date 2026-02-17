export const AGING_BUCKETS = [
  { key: 'current', label: 'Current (0 days)', min: 0, max: 0 },
  { key: '1-30', label: '1-30 days', min: 1, max: 30 },
  { key: '31-60', label: '31-60 days', min: 31, max: 60 },
  { key: '61-90', label: '61-90 days', min: 61, max: 90 },
  { key: '91-180', label: '91-180 days', min: 91, max: 180 },
  { key: '181-365', label: '181-365 days', min: 181, max: 365 },
  { key: '365+', label: '365+ days', min: 365, max: Infinity },
];

export function assignBucket(overdueDays: number | null): string {
  if (overdueDays === null || overdueDays < 0) return 'unknown';

  for (const bucket of AGING_BUCKETS) {
    if (overdueDays >= bucket.min && overdueDays <= bucket.max) {
      return bucket.key;
    }
  }

  return 'unknown';
}

export interface BucketDistribution {
  bucket: string;
  label: string;
  count: number;
  totalOutstanding: number;
  percentage: number;
}

export function computeBucketDistribution(records: any[]): BucketDistribution[] {
  const bucketMap = new Map<string, { count: number; totalOutstanding: number }>();

  AGING_BUCKETS.forEach((b) => {
    bucketMap.set(b.key, { count: 0, totalOutstanding: 0 });
  });

  let totalOutstanding = 0;

  records.forEach((record) => {
    const bucket = assignBucket(record.overdue_days);
    const outstanding = record.outstanding_principal || 0;
    totalOutstanding += outstanding;

    const current = bucketMap.get(bucket);
    if (current) {
      current.count++;
      current.totalOutstanding += outstanding;
    }
  });

  return AGING_BUCKETS.map((b) => {
    const data = bucketMap.get(b.key)!;
    return {
      bucket: b.key,
      label: b.label,
      count: data.count,
      totalOutstanding: data.totalOutstanding,
      percentage: totalOutstanding > 0 ? (data.totalOutstanding / totalOutstanding) * 100 : 0,
    };
  });
}
