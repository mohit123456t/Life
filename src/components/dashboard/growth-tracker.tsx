
"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { TrendingUp, Smartphone, Clock, BrainCircuit, HeartPulse, Sparkles, Check, Loader2 } from "lucide-react";
import { useToast } from '@/hooks/use-toast';
import { Timestamp } from 'firebase/firestore';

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

export function GrowthTracker({ todayRoutines, growthLog, onSave, loading }: GrowthTrackerProps) {
    const { toast } = useToast();
    const [isSaving, setIsSaving] = useState(false);
    
    // State for each section
    const [mobileUsage, setMobileUsage] = useState<number | ''>(growthLog?.mobileUsage ?? '');
    const [skillActivity, setSkillActivity] = useState<string>(growthLog?.skillActivity ?? '');
    const [healthChecks, setHealthChecks] = useState<string[]>(growthLog?.healthChecks ?? []);
    const [newLearning, setNewLearning] = useState<string>(growthLog?.newLearning ?? '');

    useEffect(() => {
        setMobileUsage(growthLog?.mobileUsage ?? '');
        setSkillActivity(growthLog?.skillActivity ?? '');
        setHealthChecks(growthLog?.healthChecks ?? []);
        setNewLearning(growthLog?.newLearning ?? '');
    }, [growthLog]);

    // --- Calculation Logic ---
    const mobileMarks = useMemo(() => {
        const hours = Number(mobileUsage);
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

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <Loader2 className="h-10 w-10 animate-spin text-primary"/>
            </div>
        )
    }

    return (
        <div className="space-y-6 animate-fade-in">
             <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div className="flex items-center gap-4">
                        <TrendingUp className="w-8 h-8 text-primary" />
                        <div>
                            <CardTitle className="font-headline">Daily Growth Tracker</CardTitle>
                            <CardDescription>Evaluate your day and track your growth score out of 100.</CardDescription>
                        </div>
                    </div>
                    <div className="text-right">
                        <p className="text-sm text-muted-foreground">Total Score</p>
                        <p className="text-4xl font-bold text-primary">{totalScore}/100</p>
                    </div>
                </CardHeader>
            </Card>

            <Accordion type="multiple" defaultValue={['item-1', 'item-2', 'item-3', 'item-4', 'item-5']} className="w-full space-y-4">
                <AccordionItem value="item-1" className="border-b-0 rounded-lg overflow-hidden">
                    <Card>
                        <AccordionTrigger className="p-6 text-lg font-semibold hover:no-underline">
                            <div className="flex items-center gap-3">
                                <Smartphone className="h-6 w-6 text-primary"/>
                                <span>1. Mobile Usage</span>
                                <span className="ml-auto font-bold text-primary">{mobileMarks}/20</span>
                            </div>
                        </AccordionTrigger>
                        <AccordionContent className="p-6 pt-0">
                            <Label htmlFor="mobile-usage" className="text-base">Aaj maine kitne ghante mobile use kiya?</Label>
                            <Input 
                                id="mobile-usage" 
                                type="number" 
                                placeholder="e.g., 2.5" 
                                className="mt-2 text-base"
                                value={mobileUsage}
                                onChange={(e) => setMobileUsage(e.target.value === '' ? '' : Number(e.target.value))}
                             />
                        </AccordionContent>
                    </Card>
                </AccordionItem>

                <AccordionItem value="item-2" className="border-b-0 rounded-lg overflow-hidden">
                    <Card>
                        <AccordionTrigger className="p-6 text-lg font-semibold hover:no-underline">
                            <div className="flex items-center gap-3">
                                <Clock className="h-6 w-6 text-primary"/>
                                <span>2. Routine Follow</span>
                                <span className="ml-auto font-bold text-primary">{routineMarks}/25</span>
                            </div>
                        </AccordionTrigger>
                        <AccordionContent className="p-6 pt-0 text-base">
                            <p>Jo routine maine set kiya tha, uska kitna % complete hua?</p>
                            <div className="mt-2 text-center p-4 bg-muted rounded-lg">
                                <p className="text-4xl font-bold">{routinePercent}%</p>
                                <p className="text-sm text-muted-foreground">Routine Completed Today</p>
                            </div>
                        </AccordionContent>
                    </Card>
                </AccordionItem>

                <AccordionItem value="item-3" className="border-b-0 rounded-lg overflow-hidden">
                     <Card>
                        <AccordionTrigger className="p-6 text-lg font-semibold hover:no-underline">
                            <div className="flex items-center gap-3">
                                <BrainCircuit className="h-6 w-6 text-primary"/>
                                <span>3. Skill / Study Work</span>
                                <span className="ml-auto font-bold text-primary">{skillMarks}/30</span>
                            </div>
                        </AccordionTrigger>
                        <AccordionContent className="p-6 pt-0">
                            <Label className="text-base">Aaj maine actual learning / practice ki ya nahi?</Label>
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
                        </AccordionContent>
                    </Card>
                </AccordionItem>
                
                <AccordionItem value="item-4" className="border-b-0 rounded-lg overflow-hidden">
                    <Card>
                         <AccordionTrigger className="p-6 text-lg font-semibold hover:no-underline">
                            <div className="flex items-center gap-3">
                                <HeartPulse className="h-6 w-6 text-primary"/>
                                <span>4. Health + Mind Control</span>
                                <span className="ml-auto font-bold text-primary">{healthMarks}/15</span>
                            </div>
                        </AccordionTrigger>
                        <AccordionContent className="p-6 pt-0 space-y-2">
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
                        </AccordionContent>
                    </Card>
                </AccordionItem>
                
                <AccordionItem value="item-5" className="border-b-0 rounded-lg overflow-hidden">
                    <Card>
                        <AccordionTrigger className="p-6 text-lg font-semibold hover:no-underline">
                            <div className="flex items-center gap-3">
                                <Sparkles className="h-6 w-6 text-primary"/>
                                <span>5. New Learning / New Skill</span>
                                <span className="ml-auto font-bold text-primary">{newLearningMarks}/10</span>
                            </div>
                        </AccordionTrigger>
                         <AccordionContent className="p-6 pt-0">
                            <Label className="text-base">Aaj maine kya naya seekha jo kal nahi aata tha?</Label>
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
                        </AccordionContent>
                    </Card>
                </AccordionItem>
            </Accordion>
            
             <div className="flex justify-end mt-6">
                <Button size="lg" onClick={handleSave} disabled={isSaving}>
                    {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    <Check className="mr-2 h-4 w-4"/>
                    Save Today's Growth
                </Button>
            </div>
        </div>
    );
}

    