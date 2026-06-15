package com.jobportal.service;

import com.jobportal.dto.CompanyDTO;
import com.jobportal.dto.JobDTO;
import com.jobportal.model.Company;
import com.jobportal.repository.CompanyRepository;
import com.jobportal.repository.JobRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CompanyService {

    @Autowired private CompanyRepository companyRepository;
    @Autowired private JobRepository     jobRepository;

    public List<CompanyDTO> getAllCompanies() {
        return companyRepository.findAll().stream().map(CompanyDTO::from).toList();
    }

    public CompanyDTO getCompanyById(Long id) {
        return companyRepository.findById(id).map(CompanyDTO::from).orElse(null);
    }

    public Company getRawById(Long id) {
        return companyRepository.findById(id).orElse(null);
    }

    public CompanyDTO createCompany(Company company) {
        return CompanyDTO.from(companyRepository.save(company));
    }

    public CompanyDTO updateCompany(Long id, Company details) {
        Company company = companyRepository.findById(id).orElse(null);
        if (company == null) return null;
        company.setName(details.getName());
        company.setDescription(details.getDescription());
        company.setIndustry(details.getIndustry());
        company.setCompanySize(details.getCompanySize());
        company.setWebsite(details.getWebsite());
        company.setLocation(details.getLocation());
        company.setLogo(details.getLogo());
        company.setFoundedYear(details.getFoundedYear());
        return CompanyDTO.from(companyRepository.save(company));
    }

    public List<CompanyDTO> searchCompanies(String name) {
        return companyRepository.findByNameContainingIgnoreCase(name)
                .stream().map(CompanyDTO::from).toList();
    }

    public List<JobDTO> getJobsByCompany(Long companyId) {
        return jobRepository.findByCompanyId(companyId)
                .stream().map(JobDTO::from).toList();
    }
}
