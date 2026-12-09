import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Appointment, Consultation, Patient } from '../../models/opd.models';
import { OpdService } from '../../services/opd.service';

@Component({
  selector: 'app-consultations',
  imports: [CommonModule, FormsModule],
  templateUrl: './consultations.component.html'
})
export class ConsultationsComponent implements OnInit {
  appointments: Appointment[] = [];
  patients: Patient[] = [];
  completedConsultations: Consultation[] = [];

  selectedAppointmentId: number | null = null;
  selectedAppointment: Appointment | null = null;
  historyPatientId: number | null = null;

  bloodPressure = '';
  temperature = '';
  notes = '';
  completed = true;

  saving = false;
  loadingHistory = false;
  successMessage = '';
  errorMessage = '';

  constructor(
    private readonly opdService: OpdService,
    private readonly route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      const apptId = params.get('appointmentId');
      const patientId = params.get('patientId');

      if (apptId) {
        this.selectedAppointmentId = Number(apptId);
      }
      if (patientId) {
        this.historyPatientId = Number(patientId);
        this.loadCompletedConsultations();
      }

      if (this.appointments.length > 0 && this.selectedAppointmentId) {
        this.onAppointmentChange();
      }
    });

    this.loadAppointments();
    this.loadPatients();
  }

  loadAppointments(): void {
    this.opdService.getAllAppointments().subscribe({
      next: (data) => {
        this.appointments = data;
        if (this.selectedAppointmentId) {
          this.onAppointmentChange();
        }
      },
      error: () => {
        this.errorMessage = 'Failed to load appointments.';
      }
    });
  }

  loadPatients(): void {
    this.opdService.getPatients().subscribe({
      next: (data) => {
        this.patients = data;
      },
      error: () => {
        this.errorMessage = 'Failed to load patients.';
      }
    });
  }

  onAppointmentChange(): void {
    this.successMessage = '';
    this.errorMessage = '';

    const id = this.selectedAppointmentId ? Number(this.selectedAppointmentId) : null;
    this.selectedAppointment = this.appointments.find((a) => a.id === id) || null;

    if (!this.selectedAppointment) {
      this.resetFormFields();
      return;
    }

    if (this.selectedAppointment.patient.id) {
      this.historyPatientId = this.selectedAppointment.patient.id;
      this.loadCompletedConsultations();
    }

    this.opdService.getConsultationByAppointment(this.selectedAppointment.id).subscribe({
      next: (existing) => {
        if (existing) {
          this.bloodPressure = existing.bloodPressure;
          this.temperature = existing.pulse;
          this.notes = existing.notes;
          this.completed = existing.completed;
        } else {
          this.resetFormFields();
        }
      },
      error: () => {
        this.resetFormFields();
      }
    });
  }

  saveConsultation(): void {
    this.successMessage = '';
    this.errorMessage = '';

    if (
      !this.selectedAppointmentId ||
      !this.bloodPressure.trim() ||
      !this.temperature.trim() ||
      !this.notes.trim()
    ) {
      this.errorMessage = 'Please select an appointment and enter vitals and short notes.';
      return;
    }

    this.saving = true;
    this.opdService
      .saveConsultation(Number(this.selectedAppointmentId), {
        bloodPressure: this.bloodPressure.trim(),
        pulse: this.temperature.trim(),
        notes: this.notes.trim()
      })
      .subscribe({
        next: (saved) => {
          this.successMessage = saved.completed
            ? 'Consultation saved and marked as complete.'
            : 'Consultation draft saved.';
          this.saving = false;
          this.loadAppointments();
          if (saved.appointment.patient.id) {
            this.historyPatientId = saved.appointment.patient.id;
            this.loadCompletedConsultations();
          }
        },
        error: (err) => {
          this.errorMessage = err?.error?.message || 'Failed to save consultation.';
          this.saving = false;
        }
      });
  }

  loadCompletedConsultations(): void {
    if (!this.historyPatientId) {
      this.completedConsultations = [];
      return;
    }

    this.loadingHistory = true;
    this.opdService.getCompletedConsultationsByPatient(Number(this.historyPatientId)).subscribe({
      next: (data) => {
        this.completedConsultations = data;
        this.loadingHistory = false;
      },
      error: () => {
        this.errorMessage = 'Failed to load completed consultations.';
        this.loadingHistory = false;
      }
    });
  }

  private resetFormFields(): void {
    this.bloodPressure = '';
    this.temperature = '';
    this.notes = '';
    this.completed = true;
  }
}
