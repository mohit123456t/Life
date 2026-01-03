
"use client";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useFirestore, useUser } from '@/firebase';
import { doc, setDoc, Timestamp, deleteDoc, addDoc, collection, updateDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { format, isPast, isToday, addDays } from 'date-fns';
import { CalendarIcon, Loader2, Plus, Pencil, Trash2, Goal, Eye, Repeat, Target as TargetIcon } from "lucide-react";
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
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../ui/tabs";


export type Target = {
  id: string;
  target: string;
  date: Timestamp;
  goalId?: string;
  status: 'pending' | 'done' | 'not-done';
};

export type Routine = {
    id: string;
    title: string;
    startTime: string;
    endTime: string;
    date: Timestamp;
    status: 'pending' | 'done' | 'not-done';
};


export type GoalType = {
  id: string;
  title: string;
  status: 'in-progress' | 'achieved';
};

type DailyTargetProps = {
  allTargets: Target[] | null;
  allRoutines: Routine[] | null;
  goals: GoalType[] | null;
};

export function DailyTarget({ allTargets, allRoutines, goals }: DailyTargetProps) {
  const [itemType, setItemType] = useState<'target' | 'routine'>('target');
  const [newItemText, setNewItemText] = useState('');
  const [newItemDate, setNewItemDate] = useState<Date | undefined>(new Date());
  const [newRoutineStartTime, setNewRoutineStartTime] = useState('');
  const [newRoutineEndTime, setNewRoutineEndTime] = useState('');
  const [newTargetGoalId, setNewTargetGoalId] = useState<string>('none');
  const [isSaving, setIsSaving] = useState(false);
  const firestore = useFirestore();
  const user = useUser();
  const { toast } = useToast();
  
  const [editingItem, setEditingItem] = useState<Target | Routine | null>(null);
  const [editingType, setEditingType] = useState<'target'|'routine'|null>(null);
  const [viewingItem, setViewingItem] = useState<Target | Routine | null>(null);
  const [viewingType, setViewingType] = useState<'target'|'routine'|null>(null);
  
  const [isAddDialogOpen, setAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setEditDialogOpen] = useState(false);

  const resetForm = () => {
    setNewItemText('');
    setNewItemDate(new Date());
    setNewRoutineStartTime('');
    setNewRoutineEndTime('');
    setNewTargetGoalId('none');
    setItemType('target');
  }

  const handleSaveNewItem = async () => {
    if (!user) {
      toast({ variant: "destructive", title: "Not signed in" });
      return;
    }
    if (!newItemDate || !newItemText) {
        toast({ variant: "destructive", title: "Date and title/target are required." });
        return;
    }

    setIsSaving(true);
    
    try {
      if (itemType === 'target') {
          const targetsCollectionRef = collection(firestore, 'users', user.uid, 'dailyTargets');
          await addDoc(targetsCollectionRef, {
              target: newItemText,
              date: Timestamp.fromDate(newItemDate),
              goalId: newTargetGoalId === 'none' ? '' : newTargetGoalId,
              status: 'pending'
          });
      } else { // routine
          if (!newRoutineStartTime || !newRoutineEndTime) {
              toast({ variant: 'destructive', title: 'Start and end time are required for routines.' });
              setIsSaving(false);
              return;
          }
          const routinesCollectionRef = collection(firestore, 'users', user.uid, 'routines');
           await addDoc(routinesCollectionRef, {
              title: newItemText,
              date: Timestamp.fromDate(newItemDate),
              startTime: newRoutineStartTime,
              endTime: newRoutineEndTime,
              status: 'pending'
          });
      }

      toast({
          title: `${itemType === 'target' ? 'Target' : 'Routine'} Saved`,
          description: `Your ${itemType} for ${format(newItemDate, 'PPP')} has been saved.`,
      });
      resetForm();
      setAddDialogOpen(false);
    } catch (error: any) {
        toast({ variant: "destructive", title: `Error saving ${itemType}`, description: error.message });
    } finally {
        setIsSaving(false);
    }
  };

  const handleUpdateItem = async () => {
    if (!user || !editingItem || !editingType) return;
    setIsSaving(true);
    
    const collectionName = editingType === 'target' ? 'dailyTargets' : 'routines';
    const docRef = doc(firestore, 'users', user.uid, collectionName, editingItem.id);

    try {
        if(editingType === 'target') {
            const target = editingItem as Target;
            await updateDoc(docRef, {
                target: target.target,
                goalId: target.goalId === 'none' ? '' : target.goalId
            });
        } else {
            const routine = editingItem as Routine;
            await updateDoc(docRef, {
                title: routine.title,
                startTime: routine.startTime,
                endTime: routine.endTime,
            });
        }

      toast({ title: `${editingType} updated!` });
      setEditingItem(null);
      setEditDialogOpen(false);
    } catch (error: any) {
       toast({ variant: "destructive", title: `Error updating ${editingType}`, description: error.message });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteItem = async (item: Target | Routine, type: 'target' | 'routine') => {
    if (!user) return;
    const collectionName = type === 'target' ? 'dailyTargets' : 'routines';
    const docRef = doc(firestore, 'users', user.uid, collectionName, item.id);
    try {
      await deleteDoc(docRef);
      toast({
        title: `${type} Deleted`,
        description: `The selected ${type} has been deleted.`,
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: `Error deleting ${type}`,
        description: error.message,
      });
    }
  };
  
  const handleEditClick = (item: Target | Routine, type: 'target' | 'routine') => {
    if (type === 'target') {
      setEditingItem({ ...(item as Target), goalId: (item as Target).goalId || 'none' });
    } else {
      setEditingItem({ ...(item as Routine) });
    }
    setEditingType(type);
    setEditDialogOpen(true);
  };

  const handleViewClick = (item: Target | Routine, type: 'target' | 'routine') => {
    setViewingItem(item);
    setViewingType(type);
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

  const renderItemCard = (item: Target | Routine, type: 'target' | 'routine') => {
      const isFromPast = isPast(item.date.toDate()) && !isToday(item.date.toDate());
      const title = type === 'target' ? (item as Target).target : (item as Routine).title;
      const goalId = type === 'target' ? (item as Target).goalId : undefined;
      const goalTitle = goalId ? getGoalTitle(goalId) : null;

      return (
        <Card key={item.id} className="p-3 rounded-md border bg-card flex flex-col justify-between">
            <div>
                <p className="font-semibold">{formatItemDate(item.date)}</p>
                <p className="text-muted-foreground break-words">{title}</p>
                {type === 'routine' && <p className="text-sm text-muted-foreground">{(item as Routine).startTime} - {(item as Routine).endTime}</p>}
                {goalTitle && (
                    <div className="flex items-center gap-1 text-xs text-primary mt-1">
                    <Goal className="h-3 w-3" />
                    <span>{goalTitle}</span>
                    </div>
                )}
            </div>
            <div className="flex items-center gap-2 self-end mt-2">
            {isFromPast ? (
                <Dialog open={viewingItem?.id === item.id} onOpenChange={(isOpen) => !isOpen && setViewingItem(null)}>
                    <DialogTrigger asChild>
                        <Button variant="ghost" size="icon" onClick={() => handleViewClick(item, type)}>
                            <Eye className="h-4 w-4" />
                            <span className="sr-only">View Item</span>
                        </Button>
                    </DialogTrigger>
                    {viewingItem && viewingItem.id === item.id && (
                        <DialogContent onInteractOutside={(e) => e.preventDefault()} className="sm:max-w-md">
                            <DialogHeader>
                                <DialogTitle>{type === 'target' ? 'Target' : 'Routine'} for {format(viewingItem.date.toDate(), 'PPP')}</DialogTitle>
                                <DialogDescription>This item is from a past date and cannot be edited.</DialogDescription>
                            </DialogHeader>
                             <div className="grid gap-4 py-4">
                                <div>
                                    <Label className="font-semibold">{type === 'target' ? 'Target:' : 'Title:'}</Label>
                                    <p className="text-sm text-muted-foreground mt-1 p-2 border rounded-md bg-muted min-h-[50px]">{type === 'target' ? (viewingItem as Target).target : (viewingItem as Routine).title}</p>
                                </div>
                                {viewingType === 'routine' && 
                                    <div>
                                        <Label className="font-semibold">Time:</Label>
                                        <p className="text-sm text-muted-foreground mt-1">{(viewingItem as Routine).startTime} - {(viewingItem as Routine).endTime}</p>
                                    </div>
                                }
                                {viewingType === 'target' && (viewingItem as Target).goalId && getGoalTitle((viewingItem as Target).goalId!) && (
                                <div>
                                    <Label className="font-semibold">Linked Goal:</Label>
                                    <p className="text-sm text-muted-foreground mt-1">{getGoalTitle((viewingItem as Target).goalId!)}</p>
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
                        <Button variant="ghost" size="icon" onClick={() => handleEditClick(item, type)}>
                            <Pencil className="h-4 w-4" />
                            <span className="sr-only">Edit Item</span>
                        </Button>
                    </DialogTrigger>
                    {editingItem && editingItem.id === item.id && (
                    <DialogContent onInteractOutside={(e) => e.preventDefault()} className="sm:max-w-md">
                        <DialogHeader>
                            <DialogTitle>Edit {editingType}</DialogTitle>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="grid gap-2">
                                <Label>Date: {format(editingItem.date.toDate(), 'PPP')}</Label>
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="edit-item-input">{editingType === 'target' ? 'Target' : 'Title'}</Label>
                                <Input
                                    id="edit-item-input"
                                    value={editingType === 'target' ? (editingItem as Target).target : (editingItem as Routine).title}
                                    onChange={(e) => setEditingItem(prev => prev ? {...prev, [editingType === 'target' ? 'target' : 'title']: e.target.value } : null)}
                                />
                            </div>
                            {editingType === 'target' ? (
                                <div className="grid gap-2">
                                    <Label htmlFor="edit-goal-select">Link to a Goal</Label>
                                    <Select value={(editingItem as Target).goalId} onValueChange={(value) => setEditingItem(prev => prev ? {...prev, goalId: value} as Target : null)}>
                                        <SelectTrigger id="edit-goal-select"><SelectValue placeholder="Select a goal" /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="none">None</SelectItem>
                                            {(goals || []).map((goal) => (<SelectItem key={goal.id} value={goal.id}>{goal.title}</SelectItem>))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            ) : (
                                <div className="grid grid-cols-2 gap-4">
                                     <div className="grid gap-2">
                                        <Label htmlFor="edit-routine-start-time">Start Time</Label>
                                        <Input id="edit-routine-start-time" type="time" value={(editingItem as Routine).startTime} onChange={(e) => setEditingItem(prev => prev ? {...prev, startTime: e.target.value} as Routine : null)}/>
                                     </div>
                                     <div className="grid gap-2">
                                        <Label htmlFor="edit-routine-end-time">End Time</Label>
                                        <Input id="edit-routine-end-time" type="time" value={(editingItem as Routine).endTime} onChange={(e) => setEditingItem(prev => prev ? {...prev, endTime: e.target.value} as Routine : null)}/>
                                     </div>
                                </div>
                            )}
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
                        <AlertDialogDescription>This action cannot be undone. This will permanently delete your {type}.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleDeleteItem(item, type)}>Delete</AlertDialogAction>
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

  return (
    <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300 animate-fade-in bg-card/70 backdrop-blur-sm border border-white/20">
      <CardHeader className="flex flex-row items-center justify-between">
        <div className="flex items-center gap-2 md:gap-4">
          <TargetIcon className="w-6 h-6 md:w-8 md:h-8 text-primary" />
          <div>
            <CardTitle className="font-headline text-lg md:text-2xl">Daily Items</CardTitle>
            <CardDescription className="hidden md:block">Manage your daily targets and routines.</CardDescription>
          </div>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={(isOpen) => { setAddDialogOpen(isOpen); if (!isOpen) resetForm();}}>
            <DialogTrigger asChild>
                <Button size="sm" className="md:w-auto w-10 p-0 md:p-2 md:px-4">
                    <Plus className="h-4 w-4" />
                    <span className="hidden md:inline md:ml-2">Add New</span>
                </Button>
            </DialogTrigger>
            <DialogContent onInteractOutside={(e) => e.preventDefault()} className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Add a New Daily Item</DialogTitle>
                </DialogHeader>
                 <div className="grid gap-4 py-4">
                    <Tabs value={itemType} onValueChange={(v) => setItemType(v as 'target' | 'routine')} className="w-full">
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="target"><TargetIcon className="mr-2 h-4 w-4"/>Target</TabsTrigger>
                            <TabsTrigger value="routine"><Repeat className="mr-2 h-4 w-4"/>Routine</TabsTrigger>
                        </TabsList>
                    </Tabs>
                    
                    <div className="grid gap-2">
                        <Label htmlFor="date">Date</Label>
                         <Select
                            value={newItemDate ? newItemDate.toISOString() : ''}
                            onValueChange={(value) => setNewItemDate(value ? new Date(value) : undefined)}
                        >
                            <SelectTrigger>
                                <SelectValue placeholder="Select a date" />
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
                        <Label htmlFor="item-text">{itemType === 'target' ? 'Target' : 'Title'}</Label>
                        <Input id="item-text" placeholder={itemType === 'target' ? "e.g., Learn Next.js" : "e.g., Morning Walk"} value={newItemText} onChange={(e) => setNewItemText(e.target.value)}/>
                    </div>
                    
                    {itemType === 'target' ? (
                        <div className="grid gap-2">
                            <Label htmlFor="goal-select">Link to a Goal (Optional)</Label>
                            <Select value={newTargetGoalId} onValueChange={setNewTargetGoalId}>
                                <SelectTrigger id="goal-select" className="w-full"><SelectValue placeholder="Select a goal" /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">None</SelectItem>
                                    {(goals || []).map((goal) => (<SelectItem key={goal.id} value={goal.id}>{goal.title}</SelectItem>))}
                                </SelectContent>
                            </Select>
                        </div>
                    ) : (
                         <div className="grid grid-cols-2 gap-4">
                             <div className="grid gap-2">
                                <Label htmlFor="routine-start-time">Start Time</Label>
                                <Input id="routine-start-time" type="time" value={newRoutineStartTime} onChange={(e) => setNewRoutineStartTime(e.target.value)}/>
                             </div>
                             <div className="grid gap-2">
                                <Label htmlFor="routine-end-time">End Time</Label>
                                <Input id="routine-end-time" type="time" value={newRoutineEndTime} onChange={(e) => setNewRoutineEndTime(e.target.value)}/>
                             </div>
                         </div>
                    )}
                </div>
                <DialogFooter>
                    <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
                    <Button onClick={handleSaveNewItem} disabled={isSaving}>
                        {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Save Item
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent className="grid gap-6">
         <Tabs defaultValue="targets" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="targets"><TargetIcon className="mr-2"/>Targets</TabsTrigger>
                <TabsTrigger value="routines"><Repeat className="mr-2"/>Routines</TabsTrigger>
            </TabsList>
            <TabsContent value="targets" className="mt-4">
                 <ScrollArea className="h-96">
                    <div className="grid gap-4 pr-4 md:grid-cols-2 lg:grid-cols-3">
                    {(allTargets || []).length > 0 ? (
                        (allTargets || []).map((t) => renderItemCard(t, 'target'))
                    ) : (
                        <p className="text-muted-foreground text-center col-span-full">You haven't set any targets yet.</p>
                    )}
                    </div>
                </ScrollArea>
            </TabsContent>
             <TabsContent value="routines" className="mt-4">
                 <ScrollArea className="h-96">
                    <div className="grid gap-4 pr-4 md:grid-cols-2 lg:grid-cols-3">
                    {(allRoutines || []).length > 0 ? (
                        (allRoutines || []).map((r) => renderItemCard(r, 'routine'))
                    ) : (
                        <p className="text-muted-foreground text-center col-span-full">You haven't set any routines yet.</p>
                    )}
                    </div>
                </ScrollArea>
            </TabsContent>
         </Tabs>
      </CardContent>
    </Card>
  );
}

    