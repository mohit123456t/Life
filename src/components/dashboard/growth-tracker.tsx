
"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { TrendingUp, Smartphone, Clock, BrainCircuit, HeartPulse, Sparkles, Check, Loader2, ArrowLeft, ArrowRight } from "lucide-react";
import { useToast } from '@/hooks/use-toast';
import { Timestamp } from 'firebase/firestore';
import { Progress } from '../ui/progress';

export type Routine = {
    id: string;
    date: Timestamp;
    status: 'pending' | 'done' | 'not-done';
    endTime: string;
};

export type GrowthLog = {
  mobileUsage: number;
  skillActivity: string;
  healthChecks: string[];
  newLearning: string;
  totalScore: number;
};

const skillOptions = [
    { id: "new_skill_practice", label: "New skill + practice", marks: 30, icon: <BrainCircuit className="h-5 w-5 text-blue-500" /> },
    { id: "practice_only", label: "Only practice", marks: 22, icon: <Clock className="h-5 w-5 text-green-500" /> },
    { id: "video_only", label: "Only watched videos", marks: 12, icon: <Smartphone className="h-5 w-5 text-yellow-500" /> },
    { id: "little_bit", label: "A little bit", marks: 5, icon: <Sparkles className="h-5 w-5 text-orange-500" /> },
    { id: "nothing", label: "Nothing", marks: 0, icon: <span className="text-xl">❌</span> }
];

const healthOptions = [
    { id: "walk_exercise", label: "Walk / exercise" },
    { id: "proper_sleep", label: "Proper sleep" },
    { id: "less_junk", label: "Less junk food" },
    { id: "stress_control", label: "Stress control" }
];

const newLearningOptions = [
    { id: "clear_concept", label: "Clear new concept (understood)", marks: 10, icon: <BrainCircuit className="h-5 w-5 text-green-500" /> },
    { id: "new_unclear", label: "New thing learned, a bit unclear", marks: 6, icon: <Sparkles className="h-5 w-5 text-yellow-500" /> },
    { id: "revise_repeat", label: "Only revised/repeated", marks: 3, icon: <Clock className="h-5 w-5 text-blue-500" /> },
    { id: "nothing_new", label: "Nothing new", marks: 0, icon: <span className="text-xl">❌</span> }
];

type GrowthTrackerProps = {
    todayRoutines: Routine[] | null;
    growthLog: GrowthLog | null;
    onSave: (logData: Partial<Omit<GrowthLog, 'id' | 'date'>>) => void;
    loading: boolean;
};

const totalSteps = 5;

export function GrowthTracker({ todayRoutines, growthLog, onSave, loading }: GrowthTrackerProps) {
    const { toast } = useToast();
    const [isSaving, setIsSaving] = useState(false);
    const [step, setStep] = useState(0);
    
    // State for each section
    const [mobileUsage, setMobileUsage] = useState<number | ''>(growthLog?.mobileUsage ?? '');
    const [skillActivity, setSkillActivity] = useState<string>(growthLog?.skillActivity ?? '');
    const [healthChecks, setHealthChecks] = useState<string[]>(growthLog?.healthChecks ?? []);
    const [newLearning, setNewLearning] = useState<string>(growthLog?.newLearning ?? '');

    const [finalScore, setFinalScore] = useState<number | null>(growthLog?.totalScore ?? null);

    useEffect(() => {
        setMobileUsage(growthLog?.mobileUsage ?? '');
        setSkillActivity(growthLog?.skillActivity ?? '');
        setHealthChecks(growthLog?.healthChecks ?? []);
        setNewLearning(growthLog?.newLearning ?? '');
        setFinalScore(growthLog?.totalScore ?? null);
        if (growthLog) {
            setStep(totalSteps); // If log exists, show final score
        }
    }, [growthLog]);

    // --- Calculation Logic ---
    const mobileMarks = useMemo(() => {
        const hours = Number(mobileUsage);
        if (hours === 0 && mobileUsage === '') return 0;
        if (hours <= 2) return 20;
        if (hours <= 3) return 16;
        if (hours <= 4) return 12;
        if (hours <= 5) return 6;
        return 0;
    }, [mobileUsage]);
    
    const getRoutineEffectiveStatus = (routine: Routine): 'done' | 'not-done' | 'pending' => {
      if (routine.status === 'done') return 'done';
      const now = new Date();
      const routineDate = routine.date.toDate();
      const endTimeParts = routine.endTime.split(':');
      const endDate = new Date(routineDate);
      endDate.setHours(parseInt(endTimeParts[0]), parseInt(endTimeParts[1]), 0, 0);

      if (now > endDate && routine.status === 'pending') {
          return 'not-done';
      }
      return 'pending';
    }


    const routinePercent = useMemo(() => {
        if (!todayRoutines || todayRoutines.length === 0) return 0;
        const doneRoutines = todayRoutines.filter(r => getRoutineEffectiveStatus(r) === 'done').length;
        return Math.round((doneRoutines / todayRoutines.length) * 100);
    }, [todayRoutines]);

    const routineMarks = useMemo(() => {
        if (routinePercent >= 90) return 25;
        if (routinePercent >= 70) return 20;
        if (routinePercent >= 50) return 12;
        if (routinePercent >= 30) return 5;
        return 0;
    }, [routinePercent]);

    const skillMarks = useMemo(() => {
        return skillOptions.find(opt => opt.id === skillActivity)?.marks ?? 0;
    }, [skillActivity]);

    const healthMarks = useMemo(() => {
        const count = healthChecks.length;
        if (count >= 3) return 15;
        if (count === 2) return 10;
        if (count === 1) return 5;
        return 0;
    }, [healthChecks]);

    const newLearningMarks = useMemo(() => {
        return newLearningOptions.find(opt => opt.id === newLearning)?.marks ?? 0;
    }, [newLearning]);

    const totalScore = useMemo(() => {
        return mobileMarks + routineMarks + skillMarks + healthMarks + newLearningMarks;
    }, [mobileMarks, routineMarks, skillMarks, healthMarks, newLearningMarks]);
    
    const handleSave = async () => {
        setIsSaving(true);
        try {
            const logData: Partial<GrowthLog> = {
                mobileUsage: Number(mobileUsage),
                skillActivity,
                healthChecks,
                newLearning,
                totalScore,
            };
            await onSave(logData);
            setFinalScore(totalScore);
            setStep(totalSteps); // Move to the final score screen
            toast({
                title: "Growth Log Saved!",
                description: "Your progress for today has been saved successfully.",
            });
        } catch (error: any) {
             toast({
                variant: "destructive",
                title: "Error Saving Log",
                description: error.message,
            });
        } finally {
            setIsSaving(false);
        }
    }

    const nextStep = () => setStep(prev => Math.min(prev + 1, totalSteps));
    const prevStep = () => setStep(prev => Math.max(prev - 1, 0));

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <Loader2 className="h-10 w-10 animate-spin text-primary"/>
            </div>
        )
    }

    const getScoreFeedback = (score: number | null) => {
        if (score === null) return { message: '', icon: '' };
        if (score >= 80) return { message: "Beast day (You're serious)", icon: '🔥' };
        if (score >= 60) return { message: 'Good, just a little more push', icon: '💪' };
        if (score >= 40) return { message: 'Improvement needed', icon: '⚠' };
        return { message: 'Reset + focus', icon: '🚨' };
    };

    const renderStepContent = () => {
        switch (step) {
            case 0:
                return (
                    <CardContent>
                        <Label htmlFor="mobile-usage" className="text-base">👉 How many hours did I use my mobile today?</Label>
                        <Input 
                            id="mobile-usage" 
                            type="number" 
                            placeholder="e.g., 2.5" 
                            className="mt-2 text-base"
                            value={mobileUsage}
                            onChange={(e) => setMobileUsage(e.target.value === '' ? '' : Number(e.target.value))}
                         />
                    </CardContent>
                );
            case 1:
                return (
                    <CardContent>
                        <p className='text-base'>👉 What percentage of my set routine did I complete?</p>
                        <div className="mt-2 text-center p-4 bg-muted rounded-lg">
                            <p className="text-4xl font-bold">{routinePercent}%</p>
                            <p className="text-sm text-muted-foreground">Routine Completed Today</p>
                        </div>
                    </CardContent>
                );
            case 2:
                 return (
                    <CardContent>
                        <Label className="text-base">👉 Did I do any actual learning / practice today?</Label>
                        <RadioGroup value={skillActivity} onValueChange={setSkillActivity} className="mt-2 space-y-2">
                            {skillOptions.map(opt => (
                                <Label key={opt.id} className="flex items-center gap-3 p-3 border rounded-md has-[:checked]:bg-accent has-[:checked]:border-primary/50 cursor-pointer">
                                    <RadioGroupItem value={opt.id} id={`skill-${opt.id}`} />
                                    <div className="flex-1 flex justify-between items-center">
                                      <div className="flex items-center gap-2">
                                        {opt.icon}
                                        <span>{opt.label}</span>
                                      </div>
                                      <span className="font-bold">{opt.marks}</span>
                                    </div>
                                </Label>
                            ))}
                        </RadioGroup>
                    </CardContent>
                );
            case 3:
                 return (
                    <CardContent className="space-y-2">
                        <Label className="text-base">👉 Health + Mind Control Checks</Label>
                        {healthOptions.map(opt => (
                             <Label key={opt.id} className="flex items-center gap-3 p-3 border rounded-md has-[:checked]:bg-accent has-[:checked]:border-primary/50 cursor-pointer">
                                <Checkbox 
                                    id={`health-${opt.id}`} 
                                    checked={healthChecks.includes(opt.id)}
                                    onCheckedChange={(checked) => {
                                        setHealthChecks(prev => checked ? [...prev, opt.id] : prev.filter(item => item !== opt.id))
                                    }}
                                />
                               <span>{opt.label}</span>
                            </Label>
                        ))}
                    </CardContent>
                );
            case 4:
                return (
                    <CardContent>
                        <Label className="text-base">👉 What new thing did I learn today that I didn't know yesterday?</Label>
                        <RadioGroup value={newLearning} onValueChange={setNewLearning} className="mt-2 space-y-2">
                           {newLearningOptions.map(opt => (
                                <Label key={opt.id} className="flex items-center gap-3 p-3 border rounded-md has-[:checked]:bg-accent has-[:checked]:border-primary/50 cursor-pointer">
                                    <RadioGroupItem value={opt.id} id={`learning-${opt.id}`} />
                                    <div className="flex-1 flex justify-between items-center">
                                      <div className="flex items-center gap-2">
                                        {opt.icon}
                                        <span>{opt.label}</span>
                                      </div>
                                      <span className="font-bold">{opt.marks}</span>
                                    </div>
                                </Label>
                            ))}
                        </RadioGroup>
                    </CardContent>
                );
            case totalSteps: // Final Score Screen
                const feedback = getScoreFeedback(finalScore);
                return (
                     <CardContent className="flex flex-col items-center justify-center text-center h-64">
                        <p className="text-lg text-muted-foreground">Your Total Score for Today</p>
                        <p className="text-8xl font-bold text-primary my-2">{finalScore}</p>
                        <p className="text-lg font-semibold flex items-center gap-2">
                            <span>{feedback.icon}</span>
                            <span>{feedback.message}</span>
                        </p>
                        <Button variant="link" onClick={() => setStep(0)} className="mt-4">Edit Answers</Button>
                    </CardContent>
                )
            default:
                return null;
        }
    }

     const getStepTitle = () => {
        switch (step) {
            case 0: return { title: "Mobile Usage", marks: mobileMarks, total: 20, icon: <Smartphone className="h-6 w-6 text-primary"/> };
            case 1: return { title: "Routine Follow", marks: routineMarks, total: 25, icon: <Clock className="h-6 w-6 text-primary"/> };
            case 2: return { title: "Skill / Study Work", marks: skillMarks, total: 30, icon: <BrainCircuit className="h-6 w-6 text-primary"/> };
            case 3: return { title: "Health + Mind Control", marks: healthMarks, total: 15, icon: <HeartPulse className="h-6 w-6 text-primary"/> };
            case 4: return { title: "New Learning", marks: newLearningMarks, total: 10, icon: <Sparkles className="h-6 w-6 text-primary"/> };
            default: return { title: "Today's Growth Score", marks: finalScore, total: 100, icon: <TrendingUp className="h-6 w-6 text-primary"/> };
        }
    }

    const { title, marks, total, icon } = getStepTitle();

    return (
        <Card className="animate-fade-in w-full">
            <CardHeader>
                <Progress value={(step / (totalSteps-1)) * 100} className="mb-4 h-2" />
                <div className="flex justify-between items-center">
                    <div className='flex items-center gap-3'>
                        {icon}
                        <CardTitle className="font-headline">{title}</CardTitle>
                    </div>
                    {step < totalSteps && <span className="font-bold text-lg text-primary">{marks}/{total}</span>}
                </div>
            </CardHeader>
            
            {renderStepContent()}

            {step < totalSteps && (
                <CardFooter className="flex justify-between">
                    <Button variant="outline" onClick={prevStep} disabled={step === 0}>
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Previous
                    </Button>
                    {step < totalSteps - 1 ? (
                        <Button onClick={nextStep}>
                            Next
                            <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                    ) : (
                         <Button onClick={handleSave} disabled={isSaving}>
                            {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            <Check className="mr-2 h-4 w-4"/>
                            Save Today's Growth
                        </Button>
                    )}
                </CardFooter>
            )}
        </Card>
    );
}
