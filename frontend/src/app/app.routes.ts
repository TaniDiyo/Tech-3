import { Routes } from '@angular/router';
import { PatientsComponent } from './components/patients/patients.component';
import { AppointmentsComponent } from './components/appointments/appointments.component';
import { ConsultationsComponent } from './components/consultations/consultations.component';

export const routes: Routes = [
  { path: '', redirectTo: 'patients', pathMatch: 'full' },
  { path: 'patients', component: PatientsComponent },
  { path: 'appointments', component: AppointmentsComponent },
  { path: 'consultations', component: ConsultationsComponent },
  { path: '**', redirectTo: 'patients' }
];
