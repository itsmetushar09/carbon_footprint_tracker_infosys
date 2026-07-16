package com.genspark.carbontracker.service;

import com.genspark.carbontracker.dto.AuthRequest;
import com.genspark.carbontracker.dto.AuthResponse;
import com.genspark.carbontracker.dto.RegisterRequest;
import com.genspark.carbontracker.entity.AppUser;
import com.genspark.carbontracker.entity.Role;
import com.genspark.carbontracker.exception.ApiException;
import com.genspark.carbontracker.repository.AppUserRepository;
import com.genspark.carbontracker.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AppUserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthResponse registerUser(RegisterRequest request) {
        if (userRepository.existsByEmailIgnoreCase(request.email())) {
            throw new ApiException("Email already registered");
        }
        AppUser user = AppUser.builder()
                .fullName(request.fullName())
                .email(request.email().toLowerCase())
                .password(passwordEncoder.encode(request.password()))
                .role(Role.ROLE_USER)
                .organization(request.organization())
                .sustainabilityPreferences(request.sustainabilityPreferences())
                .build();
        AppUser saved = userRepository.save(user);
        return buildResponse(saved);
    }

    public AuthResponse login(AuthRequest request) {
        AppUser user = authenticate(request);
        return buildResponse(user);
    }

    private AppUser authenticate(AuthRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email(), request.password())
        );
        return userRepository.findByEmailIgnoreCase(request.email())
                .orElseThrow(() -> new ApiException("User not found"));
    }

    public AuthResponse buildResponse(AppUser user) {
        String token = jwtService.generateToken(user, Map.of("role", user.getRole().name()));
        return new AuthResponse(token, user.getRole().name(), user.getFullName(), user.getEmail(), user.getOrganization());
    }
}
