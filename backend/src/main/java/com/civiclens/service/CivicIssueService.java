
package com.civiclens.service;

import com.civiclens.entity.CivicIssue;
import com.civiclens.repository.CivicIssueRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;
import java.util.Set;

@Service
public class CivicIssueService {

    private final CivicIssueRepository civicIssueRepository;

    public CivicIssueService(CivicIssueRepository civicIssueRepository) {
        this.civicIssueRepository = civicIssueRepository;
    }

    // Create a new civic issue
    public CivicIssue createIssue(CivicIssue issue) {
        return civicIssueRepository.save(issue);
    }

    // Get all civic issues
    public List<CivicIssue> getAllIssues() {
        return civicIssueRepository.findAll();
    }

    // Get an issue by ID
    public Optional<CivicIssue> getIssueById(Long id) {
        return civicIssueRepository.findById(id);
    }

    // Update the status of a civic issue
    public CivicIssue updateIssueStatus(Long id, String newStatus) {

        CivicIssue issue = civicIssueRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Civic issue not found"
                ));

        Set<String> validStatuses = Set.of(
                "REPORTED",
                "IN_PROGRESS",
                "RESOLVED"
        );

        if (newStatus == null || !validStatuses.contains(newStatus)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid issue status"
            );
        }

        issue.setStatus(newStatus);

        return civicIssueRepository.save(issue);
    }

    // Delete an issue
    public void deleteIssue(Long id) {
        civicIssueRepository.deleteById(id);
    }
}
