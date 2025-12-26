
"use client";
import type { Dispatch, SetStateAction } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useFirestore, useUser } from '@/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { CalendarIcon, Loader2, Target } from "lucide-react";
import { cn } from '@/lib/utils';
import React from 'react';

type DailyTargetProps = {
  dailyTarget: string;
  setDailyTarget: Dispatch<SetStateAction<string>>;
  selectedDate: Date | undefined;
  setSelectedDate: Dispatch<SetStateAction<Date | undefined>>;
};

export function DailyTarget({ dailyTarget, setDailyTarget, selectedDate, setSelectedDate }: DailyTargetProps) {
  const firestore = useFirestore();
  const user = useUser();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = React.useState(false);

  const handleSaveTarget = async () => {
    if (!user) {
      toast({
        variant: "destructive",
        title: "Not signed in",
        description: "You must be signed in to save a daily target.",
      });
      return;
    }
    if (!selectedDate) {
        toast({
            variant: "destructive",
            title: "No date selected",
            description: "Please select a date for your target.",
        });
        return;
    }
    if (!dailyTarget) {
        toast({
            variant: "destructive",
            title: "No target set",
            description: "Please enter a target to save.",
        });
        return;
    }

    setIsLoading(true);
    try {
      const dateString = format(selectedDate, 'yyyy-MM-dd');
      const docRef = doc(firestore, 'users', user.uid, 'dailyTargets', dateString);
      await setDoc(docRef, {
        target: dailyTarget,
        date: serverTimestamp(),
      });
      toast({
        title: "Target Saved",
        description: `Your target for ${format(selectedDate, 'PPP')} has been saved.`,
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error saving target",
        description: error.message,
      });
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300 animate-fade-in">
      <CardHeader className="flex flex-row items-center gap-4">
        <Target className="w-8 h-8 text-primary" />
        <div>
          <CardTitle className="font-headline">Daily Target</CardTitle>
          <CardDescription>Set a daily target to achieve. Select a date and write your goal.</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="grid gap-6">
        <div className="grid gap-2">
            <Label htmlFor="date">Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={"outline"}
                  className={cn(
                    "w-[280px] justify-start text-left font-normal",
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
        <div className="grid gap-2">
          <Label htmlFor="daily-target-input">What's your main goal for today?</Label>
          <Input
            id="daily-target-input"
            placeholder="e.g., Learn about Next.js Server Components"
            value={dailyTarget}
            onChange={(e) => setDailyTarget(e.target.value)}
            className="text-base"
          />
        </div>
        <Button onClick={handleSaveTarget} disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save Target
        </Button>
      </CardContent>
    </Card>
  );
}
