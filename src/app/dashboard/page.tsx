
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
  Lightbulb,
  CalendarOff,
  Loader2,
  Repeat,
} from 'lucide-react';
import Link from 'next/link';

import { ThemeToggle } from '@/components/theme-toggle';
import { usePathname, useRouter } from 'next/navigation';
import { UserNav } from '@/components/dashboard/user-nav';
import { useAuth, useCollection, useFirestore, useUser } from '@/firebase';
import { collection, query, Timestamp, where, orderBy } from 'firebase/firestore';
import { ProgressSummary } from '@/components/dashboard/progress-summary';
import { useEffect, useMemo, useState } from 'react';
import { subDays, format, isPast, isToday, subMonths, subYears, eachDayOfInterval, startOfDay, endOfDay } from 'date-fns';
import { ProgressChart } from '@/components/dashboard/progress-chart';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BottomNav } from '@/components/dashboard/bottom-nav';


export type Target = {
  id: string;
  target: string;
  date: Timestamp;
  goalId: string;
  status: 'pending' | 'done' | 'not-done';
};

export type GoalType = {
  id: string;
  title: string;
  description: string;
  status: 'in-progress' | 'achieved';
  createdAt: Timestamp;
};

const getTargetEffectiveStatus = (target: Omit<Target, 'id'>): 'done' | 'not-done' | 'pending' => {
    if (target.status === 'done') {
      return 'done';
    }
    if (isPast(target.date.toDate()) && !isToday(target.date.toDate()) && target.status === 'pending') {
      return 'not-done';
    }
    if (target.status === 'not-done') {
        return 'not-done';
    }
    return 'pending';
};


export default function DashboardPage() {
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

  const targetsQuery = useMemo(() => {
    if (!user || !firestore) return null;
    return query(collection(firestore, 'users', user.uid, 'dailyTargets'), orderBy('date', 'desc'));
  }, [user, firestore]);

  const { data: targets, loading: targetsLoading } = useCollection<Omit<Target, 'id'>>(targetsQuery);

  const goalsQuery = useMemo(() => {
    if (!user || !firestore) return null;
    return query(
      collection(firestore, 'users', user.uid, 'goals'),
      orderBy('createdAt', 'desc')
    );
  }, [user, firestore]);

  const { data: goals, loading: goalsLoading } = useCollection<Omit<GoalType, 'id'>>(goalsQuery);


  const progressData = useMemo(() => {
    if (!targets || !goals) return { 
        goalsCompleted: 0, 
        goalsInProgress: 0,
        todayTargetsDone: 0,
        todayTargetsPending: 0,
        successRate: 0 
    };

    const goalsCompleted = (goals || []).filter(g => g.status === 'achieved').length;
    const goalsInProgress = (goals || []).filter(g => g.status === 'in-progress').length;

    const today = new Date();
    const todaysTargets = (targets || []).filter(t => isToday(t.date.toDate()));

    const todayTargetsDone = todaysTargets.filter(t => t.status === 'done').length;
    const todayTargetsPending = todaysTargets.filter(t => t.status === 'pending').length;

    const pastTargets = (targets || []).filter(t => isPast(t.date.toDate()));
    const completedPast = pastTargets.filter(t => getTargetEffectiveStatus(t) === 'done').length;
    const notDonePast = pastTargets.filter(t => getTargetEffectiveStatus(t) === 'not-done').length;
    
    const relevantTargets = completedPast + notDonePast;
    const successRate = relevantTargets > 0 ? Math.round((completedPast / relevantTargets) * 100) : 0;
    
    return { goalsCompleted, goalsInProgress, todayTargetsDone, todayTargetsPending, successRate };
  }, [targets, goals]);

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

    const dataMap = new Map<string, { date: string; completed: number; notDone: number }>();

    if (timeRange === '1y') {
        // Aggregate by month for 1 year view
        const monthMap = new Map<string, { completed: number; notDone: number }>();
        (targets || []).forEach(t => {
            const targetDate = t.date.toDate();
            if (targetDate >= startDate && targetDate <= now) {
                const monthKey = format(targetDate, 'MMM yy');
                if (!monthMap.has(monthKey)) {
                    monthMap.set(monthKey, { completed: 0, notDone: 0 });
                }
                const effectiveStatus = getTargetEffectiveStatus(t);
                if (effectiveStatus === 'done') {
                    monthMap.get(monthKey)!.completed++;
                } else if (effectiveStatus === 'not-done') {
                    monthMap.get(monthKey)!.notDone++;
                }
            }
        });
        
        const yearMonths = Array.from({length: 12}, (_, i) => format(subMonths(now, 11-i), 'MMM yy'));
        return yearMonths.map(monthKey => ({
            date: monthKey,
            completed: monthMap.get(monthKey)?.completed || 0,
            notDone: monthMap.get(monthKey)?.notDone || 0,
        }));

    } else {
        // Aggregate by day for 7d and 1m view
        dateInterval.forEach(day => {
            const formattedDate = format(day, dateFormat);
            dataMap.set(formattedDate, { date: formattedDate, completed: 0, notDone: 0 });
        });

        (targets || []).forEach(t => {
            const targetDate = t.date.toDate();
            if (targetDate >= startDate && targetDate <= now) {
                const formattedDate = format(targetDate, dateFormat);
                if (dataMap.has(formattedDate)) {
                    const effectiveStatus = getTargetEffectiveStatus(t);
                    if (effectiveStatus === 'done') {
                        dataMap.get(formattedDate)!.completed++;
                    } else if (effectiveStatus === 'not-done') {
                        dataMap.get(formattedDate)!.notDone++;
                    }
                }
            }
        });

        return Array.from(dataMap.values());
    }

  }, [targets, timeRange]);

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
              <SidebarMenuButton asChild isActive={pathname === '/routine'}>
                <Link href="/routine">
                  <Repeat />
                  <span>Routine</span>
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
              <SidebarMenuButton asChild isActive={pathname === '/learnings-log'}>
                <Link href="/learnings-log">
                  <BookOpen />
                  <span>Learnings Log</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
             <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={pathname === '/new-learnings'}>
                <Link href="/new-learnings">
                  <Lightbulb />
                  <span>New Learnings</span>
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
          <h1 className="text-lg font-semibold">Dashboard</h1>
        </header>
        <main className="flex-1 p-2 md:p-4 mb-16 md:mb-0">
          <ProgressSummary 
             goalsCompleted={progressData.goalsCompleted}
             goalsInProgress={progressData.goalsInProgress}
             todayTargetsDone={progressData.todayTargetsDone}
             todayTargetsPending={progressData.todayTargetsPending}
             successRate={progressData.successRate}
             loading={targetsLoading || goalsLoading}
          />
          <ProgressChart 
            data={chartData} 
            loading={targetsLoading}
            timeRange={timeRange}
            setTimeRange={setTimeRange}
          />
        </main>
        <BottomNav />
      </SidebarInset>
    </SidebarProvider>
  );
}

    
