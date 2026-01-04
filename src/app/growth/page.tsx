
"use client";

import React, { useMemo, useEffect, useState } from 'react';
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
  SidebarTrigger,
} from '@/components/ui/sidebar';
import {
  ClipboardList,
  Target,
  Goal as GoalIcon,
  LayoutDashboard,
  CheckCircle,
  CalendarOff,
  Loader2,
  Repeat,
  TrendingUp,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ThemeToggle } from '@/components/theme-toggle';
import { UserNav } from '@/components/dashboard/user-nav';
import { useAuth, useCollection, useDoc, useFirestore, useUser } from '@/firebase';
import { collection, query, Timestamp, where, doc, setDoc } from 'firebase/firestore';
import { BottomNav } from '@/components/dashboard/bottom-nav';
import { GrowthTracker } from '@/components/dashboard/growth-tracker';
import { format, startOfDay } from 'date-fns';

export type Routine = {
    id: string;
    title: string;
    startTime: string;
    endTime: string;
    date: Timestamp;
    status: 'pending' | 'done' | 'not-done';
};

export type GrowthLog = {
  id: string;
  date: Timestamp;
  mobileUsage: number;
  skillActivity: string;
  healthChecks: string[];
  newLearning: string;
  totalScore: number;
};


export default function GrowthPage() {
  const pathname = usePathname();
  const firestore = useFirestore();
  const user = useUser();
  const auth = useAuth();
  const router = useRouter();
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(user => {
      if (user) {
        setAuthLoading(false);
      } else {
        router.push('/login');
      }
    });
    return () => unsubscribe();
  }, [auth, router]);
  
  const today = startOfDay(new Date());
  const todayDateString = format(today, 'yyyy-MM-dd');

  const routinesQuery = useMemo(() => {
    if (!user || !firestore) return null;
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);
    
    return query(
        collection(firestore, 'users', user.uid, 'routines'), 
        where('date', '>=', Timestamp.fromDate(todayStart)),
        where('date', '<=', Timestamp.fromDate(todayEnd))
    );
  }, [user, firestore]);

  const { data: todayRoutines } = useCollection<Omit<Routine, 'id'>>(routinesQuery);
  
  const growthLogRef = useMemo(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'users', user.uid, 'growthLogs', todayDateString);
  }, [user, firestore, todayDateString]);

  const { data: growthLog, loading: growthLogLoading } = useDoc<Omit<GrowthLog, 'id'>>(growthLogRef);

  const handleSaveGrowthLog = async (logData: Partial<Omit<GrowthLog, 'id' | 'date'>>) => {
      if (!user || !firestore) return;
      const docRef = doc(firestore, 'users', user.uid, 'growthLogs', todayDateString);
      await setDoc(docRef, { 
        ...logData,
        date: Timestamp.fromDate(today),
       }, { merge: true });
  }


  if (authLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }


  return (
    <SidebarProvider>
      <Sidebar collapsible="offcanvas">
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
                  <GoalIcon />
                  <span>Goals</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={pathname === '/daily-target'}>
                <Link href="/daily-target">
                  <Repeat />
                  <span>Daily Routines</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
             <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={pathname === '/growth'}>
                <Link href="/growth">
                  <TrendingUp />
                  <span>Growth</span>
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
              <SidebarMenuButton asChild isActive={pathname === '/leave'}>
                <Link href="/leave">
                  <CalendarOff />
                  <span>Leave</span>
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
          <div className="hidden md:block">
            <SidebarTrigger/>
          </div>
          <h1 className="text-lg font-semibold">Growth Tracker</h1>
        </header>
        <main className="flex-1 p-2 md:p-4 mb-16 md:mb-0">
           <GrowthTracker 
              todayRoutines={todayRoutines as Routine[]}
              growthLog={growthLog}
              onSave={handleSaveGrowthLog}
              loading={growthLogLoading}
           />
        </main>
        <BottomNav />
      </SidebarInset>
    </SidebarProvider>
  );
}
