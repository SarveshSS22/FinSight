package com.finsight.user_service.controller;

import com.finsight.user_service.dto.AlertResponse;
import com.finsight.user_service.service.AlertService;
import java.util.List;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/alerts")
public class AlertController {

    private final AlertService alertService;

    public AlertController(AlertService alertService) {
        this.alertService = alertService;
    }

    @GetMapping
    public ResponseEntity<List<AlertResponse>> getAlerts(Authentication authentication) {
        return ResponseEntity.ok(alertService.getUserAlerts(authentication.getName()));
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<AlertResponse> markAsRead(
        Authentication authentication,
        @PathVariable UUID id
    ) {
        return ResponseEntity.ok(alertService.markAsRead(authentication.getName(), id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAlert(
        Authentication authentication,
        @PathVariable UUID id
    ) {
        alertService.deleteAlert(authentication.getName(), id);
        return ResponseEntity.noContent().build();
    }
}