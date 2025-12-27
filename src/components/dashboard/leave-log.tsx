
"use client";
import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { CalendarOff, CalendarIcon, Loader2, Trash2, Edit, Eye } from "lucide-react";
import { Button } from '../ui/button';
import { useFirestore, useUser } from '@/firebase';
import { doc, setDoc, Timestamp, deleteDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { format, isToday } from 'date-fns';
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from '@/lib/utils';
import { ScrollArea } from '../ui/scroll-area';
import { Separator } from '../ui/separator';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog"

type Leave = {
  id: string;
  reason: string;
  date: Timestamp;
  createdAt: Timestamp;
}

type LeaveLogProps = {
  allLeaves: Leave[] | null;
};

export function LeaveLog({ allLeaves }: LeaveLogProps) {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [reason, setReason] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const firestore = useFirestore();
  const user = useUser();
  const { toast } = useToast();
  const [isClient, setIsClient] = useState(false);
  const [editingLog, setEditingLog] = useState<Leave | null>(null);
  const [viewingLog, setViewingLog] = useState<Leave | null>(null);

  useEffect(() => {
    setIsClient(true);
  }, []);
  
  useEffect(() => {
    if (isClient) {
      setSelectedDate(new Date());
    }
  }, [isClient]);

  const leaveLogForSelectedDate = React.useMemo(() => {
      if (!selectedDate || !allLeaves) return null;
      const dateString = format(selectedDate, 'yyyy-MM-dd');
      return allLeaves.find(log => log.id === dateString) || null;
  }, [selectedDate, allLeaves]);

  useEffect(() => {
    if (leaveLogForSelectedDate) {
      setReason(leaveLogForSelectedDate.reason || '');
    } else {
      setReason('');
    }
  }, [leaveLogForSelectedDate]);

  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDate(date);
  };
  
  const handleEditClick = (log: Leave) => {
    setEditingLog({ ...log });
  };
  
  const handleViewClick = (log: Leave) => {
    setViewingLog(log);
  };

  const handleSave = async () => {
    if (!user) {
      toast({ variant: "destructive", title: "Not signed in" });
      return;
    }
    if (!selectedDate) {
      toast({ variant: "destructive", title: "No date selected" });
      return;
    }
    if (!reason.trim()) {
        toast({ variant: "destructive", title: "Reason is required" });
        return;
    }

    setIsLoading(true);
    const dateString = format(selectedDate, 'yyyy-MM-dd');
    const docRef = doc(firestore, 'users', user.uid, 'leaveLogs', dateString);
    try {
      await setDoc(docRef, { 
        reason,
        date: Timestamp.fromDate(selectedDate),
        createdAt: leaveLogForSelectedDate?.createdAt || serverTimestamp(),
      }, { merge: true });
      toast({ title: "Leave log saved!" });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Error saving log", description: error.message });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteLog = async (logId: string) => {
    if (!user) return;
    const docRef = doc(firestore, 'users', user.uid, 'leaveLogs', logId);
    try {
      await deleteDoc(docRef);
      toast({
        title: "Log Deleted",
        description: "The selected leave log has been deleted.",
      });
      if (selectedDate && format(selectedDate, 'yyyy-MM-dd') === logId) {
        setReason('');
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error deleting log",
        description: error.message,
      });
    }
  };
  
  const handleUpdateLog = async () => {
    if (!user || !editingLog) return;
    if (!editingLog.reason.trim()) {
        toast({ variant: "destructive", title: "Reason is required" });
        return;
    }
    setIsSaving(true);
    const docRef = doc(firestore, 'users', user.uid, 'leaveLogs', editingLog.id);
    try {
      await updateDoc(docRef, {
        reason: editingLog.reason,
      });
      toast({ title: "Log updated!" });
      setEditingLog(null);
    } catch (error: any) {
      toast({ variant: "destructive", title: "Error updating log", description: error.message });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300 h-full animate-fade-in">
      <CardHeader className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <CalendarOff className="w-8 h-8 text-primary" />
          <div>
            <CardTitle className="font-headline">Leave Log</CardTitle>
            <CardDescription>Log days you are on leave or unable to set a target.</CardDescription>
          </div>
        </div>
         <div className="w-full md:w-auto flex flex-col md:flex-row gap-2 items-start md:items-center">
            <div className="grid gap-1.5">
                <Label htmlFor="date">Leave Date</Label>
                <Popover>
                    <PopoverTrigger asChild>
                    <Button
                        variant={"outline"}
                        className={cn(
                        "w-full md:w-[240px] justify-start text-left font-normal",
                        !selectedDate && "text-muted-foreground"
                        )}
                    >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {isClient && selectedDate ? format(selectedDate, "PPP") : <span>Pick a date</span>}
                    </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                    <Calendar
                        mode="single"
                        selected={selectedDate}
                        onSelect={handleDateSelect}
                        initialFocus
                    />
                    </PopoverContent>
                </Popover>
            </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
           <div className="grid gap-2 animate-fade-in">
              <Label htmlFor="leave-reason-textarea">Reason for leave</Label>
              <Textarea
                id="leave-reason-textarea"
                placeholder="e.g., On vacation, feeling unwell, personal commitment..."
                className="min-h-[150px]"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                disabled={!selectedDate}
              />
            </div>
        </div>
         <Button onClick={handleSave} disabled={isLoading || !selectedDate} className="mt-4">
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save Leave Log
        </Button>
      </CardContent>
      <Separator className="my-4" />
        <CardContent className="grid gap-4">
          <h3 className="font-headline text-lg">Your Past Leave Logs</h3>
          <ScrollArea className="h-72">
            <div className="space-y-4 pr-4">
              {(allLeaves || []).length > 0 ? (
                (allLeaves || []).map((log) => {
                    const isFromPast = !isToday(log.date.toDate());
                    return (
                        <div key={log.id} className="p-3 rounded-md border bg-card flex justify-between items-center">
                            <div>
                            <p className="font-semibold">{format(log.date.toDate(), 'PPP')}</p>
                            <p className="text-sm text-muted-foreground truncate max-w-xs mt-1">
                                {log.reason || 'No reason provided.'}
                            </p>
                            </div>
                            <div className="flex items-center gap-2">
                                <Dialog open={editingLog?.id === log.id} onOpenChange={(isOpen) => !isOpen && setEditingLog(null)}>
                                    <DialogTrigger asChild>
                                        <Button variant="ghost" size="icon" onClick={() => handleEditClick(log)}>
                                            <Edit className="h-4 w-4" />
                                            <span className="sr-only">Edit Log</span>
                                        </Button>
                                    </DialogTrigger>
                                    {editingLog && editingLog.id === log.id && (
                                        <DialogContent>
                                            <DialogHeader>
                                                <DialogTitle>Edit Leave for {format(editingLog.date.toDate(), 'PPP')}</DialogTitle>
                                            </DialogHeader>
                                            <div className="grid gap-4 py-4">
                                                <div className="grid gap-2">
                                                    <Label htmlFor="edit-leave-reason">Reason</Label>
                                                    <Textarea
                                                        id="edit-leave-reason"
                                                        value={editingLog.reason}
                                                        onChange={(e) => setEditingLog({ ...editingLog, reason: e.target.value })}
                                                        className="min-h-[100px]"
                                                    />
                                                </div>
                                            </div>
                                            <DialogFooter>
                                                <DialogClose asChild>
                                                <Button variant="outline">Cancel</Button>
                                                </DialogClose>
                                                <Button onClick={handleUpdateLog} disabled={isSaving}>
                                                    {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Save Changes"}
                                                </Button>
                                            </DialogFooter>
                                        </DialogContent>
                                    )}
                                </Dialog>
                                <AlertDialog>
                                <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                                    <Trash2 className="h-4 w-4" />
                                    <span className="sr-only">Delete Log</span>
                                </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                    This action cannot be undone. This will permanently delete your leave log for this day.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => handleDeleteLog(log.id)}>
                                    Delete
                                    </AlertDialogAction>
                                </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                            </div>
                        </div>
                    );
                })
              ) : (
                <p className="text-muted-foreground text-center">You haven't logged any leave yet.</p>
              )}
            </div>
          </ScrollArea>
        </CardContent>
    </Card>
  );
}

    