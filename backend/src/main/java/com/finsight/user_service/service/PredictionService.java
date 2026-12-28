package com.finsight.user_service.service;

import com.finsight.user_service.dto.PredictionResponse;
import com.finsight.user_service.entity.Prediction;
import com.finsight.user_service.entity.Transaction;
import com.finsight.user_service.entity.User;
import com.finsight.user_service.repository.PredictionRepository;
import com.finsight.user_service.repository.TransactionRepository;
import com.finsight.user_service.repository.UserRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class PredictionService {

    private final PredictionRepository predictionRepository;
    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;

    public PredictionService(
        PredictionRepository predictionRepository,
        TransactionRepository transactionRepository,
        UserRepository userRepository
    ) {
        this.predictionRepository = predictionRepository;
        this.transactionRepository = transactionRepository;
        this.userRepository = userRepository;
    }

    public List<PredictionResponse> generatePredictions(String email) {
        User user = getUserByEmail(email);
        List<Transaction> transactions = transactionRepository
            .findByUserIdOrderByTransactionDateDescCreatedAtDesc(user.getId());

        LocalDate nextMonthDate = LocalDate.now().plusMonths(1).withDayOfMonth(1);

        BigDecimal avgExpense = calculateMonthlyAverage(transactions, "EXPENSE");
        BigDecimal avgIncome = calculateMonthlyAverage(transactions, "INCOME");
        BigDecimal projectedSavings = avgIncome.subtract(avgExpense);

        upsertPrediction(user.getId(), "NEXT_MONTH_EXPENSE", avgExpense, nextMonthDate);
        upsertPrediction(user.getId(), "NEXT_MONTH_INCOME", avgIncome, nextMonthDate);
        upsertPrediction(user.getId(), "PROJECTED_SAVINGS", projectedSavings, nextMonthDate);

        return getUserPredictions(email);
    }

    public List<PredictionResponse> getUserPredictions(String email) {
        User user = getUserByEmail(email);
        return predictionRepository.findByUserIdOrderByPredictionDateDescCreatedAtDesc(user.getId())
            .stream()
            .map(this::toResponse)
            .toList();
    }

    private BigDecimal calculateMonthlyAverage(List<Transaction> transactions, String type) {
        Map<YearMonth, BigDecimal> monthlyTotals = transactions.stream()
            .filter(tx -> type.equals(tx.getType()))
            .collect(Collectors.groupingBy(
                tx -> YearMonth.from(tx.getTransactionDate()),
                Collectors.reducing(BigDecimal.ZERO, Transaction::getAmount, BigDecimal::add)
            ));

        if (monthlyTotals.isEmpty()) {
            return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        }

        BigDecimal total = monthlyTotals.values().stream()
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        return total.divide(BigDecimal.valueOf(monthlyTotals.size()), 2, RoundingMode.HALF_UP);
    }

    private void upsertPrediction(UUID userId, String type, BigDecimal amount, LocalDate date) {
        Prediction prediction = predictionRepository
            .findByUserIdAndPredictionTypeAndPredictionDate(userId, type, date)
            .orElseGet(() -> {
                Prediction p = new Prediction();
                p.setUserId(userId);
                p.setPredictionType(type);
                p.setPredictionDate(date);
                return p;
            });

        prediction.setPredictedAmount(amount);
        predictionRepository.save(prediction);
    }

    private PredictionResponse toResponse(Prediction prediction) {
        return new PredictionResponse(
            prediction.getId(),
            prediction.getPredictedAmount(),
            prediction.getPredictionType(),
            prediction.getPredictionDate(),
            prediction.getCreatedAt()
        );
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }
}