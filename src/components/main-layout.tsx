'use client';

import React from 'react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { LogOut } from 'lucide-react';
import { MOCK_USERS } from '@/lib/mock-data';

interface MainLayoutProps {
  children: React.ReactNode;
  user: any; // Can be Firebase user, Doctor object, or anonymous patient
  role: string | null;
  onLogout: () => void;
}

export function MainLayout({ children, user, role, onLogout }: MainLayoutProps) {
  const getInitials = (name?: string | null) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  const roleDisplay = role ? role.charAt(0).toUpperCase() + role.slice(1) : 'User';

  const getUserName = () => {
    if (!user) return "Not Logged In";
    switch (role) {
        case 'admin':
            return MOCK_USERS.admin.name;
        case 'doctor':
            return user.name || 'Doctor';
        case 'patient':
            return 'Patient User';
        default:
            return 'Anonymous User';
    }
  };
  
  const userName = getUserName();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-40 w-full border-b bg-card">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center space-x-3">
            <Icons.logo className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold tracking-tight">SmartReport</span>
          </div>
          {user && (
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Avatar className="h-9 w-9">
                  <AvatarFallback>{getInitials(userName)}</AvatarFallback>
                </Avatar>
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">{userName}</p>
                  <p className="text-xs leading-none text-muted-foreground">
                    Role: {roleDisplay}
                  </p>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={onLogout} aria-label="Log out">
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  );
}
