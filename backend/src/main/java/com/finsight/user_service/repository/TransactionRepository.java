package com.finsight.user_service.repository;

import com.finsight.user_service.entity.Transaction;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TransactionRepository extends JpaRepository<Transaction, UUID> {
    List<Transaction> findByUserIdOrderByTransactionDateDescCreatedAtDesc(UUID userId);
    Optional<Transaction> findByIdAndUserId(UUID id, UUID userId);
}