
"use client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Trophy, Rocket, Target, CheckCircle, Circle, TrendingUp, XCircle, ListChecks, Hourglass } from "lucide-react";

type ProgressSummaryProps = {
  goalsCompleted: number;
  goalsInProgress: number;
  todayRoutinesDone: number;
  todayRoutinesPending: number;
  successRate: number;
  loading: boolean;
};

export function ProgressSummary({ goalsCompleted, goalsInProgress, todayRoutinesDone, todayRoutinesPending, successRate, loading }: ProgressSummaryProps) {
  if (loading) {
    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card><CardHeader><Skeleton className="h-8 w-3/4" /></CardHeader><CardContent><Skeleton className="h-10 w-1/2" /></CardContent></Card>
            <Card><CardHeader><Skeleton className="h-8 w-3/4" /></CardHeader><CardContent><Skeleton className="h-10 w-1/2" /></CardContent></Card>
            <Card><CardHeader><Skeleton className="h-8 w-3/4" /></CardHeader><CardContent><Skeleton className="h-10 w-1/2" /></CardContent></Card>
            <Card><CardHeader><Skeleton className="h-8 w-3/4" /></CardHeader><CardContent><Skeleton className="h-10 w-1/2" /></CardContent></Card>
        </div>
    )
  }
    
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card className="animate-fade-in transition-all duration-300 hover:shadow-lg hover:-translate-y-1" style={{ animationDelay: "0.1s" }}>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Goals Completed</CardTitle>
          <Trophy className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{goalsCompleted}</div>
          <p className="text-xs text-muted-foreground">Total goals achieved</p>
        </CardContent>
      </Card>
      <Card className="animate-fade-in transition-all duration-300 hover:shadow-lg hover:-translate-y-1" style={{ animationDelay: "0.2s" }}>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Goals In Progress</CardTitle>
          <Rocket className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{goalsInProgress}</div>
           <p className="text-xs text-muted-foreground">Currently active goals</p>
        </CardContent>
      </Card>
       <Card className="animate-fade-in transition-all duration-300 hover:shadow-lg hover-translate-y-1" style={{ animationDelay: "0.3s" }}>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Today's Routines Done</CardTitle>
          <ListChecks className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{todayRoutinesDone}</div>
           <p className="text-xs text-muted-foreground">Completed today</p>
        </CardContent>
      </Card>
      <Card className="animate-fade-in transition-all duration-300 hover:shadow-lg hover-translate-y-1" style={{ animationDelay: "0.4s" }}>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Today's Routines Pending</CardTitle>
          <Hourglass className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{todayRoutinesPending}</div>
          <p className="text-xs text-muted-foreground">Remaining for today</p>
        </CardContent>
      </Card>
      <Card className="animate-fade-in transition-all duration-300 hover:shadow-lg hover:-translate-y-1 col-span-full" style={{ animationDelay: "0.5s" }}>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Overall Success Rate</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{successRate}%</div>
          <p className="text-xs text-muted-foreground">Based on all completed vs. not-done past targets</p>
        </CardContent>
      </Card>
    </div>
  );
}

    