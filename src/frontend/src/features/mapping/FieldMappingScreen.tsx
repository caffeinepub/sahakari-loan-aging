import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ParsedData } from '@/features/import/types';
import { CANONICAL_FIELDS, getCanonicalField } from './canonicalFields';
import { fuzzyMatchFields, validateMappings, FieldMapping } from './fuzzyMatch';
import { AlertCircle, CheckCircle2, HelpCircle } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface FieldMappingScreenProps {
  parsedData: ParsedData;
  onComplete: () => void;
}

export default function FieldMappingScreen({ parsedData, onComplete }: FieldMappingScreenProps) {
  const [mappings, setMappings] = useState<FieldMapping[]>([]);
  const [validation, setValidation] = useState<{ valid: boolean; missing: string[] }>({
    valid: false,
    missing: [],
  });

  useEffect(() => {
    const autoMappings = fuzzyMatchFields(parsedData.headers);
    setMappings(autoMappings);
    setValidation(validateMappings(autoMappings));
  }, [parsedData]);

  const handleMappingChange = (canonicalKey: string, detectedColumn: string) => {
    const header = parsedData.headers.find((h) => h.column === detectedColumn);
    if (!header) return;

    const newMappings = mappings.filter((m) => m.canonicalKey !== canonicalKey);
    if (detectedColumn !== 'none') {
      newMappings.push({
        canonicalKey,
        detectedColumn,
        detectedIndex: header.index,
        confidence: 1.0,
        isManual: true,
      });
    }

    setMappings(newMappings);
    setValidation(validateMappings(newMappings));
  };

  const getMappedColumn = (canonicalKey: string): string => {
    const mapping = mappings.find((m) => m.canonicalKey === canonicalKey);
    return mapping?.detectedColumn || 'none';
  };

  const getConfidence = (canonicalKey: string): number => {
    const mapping = mappings.find((m) => m.canonicalKey === canonicalKey);
    return mapping?.confidence || 0;
  };

  const handleContinue = () => {
    if (validation.valid) {
      // Store mappings in session for next step
      sessionStorage.setItem('fieldMappings', JSON.stringify(mappings));
      onComplete();
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Map Fields</CardTitle>
          <CardDescription>
            Match detected columns to standard loan fields. Required fields are marked with *
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {!validation.valid && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Missing required fields: {validation.missing.map((k) => getCanonicalField(k)?.label).join(', ')}
              </AlertDescription>
            </Alert>
          )}

          <div className="space-y-4">
            {CANONICAL_FIELDS.map((field) => {
              const mappedColumn = getMappedColumn(field.key);
              const confidence = getConfidence(field.key);
              const isMapped = mappedColumn !== 'none';

              return (
                <div key={field.key} className="flex items-start gap-4 p-4 border rounded-lg">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      <label className="font-medium">
                        {field.label}
                        {field.required && <span className="text-destructive ml-1">*</span>}
                      </label>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger>
                            <HelpCircle className="h-4 w-4 text-muted-foreground" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p className="max-w-xs">{field.description}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                      {isMapped && (
                        <Badge variant={confidence > 0.8 ? 'default' : 'secondary'}>
                          {confidence > 0.8 ? 'High' : 'Medium'} confidence
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Type: {field.dataType} • Common names: {field.aliases.slice(0, 3).join(', ')}
                    </p>
                  </div>

                  <div className="w-64">
                    <Select value={mappedColumn} onValueChange={(val) => handleMappingChange(field.key, val)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select column..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">
                          <span className="text-muted-foreground">Not mapped</span>
                        </SelectItem>
                        {parsedData.headers.map((header) => (
                          <SelectItem key={header.column} value={header.column}>
                            {header.column}
                            {header.isHidden && <Badge variant="outline" className="ml-2">Hidden</Badge>}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="w-8 flex items-center justify-center">
                    {isMapped ? (
                      <CheckCircle2 className="h-5 w-5 text-green-500" />
                    ) : field.required ? (
                      <AlertCircle className="h-5 w-5 text-destructive" />
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => window.location.reload()}>
              Cancel
            </Button>
            <Button onClick={handleContinue} disabled={!validation.valid}>
              Continue to Validation
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
