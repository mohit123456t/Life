
"use client";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useFirestore, useUser, useCollection } from '@/firebase';
import { doc, setDoc, Timestamp, deleteDoc, collection, query, where } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { CalendarIcon, Loader2, PlusCircle, Target as TargetIcon, Pencil, Trash2, Goal } from "lucide-react";
import { cn } from '@/lib/utils';
import React, { useEffect, useState, useMemo } from 'react';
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
  const [isEditing, setIsEditing] = useState(false);
  
  useEffect(() => {
    if (selectedDate && isEditing) {
      const dateString = format(selectedDate, 'yyyy-MM-dd');
      const existingTarget = (allTargets || []).find(t => t.id === dateString);
      setLocalDailyTarget(existingTarget?.target || '');
      setSelectedGoalId(existingTarget?.goalId || 'none');
    }
  }, [selectedDate, allTargets, isEditing]);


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
    
    setDoc(docRef, {
      target: localDailyTarget,
      date: Timestamp.fromDate(selectedDate),
      goalId: selectedGoalId === 'none' ? '' : selectedGoalId,
      status: 'pending'
    }, { merge: true }).then(() => {
      toast({
          title: "Target Saved",
          description: `Your target for ${format(selectedDate, 'PPP')} has been saved.`,
      });
      setLocalDailyTarget(''); 
      setSelectedDate(undefined);
      setSelectedGoalId('none');
      setIsEditing(false);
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
    setIsEditing(false); // Ensure we are in "add new" mode
  };
  
  const handleEdit = (target: Target) => {
    setIsEditing(true);
    setSelectedDate(target.date.toDate());
    setLocalDailyTarget(target.target);
    setSelectedGoalId(target.goalId || 'none');
  };

  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDate(date);
    if (date) {
        const dateString = format(date, 'yyyy-MM-dd');
        const existingTarget = (allTargets || []).find(t => t.id === dateString);
        if (existingTarget) {
            setIsEditing(true);
            setLocalDailyTarget(existingTarget.target);
            setSelectedGoalId(existingTarget.goalId || 'none');
        } else {
            setIsEditing(false);
            setLocalDailyTarget('');
            setSelectedGoalId('none');
        }
    } else {
        setIsEditing(false);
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
  const buttonText = !selectedDate || !currentTargetExists ? 'Save Target' : 'Update Target';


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
                disabled={!selectedDate}
                />
            </div>
            <div className="grid gap-2">
                <Label htmlFor="goal-select">Link to a Goal (Optional)</Label>
                <Select value={selectedGoalId} onValueChange={setSelectedGoalId} disabled={!selectedDate}>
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
        <Button onClick={handleSaveTarget} disabled={isLoading || !selectedDate || !localDailyTarget}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {buttonText}
        </Button>
        <Separator />
         <div className="grid gap-4">
          <h3 className="font-headline text-lg">Your Targets</h3>
          <ScrollArea className="h-72">
            <div className="space-y-4 pr-4">
              {(allTargets || []).length > 0 ? (
                (allTargets || []).map((t) => {
                  const goalTitle = t.goalId ? getGoalTitle(t.goalId) : null;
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
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(t as Target)}>
                          <Pencil className="h-4 w-4" />
                          <span className="sr-only">Edit Target</span>
                        </Button>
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
