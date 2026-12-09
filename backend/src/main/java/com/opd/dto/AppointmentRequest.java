package com.opd.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;

public record AppointmentRequest(
        @NotNull(message = "Patient is required") Long patientId,
        @NotBlank(message = "Doctor name is required") String doctorName,
        @NotNull(message = "Appointment date and time is required") LocalDateTime appointmentTime
) {
}
