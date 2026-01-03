
"use client";
import React, { useState, useMemo, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Repeat, Plus, Trash2, Edit, Loader2, Clock, Check, X } from "lucide-react";
import { useFirestore, useUser, useCollection } from '@/firebase';
import { collection, addDoc, serverTimestamp, query, orderBy, Timestamp, doc, updateDoc, deleteDoc, writeBatch, getDocs, runTransaction, where, getDoc } from 'firebase/firestore';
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
import { format, startOfDay } from 'date-fns';
import { Label } from '../ui/label';
import { Checkbox } from '../ui/checkbox';

type Routine = {
  id: string;
  title: string;
  time: string; // HH:mm format
  createdAt: Timestamp;
};

type RoutineStatus = {
    id: string; // YYYY-MM-DD format
    statuses: { [routineId: string]: 'pending' | 'done' };
    date: Timestamp;
}

export function RoutineSection() {
  const firestore = useFirestore();
  const user = useUser();
  const { toast } = useToast();

  const [newRoutineTitle, setNewRoutineTitle] = useState('');
  const [newRoutineTime, setNewRoutineTime] = useState('');
  const [isAddDialogOpen, setAddDialogOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  const [editingRoutine, setEditingRoutine] = useState<Routine | null>(null);
  const [isEditDialogOpen, setEditDialogOpen] = useState(false);
  
  const [today, setToday] = useState(startOfDay(new Date()));

  const routinesQuery = useMemo(() => {
    if (!user) return null;
    return query(collection(firestore, 'users', user.uid, 'routines'), orderBy('time', 'asc'));
  }, [user, firestore]);

  const { data: routines, loading: routinesLoading } = useCollection<Omit<Routine, 'id'>>(routinesQuery);
  
  const todayStatusId = format(today, 'yyyy-MM-dd');
  const todayStatusQuery = useMemo(() => {
    if (!user) return null;
    return doc(firestore, 'users', user.uid, 'routineStatuses', todayStatusId);
  }, [user, firestore, todayStatusId]);

  const { data: todayStatus, loading: statusLoading } = useCollection<any>( // Using useCollection on a doc to get realtime updates
      todayStatusQuery ? query(collection(firestore, 'users', user.uid, 'routineStatuses'), where('__name__', '==', todayStatusId)) : null
  );

  const currentStatus = useMemo(() => todayStatus?.[0] as RoutineStatus | undefined, [todayStatus]);
  
  const handleAddNewRoutine = async () => {
    if (!user || !newRoutineTitle.trim() || !newRoutineTime) {
      toast({ variant: 'destructive', title: 'Please fill all fields.' });
      return;
    }
    setIsSaving(true);
    try {
      await addDoc(collection(firestore, 'users', user.uid, 'routines'), {
        title: newRoutineTitle,
        time: newRoutineTime,
        createdAt: serverTimestamp(),
      });
      toast({ title: 'New routine added!' });
      setNewRoutineTitle('');
      setNewRoutineTime('');
      setAddDialogOpen(false);
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error adding routine', description: error.message });
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdateRoutine = async () => {
    if (!user || !editingRoutine) return;
     if (!editingRoutine.title.trim() || !editingRoutine.time) {
      toast({ variant: 'destructive', title: 'Please fill all fields.' });
      return;
    }
    setIsSaving(true);
    const docRef = doc(firestore, 'users', user.uid, 'routines', editingRoutine.id);
    try {
      await updateDoc(docRef, {
        title: editingRoutine.title,
        time: editingRoutine.time,
      });
      toast({ title: 'Routine updated!' });
      setEditingRoutine(null);
      setEditDialogOpen(false);
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error updating routine', description: error.message });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteRoutine = async (routineId: string) => {
    if (!user) return;
    const docRef = doc(firestore, 'users', user.uid, 'routines', routineId);
    try {
      await deleteDoc(docRef);
      // You might also want to clean up statuses for this routine ID in all routineStatuses documents.
      // This is a more complex operation and can be added later if needed.
      toast({ title: 'Routine deleted.' });
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error deleting routine', description: error.message });
    }
  };

  const handleToggleStatus = async (routineId: string) => {
    if (!user) return;
    const statusDocRef = doc(firestore, 'users', user.uid, 'routineStatuses', todayStatusId);
    
    try {
        await runTransaction(firestore, async (transaction) => {
            const statusDoc = await transaction.get(statusDocRef);
            const currentStatuses = statusDoc.exists() ? statusDoc.data().statuses : {};
            const currentStatus = currentStatuses[routineId] || 'pending';
            const newStatus = currentStatus === 'pending' ? 'done' : 'pending';

            transaction.set(statusDocRef, {
                date: Timestamp.fromDate(today),
                statuses: {
                    ...currentStatuses,
                    [routineId]: newStatus
                }
            }, { merge: true });
        });
    } catch (error: any) {
        toast({ variant: "destructive", title: "Error updating status", description: error.message });
    }
  };
  
  const loading = routinesLoading || statusLoading;

  return (
    <div className="space-y-6">
      <Card className="animate-fade-in">
        <CardHeader className="flex flex-col md:flex-row items-start md:items-center justify-between gap-2">
          <div className="flex items-center gap-4">
            <Repeat className="w-8 h-8 text-primary" />
            <div>
              <CardTitle className="font-headline">Daily Routine</CardTitle>
              <CardDescription>Manage and track your daily routines for today, {format(today, 'PPP')}.</CardDescription>
            </div>
          </div>
          <Dialog open={isAddDialogOpen} onOpenChange={setAddDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="w-full md:w-auto">
                <Plus className="mr-2 h-4 w-4" />
                Add New Routine
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add a New Routine Item</DialogTitle>
                <DialogDescription>
                  This will be a recurring item for you to check off daily.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="routine-title">Title</Label>
                  <Input
                    id="routine-title"
                    placeholder="e.g., Wake up"
                    value={newRoutineTitle}
                    onChange={(e) => setNewRoutineTitle(e.target.value)}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="routine-time">Time</Label>
                  <Input
                    id="routine-time"
                    type="time"
                    value={newRoutineTime}
                    onChange={(e) => setNewRoutineTime(e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter>
                <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
                <Button onClick={handleAddNewRoutine} disabled={isSaving}>
                  {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Save Routine
                </Button>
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

      {!loading && (!routines || routines.length === 0) && (
        <div className="text-center text-muted-foreground py-16">
          <p>You haven't set any routine items yet.</p>
          <p>Click "Add New Routine" to get started!</p>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {(routines || []).map((routine) => {
           const isDone = currentStatus?.statuses?.[routine.id] === 'done';
           return (
            <Card key={routine.id} className={`flex flex-col transition-all duration-300 ${isDone ? 'bg-green-500/10 border-green-500/20' : ''}`}>
              <CardContent className="p-4 flex-grow flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Checkbox 
                        checked={isDone}
                        onCheckedChange={() => handleToggleStatus(routine.id)}
                        className="h-6 w-6"
                    />
                    <div>
                        <p className={`font-semibold ${isDone ? 'line-through text-muted-foreground' : ''}`}>{routine.title}</p>
                        <p className="flex items-center gap-1 text-sm text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            {routine.time}
                        </p>
                    </div>
                </div>
                 <div className="flex items-center gap-1">
                    <Dialog open={isEditDialogOpen && editingRoutine?.id === routine.id} onOpenChange={(isOpen) => { if(!isOpen) setEditingRoutine(null); setEditDialogOpen(isOpen); }}>
                        <DialogTrigger asChild>
                            <Button variant="ghost" size="icon" onClick={() => setEditingRoutine(routine as Routine)}>
                                <Edit className="h-4 w-4" />
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader><DialogTitle>Edit Routine</DialogTitle></DialogHeader>
                            <div className="grid gap-4 py-4">
                                <div className="grid gap-2">
                                    <Label>Title</Label>
                                    <Input value={editingRoutine?.title || ''} onChange={(e) => setEditingRoutine(prev => prev ? {...prev, title: e.target.value} : null)} />
                                </div>
                                <div className="grid gap-2">
                                    <Label>Time</Label>
                                    <Input type="time" value={editingRoutine?.time || ''} onChange={(e) => setEditingRoutine(prev => prev ? {...prev, time: e.target.value} : null)} />
                                </div>
                            </div>
                            <DialogFooter>
                                <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
                                <Button onClick={handleUpdateRoutine} disabled={isSaving}>
                                    {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Save Changes
                                </Button>
                            </DialogFooter>
                        </DialogContent>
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
                            This will permanently delete this routine item. This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleDeleteRoutine(routine.id)}>Delete</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                 </div>
              </CardContent>
            </Card>
           )
        })}
      </div>
    </div>
  );
}
