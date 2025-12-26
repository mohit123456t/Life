
"use client";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Goal } from "lucide-react";

export function Goals() {
  return (
    <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300 animate-fade-in">
      <CardHeader className="flex flex-row items-center gap-4">
        <Goal className="w-8 h-8 text-primary" />
        <div>
          <CardTitle className="font-headline">Your Goals</CardTitle>
          <CardDescription>Define your long-term objectives and track your progress.</CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4">
            <div>
                <h3 className="font-bold">Master Next.js</h3>
                <p className="text-sm text-muted-foreground">Become proficient in Next.js, including App Router, Server Components, and advanced features.</p>
                <p className="text-sm font-semibold text-primary">Status: In Progress</p>
            </div>
             <div>
                <h3 className="font-bold">Build a Portfolio</h3>
                <p className="text-sm text-muted-foreground">Create 3 high-quality projects to showcase my skills.</p>
                <p className="text-sm font-semibold text-green-500">Status: Completed</p>
            </div>
        </div>
      </CardContent>
    </Card>
  );
}
