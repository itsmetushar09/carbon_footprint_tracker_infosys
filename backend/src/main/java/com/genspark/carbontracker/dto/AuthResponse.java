package com.genspark.carbontracker.dto;

public record AuthResponse(
        String token,
        String role,
        String fullName,
        String email,
        String organization
) {
}
