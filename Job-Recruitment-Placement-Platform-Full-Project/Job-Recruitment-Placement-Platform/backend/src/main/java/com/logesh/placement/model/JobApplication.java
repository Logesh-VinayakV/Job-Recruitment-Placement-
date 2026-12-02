package com.logesh.placement.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "job_applications",
       uniqueConstraints = @UniqueConstraint(columnNames = {"job_id", "student_id"}))
public class JobApplication {
    public enum Status { APPLIED, UNDER_REVIEW, SHORTLISTED, REJECTED, SELECTED }

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(optional = false)
    @JoinColumn(name = "job_id")
    private Job job;
    @ManyToOne(optional = false)
    @JoinColumn(name = "student_id")
    private User student;
    private String resumeUrl;
    @Enumerated(EnumType.STRING)
    private Status status = Status.APPLIED;
    private LocalDateTime appliedAt;

    @PrePersist
    void onCreate() { appliedAt = LocalDateTime.now(); }

    public JobApplication() {}
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Job getJob() { return job; }
    public void setJob(Job job) { this.job = job; }
    public User getStudent() { return student; }
    public void setStudent(User student) { this.student = student; }
    public String getResumeUrl() { return resumeUrl; }
    public void setResumeUrl(String resumeUrl) { this.resumeUrl = resumeUrl; }
    public Status getStatus() { return status; }
    public void setStatus(Status status) { this.status = status; }
    public LocalDateTime getAppliedAt() { return appliedAt; }
}
