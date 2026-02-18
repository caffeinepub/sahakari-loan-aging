import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useFollowUps } from './hooks/useFollowUps';
import { useCurrentPeriod } from '@/features/periods/useCurrentPeriod';
import FollowUpQueue from './components/FollowUpQueue';
import FollowUpDetailDialog from './components/FollowUpDetailDialog';
import SuggestedNextSteps from './components/SuggestedNextSteps';
import { FollowUpItem } from './model/followupTypes';
import { ClipboardList, Info } from 'lucide-react';

export default function FollowUpPage() {
  const { followUps, isLoading, updateFollowUp, addActivityLogEntry, deleteFollowUp } = useFollowUps();
  const { currentPeriod } = useCurrentPeriod();
  const [selectedItem, setSelectedItem] = useState<FollowUpItem | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleSelectItem = (item: FollowUpItem) => {
    setSelectedItem(item);
    setDialogOpen(true);
  };

  const handleDialogClose = (open: boolean) => {
    setDialogOpen(open);
    if (!open) {
      setSelectedItem(null);
    }
  };

  if (isLoading) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Loading follow-ups...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <ClipboardList className="h-8 w-8" />
          Follow-up Workflow
        </h2>
        <p className="text-muted-foreground mt-2">
          Manage collections tasks and track high-risk loans requiring immediate attention
        </p>
      </div>

      {!currentPeriod && (
        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            No period is currently loaded. You can still view and manage existing follow-ups, but to create new
            follow-ups from the Dashboard, please load a period first.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <FollowUpQueue items={followUps} onSelectItem={handleSelectItem} />
        </div>
        <div>
          <SuggestedNextSteps />
        </div>
      </div>

      <FollowUpDetailDialog
        item={selectedItem}
        open={dialogOpen}
        onOpenChange={handleDialogClose}
        onUpdate={updateFollowUp}
        onAddActivity={addActivityLogEntry}
        onDelete={deleteFollowUp}
      />
    </div>
  );
}
