package com.civiclens.controller;

import com.civiclens.service.AiClassificationService;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/ai")
public class AiController {

    private final AiClassificationService aiClassificationService;

    public AiController(AiClassificationService aiClassificationService) {
        this.aiClassificationService = aiClassificationService;
    }

    @PostMapping(
        value = "/classify",
        produces = MediaType.APPLICATION_JSON_VALUE
    )
    public ResponseEntity<String> classifyIssue(
            @RequestBody Map<String, String> request) {

        String description = request.get("description");

        if (description == null || description.isBlank()) {
            return ResponseEntity.badRequest().body(
                    "{\"error\":\"Issue description cannot be empty\"}"
            );
        }

        String result =
                aiClassificationService.classifyIssue(description);

        return ResponseEntity.ok(result);
    }
}