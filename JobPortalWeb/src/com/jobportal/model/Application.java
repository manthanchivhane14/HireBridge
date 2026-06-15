package com.jobportal.model;

public class Application {
    private int    applicationId;
    private int    userId;
    private int    jobId;
    private String applyDate;
    private String status;
    // Joined fields
    private String jobTitle;
    private String company;
    private String applicantName;
    private String applicantEmail;

    public Application() {}

    public int    getApplicationId()              { return applicationId; }
    public void   setApplicationId(int id)        { this.applicationId = id; }
    public int    getUserId()                     { return userId; }
    public void   setUserId(int userId)           { this.userId = userId; }
    public int    getJobId()                      { return jobId; }
    public void   setJobId(int jobId)             { this.jobId = jobId; }
    public String getApplyDate()                  { return applyDate; }
    public void   setApplyDate(String applyDate)  { this.applyDate = applyDate; }
    public String getStatus()                     { return status; }
    public void   setStatus(String status)        { this.status = status; }
    public String getJobTitle()                   { return jobTitle; }
    public void   setJobTitle(String jobTitle)    { this.jobTitle = jobTitle; }
    public String getCompany()                    { return company; }
    public void   setCompany(String company)      { this.company = company; }
    public String getApplicantName()              { return applicantName; }
    public void   setApplicantName(String name)   { this.applicantName = name; }
    public String getApplicantEmail()             { return applicantEmail; }
    public void   setApplicantEmail(String email) { this.applicantEmail = email; }
}
