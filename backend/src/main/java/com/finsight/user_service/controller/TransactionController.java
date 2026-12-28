package com.finsight.user_service.controller;

import com.finsight.user_service.dto.TransactionRequest;
import com.finsight.user_service.dto.TransactionSummaryResponse;
import com.finsight.user_service.dto.TransactionResponse;
import com.finsight.user_service.service.TransactionService;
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
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/transactions")
public class TransactionController {

    private final TransactionService transactionService;

    public TransactionController(TransactionService transactionService) {
        this.transactionService = transactionService;
    }

    @PostMapping
    public ResponseEntity<TransactionResponse> createTransaction(
        Authentication authentication,
        @Valid @RequestBody TransactionRequest request
    ) {
        TransactionResponse response = transactionService.createTransaction(authentication.getName(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<List<TransactionResponse>> getTransactions(Authentication authentication) {
        return ResponseEntity.ok(transactionService.getUserTransactions(authentication.getName()));
    }
    @GetMapping("/summary")
public ResponseEntity<TransactionSummaryResponse> getSummary(Authentication authentication) {
    return ResponseEntity.ok(transactionService.getSummary(authentication.getName()));
}

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTransaction(
        Authentication authentication,
        @PathVariable UUID id
    ) {
        transactionService.deleteTransaction(authentication.getName(), id);
        return ResponseEntity.noContent().build();
    }
}