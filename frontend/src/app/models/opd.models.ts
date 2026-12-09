export interface Patient {
  id?: number;
  name: string;
  gender: string;
  age: number | null;
  phone: string;
  createdAt?: string;
}

export interface Appointment {
  id: number;
  patient: Patient;
  appointmentTime: string;
  doctor: string;
}

export interface AppointmentRequest {
  patientId: number;
  doctor: string;
  appointmentTime: string;
}

export interface Consultation {
  id: number;
  appointment: Appointment;
  bloodPressure: string;
  pulse: string;
  notes: string;
  completed: boolean;
  completedAt: string | null;
}

export interface ConsultationRequest {
  bloodPressure: string;
  pulse: string;
  notes: string;
}
