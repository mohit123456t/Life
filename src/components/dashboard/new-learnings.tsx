
"use client";
import type { Dispatch, SetStateAction } from 'react';
import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Lightbulb, CalendarIcon, Loader2, PlusCircle, Trash2, Edit, Eye, MoreVertical } from "lucide-react";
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
} from "@/components/ui/dialog";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type Learning = {
  id: string;
  dailyActivities?: string;
  plannedActivities?: string;
  newLearnings?: string;
  date: Timestamp;
}

type NewLearningsProps = {
  allLearnings: Learning[] | null;
};

export function NewLearnings({ allLearnings }: NewLearningsProps) {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [newLearnings, setNewLearnings] = useState('');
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
      const today = new Date();
      setSelectedDate(today);
    }
  }, [isClient]);

  const learningLog = React.useMemo(() => {
      if (!selectedDate || !allLearnings) return null;
      const dateString = format(selectedDate, 'yyyy-MM-dd');
      return allLearnings.find(log => log.id === dateString) || null;
  }, [selectedDate, allLearnings]);

  useEffect(() => {
    if (learningLog) {
      setNewLearnings(learningLog.newLearnings || '');
    } else {
      setNewLearnings('');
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
        newLearnings,
        date: Timestamp.fromDate(selectedDate) 
      }, { merge: true });
      toast({ title: "New learnings saved!" });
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
      await updateDoc(docRef, {
        newLearnings: '',
      });
      toast({
        title: "Log Deleted",
        description: "The new learnings for this day have been deleted.",
      });
      if (selectedDate && format(selectedDate, 'yyyy-MM-dd') === logId) {
        setNewLearnings('');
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
        newLearnings: editingLog.newLearnings,
      });
      toast({ title: "Log updated!" });
      setEditingLog(null);
    } catch (error: any) {
      toast({ variant: "destructive", title: "Error updating log", description: error.message });
    } finally {
      setIsSaving(false);
    }
  };

  const isSelectedDateInPast = selectedDate && isPast(selectedDate) && !isToday(selectedDate);


  return (
    <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300 h-full animate-fade-in">
      <CardHeader className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Lightbulb className="w-8 h-8 text-primary" />
          <div>
            <CardTitle className="font-headline text-lg md:text-2xl">Log New Learnings</CardTitle>
            <CardDescription className="hidden md:block">Log at least 5 new things you've learned today.</CardDescription>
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
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
           <div className="grid gap-2 animate-fade-in">
              <Label htmlFor="new-learnings-textarea">What are 5 new things you learned today?</Label>
              <Textarea
                id="new-learnings-textarea"
                placeholder="1. ...
2. ...
3. ...
4. ...
5. ..."
                className="min-h-[200px]"
                value={newLearnings}
                onChange={(e) => setNewLearnings(e.target.value)}
                disabled={!selectedDate || isSelectedDateInPast}
              />
            </div>
        </div>
         <Button onClick={handleSave} disabled={isLoading || !selectedDate || isSelectedDateInPast} className="mt-4">
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save Log
        </Button>
      </CardContent>
      <Separator className="my-4" />
        <CardContent className="grid gap-4">
          <h3 className="font-headline text-lg">Your Past Learnings</h3>
          <ScrollArea className="h-72">
            <div className="space-y-4 pr-4">
              {(allLearnings || []).filter(l => l.newLearnings).length > 0 ? (
                (allLearnings || []).filter(l => l.newLearnings).map((log) => {
                    const isFromPast = isPast(log.date.toDate()) && !isToday(log.date.toDate());
                    return (
                        <div key={log.id} className="p-3 rounded-md border bg-card flex justify-between items-center">
                            <div>
                            <p className="font-semibold">{format(log.date.toDate(), 'PPP')}</p>
                            <p className="text-sm text-muted-foreground truncate max-w-xs mt-1">
                                {log.newLearnings || 'No new learnings logged.'}
                            </p>
                            </div>
                            <div className="flex items-center gap-2">
                                <Dialog open={viewingLog?.id === log.id} onOpenChange={(isOpen) => !isOpen && setViewingLog(null)}>
                                    <DialogTrigger asChild>
                                      <span/>
                                    </DialogTrigger>
                                    <DialogContent className="sm:max-w-md">
                                        <DialogHeader>
                                            <DialogTitle>Learnings for {format(viewingLog?.date.toDate() ?? new Date(), 'PPP')}</DialogTitle>
                                        </DialogHeader>
                                        <div className="grid gap-4 py-4">
                                            <div>
                                                <Label className="font-semibold">New Learnings:</Label>
                                                <p className="text-sm text-muted-foreground mt-1 p-2 border rounded-md bg-muted min-h-[100px] whitespace-pre-wrap">{viewingLog?.newLearnings || 'Not specified.'}</p>
                                            </div>
                                        </div>
                                        <DialogFooter>
                                            <DialogClose asChild>
                                                <Button>Close</Button>
                                            </DialogClose>
                                        </DialogFooter>
                                    </DialogContent>
                                </Dialog>
                                <Dialog open={editingLog?.id === log.id} onOpenChange={(isOpen) => !isOpen && setEditingLog(null)}>
                                     <DialogTrigger asChild>
                                      <span/>
                                    </DialogTrigger>
                                    <DialogContent className="sm:max-w-md">
                                        <DialogHeader>
                                            <DialogTitle>Edit Learnings for {format(editingLog?.date.toDate() ?? new Date(), 'PPP')}</DialogTitle>
                                        </DialogHeader>
                                        <div className="grid gap-4 py-4">
                                            <div className="grid gap-2">
                                                <Label htmlFor="edit-new-learnings">New Learnings</Label>
                                                <Textarea
                                                    id="edit-new-learnings"
                                                    value={editingLog?.newLearnings}
                                                    onChange={(e) => setEditingLog(prev => prev ? { ...prev, newLearnings: e.target.value } : null)}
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
                                </Dialog>
                                
                                <AlertDialog>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" size="icon">
                                                <MoreVertical className="h-4 w-4" />
                                                <span className="sr-only">More actions</span>
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DialogTrigger asChild>
                                                <DropdownMenuItem onClick={() => handleViewClick(log)}>
                                                    <Eye className="mr-2 h-4 w-4" />
                                                    View
                                                </DropdownMenuItem>
                                            </DialogTrigger>
                                            {!isFromPast && (
                                                <DialogTrigger asChild>
                                                    <DropdownMenuItem onClick={() => handleEditClick(log)}>
                                                        <Edit className="mr-2 h-4 w-4" />
                                                        Edit
                                                    </DropdownMenuItem>
                                                </DialogTrigger>
                                            )}
                                            <AlertDialogTrigger asChild>
                                                <DropdownMenuItem className="text-destructive">
                                                    <Trash2 className="mr-2 h-4 w-4" />
                                                    Delete
                                                </DropdownMenuItem>
                                            </AlertDialogTrigger>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                            <AlertDialogDescription>
                                            This action cannot be undone. This will permanently delete your new learnings for this day.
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
                <p className="text-muted-foreground text-center">You haven't saved any new learnings yet.</p>
              )}
            </div>
          </ScrollArea>
        </CardContent>
    </Card>
  );
}
