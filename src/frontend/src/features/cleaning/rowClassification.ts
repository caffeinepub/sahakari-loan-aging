/**
 * Row classification utilities to distinguish true loan data rows from
 * non-data rows (headings, totals, separators, blank rows).
 */

export type RowType = 'data' | 'heading' | 'total' | 'blank';

export interface RowClassification {
  type: RowType;
  reason: string;
}

/**
 * Normalize text for classification: lowercase, trim, collapse whitespace
 */
function normalizeForClassification(text: any): string {
  if (text === null || text === undefined) return '';
  return String(text).toLowerCase().trim().replace(/\s+/g, ' ');
}

/**
 * Check if a row is a heading row (product title, section header, etc.)
 */
function isHeadingRow(row: any[]): boolean {
  // Count non-empty cells
  const nonEmptyCells = row.filter((cell) => {
    const normalized = normalizeForClassification(cell);
    return normalized.length > 0;
  });

  // If only 1-2 cells have content, likely a heading
  if (nonEmptyCells.length <= 2) {
    const firstNonEmpty = normalizeForClassification(nonEmptyCells[0] || '');
    
    // Check for common heading patterns
    const headingPatterns = [
      /^agriculture\s+loan/,
      /^business\s+loan/,
      /^collector\s+loan/,
      /^education\s+loan/,
      /^housing\s+loan/,
      /^personal\s+loan/,
      /^vehicle\s+loan/,
      /^branch\s+and\s+products?$/,
      /^products?$/,
      /loan\s*\(\d+\)$/,  // e.g., "Agriculture Loan (40)"
    ];

    return headingPatterns.some((pattern) => pattern.test(firstNonEmpty));
  }

  return false;
}

/**
 * Check if a row is a total/subtotal row
 */
function isTotalRow(row: any[]): boolean {
  // Check first few cells for total keywords
  const firstCells = row.slice(0, 5).map(normalizeForClassification).join(' ');
  
  const totalPatterns = [
    /^product\s+wise\s+total/,
    /^sub\s*total/,
    /^grand\s+total/,
    /^total/,
    /^no\s+of\s+a\/c/,  // "No of A/C : 19"
  ];

  return totalPatterns.some((pattern) => pattern.test(firstCells));
}

/**
 * Check if a row is blank or separator
 */
function isBlankRow(row: any[]): boolean {
  return row.every((cell) => {
    const normalized = normalizeForClassification(cell);
    return normalized.length === 0;
  });
}

/**
 * Classify a single row
 */
export function classifyRow(row: any[]): RowClassification {
  // Check blank first (fastest)
  if (isBlankRow(row)) {
    return { type: 'blank', reason: 'Empty row' };
  }

  // Check for total rows
  if (isTotalRow(row)) {
    return { type: 'total', reason: 'Total/subtotal row' };
  }

  // Check for heading rows
  if (isHeadingRow(row)) {
    return { type: 'heading', reason: 'Product/section heading' };
  }

  // Default: assume it's a data row
  return { type: 'data', reason: '' };
}

/**
 * Classify all rows in a dataset
 */
export function classifyRows(rows: any[][]): RowClassification[] {
  return rows.map((row) => classifyRow(row));
}
