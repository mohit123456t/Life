
"use client";
import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from '../ui/button';
import { useFirestore, useUser, useCollection } from '@/firebase';
import { collection, addDoc, doc, deleteDoc, updateDoc, serverTimestamp, query, orderBy, Timestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { ClipboardList, Loader2, Plus, Trash2, Save } from "lucide-react";
import { useMemo } from 'react';
import { Input } from '../ui/input';
import { format } from 'date-fns';

type Note = {
  id: string;
  title: string;
  content: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
};

export function NotesSection() {
  const firestore = useFirestore();
  const user = useUser();
  const { toast } = useToast();
  
  const notesQuery = useMemo(() => {
    if (!user || !firestore) return null;
    return query(collection(firestore, 'users', user.uid, 'notes'), orderBy('createdAt', 'desc'));
  }, [user, firestore]);
  
  const { data: notes = [], loading } = useCollection<Omit<Note, 'id'>>(notesQuery);
  const [localNotes, setLocalNotes] = useState<Note[]>([]);
  const [savingNotes, setSavingNotes] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (notes) {
      setLocalNotes(notes.map(note => ({
        ...note,
        title: note.title ?? '',
        content: note.content ?? '',
      })));
    }
  }, [notes]);

  const handleNoteChange = (id: string, field: 'title' | 'content', value: string) => {
    setLocalNotes(prevNotes => 
      prevNotes.map(note => 
        note.id === id ? { ...note, [field]: value } : note
      )
    );
  };
  
  const handleSaveNote = async (id: string) => {
    if (!user) return;
    const noteToSave = localNotes.find(note => note.id === id);
    if (!noteToSave) return;

    setSavingNotes(prev => ({ ...prev, [id]: true }));
    const docRef = doc(firestore, 'users', user.uid, 'notes', id);
    try {
      await updateDoc(docRef, { 
        title: noteToSave.title,
        content: noteToSave.content,
        updatedAt: serverTimestamp() 
      });
      toast({ title: "Note Saved!", description: `"${noteToSave.title}" has been updated.` });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Error updating note", description: error.message });
    } finally {
      setSavingNotes(prev => ({ ...prev, [id]: false }));
    }
  };


  const handleAddNewNote = async () => {
    if (!user) {
      toast({ variant: "destructive", title: "Not signed in" });
      return;
    }
    try {
      await addDoc(collection(firestore, 'users', user.uid, 'notes'), {
        title: 'Untitled Note',
        content: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      toast({ title: "New note added!" });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Error adding note", description: error.message });
    }
  };

  const handleDeleteNote = async (id: string) => {
    if (!user) return;
    const docRef = doc(firestore, 'users', user.uid, 'notes', id);
    try {
      await deleteDoc(docRef);
      toast({ title: "Note deleted" });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Error deleting note", description: error.message });
    }
  };
  
  const formatTimestamp = (timestamp: Timestamp | null) => {
    if (!timestamp) return '...';
    return format(timestamp.toDate(), 'PPP');
  }

  return (
    <div className="space-y-6">
      <Card className="animate-fade-in transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
        <CardHeader className="flex flex-col md:flex-row items-start md:items-center justify-between gap-2">
          <div className="flex items-center gap-4">
            <ClipboardList className="w-8 h-8 text-primary" />
            <div>
              <CardTitle className="font-headline">Notes Section</CardTitle>
              <CardDescription>Create and manage multiple notes. Click save to store your changes.</CardDescription>
            </div>
          </div>
          <Button onClick={handleAddNewNote} size="sm" className="w-full md:w-auto">
            <Plus className="mr-2 h-4 w-4" />
            <span className="md:inline">Add New Note</span>
          </Button>
        </CardHeader>
      </Card>
      
      {loading && (
         <div className="flex justify-center items-center p-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
         </div>
      )}

      {!loading && localNotes.length === 0 && (
          <div className="text-center text-muted-foreground py-16">
              <p>You don't have any notes yet.</p>
              <p>Click "Add New Note" to get started!</p>
          </div>
      )}

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {localNotes.map((note) => (
          <Card key={note.id} className="flex flex-col animate-fade-in transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
             <CardHeader className="p-4 border-b">
                <Input
                  placeholder="Note Title"
                  value={note.title}
                  onChange={(e) => handleNoteChange(note.id, 'title', e.target.value)}
                  className="w-full h-full resize-none border-none focus-visible:ring-0 text-lg font-bold"
                />
            </CardHeader>
            <CardContent className="p-4 flex-grow">
               <Textarea
                  placeholder="Start typing your note..."
                  value={note.content}
                  onChange={(e) => handleNoteChange(note.id, 'content', e.target.value)}
                  className="w-full h-full resize-none border-none focus-visible:ring-0 min-h-[150px]"
                />
            </CardContent>
            <CardFooter className="flex items-center justify-between p-2 border-t text-xs text-muted-foreground">
              <span className="pl-2">{formatTimestamp(note.createdAt)}</span>
              <div className="flex items-center gap-2">
                 <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleSaveNote(note.id)} disabled={savingNotes[note.id]}>
                    {savingNotes[note.id] ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    <span className="sr-only">Save note</span>
                 </Button>
                 <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => handleDeleteNote(note.id)}>
                   <Trash2 className="h-4 w-4" />
                   <span className="sr-only">Delete note</span>
                 </Button>
              </div>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
