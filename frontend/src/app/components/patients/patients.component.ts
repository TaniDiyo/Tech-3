import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Patient } from '../../models/opd.models';
import { OpdService } from '../../services/opd.service';

@Component({
  selector: 'app-patients',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './patients.component.html'
})
export class PatientsComponent implements OnInit {
  patients: Patient[] = [];
  searchQuery = '';
  loading = false;
  saving = false;
  successMessage = '';
  errorMessage = '';

  newPatient: Patient = {
    name: '',
    gender: 'Male',
    age: null,
    phone: ''
  };

  constructor(private readonly opdService: OpdService) {}

  ngOnInit(): void {
    this.loadPatients();
  }

  loadPatients(): void {
    this.loading = true;
    this.errorMessage = '';
    this.opdService.getPatients(this.searchQuery).subscribe({
      next: (data) => {
        this.patients = data;
        this.loading = false;
      },
      error: (err) => {
        this.errorMessage = err?.error?.message || 'Failed to load patients.';
        this.loading = false;
      }
    });
  }

  onSearch(): void {
    this.loadPatients();
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.loadPatients();
  }

  registerPatient(): void {
    this.successMessage = '';
    this.errorMessage = '';

    if (
      !this.newPatient.name.trim() ||
      !this.newPatient.gender.trim() ||
      this.newPatient.age === null ||
      !this.newPatient.phone.trim()
    ) {
      this.errorMessage = 'Please fill in all patient fields.';
      return;
    }

    this.saving = true;
    this.opdService.createPatient(this.newPatient).subscribe({
      next: (saved) => {
        this.successMessage = `Patient "${saved.name}" registered (ID: ${saved.id}).`;
        this.newPatient = { name: '', gender: 'Male', age: null, phone: '' };
        this.saving = false;
        this.loadPatients();
      },
      error: (err) => {
        this.errorMessage = err?.error?.message || 'Failed to register patient.';
        this.saving = false;
      }
    });
  }
}
