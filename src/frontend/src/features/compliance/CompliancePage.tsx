import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { ExternalLink, Shield, BookOpen, FileText, Info } from 'lucide-react';
import { COMPLIANCE_REFERENCES, COMPLIANCE_DISCLAIMER } from './references';

export default function CompliancePage() {
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'law':
        return <Shield className="h-4 w-4" />;
      case 'directive':
        return <FileText className="h-4 w-4" />;
      case 'guideline':
        return <BookOpen className="h-4 w-4" />;
      default:
        return <Info className="h-4 w-4" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'law':
        return 'default';
      case 'directive':
        return 'secondary';
      case 'guideline':
        return 'outline';
      default:
        return 'outline';
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Compliance & References</h2>
        <p className="text-muted-foreground mt-2">
          Legal framework and regulatory resources for Nepali credit cooperatives
        </p>
      </div>

      <Alert>
        <Shield className="h-4 w-4" />
        <AlertDescription className="text-sm whitespace-pre-line">{COMPLIANCE_DISCLAIMER}</AlertDescription>
      </Alert>

      <div className="space-y-4">
        {COMPLIANCE_REFERENCES.map((ref, idx) => (
          <Card key={idx}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <CardTitle className="flex items-center gap-2">
                    {getCategoryIcon(ref.category)}
                    {ref.title}
                  </CardTitle>
                  <CardDescription>{ref.description}</CardDescription>
                </div>
                <Badge variant={getCategoryColor(ref.category) as any}>{ref.category}</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <a
                href={ref.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
              >
                Visit Resource
                <ExternalLink className="h-3 w-3" />
              </a>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Key Metrics Explained</CardTitle>
          <CardDescription>Understanding regulatory concepts used in this application</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h4 className="font-medium mb-1">Portfolio at Risk (PAR)</h4>
            <p className="text-sm text-muted-foreground">
              PAR measures the portion of the loan portfolio that is at risk due to outstanding payments. PAR&gt;30
              includes all loans with payments overdue by more than 30 days. This is a key indicator monitored by
              regulators.
            </p>
          </div>
          <div>
            <h4 className="font-medium mb-1">Days Past Due (DPD)</h4>
            <p className="text-sm text-muted-foreground">
              The number of days a payment is overdue. Weighted DPD considers the outstanding balance of each loan
              to provide a portfolio-level measure of delinquency severity.
            </p>
          </div>
          <div>
            <h4 className="font-medium mb-1">Loan Classification</h4>
            <p className="text-sm text-muted-foreground">
              Nepal Rastra Bank requires financial institutions to classify loans based on aging and other factors.
              This application uses standard aging buckets aligned with regulatory expectations.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
