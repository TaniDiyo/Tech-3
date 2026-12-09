import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Appointment,
  AppointmentRequest,
  Consultation,
  ConsultationRequest,
  Patient
} from '../models/opd.models';

@Injectable({
  providedIn: 'root'
})
export class OpdService {
  private readonly baseUrl = 'http://localhost:8080/api';

  constructor(private readonly http: HttpClient) {}

  getPatients(query?: string): Observable<Patient[]> {
    let params = new HttpParams();
    if (query && query.trim()) {
      params = params.set('q', query.trim());
    }
    return this.http.get<Patient[]>(`${this.baseUrl}/patients`, { params });
  }

  createPatient(patient: Patient): Observable<Patient> {
    return this.http.post<Patient>(`${this.baseUrl}/patients`, patient);
  }

  getTodayAppointments(): Observable<Appointment[]> {
    return this.http.get<Appointment[]>(`${this.baseUrl}/appointments/today`);
  }

  getAllAppointments(): Observable<Appointment[]> {
    return this.http.get<Appointment[]>(`${this.baseUrl}/appointments`);
  }

  bookAppointment(request: AppointmentRequest): Observable<Appointment> {
    return this.http.post<Appointment>(`${this.baseUrl}/appointments`, request);
  }

  getConsultationByAppointment(appointmentId: number): Observable<Consultation | null> {
    return this.http.get<Consultation | null>(
      `${this.baseUrl}/appointments/${appointmentId}/consultation`
    );
  }

  getCompletedConsultationsByPatient(patientId: number): Observable<Consultation[]> {
    return this.http.get<Consultation[]>(
      `${this.baseUrl}/consultations/patients/${patientId}`
    );
  }

  saveConsultation(appointmentId: number, request: ConsultationRequest): Observable<Consultation> {
    return this.http.post<Consultation>(
      `${this.baseUrl}/consultations/appointments/${appointmentId}`,
      request
    );
  }
}
