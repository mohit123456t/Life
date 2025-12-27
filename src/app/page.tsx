
"use client";

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Target, BookOpen, Lightbulb, Check } from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-dvh bg-background">
      <header className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8 text-primary"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
            <h1 className="text-xl font-bold font-headline">Progress Tracker</h1>
        </div>
        <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button variant="ghost" asChild className="hidden sm:inline-flex">
                <Link href="/login">Login</Link>
            </Button>
            <Button asChild>
                <Link href="/signup">Get Started</Link>
            </Button>
        </div>
      </header>
      <main className="flex-1">
        <section className="w-full py-20 md:py-32 lg:py-40 bg-background">
          <div className="container px-4 md:px-6">
            <div className="grid gap-8 lg:grid-cols-2 lg:gap-16">
              <div className="flex flex-col justify-center space-y-6">
                <div className="space-y-4">
                  <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl xl:text-7xl/none font-headline">
                    Achieve Your Goals, One Step at a Time
                  </h1>
                  <p className="max-w-[600px] text-muted-foreground md:text-xl">
                    The ultimate tool to set long-term goals, track your daily progress, and log your learnings to stay motivated and focused on your journey to success.
                  </p>
                </div>
                <div className="flex flex-col gap-2 min-[400px]:flex-row">
                  <Button asChild size="lg">
                    <Link href="/signup">
                      Start Your Free Trial
                    </Link>
                  </Button>
                   <Button asChild size="lg" variant="outline">
                    <Link href="/login">
                      Login
                    </Link>
                  </Button>
                </div>
              </div>
              <div className="flex justify-center items-center">
                <Image
                  src="https://storage.googleapis.com/project-os-frontend/images/f39c274c-4735-43a1-b844-325d7b5f9226.jpeg"
                  width="450"
                  height="450"
                  alt="A focused man in a suit"
                  className="rounded-full object-cover aspect-square shadow-2xl"
                  data-ai-hint="man portrait"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="w-full py-12 md:py-24 lg:py-32 bg-muted/40">
            <div className="container px-4 md:px-6">
                <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
                    <div className="space-y-2">
                        <div className="inline-block rounded-lg bg-muted px-3 py-1 text-sm font-semibold border">Core Features</div>
                        <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">A Powerful Toolkit for Growth</h2>
                        <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                            Everything you need to turn your ambitions into achievements.
                        </p>
                    </div>
                </div>
                <div className="mx-auto grid max-w-5xl items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3 lg:max-w-none">
                    <Card className="hover:shadow-lg hover:-translate-y-1 transition-transform duration-300">
                        <CardHeader className="items-center text-center">
                            <div className="p-3 rounded-full bg-primary/10 border border-primary/20 mb-2">
                                <Target className="h-8 w-8 text-primary"/>
                            </div>
                            <CardTitle>Structured Goal Setting</CardTitle>
                        </CardHeader>
                        <CardContent className="text-center">
                           <p>Define long-term goals, break them down into milestones, and set achievable daily targets.</p>
                        </CardContent>
                    </Card>
                     <Card className="hover:shadow-lg hover:-translate-y-1 transition-transform duration-300">
                        <CardHeader className="items-center text-center">
                            <div className="p-3 rounded-full bg-primary/10 border border-primary/20 mb-2">
                                <BookOpen className="h-8 w-8 text-primary"/>
                            </div>
                            <CardTitle>Daily & New Learnings Log</CardTitle>
                        </CardHeader>
                        <CardContent className="text-center">
                           <p>Keep a detailed log of your daily activities, plans, and discover new insights every day.</p>
                        </CardContent>
                    </Card>
                    <Card className="hover:shadow-lg hover:-translate-y-1 transition-transform duration-300">
                        <CardHeader className="items-center text-center">
                             <div className="p-3 rounded-full bg-primary/10 border border-primary/20 mb-2">
                                <Lightbulb className="h-8 w-8 text-primary"/>
                            </div>
                            <CardTitle>Powerful Note-Taking</CardTitle>
                        </CardHeader>
                        <CardContent className="text-center">
                           <p>Capture your thoughts, ideas, and important information with an integrated notes system.</p>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </section>

        <section className="w-full py-12 md:py-24 lg:py-32 bg-background">
          <div className="container grid items-center justify-center gap-4 px-4 text-center md:px-6">
            <div className="space-y-3">
              <h2 className="text-3xl font-bold tracking-tighter md:text-4xl/tight font-headline">
                Ready to Start Your Journey?
              </h2>
              <p className="mx-auto max-w-[600px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                Join now and take the first step towards a more organized and successful you. It's free to get started!
              </p>
            </div>
            <div className="mx-auto w-full max-w-sm space-y-2">
                <Button asChild size="lg" className="w-full">
                    <Link href="/signup">
                        Sign Up Now, It's Free
                    </Link>
                </Button>
            </div>
          </div>
        </section>
      </main>
      <footer className="flex flex-col gap-2 sm:flex-row py-6 w-full shrink-0 items-center px-4 md:px-6 border-t">
        <p className="text-xs text-muted-foreground">&copy; 2024 Progress Tracker. All rights reserved.</p>
        <nav className="sm:ml-auto flex gap-4 sm:gap-6">
          <Link href="#" className="text-xs hover:underline underline-offset-4" prefetch={false}>
            Terms of Service
          </Link>
          <Link href="#" className="text-xs hover:underline underline-offset-4" prefetch={false}>
            Privacy
          </Link>
        </nav>
      </footer>
    </div>
  );
}
