import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Lightbulb, AlertTriangle } from 'lucide-react';

export default function SuggestedNextSteps() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Lightbulb className="h-5 w-5 text-amber-500" />
          Suggested Next Steps
        </CardTitle>
        <CardDescription>General guidance based on aging severity</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription className="text-xs">
            This guidance is for informational purposes only and does not constitute legal or financial advice.
            Always follow your institution's policies and applicable regulations.
          </AlertDescription>
        </Alert>

        <div className="space-y-3">
          <div className="border-l-4 border-blue-500 pl-3 py-2">
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="outline" className="bg-blue-500/10 text-blue-700 dark:text-blue-400">
                1-30 Days
              </Badge>
              <span className="text-sm font-medium">Early Delinquency</span>
            </div>
            <p className="text-sm text-muted-foreground">
              • Send friendly payment reminder via SMS/call
              <br />
              • Verify contact information is current
              <br />• Document all communication attempts
            </p>
          </div>

          <div className="border-l-4 border-amber-500 pl-3 py-2">
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="outline" className="bg-amber-500/10 text-amber-700 dark:text-amber-400">
                31-60 Days
              </Badge>
              <span className="text-sm font-medium">Moderate Delinquency</span>
            </div>
            <p className="text-sm text-muted-foreground">
              • Schedule in-person meeting with borrower
              <br />
              • Assess financial situation and payment capacity
              <br />• Consider restructuring options if appropriate
            </p>
          </div>

          <div className="border-l-4 border-orange-500 pl-3 py-2">
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="outline" className="bg-orange-500/10 text-orange-700 dark:text-orange-400">
                61-90 Days
              </Badge>
              <span className="text-sm font-medium">Serious Delinquency</span>
            </div>
            <p className="text-sm text-muted-foreground">
              • Send formal notice letter
              <br />
              • Escalate to collections team
              <br />• Review collateral and guarantor status
            </p>
          </div>

          <div className="border-l-4 border-destructive pl-3 py-2">
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="outline" className="bg-destructive/10 text-destructive">
                90+ Days
              </Badge>
              <span className="text-sm font-medium">Severe Delinquency</span>
            </div>
            <p className="text-sm text-muted-foreground">
              • Initiate legal proceedings if necessary
              <br />
              • Engage guarantors and collateral recovery
              <br />• Consider write-off procedures per policy
            </p>
          </div>
        </div>

        <div className="pt-2 text-xs text-muted-foreground">
          <p className="font-medium mb-1">Best Practices:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>Document all interactions in the activity log</li>
            <li>Set realistic due dates for follow-up actions</li>
            <li>Escalate promptly when borrower is unresponsive</li>
            <li>Review high-risk accounts daily</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
