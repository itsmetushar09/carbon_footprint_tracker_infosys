package com.genspark.carbontracker.dto;

import com.genspark.carbontracker.entity.GoalStatus;

import java.math.BigDecimal;
import java.time.LocalDate;

public record GoalResponse(
        Long id,
        BigDecimal targetReductionPercent,
        BigDecimal baselineEmission,
        BigDecimal targetEmission,
        BigDecimal currentEmission,
        BigDecimal progressPercent,
        BigDecimal dailyReductionRequired,
        LocalDate startDate,
        LocalDate endDate,
        GoalStatus status
) {
}
