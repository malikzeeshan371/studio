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

export const DOCTOR_CREDENTIALS = [
  {
    name: "Habib Ullah",
    specialty: "Cardiology", 
    loginId: "habibullah",
    password: "habibullah1",
    doctorId: "doc-habib-001",
    id: "doc-habib-001",
    hospitalId: "hosp-001",
    hospitalName: "City General Hospital",
    bio: "Chief of Cardiology with over 15 years of experience in cardiac surgery and patient care."
  },
  {
    name: "Asad Malik",
    specialty: "Diabetologist",
    loginId: "asadmalik", 
    password: "asadmalik1",
    doctorId: "doc-asad-001",
    id: "doc-asad-001",
    hospitalId: "hosp-002",
    hospitalName: "Metropolitan Medical Center",
    bio: "Specializing in diabetes management and endocrinology, with a focus on modern treatment methods."
  }
];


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

// Combine hardcoded credentials with other mock doctors for a complete list
export const MOCK_DOCTORS: Doctor[] = [
  ...DOCTOR_CREDENTIALS,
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
