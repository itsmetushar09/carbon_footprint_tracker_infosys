package com.genspark.carbontracker.service;

import com.genspark.carbontracker.dto.ActivityLogRequest;
import com.genspark.carbontracker.entity.ActivityLog;
import com.genspark.carbontracker.entity.AppUser;
import com.genspark.carbontracker.exception.ApiException;
import com.genspark.carbontracker.repository.ActivityLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ActivityLogService {

    private final ActivityLogRepository activityLogRepository;
    private final EmissionCalculatorService emissionCalculatorService;
    private final BadgeService badgeService;

    public List<ActivityLog> getUserLogs(Long userId, LocalDate startDate, LocalDate endDate) {
        if (startDate != null && endDate != null) {
            return activityLogRepository.findByUserIdAndLogDateBetween(userId, startDate, endDate).stream()
                    .sorted((a, b) -> b.getLogDate().compareTo(a.getLogDate()))
                    .toList();
        }
        return activityLogRepository.findByUserIdOrderByLogDateDescCreatedAtDesc(userId);
    }

    public ActivityLog create(AppUser user, ActivityLogRequest request) {
        ActivityLog log = ActivityLog.builder()
                .user(user)
                .category(request.category())
                .activityType(request.activityType().trim().toLowerCase())
                .quantity(request.quantity())
                .unit(request.unit().trim().toLowerCase())
                .emissionKg(emissionCalculatorService.calculate(request.category(), request.activityType(), request.unit(), request.quantity()))
                .logDate(request.logDate())
                .notes(request.notes())
                .build();
        ActivityLog saved = activityLogRepository.save(log);
        badgeService.evaluateUserBadges(user);
        return saved;
    }

    public ActivityLog update(Long userId, Long id, ActivityLogRequest request) {
        ActivityLog log = activityLogRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ApiException("Activity log not found"));
        log.setCategory(request.category());
        log.setActivityType(request.activityType().trim().toLowerCase());
        log.setQuantity(request.quantity());
        log.setUnit(request.unit().trim().toLowerCase());
        log.setLogDate(request.logDate());
        log.setNotes(request.notes());
        log.setEmissionKg(emissionCalculatorService.calculate(request.category(), request.activityType(), request.unit(), request.quantity()));
        return activityLogRepository.save(log);
    }

    public void delete(Long userId, Long id) {
        ActivityLog log = activityLogRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ApiException("Activity log not found"));
        activityLogRepository.delete(log);
    }
}
