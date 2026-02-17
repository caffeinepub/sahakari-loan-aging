import { useState, useCallback } from 'react';
import { Upload, FileSpreadsheet, CheckCircle2, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { parseExcelFile, extractSheetData } from './excelParser';
import { WorkbookMetadata, ParsedData, ImportStep } from './types';
import SheetSelector from './SheetSelector';
import FieldMappingScreen from '@/features/mapping/FieldMappingScreen';
import ValidationReportScreen from '@/features/cleaning/ValidationReportScreen';
import { toast } from 'sonner';
import { useCurrentPeriod } from '@/features/periods/useCurrentPeriod';

export default function ImportWizard() {
  const [step, setStep] = useState<ImportStep>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [metadata, setMetadata] = useState<WorkbookMetadata | null>(null);
  const [parsedData, setParsedData] = useState<ParsedData | null>(null);
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { createPeriod } = useCurrentPeriod();

  const handleFileSelect = useCallback(
    async (selectedFile: File) => {
      setFile(selectedFile);
      setIsProcessing(true);
      setProgress(0);
      setError(null);

      try {
        const meta = await parseExcelFile(selectedFile, (prog, msg) => {
          setProgress(prog);
          setProgressMessage(msg);
        });
        setMetadata(meta);
        setStep('sheet-select');
        toast.success('File uploaded successfully');
      } catch (error) {
        const errorMsg = 'Failed to parse file: ' + (error as Error).message;
        setError(errorMsg);
        toast.error(errorMsg);
      } finally {
        setIsProcessing(false);
      }
    },
    []
  );

  const handleSheetSelect = useCallback(
    async (sheetName: string, includeHidden: boolean) => {
      if (!file) return;

      setIsProcessing(true);
      setProgress(0);
      setProgressMessage('Extracting sheet data...');
      setError(null);

      try {
        const data = await extractSheetData(file, sheetName, includeHidden);
        setParsedData(data);
        setStep('mapping');
        toast.success('Sheet data extracted');
      } catch (error) {
        const errorMsg = 'Failed to extract sheet: ' + (error as Error).message;
        setError(errorMsg);
        toast.error(errorMsg);
      } finally {
        setIsProcessing(false);
      }
    },
    [file]
  );

  const handleMappingComplete = useCallback(() => {
    setStep('validation');
  }, []);

  const handleValidationComplete = useCallback(
    async (cleanedData: any[], periodName: string) => {
      try {
        await createPeriod(periodName, cleanedData, parsedData?.metadata || null);
        setStep('complete');
        toast.success('Period created successfully');
      } catch (error) {
        toast.error('Failed to create period: ' + (error as Error).message);
      }
    },
    [createPeriod, parsedData]
  );

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && (droppedFile.name.endsWith('.xlsx') || droppedFile.name.endsWith('.xls'))) {
      handleFileSelect(droppedFile);
    } else {
      toast.error('Please upload an Excel file (.xlsx or .xls)');
    }
  };

  if (step === 'upload') {
    return (
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>Import CBS Excel File</CardTitle>
            <CardDescription>
              Upload your Core Banking System (CBS) loan data export to begin analysis
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!isProcessing ? (
              <>
                <div
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                  className="border-2 border-dashed rounded-lg p-12 text-center hover:border-primary/50 transition-colors cursor-pointer"
                  onClick={() => document.getElementById('file-input')?.click()}
                >
                  <div className="flex flex-col items-center gap-4">
                    <img
                      src="/assets/generated/empty-import-illustration.dim_1200x800.png"
                      alt="Upload illustration"
                      className="w-64 h-auto opacity-80"
                    />
                    <FileSpreadsheet className="h-12 w-12 text-muted-foreground" />
                    <div>
                      <p className="text-lg font-medium">Drop your Excel file here</p>
                      <p className="text-sm text-muted-foreground mt-1">or click to browse</p>
                    </div>
                    <Button variant="outline">
                      <Upload className="mr-2 h-4 w-4" />
                      Select File
                    </Button>
                  </div>
                  <input
                    id="file-input"
                    type="file"
                    accept=".xlsx,.xls"
                    className="hidden"
                    onChange={(e) => {
                      const selectedFile = e.target.files?.[0];
                      if (selectedFile) handleFileSelect(selectedFile);
                    }}
                  />
                </div>
                {error && (
                  <Alert variant="destructive" className="mt-4">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
              </>
            ) : (
              <div className="space-y-4">
                <Progress value={progress} />
                <p className="text-sm text-center text-muted-foreground">{progressMessage}</p>
              </div>
            )}

            <Alert className="mt-6">
              <AlertDescription>
                <strong>Offline Processing:</strong> Your file is processed entirely in your browser. No
                data is uploaded to any server. The Excel parsing library is loaded from a CDN on first use.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (step === 'sheet-select' && metadata) {
    return <SheetSelector metadata={metadata} onSelect={handleSheetSelect} isProcessing={isProcessing} />;
  }

  if (step === 'mapping' && parsedData) {
    return <FieldMappingScreen parsedData={parsedData} onComplete={handleMappingComplete} />;
  }

  if (step === 'validation' && parsedData) {
    return <ValidationReportScreen parsedData={parsedData} onComplete={handleValidationComplete} />;
  }

  if (step === 'complete') {
    return (
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <CheckCircle2 className="h-16 w-16 text-green-500 mx-auto" />
              <h2 className="text-2xl font-bold">Import Complete!</h2>
              <p className="text-muted-foreground">
                Your data has been processed and is ready for analysis.
              </p>
              <Button onClick={() => window.location.reload()}>View Dashboard</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return null;
}
