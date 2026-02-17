import { ParsedData } from '@/features/import/types';
import { FieldMapping } from '@/features/mapping/fuzzyMatch';
import { normalizeNumber, normalizeText } from './numberNormalize';
import { parseDate } from '@/lib/nepalDates/dateParse';
import { getCanonicalField } from '@/features/mapping/canonicalFields';
import { classifyRow, RowClassification } from './rowClassification';

export interface CleanedRecord {
  loan_id: string;
  member_name: string;
  product_code: string;
  disbursement_date: Date | null;
  maturity_date: Date | null;
  installment_amount: number | null;
  outstanding_principal: number | null;
  overdue_days: number | null;
  _raw: any[];
  _rowIndex: number;
}

export type IssueSeverity = 'blocking' | 'warning';

export interface ValidationIssue {
  rowIndex: number;
  field: string;
  issue: string;
  value: any;
  severity: IssueSeverity;
}

export interface SkippedRowInfo {
  rowIndex: number;
  reason: string;
  type: 'heading' | 'total' | 'blank';
}

export interface CleaningResult {
  cleanedRecords: CleanedRecord[];
  issues: ValidationIssue[];
  skippedRows: SkippedRowInfo[];
  stats: {
    totalRows: number;
    totalDataRows: number;
    validDataRows: number;
    issuesCount: number;
    blockingIssuesCount: number;
    warningsCount: number;
    skippedHeadings: number;
    skippedTotals: number;
    skippedBlanks: number;
  };
}

export interface CleaningOptions {
  lenientBSDateMode?: boolean;
}

export function cleanAndValidate(
  parsedData: ParsedData,
  mappings: FieldMapping[],
  options: CleaningOptions = {}
): CleaningResult {
  const cleanedRecords: CleanedRecord[] = [];
  const issues: ValidationIssue[] = [];
  const skippedRows: SkippedRowInfo[] = [];

  const mappingMap = new Map(mappings.map((m) => [m.canonicalKey, m.detectedIndex]));

  // Classify all rows first
  const classifications = parsedData.rows.map((row) => classifyRow(row));

  parsedData.rows.forEach((row, rowIndex) => {
    const classification = classifications[rowIndex];

    // Skip non-data rows
    if (classification.type !== 'data') {
      skippedRows.push({
        rowIndex,
        reason: classification.reason,
        type: classification.type,
      });
      return;
    }

    // Process data row
    const record: Partial<CleanedRecord> = {
      _raw: row,
      _rowIndex: rowIndex,
    };

    const rowIssues: ValidationIssue[] = [];

    // Map and clean each field
    for (const [canonicalKey, detectedIndex] of mappingMap.entries()) {
      const field = getCanonicalField(canonicalKey);
      if (!field) continue;

      const rawValue = row[detectedIndex];

      try {
        if (field.dataType === 'number') {
          const normalized = normalizeNumber(rawValue);
          (record as any)[canonicalKey] = normalized;

          if (field.required && normalized === null) {
            rowIssues.push({
              rowIndex,
              field: field.label,
              issue: 'Required field is empty',
              value: rawValue,
              severity: 'blocking',
            });
          }

          if (normalized !== null && normalized < 0 && canonicalKey !== 'overdue_days') {
            rowIssues.push({
              rowIndex,
              field: field.label,
              issue: 'Negative value not allowed',
              value: rawValue,
              severity: 'blocking',
            });
          }
        } else if (field.dataType === 'date') {
          const parsed = parseDate(rawValue, { lenientBSMode: options.lenientBSDateMode });
          (record as any)[canonicalKey] = parsed.normalized;

          if (parsed.lenientlyAccepted) {
            // Non-blocking warning for leniently accepted dates
            rowIssues.push({
              rowIndex,
              field: field.label,
              issue: 'Date accepted using lenient mode (may not match official BS calendar)',
              value: rawValue,
              severity: 'warning',
            });
          }

          if (field.required && parsed.normalized === null) {
            rowIssues.push({
              rowIndex,
              field: field.label,
              issue: 'Required date field is empty or invalid',
              value: rawValue,
              severity: 'blocking',
            });
          }
        } else {
          const normalized = normalizeText(rawValue);
          (record as any)[canonicalKey] = normalized;

          if (field.required && !normalized) {
            rowIssues.push({
              rowIndex,
              field: field.label,
              issue: 'Required field is empty',
              value: rawValue,
              severity: 'blocking',
            });
          }
        }
      } catch (error) {
        rowIssues.push({
          rowIndex,
          field: field.label,
          issue: `Error processing: ${(error as Error).message}`,
          value: rawValue,
          severity: 'blocking',
        });
      }
    }

    // Add all issues for this row
    issues.push(...rowIssues);

    // Add record to cleaned dataset
    cleanedRecords.push(record as CleanedRecord);
  });

  // Compute per-row validity: a row is valid if it has zero blocking issues
  const blockingIssues = issues.filter((i) => i.severity === 'blocking');
  const warnings = issues.filter((i) => i.severity === 'warning');
  const rowsWithBlockingIssues = new Set(blockingIssues.map((i) => i.rowIndex));
  const validDataRows = cleanedRecords.length - rowsWithBlockingIssues.size;

  // Count skipped rows by type
  const skippedHeadings = skippedRows.filter((s) => s.type === 'heading').length;
  const skippedTotals = skippedRows.filter((s) => s.type === 'total').length;
  const skippedBlanks = skippedRows.filter((s) => s.type === 'blank').length;

  return {
    cleanedRecords,
    issues,
    skippedRows,
    stats: {
      totalRows: parsedData.rows.length,
      totalDataRows: cleanedRecords.length,
      validDataRows,
      issuesCount: issues.length,
      blockingIssuesCount: blockingIssues.length,
      warningsCount: warnings.length,
      skippedHeadings,
      skippedTotals,
      skippedBlanks,
    },
  };
}
