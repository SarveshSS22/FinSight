package com.finsight.user_service.service;

import com.finsight.user_service.dto.BudgetRequest;
import com.finsight.user_service.dto.BudgetResponse;
import com.finsight.user_service.entity.Budget;
import com.finsight.user_service.entity.Category;
import com.finsight.user_service.entity.Transaction;
import com.finsight.user_service.entity.User;
import com.finsight.user_service.repository.BudgetRepository;
import com.finsight.user_service.repository.CategoryRepository;
import com.finsight.user_service.repository.TransactionRepository;
import com.finsight.user_service.repository.UserRepository;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class BudgetService {

    private final BudgetRepository budgetRepository;
    private final CategoryRepository categoryRepository;
    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;

    public BudgetService(
        BudgetRepository budgetRepository,
        CategoryRepository categoryRepository,
        TransactionRepository transactionRepository,
        UserRepository userRepository
    ) {
        this.budgetRepository = budgetRepository;
        this.categoryRepository = categoryRepository;
        this.transactionRepository = transactionRepository;
        this.userRepository = userRepository;
    }

    public BudgetResponse createBudget(String email, BudgetRequest request) {
        User user = getUserByEmail(email);

        if (request.categoryId() != null) {
            categoryRepository.findByIdAndUserId(request.categoryId(), user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Category not found"));
        }

        if (budgetRepository.findByUserIdAndCategoryIdAndMonthAndYear(
            user.getId(), request.categoryId(), request.month(), request.year()
        ).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Budget already exists for this period");
        }

        Budget budget = new Budget();
        budget.setUserId(user.getId());
        budget.setCategoryId(request.categoryId());
        budget.setAmount(request.amount());
        budget.setMonth(request.month());
        budget.setYear(request.year());

        Budget saved = budgetRepository.save(budget);
        return buildResponses(user.getId(), List.of(saved)).get(0);
    }

    public List<BudgetResponse> getUserBudgets(String email, Integer month, Integer year) {
        User user = getUserByEmail(email);
        List<Budget> budgets = (month != null && year != null)
            ? budgetRepository.findByUserIdAndMonthAndYearOrderByCreatedAtDesc(user.getId(), month, year)
            : budgetRepository.findByUserIdOrderByYearDescMonthDescCreatedAtDesc(user.getId());

        return buildResponses(user.getId(), budgets);
    }

    public void deleteBudget(String email, UUID budgetId) {
        User user = getUserByEmail(email);
        Budget budget = budgetRepository.findByIdAndUserId(budgetId, user.getId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Budget not found"));
        budgetRepository.delete(budget);
    }

    private List<BudgetResponse> buildResponses(UUID userId, List<Budget> budgets) {
        Map<UUID, String> categoryNames = categoryRepository
            .findByUserIdOrderByCreatedAtDesc(userId)
            .stream()
            .collect(Collectors.toMap(Category::getId, Category::getName));

        List<Transaction> transactions = transactionRepository
            .findByUserIdOrderByTransactionDateDescCreatedAtDesc(userId);

        return budgets.stream().map(budget -> {
            BigDecimal spent = transactions.stream()
                .filter(tx -> "EXPENSE".equals(tx.getType()))
                .filter(tx -> tx.getTransactionDate().getMonthValue() == budget.getMonth()
                    && tx.getTransactionDate().getYear() == budget.getYear())
                .filter(tx -> budget.getCategoryId() == null
                    || Objects.equals(tx.getCategoryId(), budget.getCategoryId()))
                .map(Transaction::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

            String categoryName = budget.getCategoryId() == null
                ? "Overall"
                : categoryNames.getOrDefault(budget.getCategoryId(), "Unknown");

            return new BudgetResponse(
                budget.getId(),
                budget.getCategoryId(),
                categoryName,
                budget.getAmount(),
                spent,
                budget.getAmount().subtract(spent),
                budget.getMonth(),
                budget.getYear(),
                budget.getCreatedAt()
            );
        }).toList();
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }
}