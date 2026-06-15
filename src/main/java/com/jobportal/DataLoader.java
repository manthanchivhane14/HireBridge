package com.jobportal;

import com.jobportal.model.Company;
import com.jobportal.model.Job;
import com.jobportal.repository.CompanyRepository;
import com.jobportal.repository.JobRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.LocalDateTime;
import java.util.List;

@Configuration
public class DataLoader {

    @Autowired private JobRepository     jobRepository;
    @Autowired private CompanyRepository companyRepository;

    @Bean
    public CommandLineRunner loadDemoJobs() {
        return args -> {
            if (jobRepository.count() > 0) return; // skip if data already exists

            // ── 1. Persist Company entities first ──────────────────────────
            Company infosys     = saveCompany("Infosys",      "IT Consulting",    "Bangalore", "500,000+", "https://infosys.com");
            Company wipro       = saveCompany("Wipro",        "IT Services",      "Hyderabad", "250,000+", "https://wipro.com");
            Company amazon      = saveCompany("Amazon India", "E-Commerce/Cloud", "Chennai",   "100,000+", "https://amazon.in");
            Company flipkart    = saveCompany("Flipkart",     "E-Commerce",       "Bangalore", "50,000+",  "https://flipkart.com");
            Company paytm       = saveCompany("Paytm",        "FinTech",          "Noida",     "10,000+",  "https://paytm.com");

            // ── 2. Persist Jobs linked to Company entities ─────────────────
            jobRepository.saveAll(List.of(

                buildJob("Java Developer", infosys, "Bangalore", "5 LPA", "8 LPA",
                    "Full-time", "On-site",
                    "Java, Spring Boot, REST APIs, Hibernate",
                    "Build and maintain Java-based backend services for enterprise clients.",
                    "2", "4"),

                buildJob("Frontend Developer", infosys, "Pune", "6 LPA", "9 LPA",
                    "Full-time", "Hybrid",
                    "React.js, JavaScript, HTML5, CSS3, Redux",
                    "Develop responsive UI components and integrate with REST APIs.",
                    "1", "3"),

                buildJob("Full Stack Developer", wipro, "Hyderabad", "7 LPA", "11 LPA",
                    "Full-time", "Hybrid",
                    "React, Node.js, MongoDB, Docker, Git",
                    "Work across frontend and backend to deliver end-to-end features.",
                    "2", "5"),

                buildJob("DevOps Engineer", wipro, "Bangalore", "8 LPA", "13 LPA",
                    "Full-time", "On-site",
                    "AWS, Docker, Kubernetes, Jenkins, Terraform",
                    "Manage CI/CD pipelines and cloud infrastructure for large-scale deployments.",
                    "3", "6"),

                buildJob("Backend Engineer", amazon, "Chennai", "9 LPA", "14 LPA",
                    "Full-time", "On-site",
                    "Java, Microservices, AWS, Kafka, Spring Boot",
                    "Design and build scalable backend systems handling millions of requests.",
                    "3", "6"),

                buildJob("Cloud Solutions Architect", amazon, "Hyderabad", "20 LPA", "35 LPA",
                    "Full-time", "Hybrid",
                    "AWS, Azure, Cloud Architecture, Microservices, Terraform",
                    "Design cloud infrastructure solutions for Amazon's India operations.",
                    "5", "10"),

                buildJob("Software Engineer", flipkart, "Bangalore", "8 LPA", "12 LPA",
                    "Full-time", "On-site",
                    "Java, Python, SQL, System Design, Algorithms",
                    "Build and optimize core platform features used by millions of shoppers.",
                    "1", "4"),

                buildJob("Android Developer", flipkart, "Bangalore", "7 LPA", "11 LPA",
                    "Full-time", "On-site",
                    "Kotlin, Android SDK, MVVM, Retrofit, Jetpack Compose",
                    "Build and maintain the Flipkart Android app for 100M+ users.",
                    "2", "5"),

                buildJob("Product Manager", paytm, "Noida", "15 LPA", "25 LPA",
                    "Full-time", "Hybrid",
                    "Product Strategy, Agile, SQL, Analytics, JIRA",
                    "Lead product strategy for Paytm's payments and financial services platform.",
                    "4", "8"),

                buildJob("UI/UX Designer", paytm, "Noida", "6 LPA", "10 LPA",
                    "Full-time", "Hybrid",
                    "Figma, Adobe XD, Prototyping, User Research, Design Systems",
                    "Design intuitive user experiences for Paytm's mobile and web products.",
                    "2", "5")
            ));

            System.out.println("✅ Demo companies and jobs loaded successfully.");
        };
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private Company saveCompany(String name, String industry, String location,
                                String size, String website) {
        Company c = new Company();
        c.setName(name);
        c.setIndustry(industry);
        c.setLocation(location);
        c.setCompanySize(size);
        c.setWebsite(website);
        c.setRating(4.0 + Math.random() * 0.9); // random 4.0–4.9
        c.setReviewCount((int)(50 + Math.random() * 450));
        return companyRepository.save(c);
    }

    private Job buildJob(String title, Company company, String location,
                         String minSalary, String maxSalary, String type,
                         String workMode, String skills, String description,
                         String expMin, String expMax) {
        Job job = new Job();
        job.setTitle(title);
        job.setCompany(company);          // ← links the persisted Company entity
        job.setLocation(location);
        job.setMinSalary(minSalary);
        job.setMaxSalary(maxSalary);
        job.setType(type);
        job.setWorkMode(workMode);
        job.setSkills(skills);
        job.setDescription(description);
        job.setExperienceMin(expMin);
        job.setExperienceMax(expMax);
        job.setStatus("ACTIVE");
        job.setOpenings(3);
        job.setIndustry("Information Technology");
        job.setEducation("B.Tech / B.E. / MCA");
        job.setPostedDate(LocalDateTime.now());
        job.setDeadline(LocalDateTime.now().plusDays(30));
        return job;
    }
}
