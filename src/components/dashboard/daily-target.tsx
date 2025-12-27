
"use client";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useFirestore, useUser } from '@/firebase';
import { doc, setDoc, Timestamp, deleteDoc, addDoc, collection } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { format, isPast, isToday } from 'date-fns';
import { CalendarIcon, Loader2, Plus, PlusCircle, Target as TargetIcon, Pencil, Trash2, Goal, Eye } from "lucide-react";
import { cn } from '@/lib/utils';
import React, { useState } from 'react';
import { ScrollArea } from '../ui/scroll-area';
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
  const [newTargetText, setNewTargetText] = useState('');
  const [newTargetDate, setNewTargetDate] = useState<Date | undefined>(new Date());
  const [newTargetGoalId, setNewTargetGoalId] = useState<string>('none');
  const [isSaving, setIsSaving] = useState(false);

  const firestore = useFirestore();
  const user = useUser();
  const { toast } = useToast();
  
  const [editingTarget, setEditingTarget] = useState<Target | null>(null);
  const [viewingTarget, setViewingTarget] = useState<Target | null>(null);
  
  const [isAddDialogOpen, setAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setEditDialogOpen] = useState(false);

  const handleSaveNewTarget = async () => {
    if (!user) {
      toast({ variant: "destructive", title: "Not signed in" });
      return;
    }
    if (!newTargetDate) {
        toast({ variant: "destructive", title: "No date selected" });
        return;
    }
    if (!newTargetText) {
        toast({ variant: "destructive", title: "No target set" });
        return;
    }

    setIsSaving(true);
    const targetsCollectionRef = collection(firestore, 'users', user.uid, 'dailyTargets');
    
    try {
        await addDoc(targetsCollectionRef, {
            target: newTargetText,
            date: Timestamp.fromDate(newTargetDate),
            goalId: newTargetGoalId === 'none' ? '' : newTargetGoalId,
            status: 'pending'
        });
        toast({
            title: "Target Saved",
            description: `Your target for ${format(newTargetDate, 'PPP')} has been saved.`,
        });
        setNewTargetText(''); 
        setNewTargetGoalId('none');
        setNewTargetDate(new Date());
        setAddDialogOpen(false);
    } catch (error: any) {
        toast({ variant: "destructive", title: "Error saving target", description: error.message });
    } finally {
        setIsSaving(false);
    }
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
      setEditDialogOpen(false);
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
  
  const handleEditClick = (target: Target) => {
    setEditingTarget({ ...target, goalId: target.goalId || 'none' });
    setEditDialogOpen(true);
  };

  const handleViewClick = (target: Target) => {
    setViewingTarget(target);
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

  return (
    <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300 animate-fade-in bg-card/70 backdrop-blur-sm border border-white/20">
      <CardHeader className="flex flex-row items-center justify-between">
        <div className="flex items-center gap-2 md:gap-4">
          <TargetIcon className="w-6 h-6 md:w-8 md:h-8 text-primary" />
          <div>
            <CardTitle className="font-headline text-lg md:text-2xl">Daily Targets</CardTitle>
            <CardDescription className="hidden md:block">Manage your daily targets to stay on track.</CardDescription>
          </div>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setAddDialogOpen}>
            <DialogTrigger asChild>
                <Button size="sm" className="md:w-auto w-10 p-0 md:p-2 md:px-4">
                    <Plus className="h-4 w-4" />
                    <span className="hidden md:inline md:ml-2">Add New</span>
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Add a New Daily Target</DialogTitle>
                    <DialogDescription>What's your main goal for the day?</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                        <Label htmlFor="date">Date</Label>
                        <Popover>
                            <PopoverTrigger asChild>
                            <Button
                                variant={"outline"}
                                className={cn("w-full justify-start text-left font-normal",!newTargetDate && "text-muted-foreground")}
                            >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {newTargetDate ? format(newTargetDate, "PPP") : <span>Pick a date</span>}
                            </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                            <Calendar
                                mode="single"
                                selected={newTargetDate}
                                onSelect={setNewTargetDate}
                                initialFocus
                                disabled={(date) => isPast(date) && !isToday(date)}
                            />
                            </PopoverContent>
                        </Popover>
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="daily-target-input">Target</Label>
                        <Input
                        id="daily-target-input"
                        placeholder="e.g., Learn about Next.js Server Components"
                        value={newTargetText}
                        onChange={(e) => setNewTargetText(e.target.value)}
                        />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="goal-select">Link to a Goal (Optional)</Label>
                        <Select value={newTargetGoalId} onValueChange={setNewTargetGoalId}>
                            <SelectTrigger id="goal-select" className="w-full">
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
                    <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
                    <Button onClick={handleSaveNewTarget} disabled={isSaving}>
                        {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Save Target
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent className="grid gap-6">
         <div className="grid gap-4">
          <h3 className="font-headline text-lg">Your Targets</h3>
          <ScrollArea className="h-96">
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
                                  <Button variant="ghost" size="icon" onClick={() => handleViewClick(t)}>
                                      <Eye className="h-4 w-4" />
                                      <span className="sr-only">View Target</span>
                                  </Button>
                              </DialogTrigger>
                              {viewingTarget && viewingTarget.id === t.id && (
                                  <DialogContent className="sm:max-w-md">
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
                            <Dialog open={isEditDialogOpen && editingTarget?.id === t.id} onOpenChange={(isOpen) => { if(!isOpen) setEditingTarget(null); setEditDialogOpen(isOpen);}}>
                                <DialogTrigger asChild>
                                    <Button variant="ghost" size="icon" onClick={() => handleEditClick(t as Target)}>
                                        <Pencil className="h-4 w-4" />
                                        <span className="sr-only">Edit Target</span>
                                    </Button>
                                </DialogTrigger>
                                {editingTarget && editingTarget.id === t.id && (
                                <DialogContent className="sm:max-w-md">
                                    <DialogHeader>
                                    <DialogTitle>Edit Target</DialogTitle>
                                    <DialogDescription>Update your target details.</DialogDescription>
                                    </DialogHeader>
                                    <div className="grid gap-4 py-4">
                                        <div className="grid gap-2">
                                            <Label>Date: {format(editingTarget.date.toDate(), 'PPP')}</Label>
                                        </div>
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

    