
package com.civiclens.controller;

import com.civiclens.entity.CivicIssue;
import com.civiclens.service.CivicIssueService;
import com.civiclens.service.AiClassificationService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@RestController
@RequestMapping("/api/issues")
public class CivicIssueController {

    private final CivicIssueService civicIssueService;
    private final AiClassificationService aiClassificationService;

    public CivicIssueController(
            CivicIssueService civicIssueService,
            AiClassificationService aiClassificationService) {
        this.civicIssueService = civicIssueService;
        this.aiClassificationService = aiClassificationService;
    }

    // Create issue and automatically classify it using AI
    @PostMapping
    public ResponseEntity<CivicIssue> createIssue(
            @RequestBody CivicIssue issue) {

        String aiResponse =
                aiClassificationService.classifyIssue(issue.getDescription());

        Pattern pattern = Pattern.compile(
                "\"predicted_category\"\\s*:\\s*\"([^\"]+)\""
        );

        Matcher matcher = pattern.matcher(aiResponse);

        if (!matcher.find()) {
            throw new RuntimeException("AI category prediction failed");
        }

        String predictedCategory = matcher.group(1);

        issue.setCategory(predictedCategory);

        CivicIssue savedIssue = civicIssueService.createIssue(issue);

        return new ResponseEntity<>(savedIssue, HttpStatus.CREATED);
    }

    // Get all civic issues
    @GetMapping
    public ResponseEntity<List<CivicIssue>> getAllIssues() {
        return ResponseEntity.ok(civicIssueService.getAllIssues());
    }

    // Get a civic issue by ID
    @GetMapping("/{id}")
    public ResponseEntity<CivicIssue> getIssueById(
            @PathVariable Long id) {

        return civicIssueService.getIssueById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // Update issue status
    @PutMapping("/{id}/status")
    public ResponseEntity<CivicIssue> updateIssueStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {

        CivicIssue updatedIssue = civicIssueService.updateIssueStatus(
                id,
                request.get("status")
        );

        return ResponseEntity.ok(updatedIssue);
    }

    // Delete issue
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteIssue(@PathVariable Long id) {
        civicIssueService.deleteIssue(id);
        return ResponseEntity.noContent().build();
    }
}
