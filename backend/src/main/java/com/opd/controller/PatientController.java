package com.opd.controller;

import com.opd.model.Patient;
import com.opd.repository.PatientRepository;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/patients")
public class PatientController {

    private final PatientRepository patientRepository;

    public PatientController(PatientRepository patientRepository) {
        this.patientRepository = patientRepository;
    }

    @GetMapping
    public List<Patient> listPatients(@RequestParam(required = false) String q) {
        if (q != null && !q.trim().isEmpty()) {
            String term = q.trim();
            return patientRepository.findByNameContainingIgnoreCaseOrPhoneContainingIgnoreCaseOrderByIdDesc(
                    term,
                    term
            );
        }
        return patientRepository.findAllByOrderByIdDesc();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Patient createPatient(@Valid @RequestBody Patient patient) {
        patient.setId(null);
        patient.setName(patient.getName().trim());
        patient.setGender(patient.getGender().trim());
        patient.setPhone(patient.getPhone().trim());
        return patientRepository.save(patient);
    }
}
