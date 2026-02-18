import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { FollowUpItem, FollowUpStatus } from '../model/followupTypes';
import { Calendar, Clock, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

interface FollowUpDetailDialogProps {
  item: FollowUpItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdate: (
    id: string,
    updates: {
      status?: FollowUpStatus;
      nextAction?: string;
      dueDate?: Date;
      notes?: string;
    }
  ) => Promise<void>;
  onAddActivity: (id: string, note: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

const STATUS_OPTIONS: FollowUpStatus[] = ['New', 'In Progress', 'Promised to Pay', 'Escalated', 'Closed'];

export default function FollowUpDetailDialog({
  item,
  open,
  onOpenChange,
  onUpdate,
  onAddActivity,
  onDelete,
}: FollowUpDetailDialogProps) {
  const [status, setStatus] = useState<FollowUpStatus>('New');
  const [nextAction, setNextAction] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [notes, setNotes] = useState('');
  const [activityNote, setActivityNote] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (item) {
      setStatus(item.status);
      setNextAction(item.nextAction || '');
      setDueDate(item.dueDate ? new Date(item.dueDate).toISOString().split('T')[0] : '');
      setNotes(item.notes || '');
      setActivityNote('');
    }
  }, [item]);

  if (!item) return null;

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onUpdate(item.id, {
        status,
        nextAction: nextAction.trim() || undefined,
        dueDate: dueDate ? new Date(dueDate) : undefined,
        notes: notes.trim() || undefined,
      });
      toast.success('Follow-up updated successfully');
    } catch (error) {
      toast.error('Failed to update follow-up');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddActivity = async () => {
    if (!activityNote.trim()) return;
    setIsSaving(true);
    try {
      await onAddActivity(item.id, activityNote.trim());
      setActivityNote('');
      toast.success('Activity logged');
    } catch (error) {
      toast.error('Failed to log activity');
    } finally {
      setIsSaving(false);
    }
  };

  const handleMarkClosed = async () => {
    setIsSaving(true);
    try {
      await onUpdate(item.id, { status: 'Closed' });
      toast.success('Follow-up marked as closed');
      onOpenChange(false);
    } catch (error) {
      toast.error('Failed to close follow-up');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this follow-up item?')) return;
    setIsSaving(true);
    try {
      await onDelete(item.id);
      toast.success('Follow-up deleted');
      onOpenChange(false);
    } catch (error) {
      toast.error('Failed to delete follow-up');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>{item.memberName}</DialogTitle>
          <DialogDescription>Loan ID: {item.loanId}</DialogDescription>
        </DialogHeader>

        <ScrollArea className="flex-1 pr-4">
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Outstanding Principal</p>
                <p className="font-bold text-lg">NPR {item.outstandingPrincipal.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Overdue Days</p>
                <p className="font-bold text-lg flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {item.overdueDays}
                </p>
              </div>
              {item.productCode && (
                <div>
                  <p className="text-muted-foreground">Product Code</p>
                  <p className="font-medium">{item.productCode}</p>
                </div>
              )}
              {item.riskCategory && (
                <div>
                  <p className="text-muted-foreground">Risk Category</p>
                  <Badge variant="outline">{item.riskCategory}</Badge>
                </div>
              )}
              {item.periodName && (
                <div className="col-span-2">
                  <p className="text-muted-foreground">Period</p>
                  <p className="font-medium">{item.periodName}</p>
                </div>
              )}
            </div>

            <Separator />

            <div className="space-y-4">
              <div>
                <Label htmlFor="status">Status</Label>
                <Select value={status} onValueChange={(v) => setStatus(v as FollowUpStatus)}>
                  <SelectTrigger id="status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUS_OPTIONS.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="nextAction">Next Action</Label>
                <Input
                  id="nextAction"
                  value={nextAction}
                  onChange={(e) => setNextAction(e.target.value)}
                  placeholder="e.g., Call borrower, Send reminder letter..."
                />
              </div>

              <div>
                <Label htmlFor="dueDate">Due Date</Label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                  <Input
                    id="dueDate"
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add any additional notes or context..."
                  rows={3}
                />
              </div>
            </div>

            <Separator />

            <div className="space-y-3">
              <Label>Activity Log</Label>
              <div className="flex gap-2">
                <Input
                  value={activityNote}
                  onChange={(e) => setActivityNote(e.target.value)}
                  placeholder="Log an activity..."
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleAddActivity();
                    }
                  }}
                />
                <Button onClick={handleAddActivity} disabled={!activityNote.trim() || isSaving}>
                  Add
                </Button>
              </div>

              {item.activityLog.length > 0 ? (
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {[...item.activityLog].reverse().map((entry, idx) => (
                    <div key={idx} className="text-sm border-l-2 border-primary/20 pl-3 py-1">
                      <p className="text-muted-foreground text-xs">
                        {new Date(entry.timestamp).toLocaleString()}
                      </p>
                      <p>{entry.note}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No activity logged yet.</p>
              )}
            </div>
          </div>
        </ScrollArea>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button variant="destructive" size="sm" onClick={handleDelete} disabled={isSaving}>
            <Trash2 className="h-4 w-4 mr-2" />
            Delete
          </Button>
          <div className="flex-1" />
          {item.status !== 'Closed' && (
            <Button variant="outline" onClick={handleMarkClosed} disabled={isSaving}>
              Mark Closed
            </Button>
          )}
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? 'Saving...' : 'Save Changes'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
