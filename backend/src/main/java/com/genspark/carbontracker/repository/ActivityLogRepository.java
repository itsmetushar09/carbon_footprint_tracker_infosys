package com.genspark.carbontracker.repository;

import com.genspark.carbontracker.entity.ActivityLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface ActivityLogRepository extends JpaRepository<ActivityLog, Long> {
    List<ActivityLog> findByUserIdOrderByLogDateDescCreatedAtDesc(Long userId);
    Optional<ActivityLog> findByIdAndUserId(Long id, Long userId);
    List<ActivityLog> findByUserIdAndLogDateBetween(Long userId, LocalDate start, LocalDate end);
    List<ActivityLog> findByLogDateBetween(LocalDate start, LocalDate end);
    List<ActivityLog> findByUserId(Long userId);
}
