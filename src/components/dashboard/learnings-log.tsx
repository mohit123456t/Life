"use client";
import type { Dispatch, SetStateAction } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { BookOpen, Loader2 } from "lucide-react";
import { Button } from '../ui/button';
import { useFirestore, useUser } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';
import { format } from 'date-fns';

type LearningsLogProps = {
  learningsLog: string;
  setLearningsLog: Dispatch<SetStateAction<string>>;
};

export function LearningsLog({ learningsLog, setLearningsLog }: LearningsLogProps) {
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
    const dateString = format(new Date(), 'yyyy-MM-dd');
    const docRef = doc(firestore, 'users', user.uid, 'learnings', dateString);
    try {
      await setDoc(docRef, { log: learningsLog, date: new Date() }, { merge: true });
      toast({ title: "Learnings log saved!" });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Error saving log", description: error.message });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300 h-full animate-fade-in">
      <CardHeader className="flex flex-row items-center gap-4">
        <BookOpen className="w-8 h-8 text-primary" />
        <div>
          <CardTitle className="font-headline">Learnings Log for Today</CardTitle>
          <CardDescription>Log new learnings and insights gained today. This will be used by the AI for analysis.</CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid gap-2">
          <Label htmlFor="learnings-log-textarea">What did you learn today?</Label>
          <Textarea
            id="learnings-log-textarea"
            placeholder="e.g., Server Components can fetch data on the server..."
            className="min-h-[200px]"
            value={learningsLog}
            onChange={(e) => setLearningsLog(e.target.value)}
          />
        </div>
      </CardContent>
      <CardFooter>
        <Button onClick={handleSave} disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save Log
        </Button>
      </CardFooter>
    </Card>
  );
}
