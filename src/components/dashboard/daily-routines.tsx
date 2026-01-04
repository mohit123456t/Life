
"use client";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useFirestore, useUser } from '@/firebase';
import { doc, Timestamp, deleteDoc, addDoc, collection, updateDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { format, isPast, isToday, addDays, startOfToday } from 'date-fns';
import { Loader2, Plus, Pencil, Trash2, Goal, Eye, Repeat } from "lucide-react";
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

export type Routine = {
    id: string;
    title: string;
    startTime: string;
    endTime: string;
    date: Timestamp;
    status: 'pending' | 'done' | 'not-done';
    goalId?: string; // Add goalId to routine
};


export type GoalType = {
  id: string;
  title: string;
  status: 'in-progress' | 'achieved';
};

type DailyRoutinesProps = {
  allRoutines: Routine[] | null;
  goals: GoalType[] | null;
};

export function DailyRoutines({ allRoutines, goals }: DailyRoutinesProps) {
  const [newItemText, setNewItemText] = useState('');
  const [newItemDate, setNewItemDate] = useState<Date | undefined>(new Date());
  const [newRoutineStartTime, setNewRoutineStartTime] = useState('');
  const [newRoutineEndTime, setNewRoutineEndTime] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const firestore = useFirestore();
  const user = useUser();
  const { toast } = useToast();
  
  const [editingItem, setEditingItem] = useState<Routine | null>(null);
  const [viewingItem, setViewingItem] = useState<Routine | null>(null);
  
  const [isAddDialogOpen, setAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setEditDialogOpen] = useState(false);

  const resetForm = () => {
    setNewItemText('');
    setNewItemDate(new Date());
    setNewRoutineStartTime('');
    setNewRoutineEndTime('');
  }

  const handleSaveNewItem = async () => {
    if (!user) {
      toast({ variant: "destructive", title: "Not signed in" });
      return;
    }
    if (!newItemDate || !newItemText) {
        toast({ variant: "destructive", title: "Date and title are required." });
        return;
    }
    if (!newRoutineStartTime || !newRoutineEndTime) {
        toast({ variant: 'destructive', title: 'Start and end time are required for routines.' });
        setIsSaving(false);
        return;
    }

    setIsSaving(true);
    
    try {
      const routinesCollectionRef = collection(firestore, 'users', user.uid, 'routines');
      await addDoc(routinesCollectionRef, {
          title: newItemText,
          date: Timestamp.fromDate(newItemDate),
          startTime: newRoutineStartTime,
          endTime: newRoutineEndTime,
          status: 'pending'
      });

      toast({
          title: `Routine Saved`,
          description: `Your routine for ${format(newItemDate, 'PPP')} has been saved.`,
      });
      resetForm();
      setAddDialogOpen(false);
    } catch (error: any) {
        toast({ variant: "destructive", title: `Error saving routine`, description: error.message });
    } finally {
        setIsSaving(false);
    }
  };

  const handleUpdateItem = async () => {
    if (!user || !editingItem) return;
    setIsSaving(true);
    
    const docRef = doc(firestore, 'users', user.uid, 'routines', editingItem.id);

    try {
      await updateDoc(docRef, {
          title: editingItem.title,
          startTime: editingItem.startTime,
          endTime: editingItem.endTime,
      });

      toast({ title: `Routine updated!` });
      setEditingItem(null);
      setEditDialogOpen(false);
    } catch (error: any) {
       toast({ variant: "destructive", title: `Error updating routine`, description: error.message });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteItem = async (item: Routine) => {
    if (!user) return;
    const docRef = doc(firestore, 'users', user.uid, 'routines', item.id);
    try {
      await deleteDoc(docRef);
      toast({
        title: `Routine Deleted`,
        description: `The selected routine has been deleted.`,
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: `Error deleting routine`,
        description: error.message,
      });
    }
  };
  
  const handleEditClick = (item: Routine) => {
    setEditingItem({ ...item });
    setEditDialogOpen(true);
  };

  const handleViewClick = (item: Routine) => {
    setViewingItem(item);
  }

  const formatItemDate = (date: Timestamp | Date) => {
    if (!date) return '';
    const dateObj = date instanceof Timestamp ? date.toDate() : date;
    return format(dateObj, 'PPP');
  };

  const getGoalTitle = (goalId: string) => {
    const goal = (goals || []).find(g => g.id === goalId);
    return goal?.title;
  };
  
  const isRoutineEditable = (routine: Routine) => {
    const now = new Date();
    const routineDate = routine.date.toDate();
    
    if (isPast(routineDate) && !isToday(routineDate)) {
        return false; // Date is in the past
    }

    if (isToday(routineDate)) {
        const endTimeParts = routine.endTime.split(':');
        const endDate = new Date(routineDate);
        endDate.setHours(parseInt(endTimeParts[0]), parseInt(endTimeParts[1]), 0, 0);
        if (now > endDate) {
            return false; // Time is in the past for today
        }
    }
    
    return true; // Future date or future time on today
  }


  const renderItemCard = (item: Routine) => {
      const isEditable = isRoutineEditable(item);
      const title = item.title;
      const goalId = item.goalId;
      const goalTitle = goalId ? getGoalTitle(goalId) : null;

      return (
        <Card key={item.id} className="p-3 rounded-md border bg-card flex flex-col justify-between">
            <div>
                <p className="font-semibold">{formatItemDate(item.date)}</p>
                <p className="text-muted-foreground break-words">{title}</p>
                <p className="text-sm text-muted-foreground">{item.startTime} - {item.endTime}</p>
                {goalTitle && (
                    <div className="flex items-center gap-1 text-xs text-primary mt-1">
                    <Goal className="h-3 w-3" />
                    <span>{goalTitle}</span>
                    </div>
                )}
            </div>
            <div className="flex items-center gap-2 self-end mt-2">
            {!isEditable ? (
                <Dialog open={viewingItem?.id === item.id} onOpenChange={(isOpen) => !isOpen && setViewingItem(null)}>
                    <DialogTrigger asChild>
                        <Button variant="ghost" size="icon" onClick={() => handleViewClick(item)}>
                            <Eye className="h-4 w-4" />
                            <span className="sr-only">View Item</span>
                        </Button>
                    </DialogTrigger>
                    {viewingItem && viewingItem.id === item.id && (
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Routine for {format(viewingItem.date.toDate(), 'PPP')}</DialogTitle>
                                <DialogDescription>This item is from a past date/time and cannot be edited.</DialogDescription>
                            </DialogHeader>
                             <div className="grid gap-4 py-4">
                                <div>
                                    <Label className="font-semibold">Title:</Label>
                                    <p className="text-sm text-muted-foreground mt-1 p-2 border rounded-md bg-muted min-h-[50px]">{viewingItem.title}</p>
                                </div>
                                <div>
                                    <Label className="font-semibold">Time:</Label>
                                    <p className="text-sm text-muted-foreground mt-1">{viewingItem.startTime} - {viewingItem.endTime}</p>
                                </div>
                                {viewingItem.goalId && getGoalTitle(viewingItem.goalId) && (
                                <div>
                                    <Label className="font-semibold">Linked Goal:</Label>
                                    <p className="text-sm text-muted-foreground mt-1">{getGoalTitle(viewingItem.goalId)}</p>
                                </div>
                                )}
                            </div>
                            <DialogFooter><DialogClose asChild><Button>Close</Button></DialogClose></DialogFooter>
                        </DialogContent>
                    )}
                </Dialog>
            ) : (
                <>
                <Dialog open={isEditDialogOpen && editingItem?.id === item.id} onOpenChange={(isOpen) => { if(!isOpen) setEditingItem(null); setEditDialogOpen(isOpen);}}>
                    <DialogTrigger asChild>
                        <Button variant="ghost" size="icon" onClick={() => handleEditClick(item)}>
                            <Pencil className="h-4 w-4" />
                            <span className="sr-only">Edit Item</span>
                        </Button>
                    </DialogTrigger>
                    {editingItem && editingItem.id === item.id && (
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Edit Routine</DialogTitle>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="grid gap-2">
                                <Label>Date: {format(editingItem.date.toDate(), 'PPP')}</Label>
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="edit-item-input">Title</Label>
                                <Input
                                    id="edit-item-input"
                                    value={editingItem.title}
                                    onChange={(e) => setEditingItem(prev => prev ? {...prev, title: e.target.value } : null)}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                 <div className="grid gap-2">
                                    <Label htmlFor="edit-routine-start-time">Start Time</Label>
                                    <Input id="edit-routine-start-time" type="time" value={editingItem.startTime} onChange={(e) => setEditingItem(prev => prev ? {...prev, startTime: e.target.value} : null)}/>
                                 </div>
                                 <div className="grid gap-2">
                                    <Label htmlFor="edit-routine-end-time">End Time</Label>
                                    <Input id="edit-routine-end-time" type="time" value={editingItem.endTime} onChange={(e) => setEditingItem(prev => prev ? {...prev, endTime: e.target.value} : null)}/>
                                 </div>
                            </div>
                        </div>
                        <DialogFooter>
                            <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
                            <Button onClick={handleUpdateItem} disabled={isSaving}>
                                {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Save Changes"}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                    )}
                </Dialog>
                <AlertDialog>
                    <AlertDialogTrigger asChild>
                    <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                        <Trash2 className="h-4 w-4" /><span className="sr-only">Delete Item</span>
                    </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>This action cannot be undone. This will permanently delete your routine.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleDeleteItem(item)}>Delete</AlertDialogAction>
                    </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
                </>
            )}
            </div>
        </Card>
      )
  }
  
  const nextSevenDays = Array.from({ length: 7 }, (_, i) => addDays(new Date(), i));
  const nowTime = format(new Date(), 'HH:mm');

  return (
    <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300 animate-fade-in bg-card/70 backdrop-blur-sm border border-white/20">
      <CardHeader className="flex flex-row items-center justify-between">
        <div className="flex items-center gap-2 md:gap-4">
          <Repeat className="w-6 h-6 md:w-8 md:h-8 text-primary" />
          <div>
            <CardTitle className="font-headline text-lg md:text-2xl">Daily Routines</CardTitle>
            <CardDescription className="hidden md:block">Manage your daily routines.</CardDescription>
          </div>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={(isOpen) => { setAddDialogOpen(isOpen); if (!isOpen) resetForm();}}>
            <DialogTrigger asChild>
                <Button size="sm" className="md:w-auto w-10 p-0 md:p-2 md:px-4">
                    <Plus className="h-4 w-4" />
                    <span className="hidden md:inline md:ml-2">Add New</span>
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Add a New Routine</DialogTitle>
                </DialogHeader>
                 <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                        <Label htmlFor="date">Date</Label>
                         <Select
                            value={newItemDate ? newItemDate.toISOString() : ''}
                            onValueChange={(value) => setNewItemDate(value ? new Date(value) : undefined)}
                        >
                            <SelectTrigger>
                                <SelectValue>
                                  {newItemDate ? (isToday(newItemDate) ? 'Today' : format(newItemDate, 'EEE, MMM d')) : 'Select a date'}
                                </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                                {nextSevenDays.map(day => (
                                    <SelectItem key={day.toISOString()} value={day.toISOString()}>
                                        {isToday(day) ? 'Today' : format(day, 'EEE, MMM d')}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="item-text">Title</Label>
                        <Input id="item-text" placeholder={"e.g., Morning Walk"} value={newItemText} onChange={(e) => setNewItemText(e.target.value)}/>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                         <div className="grid gap-2">
                            <Label htmlFor="routine-start-time">Start Time</Label>
                            <Input 
                              id="routine-start-time" 
                              type="time" 
                              value={newRoutineStartTime} 
                              onChange={(e) => setNewRoutineStartTime(e.target.value)}
                              min={newItemDate && isToday(newItemDate) ? nowTime : undefined}
                            />
                         </div>
                         <div className="grid gap-2">
                            <Label htmlFor="routine-end-time">End Time</Label>
                            <Input 
                              id="routine-end-time" 
                              type="time" 
                              value={newRoutineEndTime} 
                              onChange={(e) => setNewRoutineEndTime(e.target.value)}
                              min={newRoutineStartTime || (newItemDate && isToday(newItemDate) ? nowTime : undefined)}
                            />
                         </div>
                     </div>
                </div>
                <DialogFooter>
                    <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
                    <Button onClick={handleSaveNewItem} disabled={isSaving}>
                        {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Save Routine
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent className="grid gap-6">
         <ScrollArea className="h-96">
            <div className="grid gap-4 pr-4 md:grid-cols-2 lg:grid-cols-3">
            {(allRoutines || []).length > 0 ? (
                (allRoutines || []).map((r) => renderItemCard(r))
            ) : (
                <p className="text-muted-foreground text-center col-span-full py-10">You haven't set any routines yet.</p>
            )}
            </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

    