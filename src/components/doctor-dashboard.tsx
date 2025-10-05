'use client';

import React, { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Report } from '@/lib/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Loader2, User, FileText } from 'lucide-react';
import { format } from 'date-fns';

interface DoctorDashboardProps {
  doctorId: string;
}

const DoctorDashboard: React.FC<DoctorDashboardProps> = ({ doctorId }) => {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);

  useEffect(() => {
    if (!doctorId) return;
    setLoading(true);
    const q = query(collection(db, 'reports'), where('selectedDoctorId', '==', doctorId));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const reportsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Report));
      setReports(reportsData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [doctorId]);

  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Doctor Dashboard</h1>
        <p className="text-muted-foreground">Your patient reports at a glance.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>My Patients</CardTitle>
          <CardDescription>
            List of patients who have shared reports with you.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient Name</TableHead>
                <TableHead>Appointment Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Report</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center h-24">
                    <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
                    <p className="mt-2 text-muted-foreground">Loading patient reports...</p>
                  </TableCell>
                </TableRow>
              ) : reports.length > 0 ? (
                reports.map((report) => (
                  <TableRow key={report.id} className="cursor-pointer hover:bg-muted/50" onClick={() => setSelectedReport(report)}>
                    <TableCell className="font-medium flex items-center">
                      <User className="h-4 w-4 mr-2 text-muted-foreground" />
                      {report.patientName}
                    </TableCell>
                    <TableCell>
                      {report.appointmentDate ? format(report.appointmentDate.toDate(), 'PPP') : 'N/A'}
                    </TableCell>
                    <TableCell>
                      <Badge variant={report.status === 'Completed' ? 'default' : 'secondary'} className={report.status === 'Completed' ? 'bg-green-500/20 text-green-700 border-green-500/20' : ''}>
                        {report.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                        <FileText className="h-5 w-5 inline-block text-primary" />
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="text-center h-24 text-muted-foreground">
                    No reports have been shared with you yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      {selectedReport && (
        <ReportDetailSheet
          report={selectedReport}
          isOpen={!!selectedReport}
          onOpenChange={(open) => {
            if (!open) setSelectedReport(null);
          }}
        />
      )}
    </div>
  );
};

const ReportDetailSheet = ({ report, isOpen, onOpenChange }: { report: Report; isOpen: boolean; onOpenChange: (open: boolean) => void }) => {
  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-2xl w-full overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Report for {report.patientName}</SheetTitle>
          <SheetDescription>
            AI-generated summary and details from the medical report uploaded on {report.uploadTimestamp ? format(report.uploadTimestamp.toDate(), 'PPP') : 'N/A'}.
          </SheetDescription>
        </SheetHeader>
        <div className="py-6 space-y-6">
          {report.status === 'Pending' || !report.aiSummary ? (
            <div className="flex flex-col items-center justify-center text-center h-64 p-4 border-2 border-dashed rounded-lg">
                <FileText className="h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-semibold">Report Analysis Pending</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                    The AI summary for this report has not been generated yet.
                </p>
            </div>
          ) : (
            <>
              <Card>
                <CardHeader>
                  <CardTitle>AI Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{report.aiSummary.summaryParagraph}</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Test Results</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Test Name</TableHead>
                        <TableHead>Result</TableHead>
                        <TableHead>Reference Range</TableHead>
                        <TableHead>Notes</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {report.aiSummary.testResultsTable?.length > 0 ? (
                        report.aiSummary.testResultsTable.map((result, index) => (
                          <TableRow key={index}>
                            <TableCell className="font-medium">{result.testName}</TableCell>
                            <TableCell>{result.result}</TableCell>
                            <TableCell>{result.referenceRange}</TableCell>
                            <TableCell>{result.notes}</TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow><TableCell colSpan={4} className="text-center">No test results extracted.</TableCell></TableRow>
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Previous Findings</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Finding</TableHead>
                        <TableHead>Source</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {report.aiSummary.previousReportsTable?.length > 0 ? (
                        report.aiSummary.previousReportsTable.map((finding, index) => (
                          <TableRow key={index}>
                            <TableCell className="font-medium">{finding.date}</TableCell>
                            <TableCell>{finding.finding}</TableCell>
                            <TableCell>{finding.source}</TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow><TableCell colSpan={3} className="text-center">No previous findings extracted.</TableCell></TableRow>
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default DoctorDashboard;
