import { useState, useEffect } from 'react';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { listPeriods, removePeriod, Period } from './periodStore';
import { useCurrentPeriod } from './useCurrentPeriod';
import { Calendar, Database, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface PeriodsDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function PeriodsDrawer({ open, onOpenChange }: PeriodsDrawerProps) {
  const [periods, setPeriods] = useState<Period[]>([]);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const { loadPeriodById, currentPeriod } = useCurrentPeriod();

  useEffect(() => {
    if (open) {
      loadPeriods();
    }
  }, [open]);

  const loadPeriods = async () => {
    const loaded = await listPeriods();
    setPeriods(loaded);
  };

  const handleLoad = async (id: string) => {
    await loadPeriodById(id);
    onOpenChange(false);
    toast.success('Period loaded');
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    await removePeriod(deleteId);
    await loadPeriods();
    setDeleteId(null);
    toast.success('Period deleted');
  };

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent className="w-full sm:max-w-lg">
          <SheetHeader>
            <SheetTitle>Saved Periods</SheetTitle>
            <SheetDescription>Load or delete previously imported periods</SheetDescription>
          </SheetHeader>

          <ScrollArea className="h-[calc(100vh-120px)] mt-6">
            <div className="space-y-3">
              {periods.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No saved periods</p>
              ) : (
                periods.map((period) => (
                  <Card key={period.id} className={currentPeriod?.id === period.id ? 'border-primary' : ''}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Database className="h-4 w-4" />
                            <h3 className="font-medium">{period.name}</h3>
                            {currentPeriod?.id === period.id && <Badge variant="default">Active</Badge>}
                          </div>
                          <div className="text-sm text-muted-foreground space-y-1">
                            <p className="flex items-center gap-2">
                              <Calendar className="h-3 w-3" />
                              {new Date(period.createdAt).toLocaleDateString()}
                            </p>
                            <p>{period.recordCount.toLocaleString()} records</p>
                          </div>
                        </div>
                        <div className="flex flex-col gap-2">
                          <Button size="sm" onClick={() => handleLoad(period.id)} disabled={currentPeriod?.id === period.id}>
                            Load
                          </Button>
                          <Button size="sm" variant="destructive" onClick={() => setDeleteId(period.id)}>
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </ScrollArea>
        </SheetContent>
      </Sheet>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Period?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. All data for this period will be permanently deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
