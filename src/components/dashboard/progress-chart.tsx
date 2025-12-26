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

const chartData = [
  { day: "Monday", progress: 60 },
  { day: "Tuesday", progress: 75 },
  { day: "Wednesday", progress: 50 },
  { day: "Thursday", progress: 80 },
  { day: "Friday", progress: 90 },
  { day: "Saturday", progress: 40 },
  { day: "Sunday", progress: 100 },
]

const chartConfig = {
  progress: {
    label: "Progress",
    color: "hsl(var(--primary))",
  },
}

export function ProgressChart() {
  return (
    <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300 animate-fade-in">
      <CardHeader className="flex flex-row items-center gap-4">
        <BarChartIcon className="w-8 h-8 text-primary" />
        <div>
            <CardTitle className="font-headline">Progress Tracking</CardTitle>
            <CardDescription>Visually track progress against goals.</CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="min-h-[250px] w-full">
          <RechartsBarChart accessibilityLayer data={chartData}>
            <XAxis
              dataKey="day"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              tickFormatter={(value) => value.slice(0, 3)}
              stroke="hsl(var(--muted-foreground))"
            />
            <YAxis
                tickLine={false}
                axisLine={false}
                tickMargin={10}
                tickFormatter={(value) => `${value}%`}
                stroke="hsl(var(--muted-foreground))"
            />
            <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
            <Bar dataKey="progress" fill="var(--color-progress)" radius={8} />
          </RechartsBarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
