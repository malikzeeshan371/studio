'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Icons } from '@/components/icons';
import { useAuth } from '@/firebase';
import type { User } from 'firebase/auth';
import { LogOut, User as UserIcon, Check } from 'lucide-react';
import { signOut, signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { MOCK_USERS } from '@/lib/mock-data';

interface MainLayoutProps {
  children: React.ReactNode;
  user: User | null;
  role: string | null;
}

export function MainLayout({ children, user, role }: MainLayoutProps) {
  const auth = useAuth();
  const [currentUserRole, setCurrentUserRole] = React.useState(role);

  React.useEffect(() => {
    setCurrentUserRole(role);
  }, [role]);
  
  const handleSignOut = async () => {
    await signOut(auth);
  };

  const handleSwitchUser = async (role: 'admin' | 'doctor' | 'patient') => {
    const targetUser = MOCK_USERS[role];
    try {
        await signInWithEmailAndPassword(auth, targetUser.email, targetUser.password);
        setCurrentUserRole(role);
    } catch (error: any) {
        if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
            try {
                await createUserWithEmailAndPassword(auth, targetUser.email, targetUser.password);
                setCurrentUserRole(role);
            } catch (creationError) {
                console.error(`Failed to create ${role} user:`, creationError);
            }
        } else {
            console.error(`Failed to sign in ${role}:`, error);
        }
    }
  };

  const getInitials = (name?: string | null) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').substring(0,2).toUpperCase();
  }

  const roleDisplay = currentUserRole ? currentUserRole.charAt(0).toUpperCase() + currentUserRole.slice(1) : 'User';
  
  const getUserName = () => {
    if (!user) return "Anonymous";
    if (user.uid === MOCK_USERS.admin.uid) return MOCK_USERS.admin.name;
    if (user.uid === MOCK_USERS.doctor.uid) return MOCK_USERS.doctor.name;
    if (user.uid === MOCK_USERS.patient.uid) return MOCK_USERS.patient.name;
    return user.displayName || "User";
  }


  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-40 w-full border-b bg-card">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center space-x-3">
            <Icons.logo className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold tracking-tight">SmartReport</span>
          </div>
          <div className="flex items-center space-x-4">
            {user && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <Avatar className="h-9 w-9">
                      <AvatarImage src={user.photoURL || undefined} alt={user.displayName || 'User'} />
                      <AvatarFallback>
                        {user.isAnonymous ? <UserIcon /> : getInitials(getUserName())}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {getUserName()}
                      </p>
                      <p className="text-xs leading-none text-muted-foreground">
                        Role: {roleDisplay}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                   <DropdownMenuLabel>Switch User</DropdownMenuLabel>
                   <DropdownMenuRadioGroup value={currentUserRole || ''} onValueChange={(value) => handleSwitchUser(value as any)}>
                    <DropdownMenuRadioItem value="admin">Manager</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="doctor">Doctor</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="patient">Patient</DropdownMenuRadioItem>
                  </DropdownMenuRadioGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleSignOut}>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  );
}
