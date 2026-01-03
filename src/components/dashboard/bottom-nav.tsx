
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Goal,
  Target,
  MoreHorizontal,
  CheckCircle,
  CalendarOff,
  BookOpen,
  Lightbulb,
  ClipboardList,
  Repeat,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "../ui/button";

const mainNavItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/goals", label: "Goals", icon: Goal },
  { href: "/daily-target", label: "Target", icon: Target },
];

const moreNavItems = [
  { href: "/routine", label: "Routine", icon: Repeat },
  { href: "/done", label: "Done", icon: CheckCircle },
  { href: "/leave", label: "Leave", icon: CalendarOff },
  { href: "/learnings-log", label: "Learnings Log", icon: BookOpen },
  { href: "/new-learnings", label: "New Learnings", icon: Lightbulb },
  { href: "/notes", label: "Notes", icon: ClipboardList },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-background border-t shadow-t-lg z-50">
      <div className="grid h-16 grid-cols-4 items-center">
        {mainNavItems.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex flex-col items-center justify-center gap-1 text-muted-foreground transition-colors hover:text-primary",
              pathname === href && "text-primary font-semibold"
            )}
          >
            <Icon className="h-5 w-5" />
            <span className="text-xs">{label}</span>
          </Link>
        ))}

        <Sheet>
          <SheetTrigger asChild>
            <button className="flex flex-col items-center justify-center gap-1 text-muted-foreground">
              <MoreHorizontal className="h-5 w-5" />
              <span className="text-xs">More</span>
            </button>
          </SheetTrigger>
          <SheetContent side="bottom" className="rounded-t-lg">
            <SheetHeader className="mb-4">
              <SheetTitle>More Options</SheetTitle>
            </SheetHeader>
            <div className="grid grid-cols-3 gap-4">
              {moreNavItems.map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    "flex flex-col items-center justify-center gap-2 rounded-lg p-3 text-center transition-colors hover:bg-accent",
                    pathname === href && "bg-accent text-accent-foreground"
                  )}
                >
                  <Icon className="h-6 w-6" />
                  <span className="text-sm font-medium">{label}</span>
                </Link>
              ))}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </nav>
  );
}
