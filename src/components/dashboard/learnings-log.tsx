"use client";
import type { Dispatch, SetStateAction } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { BookOpen } from "lucide-react";

type LearningsLogProps = {
  learningsLog: string;
  setLearningsLog: Dispatch<SetStateAction<string>>;
};

export function LearningsLog({ learningsLog, setLearningsLog }: LearningsLogProps) {
  return (
    <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300 h-full animate-fade-in">
      <CardHeader className="flex flex-row items-center gap-4">
        <BookOpen className="w-8 h-8 text-primary" />
        <div>
          <CardTitle className="font-headline">Learnings Log</CardTitle>
          <CardDescription>Log new learnings and insights gained each day.</CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid gap-2">
          <Label htmlFor="learnings-log-textarea">What did you learn today?</Label>
          <Textarea
            id="learnings-log-textarea"
            placeholder="e.g., Server Components can fetch data on the server..."
            className="min-h-[200px]"
            value={learningsLog}
            onChange={(e) => setLearningsLog(e.target.value)}
          />
        </div>
      </CardContent>
    </Card>
  );
}
