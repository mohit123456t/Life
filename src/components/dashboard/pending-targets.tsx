
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from 'date-fns';
import { Timestamp } from 'firebase/firestore';
import { Goal as GoalIcon, ListTodo } from 'lucide-react';
import { ScrollArea } from "../ui/scroll-area";
import type { Target, GoalType } from "@/app/dashboard/page";

type PendingTargetsProps = {
  targets: Target[] | null;
  goals: GoalType[] | null;
  loading: boolean;
};

export function PendingTargets({ targets, goals, loading }: PendingTargetsProps) {
  if (loading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-4 w-1/3" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </CardContent>
      </Card>
    );
  }

  const pendingTargets = (targets || []).filter(t => t.status === 'pending');

  const getGoalTitle = (goalId: string) => {
    const goal = (goals || []).find(g => g.id === goalId);
    return goal?.title;
  };
  
  const formatTargetDate = (date: Timestamp | Date) => {
    if (!date) return '';
    const dateObj = date instanceof Timestamp ? date.toDate() : date;
    return format(dateObj, 'PPP');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <ListTodo className="h-5 w-5" />
            <span>Pending Targets</span>
        </CardTitle>
        <CardDescription>A list of your targets that are not yet completed.</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-64">
          <div className="space-y-4 pr-4">
            {pendingTargets.length > 0 ? (
              pendingTargets.map(target => {
                const goalTitle = target.goalId ? getGoalTitle(target.goalId) : null;
                return (
                  <div key={target.id} className="p-3 rounded-md border bg-card flex flex-col">
                    <div className="flex justify-between items-start">
                        <p className="font-semibold text-sm">{target.target}</p>
                        <p className="text-xs text-muted-foreground whitespace-nowrap pl-4">{formatTargetDate(target.date)}</p>
                    </div>
                    {goalTitle && (
                      <div className="flex items-center gap-1 text-xs text-primary mt-1">
                        <GoalIcon className="h-3 w-3" />
                        <span>{goalTitle}</span>
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                <p>No pending targets. Great job!</p>
              </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
