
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
} from 'lucide-react';
import Link from 'next/link';

import { ThemeToggle } from '@/components/theme-toggle';
import { usePathname } from 'next/navigation';
import { UserNav } from '@/components/dashboard/user-nav';
import { useCollection, useFirestore, useUser } from '@/firebase';
import { collection, query, Timestamp, where, orderBy } from 'firebase/firestore';
import { ProgressSummary } from '@/components/dashboard/progress-summary';
import { useMemo } from 'react';
import { subDays, format, isPast, isToday } from 'date-fns';
import { ProgressChart } from '@/components/dashboard/progress-chart';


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

  const targetsQuery = useMemo(() => {
    if (!user || !firestore) return null;
    return query(collection(firestore, 'users', user.uid, 'dailyTargets'), orderBy('date', 'desc'));
  }, [user, firestore]);

  const { data: targets, loading: targetsLoading } = useCollection<Omit<Target, 'id'>>(targetsQuery);

  const goalsQuery = useMemo(() => {
    if (!user || !firestore) return null;
    return query(
      collection(firestore, 'users', user.uid, 'goals'),
      where('status', '==', 'in-progress'),
      orderBy('createdAt', 'desc')
    );
  }, [user, firestore]);

  const { data: goals, loading: goalsLoading } = useCollection<Omit<GoalType, 'id'>>(goalsQuery);


  const progressData = useMemo(() => {
    if (!targets) return { total: 0, completed: 0, pending: 0, notDone: 0, successRate: 0 };

    const total = targets.length;
    let completed = 0;
    let pending = 0;
    let notDone = 0;

    targets.forEach(t => {
        const effectiveStatus = getTargetEffectiveStatus(t);
        if (effectiveStatus === 'done') {
            completed++;
        } else if (effectiveStatus === 'not-done') {
            notDone++;
        } else {
            pending++;
        }
    });

    const relevantTargets = completed + notDone;
    const successRate = relevantTargets > 0 ? Math.round((completed / relevantTargets) * 100) : 0;
    
    return { total, completed, pending, notDone, successRate };
  }, [targets]);

  const chartData = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => subDays(new Date(), i)).reverse();
    const data = last7Days.map(date => {
      const formattedDate = format(date, 'yyyy-MM-dd');
      const dayTargets = (targets || []).filter(t => format(t.date.toDate(), 'yyyy-MM-dd') === formattedDate);
      
      const completed = dayTargets.filter(t => getTargetEffectiveStatus(t) === 'done').length;
      
      const notDone = dayTargets.filter(t => getTargetEffectiveStatus(t) === 'not-done').length;

      return {
        date: format(date, 'MMM d'),
        completed,
        notDone,
      };
    });
    return data;
  }, [targets]);
  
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
          <SidebarTrigger/>
          <h1 className="text-lg font-semibold">Dashboard</h1>
        </header>
        <main className="flex-1 p-4 md:p-6 lg:p-8 space-y-6">
          <ProgressSummary 
             total={progressData.total}
             completed={progressData.completed}
             pending={progressData.pending}
             notDone={progressData.notDone}
             successRate={progressData.successRate}
             loading={targetsLoading}
          />
          <ProgressChart data={chartData} loading={targetsLoading} />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
