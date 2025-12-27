
"use client";

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useFirestore, useUser } from '@/firebase';
import { doc, updateDoc, Timestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { format, isPast, isToday } from 'date-fns';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from '@/lib/utils';
import { CheckCircle2, XCircle, Circle, Trophy, ListChecks } from 'lucide-react';
import { Checkbox } from '../ui/checkbox';

export type Target = {
  id: string;
  target: string;
  date: Timestamp;
  goalId: string;
  status: 'pending' | 'done' | 'not-done';
};

export type Goal = {
  id: string;
  title: string;
  description: string;
  status: 'in-progress' | 'achieved';
  createdAt: Timestamp;
};

type DoneSectionProps = {
  targets: Target[] | null;
  goals: Goal[] | null;
};

export function DoneSection({ targets, goals }: DoneSectionProps) {
  const firestore = useFirestore();
  const user = useUser();
  const { toast } = useToast();

  const handleTargetStatusChange = async (targetId: string, isDone: boolean) => {
    if (!user) return;
    const docRef = doc(firestore, 'users', user.uid, 'dailyTargets', targetId);
    try {
      await updateDoc(docRef, { status: isDone ? 'done' : 'pending' });
      toast({ title: `Target marked as ${isDone ? 'done' : 'pending'}!` });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Error updating status", description: error.message });
    }
  };
  
  const handleGoalStatusChange = async (goalId: string, status: 'in-progress' | 'achieved') => {
    if (!user) return;
    const docRef = doc(firestore, 'users', user.uid, 'goals', goalId);
    try {
      await updateDoc(docRef, { status });
      toast({ title: "Goal status updated!" });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Error updating status", description: error.message });
    }
  };

  const getTargetEffectiveStatus = (target: Target): 'done' | 'not-done' | 'pending' => {
    if (target.status === 'done') {
      return 'done';
    }
    if (isPast(target.date.toDate()) && !isToday(target.date.toDate()) && target.status === 'pending') {
      return 'not-done';
    }
    return 'pending';
  };


  const getStatusIndicator = (target: Target) => {
    const effectiveStatus = getTargetEffectiveStatus(target);
    switch (effectiveStatus) {
      case 'done': 
        return <CheckCircle2 className="h-5 w-5 text-green-500" />;
      case 'not-done': 
        return <XCircle className="h-5 w-5 text-red-500" />;
      case 'pending':
      default:
        return <Circle className="h-5 w-5 text-muted-foreground" />;
    }
  };


  return (
    <Tabs defaultValue="targets" className="w-full">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="targets"><ListChecks className="mr-2"/>Daily Targets</TabsTrigger>
        <TabsTrigger value="goals"><Trophy className="mr-2" />Long-Term Goals</TabsTrigger>
      </TabsList>
      <TabsContent value="targets">
        <Card>
          <CardHeader>
            <CardTitle>Manage Your Daily Targets</CardTitle>
            <CardDescription>Mark your daily targets as complete by checking the box. Past targets are locked.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {(!targets || targets.length === 0) ? (
                <p className="text-muted-foreground text-center py-8">No daily targets found.</p>
            ) : (
                (targets || []).map(target => {
                  const effectiveStatus = getTargetEffectiveStatus(target);
                  const isFromPast = isPast(target.date.toDate()) && !isToday(target.date.toDate());
                  
                  return (
                    <div key={target.id} className="flex items-center justify-between p-3 rounded-md border">
                        <div className="flex items-center gap-3">
                           {getStatusIndicator(target)}
                           <div>
                              <p className={cn("font-semibold transition-all", effectiveStatus === 'done' && 'line-through text-muted-foreground')}>{target.target}</p>
                              <p className="text-sm text-muted-foreground">{format(target.date.toDate(), 'PPP')}</p>
                           </div>
                        </div>
                        <Checkbox
                          checked={effectiveStatus === 'done'}
                          onCheckedChange={(checked) => handleTargetStatusChange(target.id, !!checked)}
                          aria-label={`Mark target '${target.target}' as done`}
                          disabled={isFromPast}
                        />
                    </div>
                  );
                })
            )}
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="goals">
        <Card>
          <CardHeader>
            <CardTitle>Manage Your Long-Term Goals</CardTitle>
            <CardDescription>Mark your long-term goals as achieved once you've completed them.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
             {(!goals || goals.length === 0) ? (
                <p className="text-muted-foreground text-center py-8">No long-term goals found.</p>
            ) : (
                (goals || []).map(goal => (
                <div key={goal.id} className="flex items-center justify-between p-3 rounded-md border">
                    <div>
                        <p className={cn("font-semibold transition-colors", goal.status === 'achieved' && 'text-green-500')}>{goal.title}</p>
                        <p className="text-sm text-muted-foreground">{goal.description}</p>
                    </div>
                     <Select value={goal.status} onValueChange={(value: Goal['status']) => handleGoalStatusChange(goal.id, value)}>
                        <SelectTrigger className={cn("w-[160px]", goal.status === 'achieved' ? 'text-green-500 border-green-500/50' : 'text-muted-foreground')}>
                            <SelectValue placeholder="Set status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="in-progress">In Progress</SelectItem>
                            <SelectItem value="achieved">
                                <div className="flex items-center gap-2">
                                    <Trophy className="h-4 w-4 text-amber-500"/>
                                    <span>Achieved</span>
                                </div>
                            </SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                ))
             )}
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}

