
"use client";

import { Bar, BarChart as RechartsBarChart, ResponsiveContainer, XAxis, YAxis } from "recharts"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { BarChart as BarChartIcon } from "lucide-react"
import { type Target } from "@/components/dashboard/progress-summary";
import { useMemo, useState } from "react";
import { endOfWeek, startOfWeek, format, eachDayOfInterval, subDays, startOfMonth, endOfMonth, eachWeekOfInterval, startOfYear, endOfYear, eachMonthOfInterval, getWeek, getYear, getMonth } from "date-fns";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const chartConfig = {
  successRate: {
    label: "Success Rate",
    color: "hsl(var(--primary))",
  },
}

type ChartData = {
  label: string;
  successRate: number;
}

type TimeFrame = 'weekly' | 'monthly' | 'yearly';

const groupTargetsByWeek = (targets: Target[]): ChartData[] => {
  const weeklyData: { [week: string]: { done: number; total: number } } = {};

  if (!targets || targets.length === 0) {
     const today = new Date();
     const weekInterval = eachDayOfInterval({ start: startOfWeek(today), end: endOfWeek(today) });
     return weekInterval.map(day => ({
        label: format(day, "EEE"),
        successRate: 0,
     }));
  }

  targets.forEach(t => {
    const date = t.date.toDate();
    const dayKey = format(date, "EEE");
    if (!weeklyData[dayKey]) {
      weeklyData[dayKey] = { done: 0, total: 0 };
    }
    if (t.status === 'done') {
      weeklyData[dayKey].done += 1;
    }
    if (t.status === 'done' || t.status === 'not-done') {
      weeklyData[dayKey].total += 1;
    }
  });

  const today = new Date();
  const weekInterval = eachDayOfInterval({ start: startOfWeek(today), end: endOfWeek(today) });

  return weekInterval.map(day => {
    const dayKey = format(day, "EEE");
    const data = weeklyData[dayKey];
    const successRate = data && data.total > 0 ? (data.done / data.total) * 100 : 0;
    return {
      label: dayKey,
      successRate: Math.round(successRate),
    };
  });
};

const groupTargetsByMonth = (targets: Target[]): ChartData[] => {
    const monthlyData: { [week: string]: { done: number, total: number } } = {};

    if (!targets || targets.length === 0) {
        const today = new Date();
        const weeks = eachWeekOfInterval({ start: startOfMonth(today), end: endOfMonth(today) });
        return weeks.map((week, index) => ({
            label: `Week ${index + 1}`,
            successRate: 0,
        }));
    }

    targets.forEach(t => {
        const date = t.date.toDate();
        const weekKey = `Week ${getWeek(date, { weekStartsOn: 1 }) - getWeek(startOfMonth(date), { weekStartsOn: 1 }) + 1}`;
        if (!monthlyData[weekKey]) {
            monthlyData[weekKey] = { done: 0, total: 0 };
        }
        if (t.status === 'done') {
            monthlyData[weekKey].done += 1;
        }
        if (t.status === 'done' || t.status === 'not-done') {
            monthlyData[weekKey].total += 1;
        }
    });

    const today = new Date();
    const weeks = eachWeekOfInterval({ start: startOfMonth(today), end: endOfMonth(today) });

    return weeks.map((_week, index) => {
        const weekKey = `Week ${index + 1}`;
        const data = monthlyData[weekKey];
        const successRate = data && data.total > 0 ? (data.done / data.total) * 100 : 0;
        return {
            label: weekKey,
            successRate: Math.round(successRate),
        };
    });
};

const groupTargetsByYear = (targets: Target[]): ChartData[] => {
    const yearlyData: { [month: string]: { done: number, total: number } } = {};

    if (!targets || targets.length === 0) {
        const today = new Date();
        const months = eachMonthOfInterval({ start: startOfYear(today), end: endOfYear(today) });
        return months.map(month => ({
            label: format(month, "MMM"),
            successRate: 0,
        }));
    }

    targets.forEach(t => {
        const date = t.date.toDate();
        const monthKey = format(date, "MMM");
        if (!yearlyData[monthKey]) {
            yearlyData[monthKey] = { done: 0, total: 0 };
        }
        if (t.status === 'done') {
            yearlyData[monthKey].done += 1;
        }
        if (t.status === 'done' || t.status === 'not-done') {
            yearlyData[monthKey].total += 1;
        }
    });
    
    const today = new Date();
    const months = eachMonthOfInterval({ start: startOfYear(today), end: endOfYear(today) });
    
    return months.map(month => {
        const monthKey = format(month, "MMM");
        const data = yearlyData[monthKey];
        const successRate = data && data.total > 0 ? (data.done / data.total) * 100 : 0;
        return {
            label: monthKey,
            successRate: Math.round(successRate),
        };
    });
};


export function ProgressChart({ targets }: { targets: Target[] | null }) {
  const [timeFrame, setTimeFrame] = useState<TimeFrame>('weekly');

  const chartData = useMemo(() => {
    if (!targets) return [];
    
    const now = new Date();
    let filteredTargets: Target[];

    switch (timeFrame) {
      case 'monthly':
        filteredTargets = targets.filter(t => getMonth(t.date.toDate()) === getMonth(now) && getYear(t.date.toDate()) === getYear(now));
        return groupTargetsByMonth(filteredTargets);
      case 'yearly':
        filteredTargets = targets.filter(t => getYear(t.date.toDate()) === getYear(now));
        return groupTargetsByYear(filteredTargets);
      case 'weekly':
      default:
        const start = startOfWeek(now);
        const end = endOfWeek(now);
        filteredTargets = targets.filter(t => {
            const d = t.date.toDate();
            return d >= start && d <= end;
        });
        return groupTargetsByWeek(filteredTargets);
    }
  }, [targets, timeFrame]);

  return (
    <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300 animate-fade-in">
      <CardHeader className="flex flex-row items-center justify-between">
        <div className="flex items-center gap-4">
            <BarChartIcon className="w-8 h-8 text-primary" />
            <div>
                <CardTitle className="font-headline">Progress Tracking</CardTitle>
                <CardDescription>Your success rate for completed targets.</CardDescription>
            </div>
        </div>
        <Tabs value={timeFrame} onValueChange={(value) => setTimeFrame(value as TimeFrame)} className="w-auto">
            <TabsList>
                <TabsTrigger value="weekly">Weekly</TabsTrigger>
                <TabsTrigger value="monthly">Monthly</TabsTrigger>
                <TabsTrigger value="yearly">Yearly</TabsTrigger>
            </TabsList>
        </Tabs>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="min-h-[250px] w-full">
          <RechartsBarChart accessibilityLayer data={chartData} margin={{ top: 20, right: 20, bottom: 20, left: -20 }}>
             <XAxis
              dataKey="label"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              stroke="hsl(var(--muted-foreground))"
            />
            <YAxis
                dataKey="successRate"
                tickLine={false}
                axisLine={false}
                tickMargin={10}
                tickFormatter={(value) => `${value}%`}
                stroke="hsl(var(--muted-foreground))"
            />
            <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
            <Bar dataKey="successRate" fill="var(--color-successRate)" radius={8} />
          </RechartsBarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
