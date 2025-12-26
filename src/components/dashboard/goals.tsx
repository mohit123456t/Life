
"use client";
import React, { useState, useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Goal as GoalIcon, Plus, Trash2, Edit, Loader2, Save, CalendarIcon, CalendarDays } from "lucide-react";
import { useFirestore, useUser, useCollection } from '@/firebase';
import { collection, addDoc, serverTimestamp, query, orderBy, Timestamp, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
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
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { Calendar } from '../ui/calendar';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { Label } from '../ui/label';

type Goal = {
  id: string;
  title: string;
  description: string;
  status: 'in-progress' | 'achieved';
  createdAt: Timestamp;
  targetDate: Timestamp;
};

export function Goals() {
  const firestore = useFirestore();
  const user = useUser();
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalDescription, setNewGoalDescription] = useState('');
  const [newGoalTargetDate, setNewGoalTargetDate] = useState<Date | undefined>();

  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);

  const goalsQuery = useMemo(() => {
    if (!user || !firestore) return null;
    return query(collection(firestore, 'users', user.uid, 'goals'), orderBy('createdAt', 'desc'));
  }, [user, firestore]);

  const { data: goals, loading } = useCollection<Omit<Goal, 'id'>>(goalsQuery);

  const resetAddForm = () => {
    setNewGoalTitle('');
    setNewGoalDescription('');
    setNewGoalTargetDate(undefined);
  };
  
  const handleAddNewGoal = async () => {
    if (!user) {
      toast({ variant: "destructive", title: "Not signed in" });
      return;
    }
    if (!newGoalTitle.trim()) {
      toast({ variant: "destructive", title: "Title is required" });
      return;
    }
     if (!newGoalTargetDate) {
      toast({ variant: "destructive", title: "Target date is required" });
      return;
    }
    setIsSaving(true);
    try {
      await addDoc(collection(firestore, 'users', user.uid, 'goals'), {
        title: newGoalTitle,
        description: newGoalDescription,
        status: 'in-progress',
        createdAt: serverTimestamp(),
        targetDate: Timestamp.fromDate(newGoalTargetDate),
      });
      toast({ title: "New goal added!" });
      resetAddForm();
    } catch (error: any) {
      toast({ variant: "destructive", title: "Error adding goal", description: error.message });
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdateGoal = async () => {
    if (!user || !editingGoal) return;
    if (!editingGoal.targetDate) {
       toast({ variant: "destructive", title: "Target date is required" });
       return;
    }
    setIsSaving(true);
    const docRef = doc(firestore, 'users', user.uid, 'goals', editingGoal.id);
    try {
      await updateDoc(docRef, {
        title: editingGoal.title,
        description: editingGoal.description,
        targetDate: editingGoal.targetDate,
      });
      toast({ title: "Goal updated!" });
      setEditingGoal(null);
    } catch (error: any) {
      toast({ variant: "destructive", title: "Error updating goal", description: error.message });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteGoal = async (goalId: string) => {
    if (!user) return;
    const docRef = doc(firestore, 'users', user.uid, 'goals', goalId);
    try {
      await deleteDoc(docRef);
      toast({ title: "Goal deleted" });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Error deleting goal", description: error.message });
    } finally {
      setIsSaving(false);
    }
  };
  
  const openEditDialog = (goal: Goal) => {
    setEditingGoal({ ...goal });
  };

  return (
    <div className="space-y-6">
      <Card className="animate-fade-in transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center gap-4">
            <GoalIcon className="w-8 h-8 text-primary" />
            <div>
              <CardTitle className="font-headline">Your Long-Term Goals</CardTitle>
              <CardDescription>Define your long-term objectives and track your progress.</CardDescription>
            </div>
          </div>
           <Dialog onOpenChange={(isOpen) => !isOpen && resetAddForm()}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Add New Goal
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Add a New Goal</DialogTitle>
                  <DialogDescription>
                    What's the next big thing you want to achieve? Set a target date to stay on track.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="goal-title">Goal Title</Label>
                    <Input
                      id="goal-title"
                      placeholder="e.g., Master Next.js"
                      value={newGoalTitle}
                      onChange={(e) => setNewGoalTitle(e.target.value)}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="goal-description">Description (optional)</Label>
                    <Textarea
                      id="goal-description"
                      placeholder="Describe your goal in more detail"
                      value={newGoalDescription}
                      onChange={(e) => setNewGoalDescription(e.target.value)}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="target-date">Target Date</Label>
                    <Popover>
                        <PopoverTrigger asChild>
                        <Button
                            id="target-date"
                            variant={"outline"}
                            className={cn("w-full justify-start text-left font-normal",!newGoalTargetDate && "text-muted-foreground")}
                        >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {newGoalTargetDate ? format(newGoalTargetDate, "PPP") : <span>Pick a date</span>}
                        </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                        <Calendar
                            mode="single"
                            selected={newGoalTargetDate}
                            onSelect={setNewGoalTargetDate}
                            initialFocus
                        />
                        </PopoverContent>
                    </Popover>
                  </div>
                </div>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button onClick={handleAddNewGoal} disabled={isSaving}>
                      {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Save Goal
                    </Button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
        </CardHeader>
      </Card>
      
      {loading && (
         <div className="flex justify-center items-center p-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
         </div>
      )}

      {!loading && (!goals || goals.length === 0) && (
          <div className="text-center text-muted-foreground py-16">
              <p>You haven't set any goals yet.</p>
              <p>Click "Add New Goal" to get started!</p>
          </div>
      )}

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {(goals || []).map((goal) => (
          <Card key={goal.id} className="flex flex-col animate-fade-in transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
            <CardHeader>
              <div className="flex justify-between items-start">
                  <div>
                      <CardTitle>{(goal as Goal).title}</CardTitle>
                      <CardDescription className="text-primary font-semibold capitalize">{(goal as Goal).status}</CardDescription>
                  </div>
                  <div className="text-xs text-muted-foreground flex items-center gap-1">
                      <CalendarDays className="h-3 w-3" />
                      {goal.targetDate ? format(goal.targetDate.toDate(), 'MMM d, yyyy') : 'No date'}
                  </div>
              </div>
            </CardHeader>
            <CardContent className="flex-grow">
              <p className="text-sm text-muted-foreground">{(goal as Goal).description}</p>
            </CardContent>
            <CardFooter className="flex justify-end gap-2">
                <Dialog onOpenChange={(isOpen) => !isOpen && setEditingGoal(null)}>
                  <DialogTrigger asChild>
                     <Button variant="ghost" size="icon" onClick={() => openEditDialog(goal as Goal)}>
                        <Edit className="h-4 w-4" />
                     </Button>
                  </DialogTrigger>
                   {editingGoal && editingGoal.id === goal.id && (
                     <DialogContent className="sm:max-w-[425px]">
                      <DialogHeader>
                        <DialogTitle>Edit Goal</DialogTitle>
                      </DialogHeader>
                      <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <Label htmlFor="edit-goal-title">Goal Title</Label>
                            <Input
                            id="edit-goal-title"
                            value={editingGoal.title}
                            onChange={(e) => setEditingGoal({ ...editingGoal, title: e.target.value })}
                            />
                        </div>
                        <div className="grid gap-2">
                             <Label htmlFor="edit-goal-description">Description</Label>
                            <Textarea
                            id="edit-goal-description"
                            value={editingGoal.description}
                            onChange={(e) => setEditingGoal({ ...editingGoal, description: e.target.value })}
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="edit-target-date">Target Date</Label>
                            <Popover>
                                <PopoverTrigger asChild>
                                <Button
                                    id="edit-target-date"
                                    variant={"outline"}
                                    className={cn("w-full justify-start text-left font-normal", !editingGoal.targetDate && "text-muted-foreground")}
                                >
                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                    {editingGoal.targetDate ? format(editingGoal.targetDate.toDate(), "PPP") : <span>Pick a date</span>}
                                </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0">
                                <Calendar
                                    mode="single"
                                    selected={editingGoal.targetDate.toDate()}
                                    onSelect={(date) => date && setEditingGoal({ ...editingGoal, targetDate: Timestamp.fromDate(date) })}
                                />
                                </PopoverContent>
                            </Popover>
                         </div>
                      </div>
                      <DialogFooter>
                         <DialogClose asChild>
                            <Button onClick={handleUpdateGoal} disabled={isSaving}>
                              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                              Save Changes
                            </Button>
                         </DialogClose>
                      </DialogFooter>
                    </DialogContent>
                  )}
                </Dialog>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently delete your goal. This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => handleDeleteGoal(goal.id)}>Delete</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}

    