# **App Name**: SmartReport

## Core Features:

- Patient Dashboard: Allows patients to input their information, select a doctor/hospital, and upload their report text to the system.
- Doctor Dashboard: Displays a list of patients who have selected the doctor and provides a detailed view of the AI-generated reports.
- Admin Dashboard: Enables administrators to manage hospitals and doctors, and view all reports in the system.
- AI-Powered Report Summarization: Utilizes the Gemini API to analyze raw medical report text and extract key information into a structured JSON format, providing a concise summary, test results table, and previous reports table. This acts as a tool for helping medical personnel.
- Data Storage: Uses Google Firestore for persistent data storage.
- Role-based Routing: Routes users to the appropriate dashboard based on their role (Patient, Doctor, or Admin).
- Appointment Scheduling: The Patient has the option to schedule/request appointments using a calendar with an email confirmation feature to coordinate with hospitals/clinics based on available doctor schedules.

## Style Guidelines:

- Primary color: Light blue (#ADD8E6) for a professional and calm feel.
- Background color: Very light gray (#F0F0F0), nearly white, to provide a clean and uncluttered background.
- Accent color: Muted green (#8FBC8F) to highlight important actions and elements, ensuring sufficient contrast without being jarring.
- Body and headline font: 'Inter', a grotesque-style sans-serif with a modern look. This font works equally well for headlines and body text.
- Use simple, clean, and easily recognizable icons to represent different functionalities and data points.
- Mobile-first, responsive layout with a clean and professional theme, suitable for healthcare applications.
- Subtle loading animations and transitions to improve user experience without being distracting.