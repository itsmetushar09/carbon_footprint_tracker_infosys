package com.genspark.carbontracker.repository;

import com.genspark.carbontracker.entity.ReductionGoal;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ReductionGoalRepository extends JpaRepository<ReductionGoal, Long> {
    List<ReductionGoal> findByUserIdOrderByEndDateDesc(Long userId);
    Optional<ReductionGoal> findByIdAndUserId(Long id, Long userId);
}
