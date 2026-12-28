package com.finsight.user_service.service;

import com.finsight.user_service.dto.CategoryBreakdown;
import com.finsight.user_service.dto.TransactionRequest;
import com.finsight.user_service.dto.TransactionResponse;
import com.finsight.user_service.dto.TransactionSummaryResponse;
import com.finsight.user_service.entity.Category;
import com.finsight.user_service.entity.Transaction;
import com.finsight.user_service.entity.User;
import com.finsight.user_service.repository.CategoryRepository;
import com.finsight.user_service.repository.TransactionRepository;
import com.finsight.user_service.repository.UserRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final AlertService alertService;

    public TransactionService(
        TransactionRepository transactionRepository,
        CategoryRepository categoryRepository,
        UserRepository userRepository,
        AlertService alertService
    ) {
        this.transactionRepository = transactionRepository;
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
        this.alertService = alertService;
    }

    public TransactionResponse createTransaction(String email, TransactionRequest request) {
        User user = getUserByEmail(email);

        if (request.categoryId() != null) {
            categoryRepository.findByIdAndUserId(request.categoryId(), user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Category not found"));
        }

        Transaction transaction = new Transaction();
        transaction.setUserId(user.getId());
        transaction.setCategoryId(request.categoryId());
        transaction.setAmount(request.amount());
        transaction.setType(request.type().toUpperCase());
        transaction.setDescription(request.description());
        transaction.setTransactionDate(
            request.transactionDate() != null ? request.transactionDate() : LocalDate.now()
        );

        Transaction saved = transactionRepository.save(transaction);

        if ("EXPENSE".equals(saved.getType())) {
            alertService.checkAndCreateBudgetAlerts(
                user.getId(),
                saved.getTransactionDate().getMonthValue(),
                saved.getTransactionDate().getYear()
            );
        }

        return toResponse(saved);
    }

    public List<TransactionResponse> getUserTransactions(String email) {
        User user = getUserByEmail(email);
        return transactionRepository.findByUserIdOrderByTransactionDateDescCreatedAtDesc(user.getId())
            .stream()
            .map(this::toResponse)
            .toList();
    }

    public void deleteTransaction(String email, UUID transactionId) {
        User user = getUserByEmail(email);
        Transaction transaction = transactionRepository.findByIdAndUserId(transactionId, user.getId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Transaction not found"));
        transactionRepository.delete(transaction);
    }

    public TransactionSummaryResponse getSummary(String email) {
        User user = getUserByEmail(email);
        List<Transaction> transactions = transactionRepository
            .findByUserIdOrderByTransactionDateDescCreatedAtDesc(user.getId());

        Map<UUID, String> categoryNames = categoryRepository
            .findByUserIdOrderByCreatedAtDesc(user.getId())
            .stream()
            .collect(Collectors.toMap(Category::getId, Category::getName));

        BigDecimal totalIncome = BigDecimal.ZERO;
        BigDecimal totalExpense = BigDecimal.ZERO;
        Map<UUID, BigDecimal> expenseTotalsByCategory = new HashMap<>();

        for (Transaction tx : transactions) {
            if ("INCOME".equals(tx.getType())) {
                totalIncome = totalIncome.add(tx.getAmount());
            } else if ("EXPENSE".equals(tx.getType())) {
                totalExpense = totalExpense.add(tx.getAmount());
                expenseTotalsByCategory.merge(tx.getCategoryId(), tx.getAmount(), BigDecimal::add);
            }
        }

        List<CategoryBreakdown> breakdown = expenseTotalsByCategory.entrySet().stream()
            .map(entry -> new CategoryBreakdown(
                entry.getKey(),
                entry.getKey() == null ? "Uncategorized" : categoryNames.getOrDefault(entry.getKey(), "Unknown"),
                entry.getValue()
            ))
            .sorted(Comparator.comparing(CategoryBreakdown::totalAmount).reversed())
            .toList();

        return new TransactionSummaryResponse(
            totalIncome,
            totalExpense,
            totalIncome.subtract(totalExpense),
            breakdown
        );
    }

    private TransactionResponse toResponse(Transaction transaction) {
        return new TransactionResponse(
            transaction.getId(),
            transaction.getCategoryId(),
            transaction.getAmount(),
            transaction.getType(),
            transaction.getDescription(),
            transaction.getTransactionDate(),
            transaction.getCreatedAt()
        );
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }
}