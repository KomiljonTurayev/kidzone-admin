import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  useStreakReminderRuns,
  useTriggerStreakReminders,
  useDeleteStreakReminderRun,
} from '../hooks/useStreakReminders';
import QueryStateWrapper from '../components/QueryStateWrapper';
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

export default function StreakRemindersPage() {
  const [toDelete, setToDelete] = useState<string | null>(null);
  const { data: runs, isLoading, error } = useStreakReminderRuns();
  const { mutate: trigger, isPending: triggering } = useTriggerStreakReminders();
  const { mutate: deleteRun } = useDeleteStreakReminderRun();

  const handleTrigger = () => {
    trigger(undefined, {
      onSuccess: (data) => toast.success(`Sent ${data.remindersSent} reminder(s)`),
      onError: () => toast.error('Failed to trigger streak reminders'),
    });
  };

  const handleDeleteConfirm = () => {
    if (!toDelete) return;
    deleteRun(toDelete, {
      onSuccess: () => toast.success('Run deleted'),
      onError: () => toast.error('Failed to delete run'),
      onSettled: () => setToDelete(null),
    });
  };

  return (
    <>
      <div className="space-y-4 max-w-2xl">
        <h1 className="text-2xl font-semibold">Streak Reminders</h1>

        <Card>
          <CardHeader><CardTitle>Manual Trigger</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Sends a push notification to every user whose streak is at risk of breaking today.
            </p>
            <Button onClick={handleTrigger} disabled={triggering}>
              {triggering ? 'Running…' : 'Trigger reminders now'}
            </Button>
          </CardContent>
        </Card>

        <div className="space-y-2">
          <h2 className="text-lg font-medium">Recent Runs</h2>
          <QueryStateWrapper
            isLoading={isLoading}
            error={error}
            errorMessagePrefix="Failed to load runs"
          >
            {!runs || runs.length === 0 ? (
              <p className="text-muted-foreground">No runs yet.</p>
            ) : (
              <div className="rounded-md border">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="px-4 py-3 text-left font-medium">Ran At</th>
                      <th className="px-4 py-3 text-left font-medium">Reminders Sent</th>
                      <th className="px-4 py-3 text-left font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {runs.map((run, i) => (
                      <tr key={run.id || i} className="border-b last:border-0 hover:bg-muted/30">
                        <td className="px-4 py-3">{new Date(run.ranAt).toLocaleString()}</td>
                        <td className="px-4 py-3">{run.remindersSent}</td>
                        <td className="px-4 py-3">
                          <Button
                            variant="outline"
                            size="icon"
                            disabled={!run.id}
                            onClick={() => setToDelete(run.id)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </QueryStateWrapper>
        </div>
      </div>

      <AlertDialog open={!!toDelete} onOpenChange={(open) => !open && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete run?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this run log entry? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
