import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Appointment, Patient } from '../../models/opd.models';
import { OpdService } from '../../services/opd.service';

@Component({
  selector: 'app-appointments',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './appointments.component.html'
})
export class AppointmentsComponent implements OnInit {
  patients: Patient[] = [];
  appointments: Appointment[] = [];
  showAll = false;
  loading = false;
  saving = false;
  successMessage = '';
  errorMessage = '';

  selectedPatientId: number | null = null;
  doctorName = '';
  appointmentTime = '';

  constructor(
    private readonly opdService: OpdService,
    private readonly route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.appointmentTime = this.getDefaultDateTimeLocal();

    this.route.queryParamMap.subscribe((params) => {
      const pid = params.get('patientId');
      if (pid) {
        this.selectedPatientId = Number(pid);
      }
    });

    this.loadPatients();
    this.loadAppointments();
  }

  loadPatients(): void {
    this.opdService.getPatients().subscribe({
      next: (data) => {
        this.patients = data;
      },
      error: () => {
        this.errorMessage = 'Failed to load patients for booking.';
      }
    });
  }

  loadAppointments(): void {
    this.loading = true;
    const request$ = this.showAll
      ? this.opdService.getAllAppointments()
      : this.opdService.getTodayAppointments();

    request$.subscribe({
      next: (data) => {
        this.appointments = data;
        this.loading = false;
      },
      error: (err) => {
        this.errorMessage = err?.error?.message || 'Failed to load appointments.';
        this.loading = false;
      }
    });
  }

  toggleView(showAll: boolean): void {
    this.showAll = showAll;
    this.loadAppointments();
  }

  bookAppointment(): void {
    this.successMessage = '';
    this.errorMessage = '';

    if (!this.selectedPatientId || !this.doctorName.trim() || !this.appointmentTime) {
      this.errorMessage = 'Please select a patient, enter a doctor name, and pick date/time.';
      return;
    }

    this.saving = true;
    this.opdService
      .bookAppointment({
        patientId: Number(this.selectedPatientId),
        doctor: this.doctorName.trim(),
        appointmentTime: this.appointmentTime
      })
      .subscribe({
        next: (booked) => {
          this.successMessage = `Appointment booked for ${booked.patient.name} with ${booked.doctor}.`;
          this.doctorName = '';
          this.appointmentTime = this.getDefaultDateTimeLocal();
          this.saving = false;
          this.loadAppointments();
        },
        error: (err) => {
          this.errorMessage = err?.error?.message || 'Failed to book appointment.';
          this.saving = false;
        }
      });
  }

  private getDefaultDateTimeLocal(): string {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
  }
}
