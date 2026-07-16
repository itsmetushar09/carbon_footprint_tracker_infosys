package com.genspark.carbontracker.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;

public record GoalRequest(
        @NotNull @DecimalMin(value = "1.0") @DecimalMax(value = "100.0") BigDecimal targetReductionPercent,
        @NotNull LocalDate startDate,
        @NotNull LocalDate endDate
) {
}
