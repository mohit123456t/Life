
"use client";
import React, { useState, useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Goal as GoalIcon, Plus, Trash2, Edit, Loader2, Save, CalendarDays } from "lucide-react";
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
import { format, addDays, differenceInDays } from 'date-fns';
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
  const [newGoalDays, setNewGoalDays] = useState<number | ''>('');

  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [editingGoalDays, setEditingGoalDays] = useState<number | ''>('');

  const goalsQuery = useMemo(() => {
    if (!user || !firestore) return null;
    return query(collection(firestore, 'users', user.uid, 'goals'), orderBy('createdAt', 'desc'));
  }, [user, firestore]);

  const { data: goals, loading } = useCollection<Omit<Goal, 'id'>>(goalsQuery);

  const resetAddForm = () => {
    setNewGoalTitle('');
    setNewGoalDescription('');
    setNewGoalDays('');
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
     if (newGoalDays === '' || newGoalDays <= 0) {
      toast({ variant: "destructive", title: "Number of days is required" });
      return;
    }
    setIsSaving(true);
    const targetDate = addDays(new Date(), Number(newGoalDays));

    try {
      await addDoc(collection(firestore, 'users', user.uid, 'goals'), {
        title: newGoalTitle,
        description: newGoalDescription,
        status: 'in-progress',
        createdAt: serverTimestamp(),
        targetDate: Timestamp.fromDate(targetDate),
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
    if (editingGoalDays === '' || editingGoalDays <= 0) {
       toast({ variant: "destructive", title: "Number of days is required" });
       return;
    }
    setIsSaving(true);
    const docRef = doc(firestore, 'users', user.uid, 'goals', editingGoal.id);
    const newTargetDate = addDays(new Date(), Number(editingGoalDays));

    try {
      await updateDoc(docRef, {
        title: editingGoal.title,
        description: editingGoal.description,
        targetDate: Timestamp.fromDate(newTargetDate),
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
    if (goal.targetDate) {
      const days = differenceInDays(goal.targetDate.toDate(), new Date());
      setEditingGoalDays(days > 0 ? days : 0);
    } else {
      setEditingGoalDays('');
    }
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
                    What's the next big thing you want to achieve? Set a number of days to stay on track.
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
                    <Label htmlFor="target-days">Days to achieve</Label>
                    <Input
                        id="target-days"
                        type="number"
                        placeholder="e.g., 30"
                        value={newGoalDays}
                        onChange={(e) => setNewGoalDays(e.target.value === '' ? '' : Number(e.target.value))}
                        min="1"
                    />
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
                            <Label htmlFor="edit-target-days">Days to achieve (from today)</Label>
                            <Input
                                id="edit-target-days"
                                type="number"
                                placeholder="e.g., 30"
                                value={editingGoalDays}
                                onChange={(e) => setEditingGoalDays(e.target.value === '' ? '' : Number(e.target.value))}
                                min="0"
                            />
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

    