package com.finsight.user_service.service;

import com.finsight.user_service.dto.AlertResponse;
import com.finsight.user_service.entity.Alert;
import com.finsight.user_service.entity.Budget;
import com.finsight.user_service.entity.Category;
import com.finsight.user_service.entity.Transaction;
import com.finsight.user_service.entity.User;
import com.finsight.user_service.repository.AlertRepository;
import com.finsight.user_service.repository.BudgetRepository;
import com.finsight.user_service.repository.CategoryRepository;
import com.finsight.user_service.repository.TransactionRepository;
import com.finsight.user_service.repository.UserRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AlertService {

    private final AlertRepository alertRepository;
    private final BudgetRepository budgetRepository;
    private final TransactionRepository transactionRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;

    public AlertService(
        AlertRepository alertRepository,
        BudgetRepository budgetRepository,
        TransactionRepository transactionRepository,
        CategoryRepository categoryRepository,
        UserRepository userRepository
    ) {
        this.alertRepository = alertRepository;
        this.budgetRepository = budgetRepository;
        this.transactionRepository = transactionRepository;
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
    }

    public void checkAndCreateBudgetAlerts(UUID userId, int month, int year) {
        List<Budget> budgets = budgetRepository.findByUserIdAndMonthAndYearOrderByCreatedAtDesc(userId, month, year);
        if (budgets.isEmpty()) return;

        Map<UUID, String> categoryNames = categoryRepository
            .findByUserIdOrderByCreatedAtDesc(userId)
            .stream()
            .collect(Collectors.toMap(Category::getId, Category::getName));

        List<Transaction> transactions = transactionRepository
            .findByUserIdOrderByTransactionDateDescCreatedAtDesc(userId);

        for (Budget budget : budgets) {
            BigDecimal spent = transactions.stream()
                .filter(tx -> "EXPENSE".equals(tx.getType()))
                .filter(tx -> tx.getTransactionDate().getMonthValue() == month
                    && tx.getTransactionDate().getYear() == year)
                .filter(tx -> budget.getCategoryId() == null
                    || Objects.equals(tx.getCategoryId(), budget.getCategoryId()))
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

            BigDecimal ratio = spent.divide(budget.getAmount(), 4, RoundingMode.HALF_UP);
            String label = budget.getCategoryId() == null
                ? "Overall"
                : categoryNames.getOrDefault(budget.getCategoryId(), "Category");

            if (ratio.compareTo(BigDecimal.ONE) >= 0) {
                createIfNotDuplicate(
                    userId,
                    "BUDGET_EXCEEDED",
                    String.format("%s budget for %d/%d exceeded! ($%.2f / $%.2f)", label, month, year, spent, budget.getAmount())
                );
            } else if (ratio.compareTo(new BigDecimal("0.80")) >= 0) {
                createIfNotDuplicate(
                    userId,
                    "BUDGET_WARNING",
                    String.format("%s budget for %d/%d reached 80%%+ ($%.2f / $%.2f)", label, month, year, spent, budget.getAmount())
                );
            }
        }
    }

    private void createIfNotDuplicate(UUID userId, String alertType, String message) {
        if (!alertRepository.existsByUserIdAndMessageAndIsReadFalse(userId, message)) {
            Alert alert = new Alert();
            alert.setUserId(userId);
            alert.setAlertType(alertType);
            alert.setMessage(message);
            alert.setIsRead(false);
            alertRepository.save(alert);
        }
    }

    public List<AlertResponse> getUserAlerts(String email) {
        User user = getUserByEmail(email);
        return alertRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
            .stream()
            .map(this::toResponse)
            .toList();
    }

    public AlertResponse markAsRead(String email, UUID alertId) {
        User user = getUserByEmail(email);
        Alert alert = alertRepository.findByIdAndUserId(alertId, user.getId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Alert not found"));
        alert.setIsRead(true);
        return toResponse(alertRepository.save(alert));
    }

    public void deleteAlert(String email, UUID alertId) {
        User user = getUserByEmail(email);
        Alert alert = alertRepository.findByIdAndUserId(alertId, user.getId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Alert not found"));
        alertRepository.delete(alert);
    }

    private AlertResponse toResponse(Alert alert) {
        return new AlertResponse(
            alert.getId(),
            alert.getMessage(),
            alert.getAlertType(),
            alert.getIsRead(),
            alert.getCreatedAt()
        );
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }
}