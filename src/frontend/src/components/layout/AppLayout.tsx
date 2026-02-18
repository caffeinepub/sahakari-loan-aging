import { ReactNode } from 'react';
import { Menu, FileSpreadsheet, Shield, HelpCircle, Database, Moon, Sun, ClipboardList } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTheme } from 'next-themes';
import { AppView } from '@/App';
import PrivacyPanel from '@/features/security/PrivacyPanel';

interface AppLayoutProps {
  children: ReactNode;
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  onOpenPeriods: () => void;
}

export default function AppLayout({ children, currentView, onNavigate, onOpenPeriods }: AppLayoutProps) {
  const { theme, setTheme } = useTheme();

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-4">
            <img
              src="/assets/generated/sahakari-logo.dim_512x512.png"
              alt="Sahakari Logo"
              className="h-10 w-10"
            />
            <div>
              <h1 className="text-xl font-bold tracking-tight">Sahakari Loan Aging</h1>
              <p className="text-xs text-muted-foreground">CBS Analytics Platform</p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-2">
            <Button
              variant={currentView === 'import' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => onNavigate('import')}
            >
              <FileSpreadsheet className="mr-2 h-4 w-4" />
              Import
            </Button>
            <Button
              variant={currentView === 'dashboard' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => onNavigate('dashboard')}
            >
              <Menu className="mr-2 h-4 w-4" />
              Dashboard
            </Button>
            <Button
              variant={currentView === 'followup' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => onNavigate('followup')}
            >
              <ClipboardList className="mr-2 h-4 w-4" />
              Follow-up
            </Button>
            <Button variant="ghost" size="sm" onClick={onOpenPeriods}>
              <Database className="mr-2 h-4 w-4" />
              Periods
            </Button>
            <Button
              variant={currentView === 'compliance' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => onNavigate('compliance')}
            >
              <Shield className="mr-2 h-4 w-4" />
              Compliance
            </Button>
            <Button
              variant={currentView === 'help' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => onNavigate('help')}
            >
              <HelpCircle className="mr-2 h-4 w-4" />
              Help
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
          </nav>
        </div>
      </header>

      <main className="container py-6">{children}</main>

      <footer className="border-t bg-card/50 py-6 mt-12">
        <div className="container">
          <PrivacyPanel />
          <div className="mt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
            <p>© {new Date().getFullYear()} Sahakari Loan Aging. All rights reserved.</p>
            <p>
              Built with ❤️ using{' '}
              <a
                href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium hover:underline"
              >
                caffeine.ai
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
