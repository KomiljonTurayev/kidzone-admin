import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Bell } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { useUser, useUserActivity, useDeleteUser, useBanUser, useUnbanUser } from '../hooks/useUsers';

export default function UserDetailPage() {
  const { uid } = useParams<{ uid: string }>();
  const navigate = useNavigate();
  const { data: user, isLoading, error } = useUser(uid!);
  const [activityNavigation, setActivityNavigation] = useState<{
    uid: string | undefined;
    cursors: (string | null)[];
  }>({ uid, cursors: [null] });
  const activityCursors = activityNavigation.uid === uid ? activityNavigation.cursors : [null];
  const activityCursor = activityCursors[activityCursors.length - 1];
  const { data: activityPage, isLoading: activityLoading, error: activityError } =
    useUserActivity(uid!, activityCursor);
  const { mutate: deleteUser } = useDeleteUser();
  const { mutate: banUser } = useBanUser();
  const { mutate: unbanUser } = useUnbanUser();
  const [showDelete, setShowDelete] = useState(false);
  const updateActivityCursors = (update: (cursors: (string | null)[]) => (string | null)[]) => {
    setActivityNavigation((current) => ({
      uid,
      cursors: update(current.uid === uid ? current.cursors : [null]),
    }));
  };

  if (isLoading) return <p className="text-muted-foreground">Loading…</p>;
  if (error || !user) return <p className="text-destructive">User not found.</p>;

  const handleDelete = () => {
    deleteUser(uid!, {
      onSuccess: () => { toast.success('User deleted'); navigate('/users'); },
      onError: () => toast.error('Failed to delete user'),
    });
  };

  const handleBan = () => {
    banUser(uid!, {
      onSuccess: () => toast.success('User banned'),
      onError: () => toast.error('Failed to ban user'),
    });
  };

  const handleUnban = () => {
    unbanUser(uid!, {
      onSuccess: () => toast.success('User unbanned'),
      onError: () => toast.error('Failed to unban user'),
    });
  };

  const fcmBadge = user.fcmToken
    ? <Badge className="bg-green-600 hover:bg-green-600 text-white font-mono">{user.fcmToken.slice(0, 16)}…</Badge>
    : <Badge variant="destructive">No token</Badge>;

  const fields: [string, React.ReactNode][] = [
    ['UID', user.uid],
    ['Email', user.email],
    ['Age group', user.ageGroup],
    ['Status', <Badge variant={user.status === 'active' ? 'default' : 'destructive'}>{user.status}</Badge>],
    ['Activity consent', user.activityMonitoringConsent ? 'Enabled' : 'Off'],
    ['FCM token', fcmBadge],
    ['Created at', user.createdAt ? new Date(user.createdAt).toLocaleString() : '—'],
    ['Last active', user.lastActiveAt ? new Date(user.lastActiveAt).toLocaleString() : '—'],
  ];

  return (
    <div className="space-y-4 max-w-6xl">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate('/users')}><ArrowLeft className="h-4 w-4" /></Button>
        <h1 className="text-2xl font-semibold">User Detail</h1>
      </div>
      <div className="flex gap-2">
        <Button variant="outline" onClick={() => navigate(`/push?uid=${uid}`)}>
          <Bell className="h-4 w-4 mr-1" />Send push
        </Button>
        {user.status === 'banned' ? (
          <Button variant="outline" onClick={handleUnban}>Unban user</Button>
        ) : (
          <Button variant="outline" onClick={handleBan}>Ban user</Button>
        )}
        <Button variant="destructive" onClick={() => setShowDelete(true)}>Delete user</Button>
      </div>
      <Card>
        <CardHeader><CardTitle>{user.displayName || '(no name)'}</CardTitle></CardHeader>
        <CardContent className="space-y-2 text-sm">
          {fields.map(([label, value]) => (
            <div key={label as string} className="flex gap-2">
              <span className="w-28 text-muted-foreground shrink-0">{label}</span>
              <span className="break-all">{value}</span>
            </div>
          ))}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Recent activity</CardTitle>
          <p className="text-sm text-muted-foreground">Last 30 days · newest page refreshes every 30 seconds · 100 events per page</p>
        </CardHeader>
        <CardContent>
          {activityLoading ? (
            <p className="text-muted-foreground">Loading activity…</p>
          ) : activityError ? (
            <p className="text-destructive">Failed to load activity.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Time</TableHead>
                  <TableHead>Profile</TableHead>
                  <TableHead>Event</TableHead>
                  <TableHead>Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(activityPage?.events ?? []).map((event) => {
                  const details = [
                    event.gameId && `Game: ${event.gameId}`,
                    event.level != null && `Level: ${event.level}`,
                    event.durationSeconds != null && `${event.durationSeconds}s`,
                    event.errorCode && `Error: ${event.errorCode}`,
                  ].filter(Boolean).join(' · ');
                  return (
                    <TableRow key={event.eventId}>
                      <TableCell className="whitespace-nowrap">
                        {event.occurredAt ? new Date(event.occurredAt).toLocaleString() : '—'}
                      </TableCell>
                      <TableCell className="font-mono">{event.profileId.slice(0, 8)}</TableCell>
                      <TableCell>{event.eventType.replaceAll('_', ' ')}</TableCell>
                      <TableCell>{details || '—'}</TableCell>
                    </TableRow>
                  );
                })}
                {!activityPage?.events.length && (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                      {activityCursor ? 'No more activity in this range.' : 'No activity recorded. Parent consent may be off.'}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
          {!activityLoading && !activityError && (
            <div className="mt-4 flex justify-end gap-2">
              <Button
                variant="outline"
                disabled={activityCursors.length <= 1}
                onClick={() => updateActivityCursors((cursors) => cursors.slice(0, -1))}
              >
                Newer
              </Button>
              <Button
                variant="outline"
                disabled={!activityPage?.nextCursor}
                onClick={() => {
                  if (activityPage?.nextCursor) {
                    updateActivityCursors((cursors) => [...cursors, activityPage.nextCursor]);
                  }
                }}
              >
                Older
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
      <AlertDialog open={showDelete} onOpenChange={setShowDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete user?</AlertDialogTitle>
            <AlertDialogDescription>This permanently deletes the user from Firebase Auth and Firestore.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
