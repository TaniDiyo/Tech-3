package com.opd.controller;

import com.opd.dto.ConsultationRequest;
import com.opd.model.Appointment;
import com.opd.model.Consultation;
import com.opd.repository.AppointmentRepository;
import com.opd.repository.ConsultationRepository;
import jakarta.validation.Valid;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/consultations")
public class ConsultationController {

    private final ConsultationRepository consultationRepository;
    private final AppointmentRepository appointmentRepository;

    public ConsultationController(
            ConsultationRepository consultationRepository,
            AppointmentRepository appointmentRepository
    ) {
        this.consultationRepository = consultationRepository;
        this.appointmentRepository = appointmentRepository;
    }

    @GetMapping("/appointment/{appointmentId}")
    public ResponseEntity<Consultation> getByAppointment(@PathVariable Long appointmentId) {
        return consultationRepository.findByAppointmentId(appointmentId)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.noContent().build());
    }

    @GetMapping("/patient/{patientId}")
    public List<Consultation> getCompletedByPatient(@PathVariable Long patientId) {
        return consultationRepository.findByAppointmentPatientIdAndCompletedTrueOrderByCompletedAtDesc(patientId);
    }

    @PostMapping
    @Transactional
    public Consultation saveConsultation(@Valid @RequestBody ConsultationRequest request) {
        Appointment appointment = appointmentRepository.findById(request.appointmentId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Appointment not found"));

        Consultation consultation = consultationRepository.findByAppointmentId(appointment.getId())
                .orElseGet(Consultation::new);

        consultation.setAppointment(appointment);
        consultation.setBloodPressure(request.bloodPressure().trim());
        consultation.setTemperature(request.temperature().trim());
        consultation.setNotes(request.notes().trim());
        consultation.setCompleted(request.completed());

        if (request.completed()) {
            if (consultation.getCompletedAt() == null) {
                consultation.setCompletedAt(LocalDateTime.now());
            }
            appointment.setStatus("COMPLETED");
        } else {
            consultation.setCompletedAt(null);
            appointment.setStatus("BOOKED");
        }

        appointmentRepository.save(appointment);
        return consultationRepository.save(consultation);
    }
}
