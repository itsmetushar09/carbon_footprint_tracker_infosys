package com.genspark.carbontracker.repository;

import com.genspark.carbontracker.entity.BadgeAward;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BadgeAwardRepository extends JpaRepository<BadgeAward, Long> {
    boolean existsByUserIdAndBadgeId(Long userId, Long badgeId);
    List<BadgeAward> findByUserId(Long userId);
}
