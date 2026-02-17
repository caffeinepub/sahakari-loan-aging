import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { ParsedData } from '@/features/import/types';
import { FieldMapping } from '@/features/mapping/fuzzyMatch';
import { cleanAndValidate, CleaningResult } from './cleaningPipeline';
import { AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { getLenientBSDateMode, setLenientBSDateMode } from '@/features/import/importSettings';

interface ValidationReportScreenProps {
  parsedData: ParsedData;
  onComplete: (cleanedData: any[], periodName: string) => void;
}

export default function ValidationReportScreen({ parsedData, onComplete }: ValidationReportScreenProps) {
  const [result, setResult] = useState<CleaningResult | null>(null);
  const [periodName, setPeriodName] = useState('');
  const [lenientMode, setLenientMode] = useState(true); // Default to true
  const [isLoadingSettings, setIsLoadingSettings] = useState(true);

  // Load lenient mode setting on mount
  useEffect(() => {
    getLenientBSDateMode().then((enabled) => {
      setLenientMode(enabled);
      setIsLoadingSettings(false);
    });
  }, []);

  // Run validation when settings are loaded or lenient mode changes
  useEffect(() => {
    if (isLoadingSettings) return;

    const mappingsJson = sessionStorage.getItem('fieldMappings');
    if (!mappingsJson) return;

    const mappings: FieldMapping[] = JSON.parse(mappingsJson);
    const cleaningResult = cleanAndValidate(parsedData, mappings, { lenientBSDateMode: lenientMode });
    setResult(cleaningResult);

    // Auto-generate period name
    const date = new Date();
    const defaultName = `Period ${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    setPeriodName(defaultName);
  }, [parsedData, lenientMode, isLoadingSettings]);

  const handleLenientModeToggle = async (checked: boolean) => {
    setLenientMode(checked);
    await setLenientBSDateMode(checked);
  };

  const handleContinue = () => {
    if (result && periodName) {
      onComplete(result.cleanedRecords, periodName);
    }
  };

  if (isLoadingSettings || !result) {
    return <div>Processing...</div>;
  }

  const hasBlockingIssues = result.stats.blockingIssuesCount > 0;
  const hasWarnings = result.stats.warningsCount > 0;
  const totalSkipped = result.skippedRows.length;

  const blockingIssues = result.issues.filter((i) => i.severity === 'blocking');
  const warnings = result.issues.filter((i) => i.severity === 'warning');

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Validation Report</CardTitle>
          <CardDescription>Review data quality and resolve any issues before proceeding</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Lenient BS Date Mode Toggle */}
          <Card className="bg-muted/30">
            <CardContent className="pt-6">
              <div className="flex items-start gap-4">
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <Label htmlFor="lenient-mode" className="text-base font-semibold cursor-pointer">
                      Lenient BS Date Mode
                    </Label>
                    <Switch
                      id="lenient-mode"
                      checked={lenientMode}
                      onCheckedChange={handleLenientModeToggle}
                    />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    When enabled, BS dates from Excel that don't match the official calendar (including day=32 values
                    common in CBS exports) will be accepted with a warning instead of blocking import. Day=32 dates are
                    normalized deterministically to valid dates.
                  </p>
                  {lenientMode && (
                    <Alert className="mt-2">
                      <Info className="h-4 w-4" />
                      <AlertDescription className="text-xs">
                        Lenient mode is active (default). Invalid BS dates including day=32 will be normalized to valid
                        dates and flagged with warnings (non-blocking).
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <p className="text-3xl font-bold">{result.stats.totalDataRows.toLocaleString()}</p>
                  <p className="text-sm text-muted-foreground">Total Records</p>
                  <p className="text-xs text-muted-foreground mt-1">(loan data rows only)</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <p className="text-3xl font-bold text-green-600">{result.stats.validDataRows.toLocaleString()}</p>
                  <p className="text-sm text-muted-foreground">Valid Records</p>
                  <p className="text-xs text-muted-foreground mt-1">(no blocking issues)</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <p className="text-3xl font-bold text-amber-600">{result.stats.issuesCount.toLocaleString()}</p>
                  <p className="text-sm text-muted-foreground">Total Issues</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    ({result.stats.blockingIssuesCount} blocking, {result.stats.warningsCount} warnings)
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {totalSkipped > 0 && (
            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>
                <strong>Auto-skipped {totalSkipped} non-data rows:</strong>
                {result.stats.skippedHeadings > 0 && ` ${result.stats.skippedHeadings} heading(s)`}
                {result.stats.skippedTotals > 0 && `, ${result.stats.skippedTotals} total/subtotal row(s)`}
                {result.stats.skippedBlanks > 0 && `, ${result.stats.skippedBlanks} blank row(s)`}. These rows are not
                included in the dataset and do not affect validation.
              </AlertDescription>
            </Alert>
          )}

          {hasBlockingIssues && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <strong>{result.stats.blockingIssuesCount} blocking issue(s) found.</strong> These must be resolved
                before you can continue. Review the issues below and fix them in your source file, or enable Lenient BS
                Date Mode if the issues are related to BS date formatting.
              </AlertDescription>
            </Alert>
          )}

          {!hasBlockingIssues && hasWarnings && (
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <strong>{result.stats.warningsCount} warning(s) found.</strong> These are non-blocking and you can
                proceed with import. Review warnings to ensure data quality meets your requirements.
              </AlertDescription>
            </Alert>
          )}

          {!hasBlockingIssues && !hasWarnings && (
            <Alert className="border-green-200 bg-green-50 text-green-900">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              <AlertDescription>
                <strong>All validation checks passed!</strong> Your data is ready to import.
              </AlertDescription>
            </Alert>
          )}

          <Tabs defaultValue={hasBlockingIssues ? 'blocking' : hasWarnings ? 'warnings' : 'blocking'}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="blocking">
                Blocking Issues
                {result.stats.blockingIssuesCount > 0 && (
                  <Badge variant="destructive" className="ml-2">
                    {result.stats.blockingIssuesCount}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="warnings">
                Warnings
                {result.stats.warningsCount > 0 && (
                  <Badge variant="outline" className="ml-2">
                    {result.stats.warningsCount}
                  </Badge>
                )}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="blocking" className="space-y-4">
              {blockingIssues.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <CheckCircle2 className="h-12 w-12 mx-auto mb-2 text-green-600" />
                  <p>No blocking issues found</p>
                </div>
              ) : (
                <ScrollArea className="h-[400px] rounded-md border p-4">
                  <div className="space-y-3">
                    {blockingIssues.map((issue, idx) => (
                      <Card key={idx} className="border-red-200 bg-red-50">
                        <CardContent className="pt-4">
                          <div className="flex items-start gap-3">
                            <AlertCircle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-sm">
                                Row {issue.rowIndex + 1} • {issue.field}
                              </p>
                              <p className="text-sm text-red-800 mt-1">{issue.issue}</p>
                              <p className="text-xs text-red-600 mt-1 font-mono break-all">
                                Value: {String(issue.value)}
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </TabsContent>

            <TabsContent value="warnings" className="space-y-4">
              {warnings.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <CheckCircle2 className="h-12 w-12 mx-auto mb-2 text-green-600" />
                  <p>No warnings</p>
                </div>
              ) : (
                <ScrollArea className="h-[400px] rounded-md border p-4">
                  <div className="space-y-3">
                    {warnings.map((issue, idx) => (
                      <Card key={idx} className="border-amber-200 bg-amber-50">
                        <CardContent className="pt-4">
                          <div className="flex items-start gap-3">
                            <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-sm">
                                Row {issue.rowIndex + 1} • {issue.field}
                              </p>
                              <p className="text-sm text-amber-800 mt-1">{issue.issue}</p>
                              <p className="text-xs text-amber-600 mt-1 font-mono break-all">
                                Value: {String(issue.value)}
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </TabsContent>
          </Tabs>

          <div className="space-y-4 pt-4 border-t">
            <div>
              <Label htmlFor="period-name">Period Name</Label>
              <Input
                id="period-name"
                value={periodName}
                onChange={(e) => setPeriodName(e.target.value)}
                placeholder="e.g., Period 2024-05"
                className="mt-1"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Give this import period a descriptive name for easy identification
              </p>
            </div>

            <div className="flex gap-3">
              <Button onClick={handleContinue} disabled={hasBlockingIssues || !periodName.trim()} className="flex-1">
                Create Period & Continue
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
