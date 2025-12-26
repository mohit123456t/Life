"use client";
import type { Dispatch, SetStateAction } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ClipboardList, Loader2 } from "lucide-react";
import { Button } from '../ui/button';
import { useFirestore, useUser } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';

type NotesSectionProps = {
  notes: string;
  setNotes: Dispatch<SetStateAction<string>>;
};

export function NotesSection({ notes, setNotes }: NotesSectionProps) {
  const [isLoading, setIsLoading] = useState(false);
  const firestore = useFirestore();
  const user = useUser();
  const { toast } = useToast();

  const handleSave = async () => {
    if (!user) {
      toast({ variant: "destructive", title: "Not signed in" });
      return;
    }
    setIsLoading(true);
    const docRef = doc(firestore, 'users', user.uid, 'notes', 'main');
    try {
      await setDoc(docRef, { content: notes, updatedAt: new Date() }, { merge: true });
      toast({ title: "Notes saved!" });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Error saving notes", description: error.message });
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300 h-full animate-fade-in">
      <CardHeader className="flex flex-row items-center gap-4">
        <ClipboardList className="w-8 h-8 text-primary" />
        <div>
          <CardTitle className="font-headline">Notes Section</CardTitle>
          <CardDescription>Save notes, links, and other resources. This is your personal scratchpad.</CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid gap-2">
          <Label htmlFor="notes-textarea">Your private scratchpad</Label>
          <Textarea
            id="notes-textarea"
            placeholder="e.g., Useful link: https://..."
            className="min-h-[calc(100vh_-_300px)]"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>
      </CardContent>
       <CardFooter>
        <Button onClick={handleSave} disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save Notes
        </Button>
      </CardFooter>
    </Card>
  );
}
