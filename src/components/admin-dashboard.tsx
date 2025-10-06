'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { collection, doc, addDoc, updateDoc, deleteDoc, getDocs, query, where, writeBatch } from 'firebase/firestore';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';

import type { Hospital, Doctor, Report } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Form,
  FormControl,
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
import { Textarea } from '@/components/ui/textarea';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { PlusCircle, Edit, Trash2, Loader2, Hospital as HospitalIcon, Stethoscope, FileText, User } from 'lucide-react';
import { format } from 'date-fns';
import { addDocumentNonBlocking, deleteDocumentNonBlocking, setDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { MOCK_DOCTORS, MOCK_HOSPITALS, MOCK_USERS } from '@/lib/mock-data';
import PatientDashboard from './patient-dashboard';
import DoctorDashboard from './doctor-dashboard';

const hospitalSchema = z.object({
  name: z.string().min(1, 'Hospital name is required'),
  address: z.string().min(1, 'Address is required'),
});

const doctorSchema = z.object({
  name: z.string().min(1, 'Doctor name is required'),
  specialty: z.string().min(1, 'Specialty is required'),
  bio: z.string().optional(),
  hospitalId: z.string().min(1, 'Hospital is required'),
});

const AdminDashboard = () => {
  const firestore = useFirestore();

  const hospitalsQuery = useMemoFirebase(() => collection(firestore, 'hospitals'), [firestore]);
  const { data: hospitals, isLoading: hospitalsLoading } = useCollection<Hospital>(hospitalsQuery);

  const doctorsQuery = useMemoFirebase(() => collection(firestore, 'doctors'), [firestore]);
  const { data: doctors, isLoading: doctorsLoading } = useCollection<Doctor>(doctorsQuery);

  const reportsQuery = useMemoFirebase(() => collection(firestore, 'reports'), [firestore]);
  const { data: reports, isLoading: reportsLoading } = useCollection<Report>(reportsQuery);

  const [activeDoctors, setActiveDoctors] = useState<Doctor[]>([]);

  useEffect(() => {
    const seedData = async () => {
        if (!firestore) return;
        
        const hospitalsCol = collection(firestore, 'hospitals');
        const hospitalsSnapshot = await getDocs(hospitalsCol);
        if (hospitalsSnapshot.empty) {
            const batch = writeBatch(firestore);
            MOCK_HOSPITALS.forEach(hospital => {
                const docRef = doc(hospitalsCol, hospital.id);
                batch.set(docRef, hospital);
            });
            await batch.commit();
        }

        const doctorsCol = collection(firestore, 'doctors');
        const doctorsSnapshot = await getDocs(doctorsCol);
         if (doctorsSnapshot.empty) {
            const batch = writeBatch(firestore);
            MOCK_DOCTORS.forEach(doctor => {
                const docRef = doc(doctorsCol, doctor.id);
                batch.set(docRef, doctor);
            });
            await batch.commit();
        }
    };
    seedData();
  }, [firestore]);
  
  useEffect(() => {
      if (doctors) {
          setActiveDoctors(doctors);
      }
  }, [doctors]);


  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8">
      <h1 className="text-3xl font-bold tracking-tight mb-6">Manager Dashboard</h1>
      <Tabs defaultValue="hospitals">
        <TabsList className="grid w-full grid-cols-1 sm:grid-cols-4 mb-6">
          <TabsTrigger value="hospitals"><HospitalIcon className="mr-2 h-4 w-4" />Hospitals</TabsTrigger>
          <TabsTrigger value="doctors"><Stethoscope className="mr-2 h-4 w-4" />Doctors</TabsTrigger>
          <TabsTrigger value="patient-view"><User className="mr-2 h-4 w-4" />Patient View</TabsTrigger>
          {activeDoctors.length > 0 && <TabsTrigger value="doctor-view"><Stethoscope className="mr-2 h-4 w-4" />Doctor View</TabsTrigger>}
        </TabsList>
        <TabsContent value="hospitals">
          <HospitalManagement hospitals={hospitals || []} loading={hospitalsLoading} />
        </TabsContent>
        <TabsContent value="doctors">
          <DoctorManagement doctors={doctors || []} setDoctors={setActiveDoctors} hospitals={hospitals || []} loading={doctorsLoading} />
        </TabsContent>
        <TabsContent value="patient-view">
            <PatientDashboard patientId={MOCK_USERS.patient.uid} />
        </TabsContent>
        <TabsContent value="doctor-view">
           {activeDoctors.length > 0 && <DoctorDashboard doctorId={activeDoctors[0].doctorId} />}
        </TabsContent>
      </Tabs>
    </div>
  );
};

// Hospital Management Component
const HospitalManagement = ({ hospitals, loading }: { hospitals: Hospital[]; loading: boolean }) => {
  const [isFormOpen, setFormOpen] = useState(false);
  const [isAlertOpen, setAlertOpen] = useState(false);
  const [selectedHospital, setSelectedHospital] = useState<Hospital | null>(null);
  const { toast } = useToast();
  const firestore = useFirestore();

  const form = useForm<z.infer<typeof hospitalSchema>>({
    resolver: zodResolver(hospitalSchema),
    defaultValues: { name: '', address: '' },
  });

  const handleOpenForm = (hospital: Hospital | null) => {
    setSelectedHospital(hospital);
    form.reset(hospital ? { name: hospital.name, address: hospital.address } : { name: '', address: '' });
    setFormOpen(true);
  };

  const handleOpenAlert = (hospital: Hospital) => {
    setSelectedHospital(hospital);
    setAlertOpen(true);
  }

  const onSubmit = async (values: z.infer<typeof hospitalSchema>) => {
    try {
      if (selectedHospital) {
        const hospitalRef = doc(firestore, 'hospitals', selectedHospital.id);
        const batch = writeBatch(firestore);
        batch.update(hospitalRef, values);

        if (selectedHospital.name !== values.name) {
            const doctorsQuery = query(collection(firestore, 'doctors'), where('hospitalId', '==', selectedHospital.id));
            const doctorsSnapshot = await getDocs(doctorsQuery);
            doctorsSnapshot.forEach(doctorDoc => {
                const doctorRef = doc(firestore, 'doctors', doctorDoc.id);
                batch.update(doctorRef, { hospitalName: values.name });
            });
        }
        await batch.commit();
        toast({ title: 'Success', description: 'Hospital updated successfully.' });
      } else {
        addDocumentNonBlocking(collection(firestore, 'hospitals'), values);
        toast({ title: 'Success', description: 'Hospital added successfully.' });
      }
      setFormOpen(false);
    } catch (error) {
      console.error('Error saving hospital: ', error);
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to save hospital.' });
    }
  };

  const handleDelete = () => {
    if (!selectedHospital) return;
    deleteDocumentNonBlocking(doc(firestore, 'hospitals', selectedHospital.id));
    toast({ title: 'Success', description: 'Hospital deleted successfully.' });
    setAlertOpen(false);
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Manage Hospitals</CardTitle>
        <Button onClick={() => handleOpenForm(null)}><PlusCircle className="mr-2 h-4 w-4" />Add Hospital</Button>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Address</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={3} className="text-center"><Loader2 className="animate-spin inline-block" /></TableCell></TableRow>
            ) : hospitals.length === 0 ? (
                <TableRow><TableCell colSpan={3} className="text-center">No hospitals found.</TableCell></TableRow>
            ) : (
              hospitals.map((hospital) => (
                <TableRow key={hospital.id}>
                  <TableCell className="font-medium">{hospital.name}</TableCell>
                  <TableCell>{hospital.address}</TableCell>
                  <TableCell className="text-right space-x-2">
                    <Button variant="ghost" size="icon" onClick={() => handleOpenForm(hospital)}><Edit className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => handleOpenAlert(hospital)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        <Dialog open={isFormOpen} onOpenChange={setFormOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{selectedHospital ? 'Edit' : 'Add'} Hospital</DialogTitle>
              <DialogDescription>Fill in the details for the hospital.</DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Hospital Name</FormLabel>
                    <FormControl><Input {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="address" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Address</FormLabel>
                    <FormControl><Input {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>Cancel</Button>
                  <Button type="submit" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Save
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>

        <AlertDialog open={isAlertOpen} onOpenChange={setAlertOpen}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete the hospital.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>

      </CardContent>
    </Card>
  );
};

// Doctor Management Component
const DoctorManagement = ({ doctors, setDoctors, hospitals, loading }: { doctors: Doctor[]; setDoctors: (doctors: Doctor[]) => void; hospitals: Hospital[]; loading: boolean }) => {
    const [isFormOpen, setFormOpen] = useState(false);
    const [isAlertOpen, setAlertOpen] = useState(false);
    const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
    const { toast } = useToast();
    const firestore = useFirestore();
  
    const form = useForm<z.infer<typeof doctorSchema>>({
      resolver: zodResolver(doctorSchema),
      defaultValues: { name: '', specialty: '', bio: '', hospitalId: '' },
    });
  
    const handleOpenForm = (doctor: Doctor | null) => {
      setSelectedDoctor(doctor);
      form.reset(doctor ? { name: doctor.name, specialty: doctor.specialty, bio: doctor.bio, hospitalId: doctor.hospitalId } : { name: '', specialty: '', bio: '', hospitalId: '' });
      setFormOpen(true);
    };
  
    const handleOpenAlert = (doctor: Doctor) => {
        setSelectedDoctor(doctor);
        setAlertOpen(true);
    };

    const onSubmit = async (values: z.infer<typeof doctorSchema>) => {
      const hospital = hospitals.find(h => h.id === values.hospitalId);
      if (!hospital) {
        toast({ variant: 'destructive', title: 'Error', description: 'Selected hospital not found.' });
        return;
      }
      const doctorId = selectedDoctor?.doctorId || `doc-${Date.now()}`;
      const doctorData = { ...values, hospitalName: hospital.name, doctorId };

      try {
        if (selectedDoctor) {
          await updateDoc(doc(firestore, 'doctors', selectedDoctor.id), doctorData);
          setDoctors(doctors.map(d => d.id === selectedDoctor.id ? {...d, ...doctorData} : d));
          toast({ title: 'Success', description: 'Doctor updated successfully.' });
        } else {
          const docRef = await addDoc(collection(firestore, 'doctors'), doctorData);
          setDoctors([...doctors, {id: docRef.id, ...doctorData}]);
          toast({ title: 'Success', description: 'Doctor added successfully.' });
        }
        setFormOpen(false);
      } catch (error) {
        console.error('Error saving doctor: ', error);
        toast({ variant: 'destructive', title: 'Error', description: 'Failed to save doctor.' });
      }
    };
  
    const handleDelete = async () => {
        if (!selectedDoctor) return;
        await deleteDoc(doc(firestore, 'doctors', selectedDoctor.id));
        setDoctors(doctors.filter(d => d.id !== selectedDoctor.id));
        toast({ title: 'Success', description: 'Doctor deleted successfully.' });
        setAlertOpen(false);
    };
  
    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Manage Doctors</CardTitle>
          <Button onClick={() => handleOpenForm(null)}><PlusCircle className="mr-2 h-4 w-4" />Add Doctor</Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Specialty</TableHead>
                <TableHead>Hospital</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
                {loading ? (
                    <TableRow><TableCell colSpan={4} className="text-center"><Loader2 className="animate-spin inline-block" /></TableCell></TableRow>
                ) : doctors.length === 0 ? (
                    <TableRow><TableCell colSpan={4} className="text-center">No doctors found.</TableCell></TableRow>
                ) : (
                    doctors.map((doctor) => (
                        <TableRow key={doctor.id}>
                        <TableCell className="font-medium">{doctor.name}</TableCell>
                        <TableCell>{doctor.specialty}</TableCell>
                        <TableCell>{doctor.hospitalName}</TableCell>
                        <TableCell className="text-right space-x-2">
                            <Button variant="ghost" size="icon" onClick={() => handleOpenForm(doctor)}><Edit className="h-4 w-4" /></Button>
                            <Button variant="ghost" size="icon" onClick={() => handleOpenAlert(doctor)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                        </TableCell>
                        </TableRow>
                    ))
                )}
            </TableBody>
          </Table>
  
          <Dialog open={isFormOpen} onOpenChange={setFormOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{selectedDoctor ? 'Edit' : 'Add'} Doctor</DialogTitle>
                <DialogDescription>Fill in the details for the doctor.</DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField control={form.control} name="name" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Doctor Name</FormLabel>
                      <FormControl><Input {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="specialty" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Specialty</FormLabel>
                      <FormControl><Input {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                   <FormField control={form.control} name="bio" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Bio</FormLabel>
                      <FormControl><Textarea {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="hospitalId" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Hospital</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a hospital" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {hospitals.map(h => <SelectItem key={h.id} value={h.id}>{h.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>Cancel</Button>
                    <Button type="submit" disabled={form.formState.isSubmitting}>
                        {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Save
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>

          <AlertDialog open={isAlertOpen} onOpenChange={setAlertOpen}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete the doctor's profile.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
        </CardContent>
      </Card>
    );
  };


export default AdminDashboard;
