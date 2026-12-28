package com.finsight.user_service.controller;

import com.finsight.user_service.dto.PredictionResponse;
import com.finsight.user_service.service.PredictionService;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/predictions")
public class PredictionController {

    private final PredictionService predictionService;

    public PredictionController(PredictionService predictionService) {
        this.predictionService = predictionService;
    }

    @GetMapping
    public ResponseEntity<List<PredictionResponse>> getPredictions(Authentication authentication) {
        return ResponseEntity.ok(predictionService.getUserPredictions(authentication.getName()));
    }

    @PostMapping("/generate")
    public ResponseEntity<List<PredictionResponse>> generatePredictions(Authentication authentication) {
        return ResponseEntity.ok(predictionService.generatePredictions(authentication.getName()));
    }
}