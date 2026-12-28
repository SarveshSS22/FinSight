package com.finsight.user_service.repository;

import com.finsight.user_service.entity.Budget;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BudgetRepository extends JpaRepository<Budget, UUID> {
    List<Budget> findByUserIdOrderByYearDescMonthDescCreatedAtDesc(UUID userId);
    List<Budget> findByUserIdAndMonthAndYearOrderByCreatedAtDesc(UUID userId, Integer month, Integer year);
    Optional<Budget> findByIdAndUserId(UUID id, UUID userId);
    Optional<Budget> findByUserIdAndCategoryIdAndMonthAndYear(
        UUID userId, UUID categoryId, Integer month, Integer year
    );
}