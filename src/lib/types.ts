import type { Timestamp } from 'firebase/firestore';

export interface Hospital {
  id: string;
  name: string;
  address: string;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  bio?: string;
  hospitalId: string;
  hospitalName: string;
  doctorId: string; // This should match the user's UID if they are a doctor
}

export interface Report {
  id: string;
  patientUserId: string;
  patientName: string;
  selectedHospital: string;
  selectedDoctorId: string;
  doctorName: string;
  appointmentDate: Timestamp;
  uploadTimestamp: Timestamp;
  originalReportText: string;
  aiSummary: {
    summaryParagraph: string;
    testResultsTable: Array<{
      testName: string;
      result: string;
      referenceRange: string;
      notes: string;
    }>;
    previousReportsTable: Array<{
      date: string;
      finding: string;
      source: string;
    }>;
  } | null;
  status: 'Pending' | 'Completed';
}
