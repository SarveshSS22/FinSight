package com.finsight.user_service.controller;

import com.finsight.user_service.dto.BudgetRequest;
import com.finsight.user_service.dto.BudgetResponse;
import com.finsight.user_service.service.BudgetService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/budgets")
public class BudgetController {

    private final BudgetService budgetService;

    public BudgetController(BudgetService budgetService) {
        this.budgetService = budgetService;
    }

    @PostMapping
    public ResponseEntity<BudgetResponse> createBudget(
        Authentication authentication,
        @Valid @RequestBody BudgetRequest request
    ) {
        BudgetResponse response = budgetService.createBudget(authentication.getName(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<List<BudgetResponse>> getBudgets(
        Authentication authentication,
        @RequestParam(required = false) Integer month,
        @RequestParam(required = false) Integer year
    ) {
        return ResponseEntity.ok(budgetService.getUserBudgets(authentication.getName(), month, year));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBudget(
        Authentication authentication,
        @PathVariable UUID id
    ) {
        budgetService.deleteBudget(authentication.getName(), id);
        return ResponseEntity.noContent().build();
    }
}