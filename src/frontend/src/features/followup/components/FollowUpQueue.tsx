import { useState, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { FollowUpItem, FollowUpStatus, FollowUpSortBy } from '../model/followupTypes';
import { filterFollowUps, sortFollowUps } from '../utils/followupSortFilter';
import { AlertCircle, Calendar, Clock, Search } from 'lucide-react';

interface FollowUpQueueProps {
  items: FollowUpItem[];
  onSelectItem: (item: FollowUpItem) => void;
}

const STATUS_OPTIONS: FollowUpStatus[] = ['New', 'In Progress', 'Promised to Pay', 'Escalated', 'Closed'];

const STATUS_COLORS: Record<FollowUpStatus, string> = {
  New: 'bg-blue-500/10 text-blue-700 dark:text-blue-400',
  'In Progress': 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
  'Promised to Pay': 'bg-purple-500/10 text-purple-700 dark:text-purple-400',
  Escalated: 'bg-destructive/10 text-destructive',
  Closed: 'bg-muted text-muted-foreground',
};

export default function FollowUpQueue({ items, onSelectItem }: FollowUpQueueProps) {
  const [selectedStatuses, setSelectedStatuses] = useState<FollowUpStatus[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<FollowUpSortBy>('severity');

  const filteredAndSorted = useMemo(() => {
    const filtered = filterFollowUps(items, {
      status: selectedStatuses.length > 0 ? selectedStatuses : undefined,
      searchTerm,
    });
    return sortFollowUps(filtered, sortBy);
  }, [items, selectedStatuses, searchTerm, sortBy]);

  const toggleStatus = (status: FollowUpStatus) => {
    setSelectedStatuses((prev) =>
      prev.includes(status) ? prev.filter((s) => s !== status) : [...prev, status]
    );
  };

  const isOverdue = (item: FollowUpItem) => {
    if (!item.dueDate) return false;
    return new Date(item.dueDate) < new Date();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Follow-up Queue</CardTitle>
        <CardDescription>
          {filteredAndSorted.length} {filteredAndSorted.length === 1 ? 'item' : 'items'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name, loan ID, or product..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={sortBy} onValueChange={(v) => setSortBy(v as FollowUpSortBy)}>
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="severity">Sort by Severity</SelectItem>
              <SelectItem value="dueDate">Sort by Due Date</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-wrap gap-2">
          {STATUS_OPTIONS.map((status) => (
            <Button
              key={status}
              variant={selectedStatuses.includes(status) ? 'default' : 'outline'}
              size="sm"
              onClick={() => toggleStatus(status)}
            >
              {status}
            </Button>
          ))}
        </div>

        <div className="space-y-2">
          {filteredAndSorted.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p>No follow-up items found.</p>
              <p className="text-sm mt-1">Create one from the Dashboard or adjust your filters.</p>
            </div>
          ) : (
            filteredAndSorted.map((item) => (
              <div
                key={item.id}
                className="border rounded-lg p-4 hover:bg-accent/50 cursor-pointer transition-colors"
                onClick={() => onSelectItem(item)}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-semibold truncate">{item.memberName}</h4>
                      <Badge variant="outline" className={STATUS_COLORS[item.status]}>
                        {item.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">Loan ID: {item.loanId}</p>
                    {item.productCode && (
                      <p className="text-sm text-muted-foreground">Product: {item.productCode}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-lg">NPR {(item.outstandingPrincipal / 1000).toFixed(0)}K</p>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                      <Clock className="h-3 w-3" />
                      <span>{item.overdueDays} days overdue</span>
                    </div>
                  </div>
                </div>

                {item.riskCategory && (
                  <div className="mt-2">
                    <Badge variant="outline" className="text-xs">
                      Risk: {item.riskCategory}
                    </Badge>
                  </div>
                )}

                {item.dueDate && (
                  <div className="mt-2 flex items-center gap-2 text-sm">
                    <Calendar className="h-3 w-3 text-muted-foreground" />
                    <span className={isOverdue(item) ? 'text-destructive font-medium' : 'text-muted-foreground'}>
                      Due: {new Date(item.dueDate).toLocaleDateString()}
                      {isOverdue(item) && (
                        <span className="ml-2 inline-flex items-center gap-1">
                          <AlertCircle className="h-3 w-3" />
                          Overdue
                        </span>
                      )}
                    </span>
                  </div>
                )}

                {item.nextAction && (
                  <div className="mt-2 text-sm text-muted-foreground">
                    <span className="font-medium">Next: </span>
                    {item.nextAction}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
