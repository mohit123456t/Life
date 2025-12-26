"use client";

import React, { useState } from 'react';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarTrigger,
  SidebarInset,
  SidebarRail,
} from '@/components/ui/sidebar';
import {
  BookOpen,
  ClipboardList,
  Target,
  Bot,
  BarChart,
} from 'lucide-react';

import { DailyTarget } from '@/components/dashboard/daily-target';
import { LearningsLog } from '@/components/dashboard/learnings-log';
import { NotesSection } from '@/components/dashboard/notes-section';
import { ProgressChart } from '@/components/dashboard/progress-chart';
import { ProgressAnalysis } from '@/components/dashboard/progress-analysis';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';

export default function DashboardPage() {
  const [dailyTarget, setDailyTarget] = useState('');
  const [learningsLog, setLearningsLog] = useState('');
  const [notes, setNotes] = useState('');

  return (
    <SidebarProvider>
        <Sidebar>
          <SidebarRail />
          <SidebarHeader>
            <div className="flex items-center gap-2 p-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8 text-primary"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
              <h1 className="text-xl font-bold font-headline">Progress Tracker</h1>
            </div>
          </SidebarHeader>
          <SidebarContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild isActive>
                  <a href="#daily-target">
                    <Target />
                    <span>Daily Target</span>
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <a href="#learnings-log">
                    <BookOpen />
                    <span>Learnings Log</span>
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <a href="#notes">
                    <ClipboardList />
                    <span>Notes</span>
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <a href="#progress-chart">
                    <BarChart />
                    <span>Progress Chart</span>
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <a href="#progress-analysis">
                    <Bot />
                    <span>AI Analysis</span>
                  </a>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
          <SidebarFooter className="items-center">
            <ThemeToggle />
          </SidebarFooter>
        </Sidebar>
        <SidebarInset>
          <header className="flex items-center justify-between p-4 border-b sticky top-0 bg-background/80 backdrop-blur-sm z-10">
            <div className="flex items-center gap-4">
               <SidebarTrigger />
               <h2 className="text-2xl font-bold font-headline">Dashboard</h2>
            </div>
            <Button>Get Started</Button>
          </header>
          <main className="flex-1 p-4 md:p-6 lg:p-8">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              <div className="lg:col-span-3" id="daily-target">
                <DailyTarget dailyTarget={dailyTarget} setDailyTarget={setDailyTarget} />
              </div>
              <div className="lg:col-span-2" id="learnings-log">
                <LearningsLog learningsLog={learningsLog} setLearningsLog={setLearningsLog} />
              </div>
              <div className="lg:row-span-2" id="notes">
                <NotesSection notes={notes} setNotes={setNotes} />
              </div>
              <div className="lg:col-span-2" id="progress-chart">
                <ProgressChart />
              </div>
               <div className="lg:col-span-3" id="progress-analysis">
                <ProgressAnalysis
                  dailyTarget={dailyTarget}
                  learningsLog={learningsLog}
                />
              </div>
            </div>
          </main>
        </SidebarInset>
    </SidebarProvider>
  );
}
