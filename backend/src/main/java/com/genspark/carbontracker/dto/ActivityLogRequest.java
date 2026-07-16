package com.genspark.carbontracker.dto;

import com.genspark.carbontracker.entity.ActivityCategory;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;

public record ActivityLogRequest(
        @NotNull ActivityCategory category,
        @NotBlank String activityType,
        @NotNull @DecimalMin(value = "0.0", inclusive = false, message = "quantity must be greater than 0") BigDecimal quantity,
        @NotBlank String unit,
        LocalDate logDate,
        String notes
) {
}
