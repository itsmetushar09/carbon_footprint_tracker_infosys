package com.genspark.carbontracker.service;

import com.genspark.carbontracker.entity.ActivityCategory;
import com.genspark.carbontracker.entity.EmissionFactor;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class EmissionCalculatorServiceTest {

    @Mock
    private EmissionFactorService emissionFactorService;

    private EmissionCalculatorService emissionCalculatorService;

    @BeforeEach
    void setUp() {
        emissionCalculatorService = new EmissionCalculatorService(emissionFactorService);
    }

    @Test
    void shouldCalculateEmissionForTransport() {
        when(emissionFactorService.findFactor(ActivityCategory.TRANSPORT, "car_km", "km"))
                .thenReturn(EmissionFactor.builder().factor(new BigDecimal("0.1920")).build());

        BigDecimal result = emissionCalculatorService.calculate(ActivityCategory.TRANSPORT, "car_km", "km", new BigDecimal("10"));
        assertEquals(new BigDecimal("1.9200"), result);
    }

    @Test
    void shouldReturnZeroWhenQuantityIsZero() {
        when(emissionFactorService.findFactor(ActivityCategory.ELECTRICITY, "grid", "kwh"))
                .thenReturn(EmissionFactor.builder().factor(new BigDecimal("0.4750")).build());

        BigDecimal result = emissionCalculatorService.calculate(ActivityCategory.ELECTRICITY, "grid", "kwh", BigDecimal.ZERO);
        assertEquals(new BigDecimal("0.0000"), result);
    }
}
