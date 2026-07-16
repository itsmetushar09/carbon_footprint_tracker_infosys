package com.genspark.carbontracker.service;

import com.genspark.carbontracker.dto.EmissionFactorRequest;
import com.genspark.carbontracker.entity.ActivityCategory;
import com.genspark.carbontracker.entity.EmissionFactor;
import com.genspark.carbontracker.exception.ApiException;
import com.genspark.carbontracker.repository.EmissionFactorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class EmissionFactorService {

    private final EmissionFactorRepository emissionFactorRepository;

    public List<EmissionFactor> findAll() {
        return emissionFactorRepository.findAllByOrderByCategoryAscActivityTypeAsc();
    }

    public EmissionFactor create(EmissionFactorRequest request) {
        EmissionFactor factor = EmissionFactor.builder()
                .category(request.category())
                .activityType(request.activityType().trim().toLowerCase())
                .unit(request.unit().trim().toLowerCase())
                .factor(request.factor())
                .description(request.description())
                .active(request.active() == null ? Boolean.TRUE : request.active())
                .build();
        return emissionFactorRepository.save(factor);
    }

    public EmissionFactor update(Long id, EmissionFactorRequest request) {
        EmissionFactor factor = emissionFactorRepository.findById(id)
                .orElseThrow(() -> new ApiException("Emission factor not found"));
        factor.setCategory(request.category());
        factor.setActivityType(request.activityType().trim().toLowerCase());
        factor.setUnit(request.unit().trim().toLowerCase());
        factor.setFactor(request.factor());
        factor.setDescription(request.description());
        factor.setActive(request.active() == null ? Boolean.TRUE : request.active());
        return emissionFactorRepository.save(factor);
    }

    public void delete(Long id) {
        emissionFactorRepository.deleteById(id);
    }

    public EmissionFactor findFactor(ActivityCategory category, String activityType, String unit) {
        return emissionFactorRepository
                .findByCategoryAndActivityTypeIgnoreCaseAndUnitIgnoreCaseAndActiveTrue(
                        category,
                        activityType.trim().toLowerCase(),
                        unit.trim().toLowerCase())
                .orElseThrow(() -> new ApiException("No emission factor configured for this activity type and unit"));
    }
}
