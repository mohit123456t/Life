"use client";
import type { Dispatch, SetStateAction } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ClipboardList } from "lucide-react";

type NotesSectionProps = {
  notes: string;
  setNotes: Dispatch<SetStateAction<string>>;
};

export function NotesSection({ notes, setNotes }: NotesSectionProps) {
  return (
    <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300 h-full animate-fade-in">
      <CardHeader className="flex flex-row items-center gap-4">
        <ClipboardList className="w-8 h-8 text-primary" />
        <div>
          <CardTitle className="font-headline">Notes Section</CardTitle>
          <CardDescription>Save notes, links, and other resources.</CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid gap-2">
          <Label htmlFor="notes-textarea">Your private scratchpad</Label>
          <Textarea
            id="notes-textarea"
            placeholder="e.g., Useful link: https://..."
            className="min-h-[calc(100%-2rem)]"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>
      </CardContent>
    </Card>
  );
}
