package com.genspark.carbontracker.repository;

import com.genspark.carbontracker.entity.AppUser;
import com.genspark.carbontracker.entity.Role;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AppUserRepository extends JpaRepository<AppUser, Long> {
    Optional<AppUser> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);
    List<AppUser> findByRole(Role role);
    List<AppUser> findByOrganizationIgnoreCaseAndRole(String organization, Role role);
}
