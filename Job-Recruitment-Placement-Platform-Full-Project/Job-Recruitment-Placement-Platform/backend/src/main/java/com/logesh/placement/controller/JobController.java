package com.logesh.placement.controller;

import com.logesh.placement.model.Job;
import com.logesh.placement.service.JobService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/jobs")
public class JobController {
    private final JobService service;

    public JobController(JobService service) { this.service = service; }

    @GetMapping
    public List<Job> allJobs() { return service.allActive(); }

    @GetMapping("/{id}")
    public Job getJob(@PathVariable Long id) { return service.get(id); }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Job createJob(@RequestBody Job job, @RequestParam Long companyId) {
        return service.create(job, companyId);
    }

    @PutMapping("/{id}")
    public Job updateJob(@PathVariable Long id, @RequestBody Job job,
                         @RequestParam Long companyId) {
        return service.update(id, job, companyId);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteJob(@PathVariable Long id, @RequestParam Long companyId) {
        service.delete(id, companyId);
    }

    @GetMapping("/company/{companyId}")
    public List<Job> companyJobs(@PathVariable Long companyId) {
        return service.byCompany(companyId);
    }
}
