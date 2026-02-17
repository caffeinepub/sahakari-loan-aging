import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { WorkbookMetadata } from './types';
import { FileSpreadsheet, Eye, EyeOff } from 'lucide-react';

interface SheetSelectorProps {
  metadata: WorkbookMetadata;
  onSelect: (sheetName: string, includeHidden: boolean) => void;
  isProcessing: boolean;
}

export default function SheetSelector({ metadata, onSelect, isProcessing }: SheetSelectorProps) {
  const [selectedSheet, setSelectedSheet] = useState(metadata.sheets[0]?.name || '');
  const [includeHidden, setIncludeHidden] = useState(false);

  const handleContinue = () => {
    if (selectedSheet) {
      onSelect(selectedSheet, includeHidden);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Select Sheet</CardTitle>
          <CardDescription>Choose which sheet to import from {metadata.fileName}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <RadioGroup value={selectedSheet} onValueChange={setSelectedSheet}>
            {metadata.sheets.map((sheet) => (
              <div key={sheet.name} className="flex items-center space-x-3 p-4 border rounded-lg">
                <RadioGroupItem value={sheet.name} id={sheet.name} />
                <Label htmlFor={sheet.name} className="flex-1 cursor-pointer">
                  <div className="flex items-center gap-2">
                    <FileSpreadsheet className="h-4 w-4" />
                    <span className="font-medium">{sheet.name}</span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">
                    {sheet.rowCount.toLocaleString()} rows × {sheet.colCount} columns
                    {sheet.hasHiddenColumns && (
                      <span className="ml-2 text-amber-600">
                        ({sheet.hiddenColumns.length} hidden columns)
                      </span>
                    )}
                  </p>
                </Label>
              </div>
            ))}
          </RadioGroup>

          {metadata.sheets.find((s) => s.name === selectedSheet)?.hasHiddenColumns && (
            <div className="flex items-center space-x-2 p-4 bg-muted/50 rounded-lg">
              <Checkbox
                id="include-hidden"
                checked={includeHidden}
                onCheckedChange={(checked) => setIncludeHidden(checked as boolean)}
              />
              <Label htmlFor="include-hidden" className="cursor-pointer flex items-center gap-2">
                {includeHidden ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                Include hidden columns
              </Label>
            </div>
          )}

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => window.location.reload()}>
              Cancel
            </Button>
            <Button onClick={handleContinue} disabled={!selectedSheet || isProcessing}>
              {isProcessing ? 'Processing...' : 'Continue'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
