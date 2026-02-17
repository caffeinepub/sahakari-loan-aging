import { isValidBSDate, bsToAd, getDaysInBSMonth } from './bsCalendar';

export interface ParsedDate {
  original: string;
  normalized: Date | null;
  format: 'BS' | 'AD' | 'unknown';
  isAmbiguous: boolean;
  error?: string;
  lenientlyAccepted?: boolean;
}

const BS_PATTERNS = [
  /(\d{4})[\/\-\.](\d{1,2})[\/\-\.](\d{1,2})/, // YYYY/MM/DD or YYYY-MM-DD
  /(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{4})/, // DD/MM/YYYY
];

export interface ParseOptions {
  lenientBSMode?: boolean;
}

export function parseDate(value: any, options: ParseOptions = {}): ParsedDate {
  if (!value) {
    return {
      original: String(value),
      normalized: null,
      format: 'unknown',
      isAmbiguous: false,
      error: 'Empty value',
    };
  }

  const str = String(value).trim();

  // Try Excel date number
  if (!isNaN(Number(str)) && Number(str) > 25000 && Number(str) < 50000) {
    const excelEpoch = new Date(1899, 11, 30);
    const date = new Date(excelEpoch.getTime() + Number(str) * 86400000);
    return {
      original: str,
      normalized: date,
      format: 'AD',
      isAmbiguous: false,
    };
  }

  // Try BS patterns
  for (const pattern of BS_PATTERNS) {
    const match = str.match(pattern);
    if (match) {
      const [, p1, p2, p3] = match;
      let year: number, month: number, day: number;

      if (p1.length === 4) {
        // YYYY/MM/DD
        year = parseInt(p1);
        month = parseInt(p2);
        day = parseInt(p3);
      } else {
        // DD/MM/YYYY
        day = parseInt(p1);
        month = parseInt(p2);
        year = parseInt(p3);
      }

      // Check if it looks like BS (year > 2000)
      if (year >= 2000 && year <= 2100) {
        if (isValidBSDate(year, month, day)) {
          const adDate = bsToAd(year, month, day);
          return {
            original: str,
            normalized: adDate,
            format: 'BS',
            isAmbiguous: false,
          };
        } else {
          // Invalid BS date - handle based on lenient mode
          if (options.lenientBSMode) {
            // Special handling for day=32: always accept and normalize deterministically
            // Clamp month to valid range first
            const clampedMonth = Math.max(1, Math.min(month, 12));
            
            let normalizedDay = day;
            let normalizedMonth = clampedMonth;
            
            // For day=32, use a deterministic normalization strategy:
            // If the month has 32 days, use day 32; otherwise use the last valid day
            const maxDays = getDaysInBSMonth(year, normalizedMonth);
            
            if (day === 32) {
              // Day 32 is common in CBS exports - accept it deterministically
              if (maxDays >= 32) {
                normalizedDay = 32;
              } else {
                // Use the last valid day of the month
                normalizedDay = maxDays;
              }
            } else {
              // For other invalid days, clamp to valid range
              normalizedDay = Math.max(1, Math.min(day, maxDays));
            }
            
            const adDate = bsToAd(year, normalizedMonth, normalizedDay);
            
            // If conversion still fails, use a safe fallback
            const fallbackDate = adDate || new Date(year - 57, normalizedMonth - 1, Math.min(normalizedDay, 28));
            
            return {
              original: str,
              normalized: fallbackDate,
              format: 'BS',
              isAmbiguous: false,
              lenientlyAccepted: true,
              error: day === 32 
                ? `BS date with day=32 (${year}/${month}/${day}) accepted in lenient mode (normalized to ${year}/${normalizedMonth}/${normalizedDay})`
                : `Invalid BS date ${year}/${month}/${day} accepted in lenient mode (normalized to ${year}/${normalizedMonth}/${normalizedDay})`,
            };
          } else {
            // Strict mode: return null
            return {
              original: str,
              normalized: null,
              format: 'BS',
              isAmbiguous: false,
              error: `Invalid BS date: ${year}/${month}/${day}`,
            };
          }
        }
      }

      // Try as AD
      try {
        const adDate = new Date(year, month - 1, day);
        if (!isNaN(adDate.getTime())) {
          return {
            original: str,
            normalized: adDate,
            format: 'AD',
            isAmbiguous: false,
          };
        }
      } catch {
        // Continue
      }
    }
  }

  // Try standard Date parsing
  try {
    const date = new Date(str);
    if (!isNaN(date.getTime())) {
      return {
        original: str,
        normalized: date,
        format: 'AD',
        isAmbiguous: true,
      };
    }
  } catch {
    // Continue
  }

  return {
    original: str,
    normalized: null,
    format: 'unknown',
    isAmbiguous: false,
    error: 'Unable to parse date',
  };
}

export function normalizeDateField(value: any, options: ParseOptions = {}): Date | null {
  const parsed = parseDate(value, options);
  return parsed.normalized;
}
