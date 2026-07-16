package com.genspark.carbontracker.service;

import com.genspark.carbontracker.entity.*;
import com.genspark.carbontracker.repository.ActivityLogRepository;
import com.genspark.carbontracker.repository.AppUserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final ActivityLogRepository activityLogRepository;
    private final AppUserRepository userRepository;
    private final BadgeService badgeService;

    public Map<String, Object> summary(Long userId, LocalDate startDate, LocalDate endDate) {
        DateRange range = resolveRange(startDate, endDate, LocalDate.now().minusDays(29), LocalDate.now());
        List<ActivityLog> selectedLogs = activityLogRepository.findByUserIdAndLogDateBetween(userId, range.start(), range.end());
        BigDecimal selectedTotal = total(selectedLogs);

        long periodDays = range.days();
        LocalDate prevStart = range.start().minusDays(periodDays);
        LocalDate prevEnd = range.start().minusDays(1);
        BigDecimal previousTotal = total(activityLogRepository.findByUserIdAndLogDateBetween(userId, prevStart, prevEnd));
        BigDecimal change = previousTotal.compareTo(BigDecimal.ZERO) == 0
                ? BigDecimal.ZERO
                : selectedTotal.subtract(previousTotal)
                .divide(previousTotal, 4, RoundingMode.HALF_UP)
                .multiply(new BigDecimal("100"));

        BigDecimal averageDaily = selectedTotal.divide(new BigDecimal(periodDays), 4, RoundingMode.HALF_UP);
        int carbonScore = Math.max(0, Math.min(100, 100 - selectedTotal.multiply(new BigDecimal("1.5")).setScale(0, RoundingMode.HALF_UP).intValue()));
        String topCategory = groupByCategory(selectedLogs).stream()
                .max(Comparator.comparing(entry -> new BigDecimal(entry.get("emissionKg").toString())))
                .map(entry -> entry.get("category").toString())
                .orElse("N/A");

        return Map.ofEntries(
                Map.entry("selectedStart", range.start().toString()),
                Map.entry("selectedEnd", range.end().toString()),
                Map.entry("selectedTotal", scale(selectedTotal)),
                Map.entry("previousPeriodTotal", scale(previousTotal)),
                Map.entry("changePercent", change.setScale(2, RoundingMode.HALF_UP)),
                Map.entry("activityCount", selectedLogs.size()),
                Map.entry("averageDailyEmission", scale(averageDaily)),
                Map.entry("carbonScore", carbonScore),
                Map.entry("topCategory", topCategory),
                Map.entry("today", scale(total(activityLogRepository.findByUserIdAndLogDateBetween(userId, LocalDate.now(), LocalDate.now())))),
                Map.entry("week", scale(total(activityLogRepository.findByUserIdAndLogDateBetween(userId, LocalDate.now().minusDays(6), LocalDate.now())))),
                Map.entry("month", scale(total(activityLogRepository.findByUserIdAndLogDateBetween(userId, LocalDate.now().withDayOfMonth(1), LocalDate.now())))),
                Map.entry("lastMonth", scale(total(activityLogRepository.findByUserIdAndLogDateBetween(userId, LocalDate.now().withDayOfMonth(1).minusMonths(1), LocalDate.now().withDayOfMonth(1).minusDays(1))))),
                Map.entry("monthChangePercent", change.setScale(2, RoundingMode.HALF_UP))
        );
    }

    public List<Map<String, Object>> breakdown(Long userId, LocalDate startDate, LocalDate endDate) {
        DateRange range = resolveRange(startDate, endDate, LocalDate.now().minusDays(29), LocalDate.now());
        return groupByCategory(activityLogRepository.findByUserIdAndLogDateBetween(userId, range.start(), range.end()));
    }

    public List<Map<String, Object>> trend(Long userId, LocalDate startDate, LocalDate endDate, Integer days) {
        DateRange range = (startDate != null && endDate != null)
                ? resolveRange(startDate, endDate, startDate, endDate)
                : resolveRange(null, null, LocalDate.now().minusDays((days == null ? 14 : days) - 1L), LocalDate.now());
        Map<LocalDate, BigDecimal> totals = new LinkedHashMap<>();
        for (LocalDate date = range.start(); !date.isAfter(range.end()); date = date.plusDays(1)) {
            totals.put(date, BigDecimal.ZERO);
        }
        activityLogRepository.findByUserIdAndLogDateBetween(userId, range.start(), range.end())
                .forEach(log -> totals.compute(log.getLogDate(), (k, v) -> v.add(log.getEmissionKg())));
        return totals.entrySet().stream()
                .map(entry -> Map.<String, Object>of(
                        "date", entry.getKey().toString(),
                        "emissionKg", scale(entry.getValue())
                ))
                .toList();
    }

    public List<Map<String, Object>> recommendations(Long userId, LocalDate startDate, LocalDate endDate) {
        DateRange range = resolveRange(startDate, endDate, LocalDate.now().minusDays(29), LocalDate.now());
        Map<String, BigDecimal> totals = new HashMap<>();
        activityLogRepository.findByUserIdAndLogDateBetween(userId, range.start(), range.end()).forEach(log ->
                totals.merge(log.getActivityType(), log.getEmissionKg(), BigDecimal::add));

        Map<String, String> library = Map.ofEntries(
                Map.entry("car_km", "Try carpooling twice a week or replacing short trips with cycling or walking."),
                Map.entry("flight_km", "Bundle trips together or prefer rail for medium-distance journeys where available."),
                Map.entry("bus_km", "Great choice already—mix in more low-carbon public transit where practical."),
                Map.entry("grid", "Reduce peak electricity use, switch to LEDs, and unplug always-on devices."),
                Map.entry("beef_meal", "Swap a few beef-based meals for vegetarian or chicken alternatives each week."),
                Map.entry("clothing", "Buy fewer, longer-lasting items and prefer thrifted or sustainable brands."),
                Map.entry("electronics", "Extend device lifespan and avoid impulse upgrades when performance is still sufficient.")
        );

        return totals.entrySet().stream()
                .sorted(Map.Entry.<String, BigDecimal>comparingByValue().reversed())
                .limit(3)
                .map(entry -> Map.<String, Object>of(
                        "activityType", entry.getKey(),
                        "emissionKg", scale(entry.getValue()),
                        "tip", library.getOrDefault(entry.getKey(), "Look for a lower-emission alternative or reduce frequency for this activity.")))
                .toList();
    }

    public Map<String, Object> benchmark(Long userId, LocalDate startDate, LocalDate endDate) {
        DateRange range = resolveRange(startDate, endDate, LocalDate.now().minusDays(29), LocalDate.now());
        List<AppUser> users = userRepository.findByRole(Role.ROLE_USER);
        List<BigDecimal> totals = users.stream()
                .map(user -> total(activityLogRepository.findByUserIdAndLogDateBetween(user.getId(), range.start(), range.end())))
                .toList();
        BigDecimal current = users.stream()
                .filter(u -> Objects.equals(u.getId(), userId))
                .findFirst()
                .map(user -> total(activityLogRepository.findByUserIdAndLogDateBetween(user.getId(), range.start(), range.end())))
                .orElse(BigDecimal.ZERO);
        BigDecimal average = totals.isEmpty() ? BigDecimal.ZERO : totals.stream().reduce(BigDecimal.ZERO, BigDecimal::add)
                .divide(new BigDecimal(totals.size()), 4, RoundingMode.HALF_UP);
        long betterOrEqual = totals.stream().filter(total -> total.compareTo(current) >= 0).count();
        BigDecimal percentile = totals.isEmpty() ? BigDecimal.ZERO : new BigDecimal(betterOrEqual)
                .divide(new BigDecimal(totals.size()), 4, RoundingMode.HALF_UP)
                .multiply(new BigDecimal("100"));
        return Map.of(
                "yourFootprint", scale(current),
                "platformAverage", scale(average),
                "percentile", percentile.setScale(2, RoundingMode.HALF_UP),
                "selectedStart", range.start().toString(),
                "selectedEnd", range.end().toString(),
                "your30DayFootprint", scale(current)
        );
    }

    public List<Map<String, Object>> leaderboard(LocalDate startDate, LocalDate endDate) {
        DateRange range = resolveRange(startDate, endDate, LocalDate.now().minusDays(29), LocalDate.now());
        return userRepository.findByRole(Role.ROLE_USER).stream()
                .map(user -> Map.<String, Object>of(
                        "userId", user.getId(),
                        "name", anonymize(user.getFullName(), user.getId()),
                        "organization", Optional.ofNullable(user.getOrganization()).orElse("Independent"),
                        "footprint", scale(total(activityLogRepository.findByUserIdAndLogDateBetween(user.getId(), range.start(), range.end()))),
                        "badges", badgeService.getUserBadgeNames(user.getId())
                ))
                .sorted(Comparator.comparing(map -> new BigDecimal(map.get("footprint").toString())))
                .limit(50)
                .toList();
    }

    public Map<String, Object> adminOverview(String organization, LocalDate startDate, LocalDate endDate) {
        List<AppUser> users = organization == null || organization.isBlank()
                ? userRepository.findByRole(Role.ROLE_USER)
                : userRepository.findByOrganizationIgnoreCaseAndRole(organization, Role.ROLE_USER);
        Set<Long> userIds = users.stream().map(AppUser::getId).collect(Collectors.toSet());
        DateRange range = resolveRange(startDate, endDate, LocalDate.now().withDayOfMonth(1), LocalDate.now());
        long periodDays = range.days();
        LocalDate prevStart = range.start().minusDays(periodDays);
        LocalDate prevEnd = range.start().minusDays(1);

        List<ActivityLog> selectedLogs = activityLogRepository.findByLogDateBetween(range.start(), range.end()).stream()
                .filter(log -> userIds.contains(log.getUser().getId())).toList();
        List<ActivityLog> previousLogs = activityLogRepository.findByLogDateBetween(prevStart, prevEnd).stream()
                .filter(log -> userIds.contains(log.getUser().getId())).toList();
        BigDecimal selectedTotal = total(selectedLogs);
        BigDecimal previousTotal = total(previousLogs);
        BigDecimal averageEmissionPerUser = users.isEmpty()
                ? BigDecimal.ZERO
                : selectedTotal.divide(new BigDecimal(users.size()), 4, RoundingMode.HALF_UP);
        BigDecimal change = previousTotal.compareTo(BigDecimal.ZERO) == 0
                ? BigDecimal.ZERO
                : selectedTotal.subtract(previousTotal)
                .divide(previousTotal, 4, RoundingMode.HALF_UP)
                .multiply(new BigDecimal("100"));

        return Map.ofEntries(
                Map.entry("organization", organization == null || organization.isBlank() ? "All organizations" : organization),
                Map.entry("selectedStart", range.start().toString()),
                Map.entry("selectedEnd", range.end().toString()),
                Map.entry("userCount", users.size()),
                Map.entry("selectedPeriodEmission", scale(selectedTotal)),
                Map.entry("previousPeriodEmission", scale(previousTotal)),
                Map.entry("averageEmissionPerUser", scale(averageEmissionPerUser)),
                Map.entry("changePercent", change.setScale(2, RoundingMode.HALF_UP)),
                Map.entry("categoryBreakdown", groupByCategory(selectedLogs)),
                Map.entry("employeeComparison", users.stream().map(user -> Map.<String, Object>of(
                        "userId", user.getId(),
                        "fullName", user.getFullName(),
                        "organization", Optional.ofNullable(user.getOrganization()).orElse("Independent"),
                        "periodEmission", scale(total(activityLogRepository.findByUserIdAndLogDateBetween(user.getId(), range.start(), range.end())))
                )).sorted(Comparator.comparing(map -> new BigDecimal(map.get("periodEmission").toString()), Comparator.reverseOrder())).toList()),
                Map.entry("currentMonthEmission", scale(selectedTotal)),
                Map.entry("previousMonthEmission", scale(previousTotal))
        );
    }

    private DateRange resolveRange(LocalDate startDate, LocalDate endDate, LocalDate fallbackStart, LocalDate fallbackEnd) {
        LocalDate start = startDate != null ? startDate : fallbackStart;
        LocalDate end = endDate != null ? endDate : fallbackEnd;
        if (end.isBefore(start)) {
            LocalDate temp = start;
            start = end;
            end = temp;
        }
        return new DateRange(start, end);
    }

    private List<Map<String, Object>> groupByCategory(List<ActivityLog> logs) {
        Map<ActivityCategory, BigDecimal> grouped = new EnumMap<>(ActivityCategory.class);
        Arrays.stream(ActivityCategory.values()).forEach(category -> grouped.put(category, BigDecimal.ZERO));
        logs.forEach(log -> grouped.compute(log.getCategory(), (k, v) -> v.add(log.getEmissionKg())));
        return grouped.entrySet().stream().map(entry -> Map.<String, Object>of(
                "category", entry.getKey().name(),
                "emissionKg", scale(entry.getValue())
        )).toList();
    }

    private BigDecimal total(List<ActivityLog> logs) {
        return logs.stream().map(ActivityLog::getEmissionKg).reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private BigDecimal scale(BigDecimal value) {
        return value.setScale(2, RoundingMode.HALF_UP);
    }

    private String anonymize(String fullName, Long userId) {
        String first = fullName == null || fullName.isBlank() ? "User" : fullName.split(" ")[0];
        return first + "-" + userId;
    }

    private record DateRange(LocalDate start, LocalDate end) {
        long days() {
            return ChronoUnit.DAYS.between(start, end) + 1;
        }
    }
}
