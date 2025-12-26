
"use client";

import React, { useState, useEffect } from 'react';
import { DailyTarget } from '@/components/dashboard/daily-target';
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
  Goal,
  LayoutDashboard,
  Home,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ThemeToggle } from '@/components/theme-toggle';
import { UserNav } from '@/components/dashboard/user-nav';
import { useFirestore, useUser } from '@/firebase';
import { collection, onSnapshot, query, orderBy, Timestamp } from 'firebase/firestore';

export type Target = {
  id: string;
  target: string;
  date: string;
};

export default function DailyTargetPage() {
  const [dailyTarget, setDailyTarget] = useState('');
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [allTargets, setAllTargets] = useState<Target[]>([]);
  const pathname = usePathname();
  const firestore = useFirestore();
  const user = useUser();

  useEffect(() => {
    if (user && firestore) {
      const targetsCollectionRef = collection(firestore, 'users', user.uid, 'dailyTargets');
      const q = query(targetsCollectionRef, orderBy('date', 'desc'));
      
      const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const targetsData: Target[] = [];
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          let dateString = doc.id;
          if (data.date instanceof Timestamp) {
            dateString = data.date.toDate().toLocaleDateString();
          }
          targetsData.push({
            id: doc.id,
            target: data.target,
            date: dateString,
          });
        });
        setAllTargets(targetsData);
      });

      return () => unsubscribe();
    }
  }, [user, firestore]);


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
              <SidebarMenuButton asChild isActive={pathname === '/'}>
                <Link href="/">
                  <Home />
                  <span>Home</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={pathname === '/dashboard'}>
                <Link href="/dashboard">
                  <LayoutDashboard />
                  <span>Dashboard</span>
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
             <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={pathname === '/goals'}>
                <Link href="/goals">
                  <Goal />
                  <span>Goals</span>
                </Link>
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
            <h2 className="text-2xl font-bold font-headline">Daily Target</h2>
          </div>
          <UserNav />
        </header>
        <main className="flex-1 p-4 md:p-6 lg:p-8">
            <DailyTarget 
              dailyTarget={dailyTarget} 
              setDailyTarget={setDailyTarget}
              selectedDate={selectedDate}
              setSelectedDate={setSelectedDate}
              allTargets={allTargets}
            />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
