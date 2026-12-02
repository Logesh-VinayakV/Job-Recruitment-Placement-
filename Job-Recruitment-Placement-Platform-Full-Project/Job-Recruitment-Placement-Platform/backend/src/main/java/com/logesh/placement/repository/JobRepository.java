package com.logesh.placement.repository;

import com.logesh.placement.model.Job;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface JobRepository extends JpaRepository<Job, Long> {
    List<Job> findByActiveTrueOrderByPostedAtDesc();
    List<Job> findByPostedByIdOrderByPostedAtDesc(Long userId);
}
