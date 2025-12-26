
"use client";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarProvider,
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

import { ProgressChart } from '@/components/dashboard/progress-chart';
import { ProgressAnalysis } from '@/components/dashboard/progress-analysis';
import { ThemeToggle } from '@/components/theme-toggle';
import { usePathname } from 'next/navigation';
import { UserNav } from '@/components/dashboard/user-nav';
import { useFirestore, useUser, useCollection } from '@/firebase';
import { doc, onSnapshot, collection, query, orderBy, Timestamp } from 'firebase/firestore';
import { format } from 'date-fns';
import React, { useState, useEffect, useMemo } from 'react';
import { SheetTitle } from '@/components/ui/sheet';
import { ProgressSummary, type Target as TargetType } from '@/components/dashboard/progress-summary';


export default function DashboardPage() {
  const [dailyTarget, setDailyTarget] = useState('');
  const [learningsLog, setLearningsLog] = useState('');
  const pathname = usePathname();
  const firestore = useFirestore();
  const user = useUser();

  useEffect(() => {
    if (user && firestore) {
      const dateString = format(new Date(), 'yyyy-MM-dd');
      
      const targetDocRef = doc(firestore, 'users', user.uid, 'dailyTargets', dateString);
      const unsubscribeTarget = onSnapshot(targetDocRef, (docSnap) => {
        if (docSnap.exists()) {
          setDailyTarget(docSnap.data().target);
        } else {
          setDailyTarget(''); 
        }
      }, (error) => {
        console.error("Error fetching today's target:", error);
      });

      const learningsDocRef = doc(firestore, 'users', user.uid, 'learnings', dateString);
      const unsubscribeLearnings = onSnapshot(learningsDocRef, (docSnap) => {
        if (docSnap.exists()) {
          setLearningsLog(docSnap.data().log);
        } else {
          setLearningsLog('');
        }
      }, (error) => {
        console.error("Error fetching today's learning log:", error);
      });

      return () => {
        unsubscribeTarget();
        unsubscribeLearnings();
      };
    }
  }, [user, firestore]);
  
  const allTargetsQuery = useMemo(() => {
    if (!user || !firestore) return null;
    return query(collection(firestore, 'users', user.uid, 'dailyTargets'));
  }, [user, firestore]);
  
  const { data: allTargets } = useCollection<Omit<TargetType, 'id'>>(allTargetsQuery);

  return (
    <SidebarProvider>
      <Sidebar collapsible="offcanvas">
        <SheetTitle className="sr-only">Sidebar Menu</SheetTitle>
        <SidebarHeader>
          <div className="flex items-center gap-2 p-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8 text-primary"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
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
          <h1 className="text-lg font-semibold">Dashboard</h1>
        </header>
        <main className="flex-1 p-4 md:p-6 lg:p-8 space-y-6">
          <ProgressSummary targets={allTargets as TargetType[]} />
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <div className="lg:col-span-2" id="progress-chart">
              <ProgressChart targets={allTargets as TargetType[]} />
            </div>
            <div className="lg:col-span-1" id="progress-analysis">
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
