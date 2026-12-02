package com.logesh.placement.controller;

import com.logesh.placement.model.JobApplication;
import com.logesh.placement.service.ApplicationService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/applications")
public class ApplicationController {
    private final ApplicationService service;

    public ApplicationController(ApplicationService service) { this.service = service; }

    public record ApplyRequest(Long studentId, String resumeUrl) {}
    public record StatusRequest(JobApplication.Status status) {}

    @PostMapping("/job/{jobId}")
    @ResponseStatus(HttpStatus.CREATED)
    public JobApplication apply(@PathVariable Long jobId, @RequestBody ApplyRequest request) {
        return service.apply(jobId, request.studentId(), request.resumeUrl());
    }

    @GetMapping("/student/{studentId}")
    public List<JobApplication> studentApplications(@PathVariable Long studentId) {
        return service.byStudent(studentId);
    }

    @GetMapping("/job/{jobId}")
    public List<JobApplication> jobApplications(@PathVariable Long jobId,
                                                @RequestParam Long companyId) {
        return service.byJob(jobId, companyId);
    }

    @PatchMapping("/{applicationId}/status")
    public JobApplication updateStatus(@PathVariable Long applicationId,
                                       @RequestParam Long companyId,
                                       @RequestBody StatusRequest request) {
        return service.updateStatus(applicationId, companyId, request.status());
    }
}
