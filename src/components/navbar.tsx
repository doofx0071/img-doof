"use client";

import Link from "next/link";
import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import { api } from "../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { LayoutDashboard, LogOut, Shield, Flame } from "lucide-react";
import { ModeToggle } from "@/components/mode-toggle";

function UserMenu() {
  const { signOut } = useAuthActions();
  const user = useQuery(api.users.currentUser);

  if (!user) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-8 w-8 rounded-full">
          <Avatar className="h-8 w-8 border-2 border-primary/20">
            <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
              {(user.name || user.email || "U").charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56 p-2" sideOffset={8}>
        <div className="flex items-center gap-2 p-2 mb-1">
          <Avatar className="h-9 w-9 border-2 border-primary/10">
            <AvatarFallback className="bg-primary/5 text-primary text-xs font-bold">
              {(user.name || user.email || "U").charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col min-w-0">
            <p className="text-sm font-bold truncate leading-none mb-1">{user.name || "User"}</p>
            <p className="text-xs text-muted-foreground truncate leading-none">{user.email}</p>
          </div>
        </div>
        <DropdownMenuSeparator className="-mx-2 mb-1" />
        <div className="px-2 py-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/50">
          Account
        </div>
        <DropdownMenuItem asChild className="rounded-lg cursor-pointer">
          <Link href="/dashboard" className="flex items-center">
            <LayoutDashboard className="mr-2 h-4 w-4 text-primary/70" />
            <span className="flex-1">Dashboard</span>
            <Badge variant="outline" className="ml-auto text-[10px] h-4 px-1.5 opacity-50">User</Badge>
          </Link>
        </DropdownMenuItem>

        {user.role === "admin" && (
          <>
            <div className="px-2 py-1.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/50 mt-1">
              Admin
            </div>
            <DropdownMenuItem asChild className="rounded-lg cursor-pointer">
              <Link href="/admin" className="flex items-center">
                <Shield className="mr-2 h-4 w-4 text-rose-500/70" />
                <span className="flex-1">Admin Panel</span>
                <Badge variant="outline" className="ml-auto text-[10px] h-4 px-1.5 text-rose-500 border-rose-500/20 bg-rose-500/5">Pro</Badge>
              </Link>
            </DropdownMenuItem>
          </>
        )}

        <DropdownMenuSeparator className="-mx-2 my-1" />
        <DropdownMenuItem
          onClick={() => void signOut()}
          className="rounded-lg cursor-pointer text-destructive focus:text-destructive focus:bg-destructive/5"
        >
          <LogOut className="mr-2 h-4 w-4" />
          Sign Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function Navbar() {

  return (
    <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
      <div className="container mx-auto flex h-14 items-center justify-between px-4">
        {/* Brand Logo - Responsive: Icon only on mobile, full logo on md+ */}
        <Link href="/" className="flex items-center gap-2 text-lg group">
          <Flame className="size-8 text-primary drop-shadow-sm transition-transform group-hover:scale-110" />
          <span className="hidden sm:inline font-logo font-bold italic text-2xl tracking-tight leading-none bg-gradient-to-r from-primary via-primary/80 to-zinc-900 dark:to-zinc-100 bg-clip-text text-transparent pr-4 pb-0.5">
            UpFlare
          </span>
        </Link>

        {/* Navigation Actions */}
        <nav className="flex items-center gap-1 sm:gap-2">
          {/* Dark Mode Toggle */}
          <ModeToggle />

          <Authenticated>
            <UserMenu />
          </Authenticated>
          <Unauthenticated>
            <div className="flex items-center gap-1 sm:gap-2">
              <Button variant="ghost" size="sm" asChild className="text-xs sm:text-sm px-2 sm:px-3">
                <Link href="/login">Sign In</Link>
              </Button>
              <Button size="sm" asChild className="text-xs sm:text-sm px-2 sm:px-3">
                <Link href="/register">Sign Up</Link>
              </Button>
            </div>
          </Unauthenticated>
        </nav>
      </div>
    </header>
  );
}
