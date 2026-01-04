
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

import { ThemeToggle } from '@/components/theme-toggle';
import { usePathname, useRouter } from 'next/navigation';
import { UserNav } from '@/components/dashboard/user-nav';
import { useAuth, useCollection, useFirestore, useUser } from '@/firebase';
import { collection, query, Timestamp, where, orderBy, limit } from 'firebase/firestore';
import { ProgressSummary } from '@/components/dashboard/progress-summary';
import { useEffect, useMemo, useState } from 'react';
import { subDays, format, isPast, isToday, subMonths, subYears, eachDayOfInterval, startOfDay, endOfDay, isFuture } from 'date-fns';
import { ProgressChart } from '@/components/dashboard/progress-chart';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BottomNav } from '@/components/dashboard/bottom-nav';
import { UpcomingRoutines } from '@/components/dashboard/upcoming-routines';


export type GoalType = {
  id: string;
  title: string;
  description: string;
  status: 'in-progress' | 'achieved';
  createdAt: Timestamp;
};

export type Routine = {
    id: string;
    title: string;
    startTime: string;
    endTime: string;
    date: Timestamp;
    status: 'pending' | 'done' | 'not-done';
};

const getRoutineEffectiveStatus = (routine: Omit<Routine, 'id'>): 'done' | 'not-done' | 'pending' => {
    if (routine.status === 'done') {
        return 'done';
    }
    
    const now = new Date();
    const routineDate = routine.date.toDate();
    const endTimeParts = routine.endTime.split(':');
    const endDate = new Date(routineDate);
    endDate.setHours(parseInt(endTimeParts[0]), parseInt(endTimeParts[1]), 0, 0);

    if (now > endDate && routine.status === 'pending') {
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

  const goalsQuery = useMemo(() => {
    if (!user || !firestore) return null;
    return query(
      collection(firestore, 'users', user.uid, 'goals'),
      orderBy('createdAt', 'desc')
    );
  }, [user, firestore]);

  const { data: goals, loading: goalsLoading } = useCollection<Omit<GoalType, 'id'>>(goalsQuery);
  
  const routinesQuery = useMemo(() => {
    if (!user || !firestore) return null;
    return query(collection(firestore, 'users', user.uid, 'routines'), orderBy('date', 'desc'));
  }, [user, firestore]);

  const { data: routines, loading: routinesLoading } = useCollection<Omit<Routine, 'id'>>(routinesQuery);
  
  const upcomingRoutines = useMemo(() => {
    if (!routines) return [];
    const now = new Date();
    return routines
      .filter(r => {
        const routineDate = r.date.toDate();
        const endTimeParts = r.endTime.split(':');
        const endDate = new Date(routineDate);
        endDate.setHours(parseInt(endTimeParts[0]), parseInt(endTimeParts[1]), 0, 0);
        return r.status === 'pending' && endDate >= now;
      })
      .sort((a,b) => {
        const aDate = a.date.toDate();
        const bDate = b.date.toDate();
        if (aDate.getTime() !== bDate.getTime()) {
          return aDate.getTime() - bDate.getTime();
        }
        return a.startTime.localeCompare(b.startTime);
      })
      .slice(0, 3);
  }, [routines]);


  const progressData = useMemo(() => {
    if (!goals || !routines) return { 
        goalsCompleted: 0, 
        goalsInProgress: 0,
        todayRoutinesDone: 0,
        todayRoutinesPending: 0,
    };

    const goalsCompleted = (goals || []).filter(g => g.status === 'achieved').length;
    const goalsInProgress = (goals || []).filter(g => g.status === 'in-progress').length;

    const todaysRoutines = (routines || []).filter(t => isToday(t.date.toDate()));
    const todayRoutinesDone = todaysRoutines.filter(t => t.status === 'done').length;
    const todayRoutinesPending = todaysRoutines.length - todayRoutinesDone;
    
    return { goalsCompleted, goalsInProgress, todayRoutinesDone, todayRoutinesPending };
  }, [goals, routines]);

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
        (routines || []).forEach(r => {
            const routineDate = r.date.toDate();
            if (routineDate >= startDate && routineDate <= now) {
                const monthKey = format(routineDate, 'MMM yy');
                if (!monthMap.has(monthKey)) {
                    monthMap.set(monthKey, { completed: 0, notDone: 0 });
                }
                const effectiveStatus = getRoutineEffectiveStatus(r);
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

        (routines || []).forEach(r => {
            const routineDate = r.date.toDate();
            if (routineDate >= startDate && routineDate <= now) {
                const formattedDate = format(routineDate, dateFormat);
                if (dataMap.has(formattedDate)) {
                    const effectiveStatus = getRoutineEffectiveStatus(r);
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

  }, [routines, timeRange]);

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
          <h1 className="text-lg font-semibold">Dashboard</h1>
        </header>
        <main className="flex-1 p-2 md:p-4 mb-16 md:mb-0 space-y-4">
          <ProgressSummary 
             goalsCompleted={progressData.goalsCompleted}
             goalsInProgress={progressData.goalsInProgress}
             todayRoutinesDone={progressData.todayRoutinesDone}
             todayRoutinesPending={progressData.todayRoutinesPending}
             loading={goalsLoading || routinesLoading}
          />
          <div className="grid gap-4 lg:grid-cols-2">
            <ProgressChart 
              data={chartData} 
              loading={routinesLoading}
              timeRange={timeRange}
              setTimeRange={setTimeRange}
            />
            <UpcomingRoutines routines={upcomingRoutines as Routine[]} loading={routinesLoading} />
          </div>
        </main>
        <BottomNav />
      </SidebarInset>
    </SidebarProvider>
  );
}
