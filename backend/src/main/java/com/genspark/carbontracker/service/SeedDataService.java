package com.genspark.carbontracker.service;

import com.genspark.carbontracker.entity.*;
import com.genspark.carbontracker.repository.AppUserRepository;
import com.genspark.carbontracker.repository.BadgeRepository;
import com.genspark.carbontracker.repository.EmissionFactorRepository;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
@RequiredArgsConstructor
public class SeedDataService {

    private final AppUserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmissionFactorRepository emissionFactorRepository;
    private final BadgeRepository badgeRepository;

    @Value("${app.seed-admin.email}")
    private String adminEmail;
    @Value("${app.seed-admin.password}")
    private String adminPassword;
    @Value("${app.seed-admin.name}")
    private String adminName;

    @PostConstruct
    public void seed() {
        seedAdmin();
        seedEmissionFactors();
        seedBadges();
    }

    private void seedAdmin() {
        if (!userRepository.existsByEmailIgnoreCase(adminEmail)) {
            userRepository.save(AppUser.builder()
                    .fullName(adminName)
                    .email(adminEmail.toLowerCase())
                    .password(passwordEncoder.encode(adminPassword))
                    .role(Role.ROLE_ADMIN)
                    .organization("Platform")
                    .build());
        }
    }

    private void seedEmissionFactors() {
        if (emissionFactorRepository.count() > 0) return;
        List<EmissionFactor> factors = List.of(
                factor(ActivityCategory.TRANSPORT, "car_km", "km", "0.1920", "Private car travel per km"),
                factor(ActivityCategory.TRANSPORT, "flight_km", "km", "0.2550", "Flight travel per km"),
                factor(ActivityCategory.TRANSPORT, "bus_km", "km", "0.1050", "Bus travel per km"),
                factor(ActivityCategory.TRANSPORT, "metro_km", "km", "0.0410", "Metro travel per km"),
                factor(ActivityCategory.ELECTRICITY, "grid", "kwh", "0.4750", "Grid electricity per kWh"),
                factor(ActivityCategory.ELECTRICITY, "solar", "kwh", "0.0500", "Solar-backed electricity per kWh"),
                factor(ActivityCategory.FOOD, "beef_meal", "serving", "5.0000", "Beef-heavy meal"),
                factor(ActivityCategory.FOOD, "chicken_meal", "serving", "2.6000", "Chicken-based meal"),
                factor(ActivityCategory.FOOD, "vegetarian_meal", "serving", "1.5000", "Vegetarian meal"),
                factor(ActivityCategory.FOOD, "vegan_meal", "serving", "1.0000", "Vegan meal"),
                factor(ActivityCategory.SHOPPING, "clothing", "usd", "0.0700", "Clothing spend emission estimate"),
                factor(ActivityCategory.SHOPPING, "electronics", "usd", "0.1100", "Electronics spend emission estimate"),
                factor(ActivityCategory.SHOPPING, "household", "usd", "0.0600", "Household spend emission estimate")
        );
        emissionFactorRepository.saveAll(factors);
    }

    private void seedBadges() {
        if (badgeRepository.count() > 0) return;
        badgeRepository.saveAll(List.of(
                Badge.builder().code("FIRST_LOG").name("First Step").description("Logged your first activity").build(),
                Badge.builder().code("STREAK_7").name("7-Day Streak").description("Logged activities for 7 consecutive days").build(),
                Badge.builder().code("TRACKED_10KG").name("10 kg Tracked").description("Tracked at least 10 kg CO2e").build(),
                Badge.builder().code("TRACKED_25KG").name("25 kg Tracked").description("Tracked at least 25 kg CO2e").build(),
                Badge.builder().code("TRACKED_50KG").name("50 kg Tracked").description("Tracked at least 50 kg CO2e").build(),
                Badge.builder().code("GOAL_ACHIEVED").name("Goal Crusher").description("Achieved a sustainability reduction goal").build()
        ));
    }

    private EmissionFactor factor(ActivityCategory category, String activityType, String unit, String value, String description) {
        return EmissionFactor.builder()
                .category(category)
                .activityType(activityType)
                .unit(unit)
                .factor(new BigDecimal(value))
                .description(description)
                .active(true)
                .build();
    }
}
