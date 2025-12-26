"use client";
import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from '../ui/button';
import { useFirestore, useUser, useCollection } from '@/firebase';
import { collection, addDoc, doc, deleteDoc, updateDoc, serverTimestamp, query, orderBy, Timestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { ClipboardList, Loader2, Plus, Trash2, CheckCircle } from "lucide-react";
import { useMemo } from 'react';
import { Input } from '../ui/input';
import { formatDistanceToNow } from 'date-fns';

function debounce<F extends (...args: any[]) => any>(func: F, waitFor: number) {
  let timeout: NodeJS.Timeout;
  return (...args: Parameters<F>): Promise<ReturnType<F>> =>
    new Promise(resolve => {
      clearTimeout(timeout);
      timeout = setTimeout(() => resolve(func(...args)), waitFor);
    });
}

type Note = {
  id: string;
  title: string;
  content: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  status?: 'saving' | 'saved' | null;
};

export function NotesSection() {
  const firestore = useFirestore();
  const user = useUser();
  const { toast } = useToast();
  
  const notesQuery = useMemo(() => {
    if (!user || !firestore) return null;
    return query(collection(firestore, 'users', user.uid, 'notes'), orderBy('updatedAt', 'desc'));
  }, [user, firestore]);
  
  const { data: notes = [], loading } = useCollection<Omit<Note, 'id'>>(notesQuery);
  const [localNotes, setLocalNotes] = useState<Note[]>([]);

  useEffect(() => {
    if (notes) {
      const formattedNotes = notes.map(n => ({ ...n, status: null }));
      setLocalNotes(formattedNotes);
    }
  }, [notes]);

  const handleUpdateNote = (id: string, field: 'title' | 'content', value: string) => {
    setLocalNotes(prevNotes => 
      prevNotes.map(note => 
        note.id === id ? { ...note, [field]: value, status: 'saving' } : note
      )
    );
    debouncedUpdateNote(id, { [field]: value });
  };

  const updateNoteInFirestore = async (id: string, data: { title?: string; content?: string }) => {
    if (!user) return;
    const docRef = doc(firestore, 'users', user.uid, 'notes', id);
    try {
      await updateDoc(docRef, { ...data, updatedAt: serverTimestamp() });
      setLocalNotes(prevNotes => 
        prevNotes.map(note => 
          note.id === id ? { ...note, status: 'saved' } : note
        )
      );
      setTimeout(() => {
         setLocalNotes(prevNotes => 
          prevNotes.map(note => 
            note.id === id ? { ...note, status: null } : note
          )
        );
      }, 2000);
    } catch (error: any) {
      toast({ variant: "destructive", title: "Error updating note", description: error.message });
    }
  };

  const debouncedUpdateNote = useCallback(debounce(updateNoteInFirestore, 1000), [user, firestore]);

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
    return formatDistanceToNow(timestamp.toDate(), { addSuffix: true });
  }

  return (
    <div className="space-y-6">
      <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300 animate-fade-in">
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center gap-4">
            <ClipboardList className="w-8 h-8 text-primary" />
            <div>
              <CardTitle className="font-headline">Notes Section</CardTitle>
              <CardDescription>Create and manage multiple notes. Changes are auto-saved.</CardDescription>
            </div>
          </div>
          <Button onClick={handleAddNewNote}>
            <Plus className="mr-2 h-4 w-4" />
            Add New Note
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
          <Card key={note.id} className="flex flex-col">
             <CardHeader className="p-4 border-b">
                <Input
                  placeholder="Note Title"
                  value={note.title}
                  onChange={(e) => handleUpdateNote(note.id, 'title', e.target.value)}
                  className="w-full h-full resize-none border-none focus-visible:ring-0 text-lg font-bold"
                />
            </CardHeader>
            <CardContent className="p-4 flex-grow">
               <Textarea
                  placeholder="Start typing your note..."
                  value={note.content}
                  onChange={(e) => handleUpdateNote(note.id, 'content', e.target.value)}
                  className="w-full h-full resize-none border-none focus-visible:ring-0 min-h-[150px]"
                />
            </CardContent>
            <CardFooter className="flex items-center justify-between p-2 border-t text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                {note.status === 'saving' && <><Loader2 className="h-3 w-3 animate-spin" /><span>Saving...</span></>}
                {note.status === 'saved' && <><CheckCircle className="h-3 w-3 text-green-500" /><span>Saved!</span></>}
                {note.status !== 'saving' && note.status !== 'saved' && note.updatedAt && (
                   <span>{formatTimestamp(note.updatedAt)}</span>
                )}
              </div>
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleDeleteNote(note.id)}>
                <Trash2 className="h-4 w-4" />
                <span className="sr-only">Delete note</span>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
