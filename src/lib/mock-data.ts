'use client';

import type { Hospital, Doctor } from '@/lib/types';

export const MOCK_USERS = {
  admin: {
    uid: 'admin-manager-uid-001',
    name: 'Hospital Administrator',
    email: 'admin@hospital.com',
    password: 'manager-123'
  },
  doctor: {
    uid: 'doc-001-uid',
    name: 'Dr. Sarah Chen',
    email: 'sarah.chen@hospital.com',
    password: 'password'
  },
  patient: {
    uid: 'patient-001',
    name: 'Zeeshan',
    email: 'zeeshan@example.com',
    password: 'password'
  },
};


export const MOCK_HOSPITALS: Hospital[] = [
  {
    id: 'hosp-001',
    name: 'City General Hospital',
    address: '123 Medical Drive, Healthcare City'
  },
  {
    id: 'hosp-002',
    name: 'Metropolitan Medical Center', 
    address: '456 Wellness Avenue, Metro City'
  }
];

export const MOCK_DOCTORS: Doctor[] = [
  {
    id: 'doc-001',
    name: 'Dr. Sarah Chen',
    specialty: 'Cardiology',
    bio: 'Senior Cardiologist with 10+ years experience',
    hospitalId: 'hosp-001',
    hospitalName: 'City General Hospital',
    doctorId: 'doc-001-uid'
  },
  {
    id: 'doc-002', 
    name: 'Dr. Michael Rodriguez',
    specialty: 'Neurology',
    bio: 'Neurology specialist and researcher',
    hospitalId: 'hosp-002',
    hospitalName: 'Metropolitan Medical Center',
    doctorId: 'doc-002-uid'
  }
];
