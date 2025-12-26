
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
import { CalendarIcon, Loader2, PlusCircle, Target as TargetIcon } from "lucide-react";
import { cn } from '@/lib/utils';
import React, { useEffect, useState } from 'react';
import { ScrollArea } from '../ui/scroll-area';
import { Separator } from '../ui/separator';

type Target = {
  id: string;
  target: string;
  date: string;
};

type DailyTargetProps = {
  dailyTarget: string;
  setDailyTarget: Dispatch<SetStateAction<string>>;
  selectedDate: Date | undefined;
  setSelectedDate: Dispatch<SetStateAction<Date | undefined>>;
  allTargets: Target[];
};

export function DailyTarget({ dailyTarget, setDailyTarget, selectedDate, setSelectedDate, allTargets }: DailyTargetProps) {
  const firestore = useFirestore();
  const user = useUser();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isAddingNew, setIsAddingNew] = useState(false);

  useEffect(() => {
    if (isAddingNew) return;
    if (selectedDate) {
      const dateString = format(selectedDate, 'yyyy-MM-dd');
      const existingTarget = allTargets.find(t => t.id === dateString);
      setDailyTarget(existingTarget?.target || '');
    } else {
      setDailyTarget('');
    }
  }, [selectedDate, allTargets, isAddingNew, setDailyTarget]);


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
    const dateString = format(selectedDate, 'yyyy-MM-dd');
    const docRef = doc(firestore, 'users', user.uid, 'dailyTargets', dateString);
    
    try {
      await setDoc(docRef, {
        target: dailyTarget,
        date: serverTimestamp(),
      }, { merge: true });

      toast({
          title: "Target Saved",
          description: `Your target for ${format(selectedDate, 'PPP')} has been saved.`,
      });
      
      setIsAddingNew(false);
      setDailyTarget(''); 
      setSelectedDate(undefined);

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
  
  const handleAddNew = () => {
    setIsAddingNew(true);
    setSelectedDate(new Date());
    setDailyTarget('');
  };

  const handleDateSelect = (date: Date | undefined) => {
    setIsAddingNew(false);
    setSelectedDate(date);
  }

  const currentTargetExists = allTargets.some(t => t.id === (selectedDate ? format(selectedDate, 'yyyy-MM-dd') : ''));
  const buttonText = isAddingNew || !currentTargetExists ? 'Save Target' : 'Update Target';

  return (
    <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300 animate-fade-in">
      <CardHeader className="flex flex-row items-center justify-between">
        <div className="flex items-center gap-4">
          <TargetIcon className="w-8 h-8 text-primary" />
          <div>
            <CardTitle className="font-headline">Add or Edit Daily Target</CardTitle>
            <CardDescription>Select a date and set a new goal or update an existing one.</CardDescription>
          </div>
        </div>
        <Button variant="outline" onClick={handleAddNew}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add New Target
        </Button>
      </CardHeader>
      <CardContent className="grid gap-6">
        <div className="grid md:grid-cols-2 gap-6">
          <div className="grid gap-2 content-start">
              <Label htmlFor="date">Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={"outline"}
                    className={cn(
                      "w-full justify-start text-left font-normal",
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
                    onSelect={handleDateSelect}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="daily-target-input">What's your main goal for the day?</Label>
            <Input
              id="daily-target-input"
              placeholder="e.g., Learn about Next.js Server Components"
              value={dailyTarget}
              onChange={(e) => setDailyTarget(e.target.value)}
              className="text-base"
              disabled={!selectedDate}
            />
          </div>
        </div>
        <Button onClick={handleSaveTarget} disabled={isLoading || !selectedDate || !dailyTarget} className="w-full md:w-auto">
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {buttonText}
        </Button>
        <Separator />
         <div className="grid gap-4">
          <h3 className="font-headline text-lg">Your Targets</h3>
          <ScrollArea className="h-72">
            <div className="space-y-4 pr-4">
              {allTargets.length > 0 ? (
                allTargets.map((t) => (
                  <div key={t.id} className="p-3 rounded-md border bg-card">
                    <p className="font-semibold">{t.date}</p>
                    <p className="text-muted-foreground">{t.target}</p>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground text-center">You haven't set any targets yet.</p>
              )}
            </div>
          </ScrollArea>
        </div>
      </CardContent>
    </Card>
  );
}
