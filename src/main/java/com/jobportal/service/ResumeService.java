package com.jobportal.service;

import com.jobportal.model.User;
import com.jobportal.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.UUID;

@Service
public class ResumeService {

    @Autowired private UserRepository      userRepository;
    @Autowired private ResumeParserService resumeParserService;

    @Value("${app.resume.dir:uploads/resumes}")
    private String uploadDir;

    private static final long   MAX_SIZE_BYTES = 10 * 1024 * 1024;
    private static final String ALLOWED_TYPE   = "application/pdf";

    /**
     * Validates, saves the PDF, updates resumePath on the User,
     * extracts skills from the PDF and writes them to User.skills.
     */
    public String uploadResume(Long userId, MultipartFile file) throws IOException {

        if (file == null || file.isEmpty())
            throw new IllegalArgumentException("No file provided.");
        if (!ALLOWED_TYPE.equals(file.getContentType()))
            throw new IllegalArgumentException("Only PDF files are accepted.");
        if (file.getSize() > MAX_SIZE_BYTES)
            throw new IllegalArgumentException("File size must not exceed 10 MB.");

        // Save to disk — use absolute path so it resolves correctly regardless of working dir
        String filename  = "resume_" + userId + "_" + UUID.randomUUID() + ".pdf";
        Path   directory = Paths.get(uploadDir);
        if (!directory.isAbsolute()) {
            directory = Paths.get(System.getProperty("user.dir")).resolve(directory);
        }
        Files.createDirectories(directory);
        Path filePath = directory.resolve(filename);
        Files.copy(file.getInputStream(), filePath,
                java.nio.file.StandardCopyOption.REPLACE_EXISTING);

        String absolutePath = filePath.toAbsolutePath().toString();

        // Persist path + extracted skills on User entity
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + userId));
        user.setResumePath(absolutePath);

        // Extract skills from the uploaded PDF and save to User.skills
        List<String> extracted = resumeParserService.parseSkillsFromFile(file);
        if (!extracted.isEmpty()) {
            user.setSkills(resumeParserService.skillsToString(extracted));
        }

        userRepository.save(user);
        return absolutePath;
    }

    /**
     * Returns skills extracted from the user's stored resume file.
     * Falls back to User.skills if the file is unavailable.
     */
    public List<String> extractSkillsForUser(Long userId) {
        return userRepository.findById(userId).map(user -> {
            if (user.getResumePath() != null) {
                // Resolve to absolute path before reading
                Path p = Paths.get(user.getResumePath());
                if (!p.isAbsolute()) {
                    p = Paths.get(System.getProperty("user.dir")).resolve(p);
                }
                String text = resumeParserService.extractTextFromPath(p.toString());
                List<String> fromFile = resumeParserService.extractSkills(text);
                if (!fromFile.isEmpty()) return fromFile;
            }
            // Fall back to stored skills field
            if (user.getSkills() != null && !user.getSkills().isBlank()) {
                return resumeParserService.skillsFromString(user.getSkills());
            }
            return List.<String>of();
        }).orElse(List.of());
    }
}
