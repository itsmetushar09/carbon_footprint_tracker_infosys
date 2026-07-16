package com.genspark.carbontracker.service;

import com.genspark.carbontracker.entity.ActivityCategory;
import com.genspark.carbontracker.entity.EmissionFactor;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Service
@RequiredArgsConstructor
public class EmissionCalculatorService {

    private final EmissionFactorService emissionFactorService;

    public BigDecimal calculate(ActivityCategory category, String activityType, String unit, BigDecimal quantity) {
        EmissionFactor factor = emissionFactorService.findFactor(category, activityType, unit);
        return factor.getFactor().multiply(quantity).setScale(4, RoundingMode.HALF_UP);
    }
}
