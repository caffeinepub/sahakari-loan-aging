import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Lock } from 'lucide-react';
import { useSecuritySettings } from './useSecuritySettings';

export default function LockScreen() {
  const [passphrase, setPassphrase] = useState('');
  const { setLocked } = useSecuritySettings();

  const handleUnlock = () => {
    // In a real implementation, verify passphrase against stored hash
    if (passphrase) {
      setLocked(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <Lock className="h-6 w-6 text-primary" />
          </div>
          <CardTitle>Unlock Application</CardTitle>
          <CardDescription>Enter your passphrase to access encrypted data</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="passphrase">Passphrase</Label>
            <Input
              id="passphrase"
              type="password"
              value={passphrase}
              onChange={(e) => setPassphrase(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleUnlock()}
              placeholder="Enter passphrase"
            />
          </div>
          <Button className="w-full" onClick={handleUnlock} disabled={!passphrase}>
            Unlock
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
