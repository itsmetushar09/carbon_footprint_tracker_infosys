package com.genspark.carbontracker.dto;

import com.genspark.carbontracker.entity.ActivityCategory;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record EmissionFactorRequest(
        @NotNull ActivityCategory category,
        @NotBlank String activityType,
        @NotBlank String unit,
        @NotNull @DecimalMin(value = "0.0", inclusive = false, message = "factor must be greater than 0") BigDecimal factor,
        String description,
        Boolean active
) {
}
