package com.opd.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ConsultationRequest(
        @NotNull(message = "Appointment is required") Long appointmentId,
        @NotBlank(message = "Blood pressure is required") String bloodPressure,
        @NotBlank(message = "Temperature is required") String temperature,
        @NotBlank(message = "Consultation notes are required") String notes,
        boolean completed
) {
}
