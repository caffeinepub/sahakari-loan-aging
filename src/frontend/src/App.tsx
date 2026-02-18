import { useState, useEffect } from 'react';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';
import AppLayout from '@/components/layout/AppLayout';
import ImportWizard from '@/features/import/ImportWizard';
import Dashboard from '@/features/dashboard/Dashboard';
import CompliancePage from '@/features/compliance/CompliancePage';
import HelpPage from '@/features/help/HelpPage';
import FollowUpPage from '@/features/followup/FollowUpPage';
import PeriodsDrawer from '@/features/periods/PeriodsDrawer';
import LockScreen from '@/features/security/LockScreen';
import { useCurrentPeriod } from '@/features/periods/useCurrentPeriod';
import { useSecuritySettings } from '@/features/security/useSecuritySettings';

export type AppView = 'import' | 'dashboard' | 'followup' | 'compliance' | 'help';

function App() {
  const [currentView, setCurrentView] = useState<AppView>('import');
  const [periodsDrawerOpen, setPeriodsDrawerOpen] = useState(false);
  const { currentPeriod, isReady } = useCurrentPeriod();
  const { isLocked, isEncryptionEnabled } = useSecuritySettings();

  // Navigate to dashboard when period is ready
  useEffect(() => {
    if (isReady && currentPeriod) {
      setCurrentView('dashboard');
    }
  }, [isReady, currentPeriod]);

  // Show lock screen if encryption is enabled and locked
  if (isEncryptionEnabled && isLocked) {
    return (
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <LockScreen />
        <Toaster />
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <AppLayout
        currentView={currentView}
        onNavigate={setCurrentView}
        onOpenPeriods={() => setPeriodsDrawerOpen(true)}
      >
        {currentView === 'import' && <ImportWizard />}
        {currentView === 'dashboard' && <Dashboard />}
        {currentView === 'followup' && <FollowUpPage />}
        {currentView === 'compliance' && <CompliancePage />}
        {currentView === 'help' && <HelpPage />}
      </AppLayout>
      <PeriodsDrawer open={periodsDrawerOpen} onOpenChange={setPeriodsDrawerOpen} />
      <Toaster />
    </ThemeProvider>
  );
}

export default App;
