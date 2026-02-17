import { WorkbookMetadata, SheetInfo, ParsedData, DetectedHeader } from './types';

// Lightweight Excel parser using native browser APIs
// Note: This is a simplified implementation. For production, consider using SheetJS (xlsx) library
// which is available via CDN: https://cdn.sheetjs.com/xlsx-latest/package/dist/xlsx.full.min.js

interface CellValue {
  v: any;
  t?: string;
}

interface Sheet {
  [key: string]: CellValue | any;
}

interface Workbook {
  SheetNames: string[];
  Sheets: { [key: string]: Sheet };
}

// Simple CSV parser as fallback
function parseCSV(text: string): string[][] {
  const lines = text.split('\n');
  return lines.map((line) => {
    const values: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        values.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    values.push(current.trim());
    return values;
  });
}

// Load SheetJS dynamically from CDN
let sheetJSLoaded = false;
let sheetJSPromise: Promise<any> | null = null;

async function loadSheetJS(): Promise<any> {
  if (sheetJSLoaded && (window as any).XLSX) {
    return (window as any).XLSX;
  }

  if (sheetJSPromise) {
    return sheetJSPromise;
  }

  sheetJSPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://cdn.sheetjs.com/xlsx-0.20.1/package/dist/xlsx.full.min.js';
    script.onload = () => {
      sheetJSLoaded = true;
      resolve((window as any).XLSX);
    };
    script.onerror = () => reject(new Error('Failed to load Excel parser library'));
    document.head.appendChild(script);
  });

  return sheetJSPromise;
}

export async function parseExcelFile(
  file: File,
  onProgress?: (progress: number, message: string) => void
): Promise<WorkbookMetadata> {
  return new Promise(async (resolve, reject) => {
    try {
      onProgress?.(10, 'Loading Excel library...');
      const XLSX = await loadSheetJS();

      const reader = new FileReader();

      reader.onprogress = (e) => {
        if (e.lengthComputable && onProgress) {
          const progress = 10 + (e.loaded / e.total) * 30;
          onProgress(progress, 'Reading file...');
        }
      };

      reader.onload = (e) => {
        try {
          onProgress?.(40, 'Parsing workbook...');
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: 'array', cellStyles: true });

          onProgress?.(70, 'Analyzing sheets...');
          const sheets: SheetInfo[] = workbook.SheetNames.map((name: string) => {
            const sheet = workbook.Sheets[name];
            const range = XLSX.utils.decode_range(sheet['!ref'] || 'A1');
            const hiddenCols: number[] = [];

            // Detect hidden columns
            if (sheet['!cols']) {
              sheet['!cols'].forEach((col: any, idx: number) => {
                if (col && col.hidden) {
                  hiddenCols.push(idx);
                }
              });
            }

            return {
              name,
              rowCount: range.e.r - range.s.r + 1,
              colCount: range.e.c - range.s.c + 1,
              hasHiddenColumns: hiddenCols.length > 0,
              hiddenColumns: hiddenCols,
            };
          });

          onProgress?.(100, 'Complete');

          resolve({
            fileName: file.name,
            fileSize: file.size,
            sheets,
            uploadedAt: new Date(),
          });
        } catch (error) {
          reject(error);
        }
      };

      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsArrayBuffer(file);
    } catch (error) {
      reject(error);
    }
  });
}

export async function extractSheetData(
  file: File,
  sheetName: string,
  includeHidden: boolean = false
): Promise<ParsedData> {
  const XLSX = await loadSheetJS();
  const data = await file.arrayBuffer();
  const workbook = XLSX.read(data, { type: 'array', cellStyles: true });
  const sheet = workbook.Sheets[sheetName];

  if (!sheet) {
    throw new Error(`Sheet "${sheetName}" not found`);
  }

  const range = XLSX.utils.decode_range(sheet['!ref'] || 'A1');
  const headers: DetectedHeader[] = [];
  const rows: any[][] = [];

  // Detect headers (handle multi-row headers by taking first non-empty row)
  let headerRow = range.s.r;
  for (let R = range.s.r; R <= Math.min(range.s.r + 5, range.e.r); R++) {
    let hasContent = false;
    for (let C = range.s.c; C <= range.e.c; C++) {
      const cellAddress = XLSX.utils.encode_cell({ r: R, c: C });
      const cell = sheet[cellAddress];
      if (cell && cell.v) {
        hasContent = true;
        break;
      }
    }
    if (hasContent) {
      headerRow = R;
      break;
    }
  }

  // Extract headers
  for (let C = range.s.c; C <= range.e.c; C++) {
    const isHidden = sheet['!cols']?.[C]?.hidden || false;
    if (!includeHidden && isHidden) continue;

    const cellAddress = XLSX.utils.encode_cell({ r: headerRow, c: C });
    const cell = sheet[cellAddress];
    const headerValue = cell ? String(cell.v || `Column_${C}`) : `Column_${C}`;

    // Get sample values
    const samples: string[] = [];
    for (let R = headerRow + 1; R <= Math.min(headerRow + 5, range.e.r); R++) {
      const sampleAddress = XLSX.utils.encode_cell({ r: R, c: C });
      const sampleCell = sheet[sampleAddress];
      if (sampleCell && sampleCell.v) {
        samples.push(String(sampleCell.v));
      }
    }

    headers.push({
      column: headerValue.trim(),
      index: C,
      sampleValues: samples,
      isHidden,
    });
  }

  // Extract data rows
  for (let R = headerRow + 1; R <= range.e.r; R++) {
    const row: any[] = [];
    for (let C = range.s.c; C <= range.e.c; C++) {
      const isHidden = sheet['!cols']?.[C]?.hidden || false;
      if (!includeHidden && isHidden) continue;

      const cellAddress = XLSX.utils.encode_cell({ r: R, c: C });
      const cell = sheet[cellAddress];
      row.push(cell ? cell.v : null);
    }
    rows.push(row);
  }

  return {
    headers,
    rows,
    metadata: {
      fileName: file.name,
      fileSize: file.size,
      sheets: [
        {
          name: sheetName,
          rowCount: rows.length,
          colCount: headers.length,
          hasHiddenColumns: headers.some((h) => h.isHidden),
          hiddenColumns: headers.filter((h) => h.isHidden).map((h) => h.index),
        },
      ],
      uploadedAt: new Date(),
    },
  };
}
