package com.genspark.carbontracker.service;

import com.genspark.carbontracker.entity.*;
import com.genspark.carbontracker.repository.ActivityLogRepository;
import com.genspark.carbontracker.repository.BadgeAwardRepository;
import com.genspark.carbontracker.repository.BadgeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BadgeService {

    private final BadgeRepository badgeRepository;
    private final BadgeAwardRepository badgeAwardRepository;
    private final ActivityLogRepository activityLogRepository;

    public void evaluateUserBadges(AppUser user) {
        List<ActivityLog> logs = activityLogRepository.findByUserId(user.getId());
        if (logs.isEmpty()) {
            return;
        }
        awardIfEligible(user, "FIRST_LOG");

        Set<LocalDate> days = logs.stream().map(ActivityLog::getLogDate).collect(Collectors.toSet());
        LocalDate maxDate = days.stream().max(Comparator.naturalOrder()).orElse(null);
        if (maxDate != null) {
            boolean streak = true;
            for (int i = 0; i < 7; i++) {
                if (!days.contains(maxDate.minusDays(i))) {
                    streak = false;
                    break;
                }
            }
            if (streak) {
                awardIfEligible(user, "STREAK_7");
            }
        }

        BigDecimal total = logs.stream().map(ActivityLog::getEmissionKg).reduce(BigDecimal.ZERO, BigDecimal::add);
        if (total.compareTo(new BigDecimal("10")) >= 0) awardIfEligible(user, "TRACKED_10KG");
        if (total.compareTo(new BigDecimal("25")) >= 0) awardIfEligible(user, "TRACKED_25KG");
        if (total.compareTo(new BigDecimal("50")) >= 0) awardIfEligible(user, "TRACKED_50KG");
    }

    public void awardIfEligible(AppUser user, String code) {
        badgeRepository.findByCode(code).ifPresent(badge -> {
            if (!badgeAwardRepository.existsByUserIdAndBadgeId(user.getId(), badge.getId())) {
                badgeAwardRepository.save(BadgeAward.builder().user(user).badge(badge).build());
            }
        });
    }

    public List<String> getUserBadgeNames(Long userId) {
        return badgeAwardRepository.findByUserId(userId).stream()
                .map(award -> award.getBadge().getName())
                .toList();
    }
}
