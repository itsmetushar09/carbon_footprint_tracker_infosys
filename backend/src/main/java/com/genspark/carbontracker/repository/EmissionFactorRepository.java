package com.genspark.carbontracker.repository;

import com.genspark.carbontracker.entity.ActivityCategory;
import com.genspark.carbontracker.entity.EmissionFactor;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface EmissionFactorRepository extends JpaRepository<EmissionFactor, Long> {
    Optional<EmissionFactor> findByCategoryAndActivityTypeIgnoreCaseAndUnitIgnoreCaseAndActiveTrue(
            ActivityCategory category, String activityType, String unit);
    List<EmissionFactor> findAllByOrderByCategoryAscActivityTypeAsc();
}
