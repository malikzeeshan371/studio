'use client';

import React, { useState, useEffect } from 'react';
import { collection, doc, serverTimestamp, Timestamp } from 'firebase/firestore';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import type { Hospital, Doctor, Report } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { generateStructuredReport } from '@/ai/flows/generate-structured-report';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, CalendarIcon, CheckCircle2, Bot } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { addDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { MOCK_USERS } from '@/lib/mock-data';


const appointmentSchema = z.object({
  patientName: z.string().min(1, 'Patient name is required'),
  selectedHospital: z.string().min(1, 'Please select a hospital'),
  selectedDoctorId: z.string().min(1, 'Please select a doctor'),
  appointmentDate: z.date({ required_error: 'An appointment date is required.' }),
});

const reportSchema = z.object({
  originalReportText: z.string().min(50, 'Report text must be at least 50 characters'),
});

interface PatientDashboardProps {
  patientId: string;
}

const PatientDashboard: React.FC<PatientDashboardProps> = ({ patientId }) => {
  const [filteredDoctors, setFilteredDoctors] = useState<Doctor[]>([]);
  const [activeReportId, setActiveReportId] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const { toast } = useToast();
  const firestore = useFirestore();

  const hospitalsQuery = useMemoFirebase(() => collection(firestore, 'hospitals'), [firestore]);
  const { data: hospitals } = useCollection<Hospital>(hospitalsQuery);

  const doctorsQuery = useMemoFirebase(() => collection(firestore, 'doctors'), [firestore]);
  const { data: doctors } = useCollection<Doctor>(doctorsQuery);

  const appointmentForm = useForm<z.infer<typeof appointmentSchema>>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: {
      patientName: MOCK_USERS.patient.name,
    }
  });

  const reportForm = useForm<z.infer<typeof reportSchema>>({
    resolver: zodResolver(reportSchema),
  });

  const selectedHospitalId = appointmentForm.watch('selectedHospital');

  useEffect(() => {
    if (selectedHospitalId && doctors) {
      setFilteredDoctors(doctors.filter(d => d.hospitalId === selectedHospitalId));
      appointmentForm.setValue('selectedDoctorId', '');
    } else {
      setFilteredDoctors([]);
    }
  }, [selectedHospitalId, doctors, appointmentForm]);

  const onSaveAppointment = async (values: z.infer<typeof appointmentSchema>) => {
    if(!hospitals || !doctors) return;

    const hospital = hospitals.find(h => h.id === values.selectedHospital);
    const doctor = doctors.find(d => d.id === values.selectedDoctorId);

    if (!hospital || !doctor) {
      toast({ variant: 'destructive', title: 'Error', description: 'Invalid hospital or doctor selected.' });
      return;
    }

    try {
      const docRef = await addDocumentNonBlocking(collection(firestore, 'reports'), {
        patientUserId: patientId,
        patientName: values.patientName,
        selectedHospital: hospital.name,
        selectedDoctorId: doctor.doctorId,
        doctorName: doctor.name,
        appointmentDate: Timestamp.fromDate(values.appointmentDate),
        uploadTimestamp: serverTimestamp(),
        originalReportText: '',
        aiSummary: null,
        status: 'Pending',
      } as Omit<Report, 'id' | 'uploadTimestamp'> & {uploadTimestamp: any}); // Omit id, uploadTimestamp is special
      
      if(docRef) {
        setActiveReportId(docRef.id);
        toast({ title: 'Appointment Saved!', description: 'You can now upload your report.', className: "bg-green-100 border-green-300" });
      }

    } catch (error) {
      console.error('Error saving appointment: ', error);
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to save appointment.' });
    }
  };

  const onGenerateReport = async (values: z.infer<typeof reportSchema>) => {
    if (!activeReportId) return;
    setIsGenerating(true);
    try {
      // First, update Firestore with the raw text
      const reportRef = doc(firestore, 'reports', activeReportId);
      await updateDocumentNonBlocking(reportRef, {
        originalReportText: values.originalReportText,
      });

      // Then, call the AI flow
      const aiSummary = await generateStructuredReport({ originalReportText: values.originalReportText });

      // Finally, update with the AI summary and set status to Completed
      await updateDocumentNonBlocking(reportRef, {
        aiSummary,
        status: 'Completed',
      });
      toast({ title: 'Report Generated!', description: 'Your report has been analyzed and shared with your doctor.', className: "bg-green-100 border-green-300" });
      // Reset form for a new submission
      setActiveReportId(null);
      appointmentForm.reset({ patientName: MOCK_USERS.patient.name });
      reportForm.reset();

    } catch (error) {
      console.error('Error generating report: ', error);
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to generate AI summary. Please try again.' });
    } finally {
      setIsGenerating(false);
    }
  };
  
  const renderStepOne = () => (
    <Card>
    <CardHeader>
      <div className="flex items-center space-x-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">1</div>
        <CardTitle>Appointment Details</CardTitle>
      </div>
      <CardDescription>Enter your name and select your doctor and hospital.</CardDescription>
    </CardHeader>
    <CardContent>
      <Form {...appointmentForm}>
        <form onSubmit={appointmentForm.handleSubmit(onSaveAppointment)} className="space-y-6">
          <FormField control={appointmentForm.control} name="patientName" render={({ field }) => (
            <FormItem><FormLabel>Full Name</FormLabel><FormControl><Input placeholder="John Doe" {...field} /></FormControl><FormMessage /></FormItem>
          )} />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField control={appointmentForm.control} name="selectedHospital" render={({ field }) => (
              <FormItem><FormLabel>Hospital</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl><SelectTrigger><SelectValue placeholder="Select a hospital" /></SelectTrigger></FormControl>
                  <SelectContent>{hospitals?.map(h => <SelectItem key={h.id} value={h.id}>{h.name}</SelectItem>)}</SelectContent>
                </Select><FormMessage />
              </FormItem>
            )} />
            <FormField control={appointmentForm.control} name="selectedDoctorId" render={({ field }) => (
              <FormItem><FormLabel>Doctor</FormLabel>
                <Select onValueChange={field.onChange} value={field.value} disabled={!selectedHospitalId}>
                  <FormControl><SelectTrigger><SelectValue placeholder="Select a doctor" /></SelectTrigger></FormControl>
                  <SelectContent>{filteredDoctors.map(d => <SelectItem key={d.id} value={d.id}>{d.name} ({d.specialty})</SelectItem>)}</SelectContent>
                </Select><FormMessage />
              </FormItem>
            )} />
          </div>
          <FormField control={appointmentForm.control} name="appointmentDate" render={({ field }) => (
              <FormItem className="flex flex-col"><FormLabel>Appointment Date</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button variant={"outline"} className={cn("w-full pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                        {field.value ? (format(field.value, "PPP")) : (<span>Pick a date</span>)}
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar mode="single" selected={field.value} onSelect={field.onChange} disabled={(date) => date < new Date() || date < new Date("1900-01-01")} initialFocus />
                  </PopoverContent>
                </Popover><FormMessage />
              </FormItem>
            )} />
          <Button type="submit" className="w-full" disabled={appointmentForm.formState.isSubmitting}>
             {appointmentForm.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
             Save Appointment
          </Button>
        </form>
      </Form>
    </CardContent>
  </Card>
  );

  const renderStepTwo = () => (
    <>
      <div className="flex items-center p-4 mb-6 rounded-lg bg-green-50 border border-green-200 text-green-800">
        <CheckCircle2 className="h-6 w-6 mr-3" />
        <div>
            <h3 className="font-semibold">Step 1 Complete!</h3>
            <p className="text-sm">Appointment details saved. Now, please provide your report.</p>
        </div>
      </div>
      <Card>
        <CardHeader>
            <div className="flex items-center space-x-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">2</div>
                <CardTitle>Upload Report</CardTitle>
            </div>
            <CardDescription>Paste the text from your medical report below and our AI will do the rest.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...reportForm}>
            <form onSubmit={reportForm.handleSubmit(onGenerateReport)} className="space-y-6">
              <FormField control={reportForm.control} name="originalReportText" render={({ field }) => (
                <FormItem><FormLabel>Medical Report Text</FormLabel>
                  <FormControl><Textarea placeholder="Paste your full medical report text here..." {...field} rows={15} /></FormControl>
                  <FormDescription>Please ensure all personal identifiable information is as you want it.</FormDescription>
                  <FormMessage />
                </FormItem>
              )} />
              <Button type="submit" className="w-full" disabled={isGenerating}>
                {isGenerating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Analyzing and Generating...
                  </>
                ) : (
                    <>
                    <Bot className="mr-2 h-4 w-4" />
                    Generate & Share Report
                    </>
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </>
  );


  return (
    <div className="container mx-auto max-w-4xl p-4 sm:p-6 lg:p-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Patient Portal</h1>
        <p className="text-muted-foreground mt-2">Submit your medical reports for AI-powered summarization.</p>
      </div>
      <div className="space-y-8">
        {activeReportId ? renderStepTwo() : renderStepOne()}
      </div>
    </div>
  );
};

export default PatientDashboard;
