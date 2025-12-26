"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Bot, ThumbsUp, ThumbsDown, Loader2 } from "lucide-react";
import { analyzeProgressAndPredictOutcome, type AnalyzeProgressOutput } from '@/ai/flows/analyze-progress-and-predict-outcome';
import { useToast } from "@/hooks/use-toast"

type ProgressAnalysisProps = {
  dailyTarget: string;
  learningsLog: string;
};

const formSchema = z.object({
  progressUpdate: z.string().min(10, {
    message: "Your progress update must be at least 10 characters.",
  }),
});

export function ProgressAnalysis({ dailyTarget, learningsLog }: ProgressAnalysisProps) {
  const [analysisResult, setAnalysisResult] = useState<AnalyzeProgressOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      progressUpdate: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setAnalysisResult(null);

    if (!dailyTarget) {
      toast({
        variant: "destructive",
        title: "Missing Information",
        description: "Please set your daily target before analyzing progress.",
      })
      setIsLoading(false);
      return;
    }

    try {
      const result = await analyzeProgressAndPredictOutcome({
        dailyTarget,
        learningsLog,
        progressUpdate: values.progressUpdate,
      });
      setAnalysisResult(result);
    } catch (error) {
      console.error("AI analysis failed:", error);
      toast({
        variant: "destructive",
        title: "AI Analysis Failed",
        description: "Something went wrong. Please try again later.",
      })
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300 animate-fade-in">
      <CardHeader className="flex flex-row items-center gap-4">
        <Bot className="w-8 h-8 text-primary" />
        <div>
          <CardTitle className="font-headline">Intelligent Progress Analysis</CardTitle>
          <CardDescription>Get AI-powered feedback on your progress.</CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="progressUpdate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Your Progress Update</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Describe your progress today. What did you accomplish? What challenges did you face?"
                      className="min-h-[150px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={isLoading} size="lg">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Analyzing...
                </>
              ) : "Analyze My Progress"}
            </Button>
          </form>
        </Form>
      </CardContent>
      {analysisResult && (
        <CardFooter>
          <Alert variant={analysisResult.willAchieveGoals ? "default" : "destructive"} className="w-full">
            {analysisResult.willAchieveGoals ? <ThumbsUp className="h-4 w-4" /> : <ThumbsDown className="h-4 w-4" />}
            <AlertTitle className="font-headline">{analysisResult.willAchieveGoals ? "On Track!" : "Needs Attention"}</AlertTitle>
            <AlertDescription>
              {analysisResult.summary}
            </AlertDescription>
          </Alert>
        </CardFooter>
      )}
    </Card>
  );
}
