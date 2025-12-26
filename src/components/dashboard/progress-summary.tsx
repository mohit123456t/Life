
"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Target as TargetIcon, CheckCircle2, TrendingUp, List } from "lucide-react";
import { Timestamp } from 'firebase/firestore';
import { useMemo } from "react";

export type Target = {
  id: string;
  target: string;
  date: Timestamp;
  goalId: string;
  status: 'pending' | 'done' | 'not-done';
};

type ProgressSummaryProps = {
  targets: Target[] | null;
};

export function ProgressSummary({ targets }: ProgressSummaryProps) {

  const summary = useMemo(() => {
    if (!targets) {
      return {
        total: 0,
        done: 0,
        pending: 0,
        successRate: 0,
      };
    }
    const total = targets.length;
    const done = targets.filter(t => t.status === 'done').length;
    const pending = targets.filter(t => t.status === 'pending').length;
    const attempted = targets.filter(t => t.status === 'done' || t.status === 'not-done').length;
    const successRate = attempted > 0 ? Math.round((done / attempted) * 100) : 0;

    return { total, done, pending, successRate };
  }, [targets]);

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Targets</CardTitle>
          <List className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{summary.total}</div>
          <p className="text-xs text-muted-foreground">All targets you have set.</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Completed</CardTitle>
          <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{summary.done}</div>
          <p className="text-xs text-muted-foreground">Targets marked as 'done'.</p>
        </CardContent>
      </Card>
       <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Pending</CardTitle>
          <TargetIcon className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{summary.pending}</div>
           <p className="text-xs text-muted-foreground">Targets not yet marked.</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{summary.successRate}%</div>
          <p className="text-xs text-muted-foreground">Based on completed vs. attempted targets.</p>
        </CardContent>
      </Card>
    </div>
  );
}
