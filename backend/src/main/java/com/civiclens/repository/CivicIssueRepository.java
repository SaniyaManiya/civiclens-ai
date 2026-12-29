package com.civiclens.repository;

import com.civiclens.entity.CivicIssue;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CivicIssueRepository extends JpaRepository<CivicIssue, Long> {

}