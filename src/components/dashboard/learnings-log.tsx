"use client";
import type { Dispatch, SetStateAction } from 'react';
import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { BookOpen, CalendarIcon, Loader2, PlusCircle } from "lucide-react";
import { Button } from '../ui/button';
import { useFirestore, useUser } from '@/firebase';
import { doc, setDoc, Timestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from '@/lib/utils';

type Learning = {
  dailyActivities?: string;
  plannedActivities?: string;
  newLearnings?: string;
  date: Timestamp;
}

type LearningsLogProps = {
  selectedDate: Date | undefined;
  setSelectedDate: Dispatch<SetStateAction<Date | undefined>>;
  learningLog: Learning | null;
};

export function LearningsLog({ 
  selectedDate,
  setSelectedDate,
  learningLog
}: LearningsLogProps) {
  const [dailyActivities, setDailyActivities] = useState('');
  const [plannedActivities, setPlannedActivities] = useState('');
  const [newLearnings, setNewLearnings] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedView, setSelectedView] = useState<'activities' | 'learnings'>('activities');
  const firestore = useFirestore();
  const user = useUser();
  const { toast } = useToast();

  useEffect(() => {
    if (learningLog) {
      setDailyActivities(learningLog.dailyActivities || '');
      setPlannedActivities(learningLog.plannedActivities || '');
      setNewLearnings(learningLog.newLearnings || '');
    } else {
      setDailyActivities('');
      setPlannedActivities('');
      setNewLearnings('');
    }
  }, [learningLog]);

  const handleAddNewLog = () => {
    setSelectedDate(new Date());
    setDailyActivities('');
    setPlannedActivities('');
    setNewLearnings('');
  };


  const handleSave = async () => {
    if (!user) {
      toast({ variant: "destructive", title: "Not signed in" });
      return;
    }
    if (!selectedDate) {
      toast({ variant: "destructive", title: "No date selected" });
      return;
    }
    setIsLoading(true);
    const dateString = format(selectedDate, 'yyyy-MM-dd');
    const docRef = doc(firestore, 'users', user.uid, 'learnings', dateString);
    try {
      await setDoc(docRef, { 
        dailyActivities,
        plannedActivities,
        newLearnings,
        date: Timestamp.fromDate(selectedDate) 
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
      <CardHeader className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <BookOpen className="w-8 h-8 text-primary" />
          <div>
            <CardTitle className="font-headline">Learnings Log</CardTitle>
            <CardDescription>Log your daily activities and new insights for any date.</CardDescription>
          </div>
        </div>
         <div className="w-full md:w-auto flex flex-col md:flex-row gap-2 items-start md:items-center">
            <div className="grid gap-1.5">
                <Label htmlFor="date">Log Date</Label>
                <Popover>
                    <PopoverTrigger asChild>
                    <Button
                        variant={"outline"}
                        className={cn(
                        "w-full md:w-[240px] justify-start text-left font-normal",
                        !selectedDate && "text-muted-foreground"
                        )}
                    >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {selectedDate ? format(selectedDate, "PPP") : <span>Pick a date</span>}
                    </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                    <Calendar
                        mode="single"
                        selected={selectedDate}
                        onSelect={setSelectedDate}
                        initialFocus
                    />
                    </PopoverContent>
                </Popover>
            </div>
             <Button variant="outline" onClick={handleAddNewLog} className="w-full md:w-auto md:self-end">
                <PlusCircle className="mr-2 h-4 w-4" />
                Add New Log
            </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <Select value={selectedView} onValueChange={(value: 'activities' | 'learnings') => setSelectedView(value)}>
            <SelectTrigger className="w-full md:w-1/3">
              <SelectValue placeholder="Select a view" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="activities">Daily Activities</SelectItem>
              <SelectItem value="learnings">New Learnings</SelectItem>
            </SelectContent>
          </Select>

          {selectedView === 'activities' && (
            <div className="grid md:grid-cols-2 gap-4 animate-fade-in">
              <div className="grid gap-2">
                <Label htmlFor="daily-activities-textarea">What did you do today?</Label>
                <Textarea
                  id="daily-activities-textarea"
                  placeholder="e.g., Attended a meeting, worked on a project, read a book..."
                  className="min-h-[200px]"
                  value={dailyActivities}
                  onChange={(e) => setDailyActivities(e.target.value)}
                  disabled={!selectedDate}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="planned-activities-textarea">What was your plan for today?</Label>
                <Textarea
                  id="planned-activities-textarea"
                  placeholder="e.g., Finish the report, prepare for the presentation..."
                  className="min-h-[200px]"
                  value={plannedActivities}
                  onChange={(e) => setPlannedActivities(e.target.value)}
                  disabled={!selectedDate}
                />
              </div>
            </div>
          )}

          {selectedView === 'learnings' && (
            <div className="grid gap-2 animate-fade-in">
              <Label htmlFor="new-learnings-textarea">What are 5 new things you learned today?</Label>
              <Textarea
                id="new-learnings-textarea"
                placeholder="e.g., 1. Server Components can fetch data on the server..."
                className="min-h-[200px]"
                value={newLearnings}
                onChange={(e) => setNewLearnings(e.target.value)}
                disabled={!selectedDate}
              />
            </div>
          )}
        </div>
      </CardContent>
      <CardFooter>
        <Button onClick={handleSave} disabled={isLoading || !selectedDate}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save Log
        </Button>
      </CardFooter>
    </Card>
  );
}
