'use client';

import React from 'react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Icons } from '@/components/icons';
import type { User } from 'firebase/auth';
import { User as UserIcon } from 'lucide-react';

interface MainLayoutProps {
  children: React.ReactNode;
  user: User | null; // Kept for prop consistency, but will be null
  role: string | null;
}

export function MainLayout({ children, user, role }: MainLayoutProps) {
  const getInitials = (name?: string | null) => {
    if (!name) return 'A';
    return name.split(' ').map(n => n[0]).join('').substring(0,2).toUpperCase();
  }

  const roleDisplay = role ? role.charAt(0).toUpperCase() + role.slice(1) : 'User';
  
  const getUserName = () => "Hospital Administrator";

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-40 w-full border-b bg-card">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center space-x-3">
            <Icons.logo className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold tracking-tight">SmartReport</span>
          </div>
          <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Avatar className="h-9 w-9">
                    <AvatarFallback>
                        {getInitials(getUserName())}
                    </AvatarFallback>
                </Avatar>
                <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">
                    {getUserName()}
                    </p>
                    <p className="text-xs leading-none text-muted-foreground">
                    Role: {roleDisplay}
                    </p>
                </div>
              </div>
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  );
}
