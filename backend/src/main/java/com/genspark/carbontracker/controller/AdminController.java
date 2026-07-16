package com.genspark.carbontracker.controller;

import com.genspark.carbontracker.dto.EmissionFactorRequest;
import com.genspark.carbontracker.entity.EmissionFactor;
import com.genspark.carbontracker.entity.Role;
import com.genspark.carbontracker.repository.AppUserRepository;
import com.genspark.carbontracker.service.AnalyticsService;
import com.genspark.carbontracker.service.EmissionFactorService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final EmissionFactorService emissionFactorService;
    private final AnalyticsService analyticsService;
    private final AppUserRepository userRepository;

    @GetMapping("/emission-factors")
    public List<EmissionFactor> factors() {
        return emissionFactorService.findAll();
    }

    @PostMapping("/emission-factors")
    public ResponseEntity<EmissionFactor> createFactor(@Valid @RequestBody EmissionFactorRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(emissionFactorService.create(request));
    }

    @PutMapping("/emission-factors/{id}")
    public EmissionFactor updateFactor(@PathVariable Long id, @Valid @RequestBody EmissionFactorRequest request) {
        return emissionFactorService.update(id, request);
    }

    @DeleteMapping("/emission-factors/{id}")
    public ResponseEntity<Void> deleteFactor(@PathVariable Long id) {
        emissionFactorService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/dashboard")
    public Map<String, Object> dashboard(
            @RequestParam(required = false) String organization,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        return analyticsService.adminOverview(organization, startDate, endDate);
    }

    @GetMapping("/users")
    public List<Map<String, Object>> users() {
        return userRepository.findByRole(Role.ROLE_USER).stream().map(user -> Map.<String, Object>of(
                "id", user.getId(),
                "fullName", user.getFullName(),
                "email", user.getEmail(),
                "organization", user.getOrganization() == null ? "Independent" : user.getOrganization(),
                "createdAt", user.getCreatedAt()
        )).toList();
    }
}
