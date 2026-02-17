import { CanonicalField, CANONICAL_FIELDS } from './canonicalFields';
import { DetectedHeader } from '@/features/import/types';

export interface FieldMapping {
  canonicalKey: string;
  detectedColumn: string;
  detectedIndex: number;
  confidence: number;
  isManual: boolean;
}

function normalizeString(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function calculateSimilarity(str1: string, str2: string): number {
  const norm1 = normalizeString(str1);
  const norm2 = normalizeString(str2);

  // Exact match
  if (norm1 === norm2) return 1.0;

  // Contains match
  if (norm1.includes(norm2) || norm2.includes(norm1)) return 0.8;

  // Word overlap
  const words1 = norm1.split(' ');
  const words2 = norm2.split(' ');
  const overlap = words1.filter((w) => words2.includes(w)).length;
  const maxWords = Math.max(words1.length, words2.length);

  return overlap / maxWords;
}

export function fuzzyMatchFields(headers: DetectedHeader[]): FieldMapping[] {
  const mappings: FieldMapping[] = [];

  for (const field of CANONICAL_FIELDS) {
    let bestMatch: { header: DetectedHeader; score: number } | null = null;

    for (const header of headers) {
      // Check against field label and aliases
      const scores = [field.label, ...field.aliases].map((alias) =>
        calculateSimilarity(header.column, alias)
      );
      const maxScore = Math.max(...scores);

      if (maxScore > 0.5 && (!bestMatch || maxScore > bestMatch.score)) {
        bestMatch = { header, score: maxScore };
      }
    }

    if (bestMatch) {
      mappings.push({
        canonicalKey: field.key,
        detectedColumn: bestMatch.header.column,
        detectedIndex: bestMatch.header.index,
        confidence: bestMatch.score,
        isManual: false,
      });
    }
  }

  return mappings;
}

export function validateMappings(mappings: FieldMapping[]): { valid: boolean; missing: string[] } {
  const requiredKeys = CANONICAL_FIELDS.filter((f) => f.required).map((f) => f.key);
  const mappedKeys = mappings.map((m) => m.canonicalKey);
  const missing = requiredKeys.filter((k) => !mappedKeys.includes(k));

  return {
    valid: missing.length === 0,
    missing,
  };
}
