
"use client";

import React, { useState, useEffect } from 'react';
import { LearningsLog } from '@/components/dashboard/learnings-log';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarInset,
  SidebarRail,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import {
  BookOpen,
  ClipboardList,
  Target,
  Goal,
  LayoutDashboard,
  CheckCircle,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ThemeToggle } from '@/components/theme-toggle';
import { UserNav } from '@/components/dashboard/user-nav';
import { useFirestore, useUser } from '@/firebase';
import { doc, onSnapshot, Timestamp } from 'firebase/firestore';
import { format } from 'date-fns';

export type Learning = {
  dailyActivities: string;
  plannedActivities: string;
  newLearnings: string;
  date: Timestamp;
}

export default function LearningsLogPage() {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [learningLog, setLearningLog] = useState<Learning | null>(null);

  const pathname = usePathname();
  const firestore = useFirestore();
  const user = useUser();

  useEffect(() => {
    if (user && firestore && selectedDate) {
      const dateString = format(selectedDate, 'yyyy-MM-dd');
      const docRef = doc(firestore, 'users', user.uid, 'learnings', dateString);
      
      const unsubscribe = onSnapshot(docRef, (docSnap) => {
        if (docSnap.exists()) {
          setLearningLog(docSnap.data() as Learning);
        } else {
          setLearningLog(null);
        }
      }, (error) => {
        console.error("Error fetching learning log:", error);
        setLearningLog(null);
      });

      return () => unsubscribe();
    }
  }, [user, firestore, selectedDate]);


  return (
    <SidebarProvider>
      <Sidebar collapsible="offcanvas">
        <SidebarHeader>
          <div className="flex items-center gap-2 p-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8 text-primary"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
            <h1 className="text-xl font-bold font-headline">Progress Tracker</h1>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={pathname === '/dashboard'}>
                <Link href="/dashboard">
                  <LayoutDashboard />
                  <span>Dashboard</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
             <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={pathname === '/goals'}>
                <Link href="/goals">
                  <Goal />
                  <span>Goals</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={pathname === '/daily-target'}>
                <Link href="/daily-target">
                  <Target />
                  <span>Daily Target</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
             <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={pathname === '/done'}>
                <Link href="/done">
                  <CheckCircle />
                  <span>Done</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={pathname === '/learnings-log'}>
                <Link href="/learnings-log">
                  <BookOpen />
                  <span>Learnings Log</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={pathname === '/notes'}>
                <Link href="/notes">
                  <ClipboardList />
                  <span>Notes</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
          <ThemeToggle />
          <UserNav />
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="p-2 flex items-center gap-4 border-b">
          <SidebarTrigger/>
          <h1 className="text-lg font-semibold">Learnings Log</h1>
        </header>
        <main className="flex-1 p-4 md:p-6 lg:p-8">
            <LearningsLog 
              selectedDate={selectedDate}
              setSelectedDate={setSelectedDate}
              learningLog={learningLog}
            />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
