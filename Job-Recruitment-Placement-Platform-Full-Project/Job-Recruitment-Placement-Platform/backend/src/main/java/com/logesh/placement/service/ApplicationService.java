package com.logesh.placement.service;

import com.logesh.placement.model.Job;
import com.logesh.placement.model.JobApplication;
import com.logesh.placement.model.User;
import com.logesh.placement.repository.JobApplicationRepository;
import com.logesh.placement.repository.JobRepository;
import com.logesh.placement.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@Service
public class ApplicationService {
    private final JobApplicationRepository applications;
    private final JobRepository jobs;
    private final UserRepository users;

    public ApplicationService(JobApplicationRepository applications, JobRepository jobs, UserRepository users) {
        this.applications = applications;
        this.jobs = jobs;
        this.users = users;
    }

    public JobApplication apply(Long jobId, Long studentId, String resumeUrl) {
        User student = users.findById(studentId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Student not found"));
        if (student.getRole() != User.Role.STUDENT) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only students can apply");
        }
        Job job = jobs.findById(jobId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Job not found"));
        if (!job.isActive()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "This job is closed");
        }
        if (applications.existsByJobIdAndStudentId(jobId, studentId)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "You have already applied");
        }
        JobApplication application = new JobApplication();
        application.setJob(job);
        application.setStudent(student);
        application.setResumeUrl(resumeUrl);
        return applications.save(application);
    }

    public List<JobApplication> byStudent(Long studentId) {
        return applications.findByStudentIdOrderByAppliedAtDesc(studentId);
    }

    public List<JobApplication> byJob(Long jobId, Long companyId) {
        Job job = jobs.findById(jobId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Job not found"));
        if (job.getPostedBy() == null || !job.getPostedBy().getId().equals(companyId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You cannot view these applications");
        }
        return applications.findByJobIdOrderByAppliedAtDesc(jobId);
    }

    public JobApplication updateStatus(Long applicationId, Long companyId, JobApplication.Status status) {
        JobApplication app = applications.findById(applicationId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Application not found"));
        if (app.getJob().getPostedBy() == null || !app.getJob().getPostedBy().getId().equals(companyId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You cannot update this application");
        }
        app.setStatus(status);
        return applications.save(app);
    }
}
