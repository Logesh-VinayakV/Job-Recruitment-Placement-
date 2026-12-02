package com.logesh.placement.service;

import com.logesh.placement.model.Job;
import com.logesh.placement.model.User;
import com.logesh.placement.repository.JobRepository;
import com.logesh.placement.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@Service
public class JobService {
    private final JobRepository jobs;
    private final UserRepository users;

    public JobService(JobRepository jobs, UserRepository users) {
        this.jobs = jobs;
        this.users = users;
    }

    public List<Job> allActive() { return jobs.findByActiveTrueOrderByPostedAtDesc(); }

    public Job get(Long id) {
        return jobs.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Job not found"));
    }

    public Job create(Job job, Long companyId) {
        User company = users.findById(companyId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Company user not found"));
        if (company.getRole() != User.Role.COMPANY) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only company accounts can post jobs");
        }
        job.setId(null);
        job.setPostedBy(company);
        if (job.getCompanyName() == null || job.getCompanyName().isBlank()) {
            job.setCompanyName(company.getName());
        }
        return jobs.save(job);
    }

    public Job update(Long id, Job input, Long companyId) {
        Job job = get(id);
        if (job.getPostedBy() == null || !job.getPostedBy().getId().equals(companyId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You cannot edit this job");
        }
        job.setTitle(input.getTitle());
        job.setDescription(input.getDescription());
        job.setLocation(input.getLocation());
        job.setJobType(input.getJobType());
        job.setSalaryRange(input.getSalaryRange());
        job.setRequiredSkills(input.getRequiredSkills());
        job.setExperience(input.getExperience());
        job.setActive(input.isActive());
        return jobs.save(job);
    }

    public void delete(Long id, Long companyId) {
        Job job = get(id);
        if (job.getPostedBy() == null || !job.getPostedBy().getId().equals(companyId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You cannot delete this job");
        }
        jobs.delete(job);
    }

    public List<Job> byCompany(Long companyId) {
        return jobs.findByPostedByIdOrderByPostedAtDesc(companyId);
    }
}
