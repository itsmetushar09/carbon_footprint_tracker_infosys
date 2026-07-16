package com.genspark.carbontracker.controller;

import com.genspark.carbontracker.dto.GoalRequest;
import com.genspark.carbontracker.dto.GoalResponse;
import com.genspark.carbontracker.entity.AppUser;
import com.genspark.carbontracker.service.GoalService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/user/goals")
@RequiredArgsConstructor
public class GoalController {

    private final GoalService goalService;

    @GetMapping
    public List<GoalResponse> list(@AuthenticationPrincipal AppUser user) {
        return goalService.getGoals(user.getId());
    }

    @PostMapping
    public ResponseEntity<GoalResponse> create(@AuthenticationPrincipal AppUser user, @Valid @RequestBody GoalRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(goalService.create(user, request));
    }

    @PutMapping("/{id}")
    public GoalResponse update(@AuthenticationPrincipal AppUser user, @PathVariable Long id, @Valid @RequestBody GoalRequest request) {
        return goalService.update(user.getId(), id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@AuthenticationPrincipal AppUser user, @PathVariable Long id) {
        goalService.delete(user.getId(), id);
        return ResponseEntity.noContent().build();
    }
}
