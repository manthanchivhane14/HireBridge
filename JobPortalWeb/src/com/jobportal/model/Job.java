package com.jobportal.model;

public class Job {
    private int    jobId;
    private String title;
    private String company;
    private String location;
    private String salary;
    private String description;
    private int    postedBy;
    private String postedAt;

    public Job() {}

    public int    getJobId()                  { return jobId; }
    public void   setJobId(int jobId)         { this.jobId = jobId; }
    public String getTitle()                  { return title; }
    public void   setTitle(String title)      { this.title = title; }
    public String getCompany()                { return company; }
    public void   setCompany(String company)  { this.company = company; }
    public String getLocation()               { return location; }
    public void   setLocation(String loc)     { this.location = loc; }
    public String getSalary()                 { return salary; }
    public void   setSalary(String salary)    { this.salary = salary; }
    public String getDescription()            { return description; }
    public void   setDescription(String desc) { this.description = desc; }
    public int    getPostedBy()               { return postedBy; }
    public void   setPostedBy(int postedBy)   { this.postedBy = postedBy; }
    public String getPostedAt()               { return postedAt; }
    public void   setPostedAt(String postedAt){ this.postedAt = postedAt; }
}
