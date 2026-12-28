package com.finsight.user_service.dto;

import java.math.BigDecimal;
import java.util.List;

public record TransactionSummaryResponse(
    BigDecimal totalIncome,
    BigDecimal totalExpense,
    BigDecimal netBalance,
    List<CategoryBreakdown> expenseByCategory
) {}