export function normalizeNumber(value: any): number | null {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  // Already a number
  if (typeof value === 'number') {
    return value;
  }

  const str = String(value).trim();

  // Handle empty
  if (str === '' || str === '-' || str === 'N/A') {
    return null;
  }

  // Remove commas and spaces
  let cleaned = str.replace(/,/g, '').replace(/\s/g, '');

  // Handle parentheses as negative
  if (cleaned.startsWith('(') && cleaned.endsWith(')')) {
    cleaned = '-' + cleaned.slice(1, -1);
  }

  // Parse
  const num = parseFloat(cleaned);
  return isNaN(num) ? null : num;
}

export function normalizeText(value: any): string {
  if (value === null || value === undefined) {
    return '';
  }
  return String(value).trim();
}
