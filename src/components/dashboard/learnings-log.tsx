
"use client";
import type { Dispatch, SetStateAction } from 'react';
import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { BookOpen, CalendarIcon, Loader2, PlusCircle, Trash2, Edit, Eye } from "lucide-react";
import { Button } from '../ui/button';
import { useFirestore, useUser } from '@/firebase';
import { doc, setDoc, Timestamp, deleteDoc, updateDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { format, isPast, isToday } from 'date-fns';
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

type Learning = {
  id: string;
  dailyActivities?: string;
  plannedActivities?: string;
  date: Timestamp;
}

type LearningsLogProps = {
  allLearnings: Learning[] | null;
};

export function LearningsLog({ allLearnings }: LearningsLogProps) {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [dailyActivities, setDailyActivities] = useState('');
  const [plannedActivities, setPlannedActivities] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const firestore = useFirestore();
  const user = useUser();
  const { toast } = useToast();
  const [isClient, setIsClient] = useState(false);
  const [editingLog, setEditingLog] = useState<Learning | null>(null);
  const [viewingLog, setViewingLog] = useState<Learning | null>(null);

  useEffect(() => {
    setIsClient(true);
  }, []);
  
  useEffect(() => {
    if (isClient) {
      setSelectedDate(new Date());
    }
  }, [isClient]);

  const learningLog = React.useMemo(() => {
      if (!selectedDate || !allLearnings) return null;
      const dateString = format(selectedDate, 'yyyy-MM-dd');
      return allLearnings.find(log => log.id === dateString) || null;
  }, [selectedDate, allLearnings]);

  useEffect(() => {
    if (learningLog) {
      setDailyActivities(learningLog.dailyActivities || '');
      setPlannedActivities(learningLog.plannedActivities || '');
    } else {
      setDailyActivities('');
      setPlannedActivities('');
    }
  }, [learningLog]);

  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDate(date);
  };
  
  const handleEditClick = (log: Learning) => {
    setEditingLog({ ...log });
  };
  
  const handleViewClick = (log: Learning) => {
    setViewingLog(log);
  };

  const handleAddNewLog = () => {
    setSelectedDate(new Date());
    setDailyActivities('');
    setPlannedActivities('');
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
    setIsLoading(true);
    const dateString = format(selectedDate, 'yyyy-MM-dd');
    const docRef = doc(firestore, 'users', user.uid, 'learnings', dateString);
    try {
      await setDoc(docRef, { 
        dailyActivities,
        plannedActivities,
        date: Timestamp.fromDate(selectedDate) 
      }, { merge: true });
      toast({ title: "Learnings log saved!" });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Error saving log", description: error.message });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteLog = async (logId: string) => {
    if (!user) return;
    const docRef = doc(firestore, 'users', user.uid, 'learnings', logId);
    try {
      await deleteDoc(docRef);
      toast({
        title: "Log Deleted",
        description: "The selected learning log has been deleted.",
      });
      if (selectedDate && format(selectedDate, 'yyyy-MM-dd') === logId) {
        handleAddNewLog();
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
    setIsSaving(true);
    const docRef = doc(firestore, 'users', user.uid, 'learnings', editingLog.id);
    try {
      await updateDoc(docRef, {
        dailyActivities: editingLog.dailyActivities,
        plannedActivities: editingLog.plannedActivities,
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
          <BookOpen className="w-8 h-8 text-primary" />
          <div>
            <CardTitle className="font-headline">Learnings Log</CardTitle>
            <CardDescription>Log your daily activities for any date.</CardDescription>
          </div>
        </div>
         <div className="w-full md:w-auto flex flex-col md:flex-row gap-2 items-start md:items-center">
            <div className="grid gap-1.5">
                <Label htmlFor="date">Log Date</Label>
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
             <Button variant="outline" onClick={handleAddNewLog} className="w-full md:w-auto md:self-end">
                <PlusCircle className="mr-2 h-4 w-4" />
                New Log
            </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
           <div className="grid md:grid-cols-2 gap-4 animate-fade-in">
            <div className="grid gap-2">
              <Label htmlFor="daily-activities-textarea">What did you do today?</Label>
              <Textarea
                id="daily-activities-textarea"
                placeholder="e.g., Attended a meeting, worked on a project, read a book..."
                className="min-h-[200px]"
                value={dailyActivities}
                onChange={(e) => setDailyActivities(e.target.value)}
                disabled={!selectedDate}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="planned-activities-textarea">What was your plan for today?</Label>
              <Textarea
                id="planned-activities-textarea"
                placeholder="e.g., Finish the report, prepare for the presentation..."
                className="min-h-[200px]"
                value={plannedActivities}
                onChange={(e) => setPlannedActivities(e.target.value)}
                disabled={!selectedDate}
              />
            </div>
          </div>
        </div>
         <Button onClick={handleSave} disabled={isLoading || !selectedDate} className="mt-4">
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save Log
        </Button>
      </CardContent>
      <Separator className="my-4" />
        <CardContent className="grid gap-4">
          <h3 className="font-headline text-lg">Your Past Logs</h3>
          <ScrollArea className="h-72">
            <div className="space-y-4 pr-4">
              {(allLearnings || []).length > 0 ? (
                (allLearnings || []).map((log) => {
                    const isFromPast = isPast(log.date.toDate()) && !isToday(log.date.toDate());
                    return (
                        <div key={log.id} className="p-3 rounded-md border bg-card flex justify-between items-center">
                            <div>
                            <p className="font-semibold">{format(log.date.toDate(), 'PPP')}</p>
                            <p className="text-sm text-muted-foreground truncate max-w-xs mt-1">
                                <span className="font-medium">Did:</span> {log.dailyActivities || 'No activities logged.'}
                            </p>
                            <p className="text-sm text-muted-foreground truncate max-w-xs mt-1">
                                <span className="font-medium">Planned:</span> {log.plannedActivities || 'No plans logged.'}
                            </p>
                            </div>
                            <div className="flex items-center gap-2">
                            {isFromPast ? (
                                <Dialog open={viewingLog?.id === log.id} onOpenChange={(isOpen) => !isOpen && setViewingLog(null)}>
                                    <DialogTrigger asChild>
                                        <Button variant="ghost" size="icon" onClick={() => handleViewClick(log)}>
                                            <Eye className="h-4 w-4" />
                                            <span className="sr-only">View Log</span>
                                        </Button>
                                    </DialogTrigger>
                                    {viewingLog && viewingLog.id === log.id && (
                                        <DialogContent>
                                            <DialogHeader>
                                                <DialogTitle>Log for {format(viewingLog.date.toDate(), 'PPP')}</DialogTitle>
                                                <DialogDescription>
                                                    This log is from a past date and cannot be edited.
                                                </DialogDescription>
                                            </DialogHeader>
                                            <div className="grid gap-4 py-4">
                                                <div>
                                                    <Label className="font-semibold">What you did:</Label>
                                                    <p className="text-sm text-muted-foreground mt-1 p-2 border rounded-md bg-muted min-h-[100px]">{viewingLog.dailyActivities || 'Not specified.'}</p>
                                                </div>
                                                <div>
                                                    <Label className="font-semibold">What you planned:</Label>
                                                    <p className="text-sm text-muted-foreground mt-1 p-2 border rounded-md bg-muted min-h-[100px]">{viewingLog.plannedActivities || 'Not specified.'}</p>
                                                </div>
                                            </div>
                                            <DialogFooter>
                                                <DialogClose asChild>
                                                  <Button>Close</Button>
                                                </DialogClose>
                                            </DialogFooter>
                                        </DialogContent>
                                    )}
                                </Dialog>
                            ) : (
                                <>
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
                                                    <DialogTitle>Edit Log for {format(editingLog.date.toDate(), 'PPP')}</DialogTitle>
                                                    <DialogDescription>
                                                        Update your activities and plans for this day.
                                                    </DialogDescription>
                                                </DialogHeader>
                                                <div className="grid gap-4 py-4">
                                                    <div className="grid gap-2">
                                                        <Label htmlFor="edit-daily-activities">What did you do today?</Label>
                                                        <Textarea
                                                            id="edit-daily-activities"
                                                            value={editingLog.dailyActivities}
                                                            onChange={(e) => setEditingLog({ ...editingLog, dailyActivities: e.target.value })}
                                                            className="min-h-[100px]"
                                                        />
                                                    </div>
                                                    <div className="grid gap-2">
                                                        <Label htmlFor="edit-planned-activities">What was your plan for today?</Label>
                                                        <Textarea
                                                            id="edit-planned-activities"
                                                            value={editingLog.plannedActivities}
                                                            onChange={(e) => setEditingLog({ ...editingLog, plannedActivities: e.target.value })}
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
                                        This action cannot be undone. This will permanently delete your learning log for this day.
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
                                </>
                            )}
                            </div>
                        </div>
                    );
                })
              ) : (
                <p className="text-muted-foreground text-center">You haven't saved any logs yet.</p>
              )}
            </div>
          </ScrollArea>
        </CardContent>
    </Card>
  );
}

    