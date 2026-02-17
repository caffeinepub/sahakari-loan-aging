import { Card, CardContent } from '@/components/ui/card';
import { Shield, Lock, HardDrive } from 'lucide-react';

export default function PrivacyPanel() {
  return (
    <Card className="bg-muted/50">
      <CardContent className="pt-6">
        <div className="flex items-start gap-4">
          <Shield className="h-6 w-6 text-primary mt-1" />
          <div className="flex-1 space-y-2">
            <h3 className="font-semibold">Privacy & Security</h3>
            <div className="grid md:grid-cols-3 gap-4 text-sm text-muted-foreground">
              <div className="flex items-start gap-2">
                <Lock className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <p>
                  <strong>Local Processing:</strong> All data is processed entirely in your browser. No files are
                  uploaded to any server.
                </p>
              </div>
              <div className="flex items-start gap-2">
                <HardDrive className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <p>
                  <strong>Offline Storage:</strong> Periods are saved locally in your browser's IndexedDB. Data
                  remains on your device.
                </p>
              </div>
              <div className="flex items-start gap-2">
                <Shield className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <p>
                  <strong>No External Calls:</strong> The application works completely offline. Your financial data
                  never leaves your computer.
                </p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
