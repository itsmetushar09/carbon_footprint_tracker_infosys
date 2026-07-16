package com.genspark.carbontracker.controller;

import com.genspark.carbontracker.dto.ActivityLogRequest;
import com.genspark.carbontracker.entity.ActivityLog;
import com.genspark.carbontracker.entity.AppUser;
import com.genspark.carbontracker.service.ActivityLogService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/user/activities")
@RequiredArgsConstructor
public class UserActivityController {

    private final ActivityLogService activityLogService;

    @GetMapping
    public List<ActivityLog> list(
            @AuthenticationPrincipal AppUser user,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        return activityLogService.getUserLogs(user.getId(), startDate, endDate);
    }

    @PostMapping
    public ResponseEntity<ActivityLog> create(@AuthenticationPrincipal AppUser user, @Valid @RequestBody ActivityLogRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(activityLogService.create(user, request));
    }

    @PutMapping("/{id}")
    public ActivityLog update(@AuthenticationPrincipal AppUser user, @PathVariable Long id, @Valid @RequestBody ActivityLogRequest request) {
        return activityLogService.update(user.getId(), id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@AuthenticationPrincipal AppUser user, @PathVariable Long id) {
        activityLogService.delete(user.getId(), id);
        return ResponseEntity.noContent().build();
    }
}
