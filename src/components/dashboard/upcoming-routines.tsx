
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Timestamp } from "firebase/firestore";
import { format, isToday } from "date-fns";
import { Calendar, Clock } from "lucide-react";

export type Routine = {
    id: string;
    title: string;
    startTime: string;
    endTime: string;
    date: Timestamp;
    status: 'pending' | 'done' | 'not-done';
};

type UpcomingRoutinesProps = {
    routines: Routine[];
    loading: boolean;
}

export function UpcomingRoutines({ routines, loading }: UpcomingRoutinesProps) {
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
        )
    }

    return (
        <Card className="animate-fade-in transition-all duration-300 hover:shadow-lg hover:-translate-y-1" style={{ animationDelay: "0.7s" }}>
            <CardHeader>
                <CardTitle>Upcoming Routines</CardTitle>
                <CardDescription>Your next 3 upcoming routines.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
                {routines.length > 0 ? (
                    routines.map(routine => (
                        <div key={routine.id} className="p-3 rounded-md border bg-card/50 flex flex-col sm:flex-row justify-between sm:items-center">
                            <p className="font-semibold break-words">{routine.title}</p>
                            <div className="flex items-center gap-4 text-xs text-muted-foreground mt-1 sm:mt-0">
                                <div className="flex items-center gap-1.5">
                                    <Calendar className="h-3.5 w-3.5"/>
                                    <span>{isToday(routine.date.toDate()) ? 'Today' : format(routine.date.toDate(), 'MMM d')}</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <Clock className="h-3.5 w-3.5"/>
                                    <span>{routine.startTime} - {routine.endTime}</span>
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <p className="text-muted-foreground text-center py-8">No upcoming routines.</p>
                )}
            </CardContent>
        </Card>
    )
}

    