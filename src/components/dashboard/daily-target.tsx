"use client";
import type { Dispatch, SetStateAction } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Target } from "lucide-react";

type DailyTargetProps = {
  dailyTarget: string;
  setDailyTarget: Dispatch<SetStateAction<string>>;
};

export function DailyTarget({ dailyTarget, setDailyTarget }: DailyTargetProps) {
  return (
    <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300 animate-fade-in">
      <CardHeader className="flex flex-row items-center gap-4">
        <Target className="w-8 h-8 text-primary" />
        <div>
          <CardTitle className="font-headline">Daily Target</CardTitle>
          <CardDescription>Set a daily target to achieve.</CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid gap-2">
          <Label htmlFor="daily-target-input">What's your main goal for today?</Label>
          <Input
            id="daily-target-input"
            placeholder="e.g., Learn about Next.js Server Components"
            value={dailyTarget}
            onChange={(e) => setDailyTarget(e.target.value)}
            className="text-base"
          />
        </div>
      </CardContent>
    </Card>
  );
}
