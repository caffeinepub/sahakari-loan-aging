// Bikram Sambat calendar data (2070-2090 BS)
const BS_MONTH_DAYS: Record<number, number[]> = {
  2070: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2071: [31, 31, 32, 31, 32, 30, 30, 29, 30, 29, 30, 30],
  2072: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2073: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2074: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2075: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  2076: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2077: [30, 32, 31, 32, 31, 31, 29, 30, 30, 29, 29, 31],
  2078: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2079: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  2080: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2081: [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30],
  2082: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2083: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  2084: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2085: [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30],
  2086: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2087: [31, 32, 31, 32, 31, 30, 30, 29, 30, 29, 30, 30],
  2088: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
  2089: [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30],
  2090: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
};

export function getDaysInBSMonth(year: number, month: number): number {
  const monthData = BS_MONTH_DAYS[year];
  if (!monthData) return 30; // Default fallback
  return monthData[month - 1] || 30;
}

export function isValidBSDate(year: number, month: number, day: number): boolean {
  if (month < 1 || month > 12) return false;
  if (day < 1) return false;
  const maxDays = getDaysInBSMonth(year, month);
  return day <= maxDays;
}

// Approximate BS to AD conversion (simplified)
export function bsToAd(bsYear: number, bsMonth: number, bsDay: number): Date | null {
  if (!isValidBSDate(bsYear, bsMonth, bsDay)) return null;

  // Approximate: BS 2000/01/01 ≈ AD 1943/04/14
  // BS is roughly 56-57 years ahead of AD
  const adYear = bsYear - 57;
  const adMonth = bsMonth + 3; // Rough approximation
  const adDay = bsDay;

  try {
    return new Date(adYear, adMonth, adDay);
  } catch {
    return null;
  }
}
