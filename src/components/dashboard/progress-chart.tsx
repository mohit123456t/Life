
"use client"

import { Line, LineChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from "recharts"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

type ProgressChartProps = {
  data: { date: string; completed: number; notDone: number; }[];
  loading: boolean;
  timeRange: '7d' | '1m' | '1y';
  setTimeRange: (value: '7d' | '1m' | '1y') => void;
};

export function ProgressChart({ data, loading, timeRange, setTimeRange }: ProgressChartProps) {
  if (loading) {
      return (
          <Card>
              <CardHeader>
                  <Skeleton className="h-6 w-1/2" />
                  <Skeleton className="h-4 w-1/3" />
              </CardHeader>
              <CardContent>
                  <Skeleton className="h-64 w-full" />
              </CardContent>
          </Card>
      )
  }
  return (
    <Card className="animate-fade-in transition-all duration-300 hover:shadow-lg hover:-translate-y-1" style={{ animationDelay: "0.6s" }}>
        <CardHeader className="flex flex-row items-center justify-between">
            <div>
                <CardTitle>Progress Overview</CardTitle>
                <CardDescription>Routines marked as 'done' vs 'not-done' over time.</CardDescription>
            </div>
            <Tabs value={timeRange} onValueChange={(value) => setTimeRange(value as '7d' | '1m' | '1y')} className="w-auto">
                <TabsList>
                    <TabsTrigger value="7d">7 Days</TabsTrigger>
                    <TabsTrigger value="1m">1 Month</TabsTrigger>
                    <TabsTrigger value="1y">1 Year</TabsTrigger>
                </TabsList>
            </Tabs>
        </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                 <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false}/>
              <YAxis allowDecimals={false} stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false}/>
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--background))",
                  borderColor: "hsl(var(--border))",
                  borderRadius: "var(--radius)",
                }}
                labelStyle={{
                    color: "hsl(var(--foreground))"
                }}
              />
              <Legend wrapperStyle={{fontSize: "0.8rem"}}/>
              <Line type="monotone" dataKey="completed" name="Completed" stroke="hsl(var(--chart-2))" strokeWidth={2} dot={{ r: 4, fill: 'hsl(var(--chart-2))' }} activeDot={{ r: 6 }}/>
              <Line type="monotone" dataKey="notDone" name="Not Done" stroke="hsl(var(--chart-1))" strokeWidth={2} dot={{ r: 4, fill: 'hsl(var(--chart-1))' }} activeDot={{ r: 6 }}/>
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}

    