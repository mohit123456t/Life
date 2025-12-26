
"use client";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useFirestore, useUser } from '@/firebase';
import { doc, setDoc, Timestamp, deleteDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { format, isPast, isToday } from 'date-fns';
import { CalendarIcon, Loader2, PlusCircle, Target as TargetIcon, Pencil, Trash2, Goal, Eye } from "lucide-react";
import { cn } from '@/lib/utils';
import React, { useEffect, useState } from 'react';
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogClose, DialogTrigger } from "@/components/ui/dialog";


export type Target = {
  id: string;
  target: string;
  date: Timestamp;
  goalId?: string;
  status: 'pending' | 'done' | 'not-done';
};

export type GoalType = {
  id: string;
  title: string;
  status: 'in-progress' | 'achieved';
};

type DailyTargetProps = {
  allTargets: Target[] | null;
  goals: GoalType[] | null;
};

export function DailyTarget({ allTargets, goals }: DailyTargetProps) {
  const [localDailyTarget, setLocalDailyTarget] = useState('');
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [selectedGoalId, setSelectedGoalId] = useState<string>('none');
  const firestore = useFirestore();
  const user = useUser();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [editingTarget, setEditingTarget] = useState<Target | null>(null);
  const [viewingTarget, setViewingTarget] = useState<Target | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (selectedDate && editingTarget) {
      const dateString = format(selectedDate, 'yyyy-MM-dd');
      const existingTarget = (allTargets || []).find(t => t.id === dateString);
      setLocalDailyTarget(existingTarget?.target || '');
      setSelectedGoalId(existingTarget?.goalId || 'none');
    }
  }, [selectedDate, allTargets, editingTarget]);


  const handleSaveTarget = async () => {
    if (!user) {
      toast({
        variant: "destructive",
        title: "Not signed in",
        description: "You must be signed in to save a daily target.",
      });
      return;
    }
    if (!selectedDate) {
        toast({
            variant: "destructive",
            title: "No date selected",
            description: "Please select a date for your target.",
        });
        return;
    }
    if (!localDailyTarget) {
        toast({
            variant: "destructive",
            title: "No target set",
            description: "Please enter a target to save.",
        });
        return;
    }

    setIsLoading(true);
    const dateString = format(selectedDate, 'yyyy-MM-dd');
    const docRef = doc(firestore, 'users', user.uid, 'dailyTargets', dateString);
    
    const existingTarget = (allTargets || []).find(t => t.id === dateString);

    setDoc(docRef, {
      target: localDailyTarget,
      date: Timestamp.fromDate(selectedDate),
      goalId: selectedGoalId === 'none' ? '' : selectedGoalId,
      status: existingTarget ? existingTarget.status : 'pending'
    }, { merge: true }).then(() => {
      toast({
          title: "Target Saved",
          description: `Your target for ${format(selectedDate, 'PPP')} has been saved.`,
      });
      setLocalDailyTarget(''); 
      setSelectedDate(undefined);
      setSelectedGoalId('none');
      setEditingTarget(null);
    }).catch((error: any) => {
       toast({
            variant: "destructive",
            title: "Error saving target",
            description: error.message,
        });
    }).finally(() => {
       setIsLoading(false);
    });
  };

  const handleUpdateTarget = async () => {
    if (!user || !editingTarget) return;
    setIsSaving(true);
    const docRef = doc(firestore, 'users', user.uid, 'dailyTargets', editingTarget.id);
    try {
      await setDoc(docRef, {
        target: editingTarget.target,
        goalId: editingTarget.goalId === 'none' ? '' : editingTarget.goalId
      }, { merge: true });
      toast({ title: "Target updated!" });
      setEditingTarget(null);
    } catch (error: any) {
       toast({ variant: "destructive", title: "Error updating target", description: error.message });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteTarget = async (targetId: string) => {
    if (!user) return;
    const docRef = doc(firestore, 'users', user.uid, 'dailyTargets', targetId);
    try {
      await deleteDoc(docRef);
      toast({
        title: "Target Deleted",
        description: "The selected target has been deleted.",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error deleting target",
        description: error.message,
      });
    }
  };
  
  const handleAddNew = () => {
    setSelectedDate(new Date());
    setLocalDailyTarget('');
    setSelectedGoalId('none');
    setEditingTarget(null); 
  };
  
  const handleEdit = (target: Target) => {
    setEditingTarget({ ...target, goalId: target.goalId || 'none' });
  };

  const handleView = (target: Target) => {
    setViewingTarget(target);
  }

  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDate(date);
    setEditingTarget(null); 
    if (date) {
        const dateString = format(date, 'yyyy-MM-dd');
        const existingTarget = (allTargets || []).find(t => t.id === dateString);
        if (existingTarget) {
            setLocalDailyTarget(existingTarget.target);
            setSelectedGoalId(existingTarget.goalId || 'none');
        } else {
            setLocalDailyTarget('');
            setSelectedGoalId('none');
        }
    } else {
        setLocalDailyTarget('');
        setSelectedGoalId('none');
    }
  }

  const formatTargetDate = (date: Timestamp | Date) => {
    if (!date) return '';
    const dateObj = date instanceof Timestamp ? date.toDate() : date;
    return format(dateObj, 'PPP');
  };

  const getGoalTitle = (goalId: string) => {
    const goal = (goals || []).find(g => g.id === goalId);
    return goal?.title;
  };

  const currentTargetExists = (allTargets || []).some(t => t.id === (selectedDate ? format(selectedDate, 'yyyy-MM-dd') : ''));
  const buttonText = editingTarget ? 'Update Target' : 'Save Target';
  const isSelectedDateInPast = selectedDate && isPast(selectedDate) && !isToday(selectedDate);


  return (
    <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300 animate-fade-in">
      <CardHeader className="flex flex-row items-center justify-between">
        <div className="flex items-center gap-4">
          <TargetIcon className="w-8 h-8 text-primary" />
          <div>
            <CardTitle className="font-headline">Add or Edit Daily Target</CardTitle>
            <CardDescription>Select a date and set a new goal or update an existing one.</CardDescription>
          </div>
        </div>
        <Button variant="outline" onClick={handleAddNew}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add New Target
        </Button>
      </CardHeader>
      <CardContent className="grid gap-6">
        <div className="space-y-4">
            <div className="grid gap-2">
                <Label htmlFor="date">Date</Label>
                <Popover>
                    <PopoverTrigger asChild>
                    <Button
                        variant={"outline"}
                        className={cn(
                        "w-full md:w-1/3 justify-start text-left font-normal",
                        !selectedDate && "text-muted-foreground"
                        )}
                    >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {selectedDate ? format(selectedDate, "PPP") : <span>Pick a date</span>}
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
            <div className="grid gap-2">
                <Label htmlFor="daily-target-input">What's your main goal for the day?</Label>
                <Input
                id="daily-target-input"
                placeholder="e.g., Learn about Next.js Server Components"
                value={localDailyTarget}
                onChange={(e) => setLocalDailyTarget(e.target.value)}
                className="text-base"
                disabled={!selectedDate || isSelectedDateInPast}
                />
            </div>
            <div className="grid gap-2">
                <Label htmlFor="goal-select">Link to a Goal (Optional)</Label>
                <Select value={selectedGoalId} onValueChange={setSelectedGoalId} disabled={!selectedDate || isSelectedDateInPast}>
                    <SelectTrigger id="goal-select" className="w-full md:w-1/3">
                        <SelectValue placeholder="Select a goal" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="none">None</SelectItem>
                        {(goals || []).map((goal) => (
                            <SelectItem key={goal.id} value={goal.id}>
                                {goal.title}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
        </div>
        <Button onClick={handleSaveTarget} disabled={isLoading || !selectedDate || !localDailyTarget || isSelectedDateInPast}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {currentTargetExists ? 'Update Target' : 'Save Target'}
        </Button>
        <Separator />
         <div className="grid gap-4">
          <h3 className="font-headline text-lg">Your Targets</h3>
          <ScrollArea className="h-72">
            <div className="space-y-4 pr-4">
              {(allTargets || []).length > 0 ? (
                (allTargets || []).map((t) => {
                  const goalTitle = t.goalId ? getGoalTitle(t.goalId) : null;
                  const isFromPast = isPast(t.date.toDate()) && !isToday(t.date.toDate());
                  return (
                    <div key={t.id} className="p-3 rounded-md border bg-card flex justify-between items-center">
                      <div>
                        <p className="font-semibold">{formatTargetDate(t.date)}</p>
                        <p className="text-muted-foreground">{t.target}</p>
                        {goalTitle && (
                          <div className="flex items-center gap-1 text-xs text-primary mt-1">
                            <Goal className="h-3 w-3" />
                            <span>{goalTitle}</span>
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        {isFromPast ? (
                           <Dialog open={viewingTarget?.id === t.id} onOpenChange={(isOpen) => !isOpen && setViewingTarget(null)}>
                              <DialogTrigger asChild>
                                  <Button variant="ghost" size="icon" onClick={() => handleView(t)}>
                                      <Eye className="h-4 w-4" />
                                      <span className="sr-only">View Target</span>
                                  </Button>
                              </DialogTrigger>
                              {viewingTarget && viewingTarget.id === t.id && (
                                  <DialogContent>
                                      <DialogHeader>
                                          <DialogTitle>Target for {format(viewingTarget.date.toDate(), 'PPP')}</DialogTitle>
                                          <DialogDescription>
                                              This target is from a past date and cannot be edited.
                                          </DialogDescription>
                                      </DialogHeader>
                                      <div className="grid gap-4 py-4">
                                          <div>
                                              <Label className="font-semibold">Target:</Label>
                                              <p className="text-sm text-muted-foreground mt-1 p-2 border rounded-md bg-muted min-h-[50px]">{viewingTarget.target}</p>
                                          </div>
                                          {viewingTarget.goalId && getGoalTitle(viewingTarget.goalId) && (
                                            <div>
                                                <Label className="font-semibold">Linked Goal:</Label>
                                                <p className="text-sm text-muted-foreground mt-1">{getGoalTitle(viewingTarget.goalId)}</p>
                                            </div>
                                          )}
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
                            <Dialog open={editingTarget?.id === t.id} onOpenChange={(isOpen) => !isOpen && setEditingTarget(null)}>
                                <DialogTrigger asChild>
                                    <Button variant="ghost" size="icon" onClick={() => handleEdit(t as Target)}>
                                        <Pencil className="h-4 w-4" />
                                        <span className="sr-only">Edit Target</span>
                                    </Button>
                                </DialogTrigger>
                                {editingTarget && editingTarget.id === t.id && (
                                <DialogContent>
                                    <DialogHeader>
                                    <DialogTitle>Edit Target</DialogTitle>
                                    <DialogDescription>Update your target details.</DialogDescription>
                                    </DialogHeader>
                                    <div className="grid gap-4 py-4">
                                        <div className="grid gap-2">
                                            <Label htmlFor="edit-target-input">Target</Label>
                                            <Input
                                                id="edit-target-input"
                                                value={editingTarget.target}
                                                onChange={(e) => setEditingTarget({ ...editingTarget, target: e.target.value })}
                                            />
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="edit-goal-select">Link to a Goal</Label>
                                            <Select value={editingTarget.goalId} onValueChange={(value) => setEditingTarget({ ...editingTarget, goalId: value })}>
                                                <SelectTrigger id="edit-goal-select">
                                                    <SelectValue placeholder="Select a goal" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="none">None</SelectItem>
                                                    {(goals || []).map((goal) => (
                                                        <SelectItem key={goal.id} value={goal.id}>
                                                            {goal.title}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                    <DialogFooter>
                                    <DialogClose asChild>
                                        <Button variant="outline">Cancel</Button>
                                    </DialogClose>
                                    <Button onClick={handleUpdateTarget} disabled={isSaving}>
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
                                  <span className="sr-only">Delete Target</span>
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    This action cannot be undone. This will permanently delete your daily target.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleDeleteTarget(t.id)}>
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
                <p className="text-muted-foreground text-center">You haven't set any targets yet.</p>
              )}
            </div>
          </ScrollArea>
        </div>
      </CardContent>
    </Card>
  );
}

    