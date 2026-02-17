export interface WorkbookMetadata {
  fileName: string;
  fileSize: number;
  sheets: SheetInfo[];
  uploadedAt: Date;
}

export interface SheetInfo {
  name: string;
  rowCount: number;
  colCount: number;
  hasHiddenColumns: boolean;
  hiddenColumns: number[];
}

export interface ParseProgress {
  stage: 'reading' | 'parsing' | 'detecting' | 'complete';
  progress: number;
  message: string;
}

export interface DetectedHeader {
  column: string;
  index: number;
  sampleValues: string[];
  isHidden: boolean;
}

export interface ParsedData {
  headers: DetectedHeader[];
  rows: any[][];
  metadata: WorkbookMetadata;
}

export type ImportStep = 'upload' | 'sheet-select' | 'mapping' | 'validation' | 'complete';
