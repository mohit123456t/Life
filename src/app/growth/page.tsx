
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
import { collection, query, Timestamp, where, doc, setDoc, orderBy } from 'firebase/firestore';
import { BottomNav } from '@/components/dashboard/bottom-nav';
import { GrowthTracker } from '@/components/dashboard/growth-tracker';
import { format, startOfDay, subDays, eachDayOfInterval, subMonths, subYears } from 'date-fns';
import { GrowthChart } from '@/components/dashboard/growth-chart';
import { GrowthHistory } from '@/components/dashboard/growth-history';

export type Routine = {
    id: string;
    date: Timestamp;
    status: 'pending' | 'done' | 'not-done';
    endTime: string;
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
  const [timeRange, setTimeRange] = useState<'7d' | '1m' | '1y'>('7d');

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

  const allGrowthLogsQuery = useMemo(() => {
    if(!user || !firestore) return null;
    return query(collection(firestore, 'users', user.uid, 'growthLogs'), orderBy('date', 'desc'));
  },[user, firestore]);

  const { data: allGrowthLogs, loading: allGrowthLogsLoading } = useCollection<Omit<GrowthLog, 'id'>>(allGrowthLogsQuery);


  const handleSaveGrowthLog = async (logData: Partial<Omit<GrowthLog, 'id' | 'date'>>) => {
      if (!user || !firestore) return;
      const docRef = doc(firestore, 'users', user.uid, 'growthLogs', todayDateString);
      await setDoc(docRef, { 
        ...logData,
        date: Timestamp.fromDate(today),
       }, { merge: true });
  }

  const chartData = useMemo(() => {
    const now = new Date();
    let startDate: Date;
    let dateFormat: string;

    switch (timeRange) {
        case '1m':
            startDate = subMonths(now, 1);
            dateFormat = 'MMM d';
            break;
        case '1y':
            startDate = subYears(now, 1);
            dateFormat = 'MMM yy';
             break;
        case '7d':
        default:
            startDate = subDays(now, 6);
            dateFormat = 'MMM d';
            break;
    }
    
    const dateInterval = eachDayOfInterval({ start: startOfDay(startDate), end: startOfDay(now) });

    const dataMap = new Map<string, { date: string; score: number }>();

    if (timeRange === '1y') {
        const monthMap = new Map<string, { totalScore: number, count: number }>();
        (allGrowthLogs || []).forEach(r => {
            const logDate = r.date.toDate();
            if (logDate >= startDate && logDate <= now) {
                const monthKey = format(logDate, 'MMM yy');
                if (!monthMap.has(monthKey)) {
                    monthMap.set(monthKey, { totalScore: 0, count: 0 });
                }
                const current = monthMap.get(monthKey)!;
                current.totalScore += r.totalScore;
                current.count++;
            }
        });
        
        const yearMonths = Array.from({length: 12}, (_, i) => format(subMonths(now, 11-i), 'MMM yy'));
        return yearMonths.map(monthKey => {
            const data = monthMap.get(monthKey);
            return {
                date: monthKey,
                score: data ? Math.round(data.totalScore / data.count) : 0,
            }
        });

    } else {
        dateInterval.forEach(day => {
            const formattedDate = format(day, dateFormat);
            dataMap.set(formattedDate, { date: formattedDate, score: 0 });
        });

        (allGrowthLogs || []).forEach(r => {
            const logDate = r.date.toDate();
            if (logDate >= startDate && logDate <= now) {
                const formattedDate = format(logDate, dateFormat);
                if (dataMap.has(formattedDate)) {
                    dataMap.get(formattedDate)!.score = r.totalScore;
                }
            }
        });
        return Array.from(dataMap.values());
    }
  }, [allGrowthLogs, timeRange]);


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
        <main className="flex-1 p-2 md:p-4 mb-16 md:mb-0 space-y-6">
           <GrowthTracker 
              todayRoutines={todayRoutines as Routine[]}
              growthLog={growthLog}
              onSave={handleSaveGrowthLog}
              loading={growthLogLoading}
           />
           <div className="grid gap-6 lg:grid-cols-2">
              <GrowthChart 
                data={chartData}
                loading={allGrowthLogsLoading}
                timeRange={timeRange}
                setTimeRange={setTimeRange}
              />
              <GrowthHistory 
                logs={allGrowthLogs as GrowthLog[]}
                loading={allGrowthLogsLoading}
              />
           </div>
        </main>
        <BottomNav />
      </SidebarInset>
    </SidebarProvider>
  );
}

    