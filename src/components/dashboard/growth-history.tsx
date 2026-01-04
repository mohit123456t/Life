
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Timestamp } from "firebase/firestore";
import { format } from "date-fns";
import { History } from "lucide-react";
import { ScrollArea } from "../ui/scroll-area";

export type GrowthLog = {
    id: string;
    date: Timestamp;
    totalScore: number;
};

type GrowthHistoryProps = {
    logs: GrowthLog[] | null;
    loading: boolean;
}

export function GrowthHistory({ logs, loading }: GrowthHistoryProps) {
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
                <div className="flex items-center gap-3">
                    <History className="h-6 w-6 text-primary"/>
                    <div>
                        <CardTitle>Past Logs</CardTitle>
                        <CardDescription>Your growth scores from previous days.</CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="space-y-3">
                <ScrollArea className="h-56">
                    <div className="space-y-3 pr-4">
                        {(logs || []).length > 0 ? (
                            logs?.map(log => (
                                <div key={log.id} className="p-3 rounded-md border bg-card/50 flex justify-between items-center">
                                    <p className="font-semibold text-sm">{format(log.date.toDate(), 'PPP')}</p>
                                    <div className="text-right">
                                        <p className="text-xl font-bold text-primary">{log.totalScore}<span className="text-sm font-normal text-muted-foreground">/100</span></p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-muted-foreground text-center py-8">No past growth logs found.</p>
                        )}
                    </div>
                </ScrollArea>
            </CardContent>
        </Card>
    )
}

    