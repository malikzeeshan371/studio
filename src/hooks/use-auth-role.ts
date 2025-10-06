'use client';

import { useState, useEffect } from 'react';
import type { User } from 'firebase/auth';

type Role = 'admin' | 'doctor' | 'patient' | null;

export function useAuthRole(user: User | null) {
  const [role, setRole] = useState<Role>('admin');
  const [isRoleLoading, setRoleLoading] = useState(false);

  useEffect(() => {
    // No-op, default to admin
    setRole('admin');
    setRoleLoading(false);
  }, [user]);

  return { role, isRoleLoading };
}
