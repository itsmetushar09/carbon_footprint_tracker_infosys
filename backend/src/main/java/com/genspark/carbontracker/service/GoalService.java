package com.genspark.carbontracker.service;

import com.genspark.carbontracker.dto.GoalRequest;
import com.genspark.carbontracker.dto.GoalResponse;
import com.genspark.carbontracker.entity.AppUser;
import com.genspark.carbontracker.entity.GoalStatus;
import com.genspark.carbontracker.entity.ReductionGoal;
import com.genspark.carbontracker.exception.ApiException;
import com.genspark.carbontracker.repository.ActivityLogRepository;
import com.genspark.carbontracker.repository.ReductionGoalRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
@RequiredArgsConstructor
public class GoalService {

    private final ReductionGoalRepository goalRepository;
    private final ActivityLogRepository activityLogRepository;
    private final BadgeService badgeService;

    public List<GoalResponse> getGoals(Long userId) {
        return goalRepository.findByUserIdOrderByEndDateDesc(userId).stream().map(this::toResponse).toList();
    }

    public GoalResponse create(AppUser user, GoalRequest request) {
        validateDates(request.startDate(), request.endDate());
        BigDecimal baseline = sumForPeriod(user.getId(), request.startDate().minusDays(30), request.startDate().minusDays(1));
        ReductionGoal goal = ReductionGoal.builder()
                .user(user)
                .targetReductionPercent(request.targetReductionPercent())
                .baselineEmission(baseline)
                .startDate(request.startDate())
                .endDate(request.endDate())
                .status(GoalStatus.ACTIVE)
                .build();
        return toResponse(goalRepository.save(goal));
    }

    public GoalResponse update(Long userId, Long goalId, GoalRequest request) {
        validateDates(request.startDate(), request.endDate());
        ReductionGoal goal = goalRepository.findByIdAndUserId(goalId, userId)
                .orElseThrow(() -> new ApiException("Goal not found"));
        goal.setTargetReductionPercent(request.targetReductionPercent());
        goal.setStartDate(request.startDate());
        goal.setEndDate(request.endDate());
        return toResponse(goalRepository.save(goal));
    }

    public void delete(Long userId, Long goalId) {
        ReductionGoal goal = goalRepository.findByIdAndUserId(goalId, userId)
                .orElseThrow(() -> new ApiException("Goal not found"));
        goalRepository.delete(goal);
    }

    public GoalResponse toResponse(ReductionGoal goal) {
        BigDecimal currentEmission = sumForPeriod(goal.getUser().getId(), goal.getStartDate(), goal.getEndDate());
        BigDecimal targetEmission = goal.getBaselineEmission()
                .multiply(BigDecimal.ONE.subtract(goal.getTargetReductionPercent().divide(new BigDecimal("100"), 4, RoundingMode.HALF_UP)))
                .max(BigDecimal.ZERO)
                .setScale(4, RoundingMode.HALF_UP);

        BigDecimal progress = BigDecimal.ZERO;
        if (goal.getBaselineEmission().compareTo(BigDecimal.ZERO) > 0) {
            BigDecimal reductionAchieved = goal.getBaselineEmission().subtract(currentEmission).max(BigDecimal.ZERO);
            BigDecimal reductionTarget = goal.getBaselineEmission().subtract(targetEmission);
            if (reductionTarget.compareTo(BigDecimal.ZERO) > 0) {
                progress = reductionAchieved.divide(reductionTarget, 4, RoundingMode.HALF_UP)
                        .multiply(new BigDecimal("100"))
                        .min(new BigDecimal("100"));
            }
        }

        long remainingDays = Math.max(1, ChronoUnit.DAYS.between(LocalDate.now(), goal.getEndDate()) + 1);
        BigDecimal remainingReduction = currentEmission.subtract(targetEmission).max(BigDecimal.ZERO);
        BigDecimal dailyRequired = remainingReduction.divide(new BigDecimal(remainingDays), 4, RoundingMode.HALF_UP);

        GoalStatus status = goal.getStatus();
        if (LocalDate.now().isAfter(goal.getEndDate()) && progress.compareTo(new BigDecimal("100")) < 0) {
            status = GoalStatus.EXPIRED;
        } else if (progress.compareTo(new BigDecimal("100")) >= 0) {
            status = GoalStatus.ACHIEVED;
            badgeService.awardIfEligible(goal.getUser(), "GOAL_ACHIEVED");
        }
        if (status != goal.getStatus()) {
            goal.setStatus(status);
            goalRepository.save(goal);
        }

        return new GoalResponse(
                goal.getId(),
                goal.getTargetReductionPercent(),
                goal.getBaselineEmission().setScale(4, RoundingMode.HALF_UP),
                targetEmission,
                currentEmission.setScale(4, RoundingMode.HALF_UP),
                progress.setScale(2, RoundingMode.HALF_UP),
                dailyRequired,
                goal.getStartDate(),
                goal.getEndDate(),
                status
        );
    }

    private BigDecimal sumForPeriod(Long userId, LocalDate start, LocalDate end) {
        return activityLogRepository.findByUserIdAndLogDateBetween(userId, start, end).stream()
                .map(log -> log.getEmissionKg())
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private void validateDates(LocalDate start, LocalDate end) {
        if (end.isBefore(start)) {
            throw new ApiException("End date must be after start date");
        }
    }
}
