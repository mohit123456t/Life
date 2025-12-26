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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type LearningsLogProps = {
  dailyActivities: string;
  setDailyActivities: Dispatch<SetStateAction<string>>;
  newLearnings: string;
  setNewLearnings: Dispatch<SetStateAction<string>>;
};

export function LearningsLog({ dailyActivities, setDailyActivities, newLearnings, setNewLearnings }: LearningsLogProps) {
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
      await setDoc(docRef, { 
        dailyActivities,
        newLearnings,
        date: new Date() 
      }, { merge: true });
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
          <CardDescription>Log your daily activities and new insights. This will be used by the AI for analysis.</CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="activities" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="activities">Daily Activities</TabsTrigger>
            <TabsTrigger value="learnings">New Learnings</TabsTrigger>
          </TabsList>
          <TabsContent value="activities" className="mt-4">
            <div className="grid gap-2">
              <Label htmlFor="daily-activities-textarea">What did you do today?</Label>
              <Textarea
                id="daily-activities-textarea"
                placeholder="e.g., Attended a meeting, worked on a project, read a book..."
                className="min-h-[200px]"
                value={dailyActivities}
                onChange={(e) => setDailyActivities(e.target.value)}
              />
            </div>
          </TabsContent>
          <TabsContent value="learnings" className="mt-4">
            <div className="grid gap-2">
              <Label htmlFor="new-learnings-textarea">What are 5 new things you learned today?</Label>
              <Textarea
                id="new-learnings-textarea"
                placeholder="e.g., 1. Server Components can fetch data on the server..."
                className="min-h-[200px]"
                value={newLearnings}
                onChange={(e) => setNewLearnings(e.target.value)}
              />
            </div>
          </TabsContent>
        </Tabs>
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
