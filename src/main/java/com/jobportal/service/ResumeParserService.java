package com.jobportal.service;

import org.apache.tika.Tika;
import org.apache.tika.exception.TikaException;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * Extracts text from uploaded resume files (PDF, DOCX, DOC, TXT)
 * using Apache Tika, then identifies known technical skills.
 */
@Service
public class ResumeParserService {

    private final Tika tika = new Tika();

    // Master skill dictionary — extend as needed
    private static final List<String> SKILL_DICTIONARY = List.of(
        "java", "spring", "spring boot", "spring mvc", "hibernate", "jpa",
        "microservices", "rest api", "restful", "soap",
        "python", "django", "flask", "fastapi",
        "javascript", "typescript", "node.js", "nodejs", "express",
        "react", "react.js", "angular", "vue", "vue.js",
        "html", "css", "bootstrap", "tailwind",
        "sql", "mysql", "postgresql", "oracle", "mongodb", "redis",
        "aws", "azure", "gcp", "docker", "kubernetes", "terraform",
        "git", "github", "gitlab", "ci/cd", "jenkins", "maven", "gradle",
        "kafka", "rabbitmq", "elasticsearch",
        "machine learning", "deep learning", "tensorflow", "pytorch",
        "pandas", "numpy", "scikit-learn",
        "android", "kotlin", "swift", "ios",
        "linux", "bash", "shell scripting",
        "agile", "scrum", "jira", "devops"
    );

    /**
     * Extracts raw text from a MultipartFile resume.
     */
    public String extractText(MultipartFile file) throws IOException, TikaException {
        try (InputStream stream = file.getInputStream()) {
            return tika.parseToString(stream);
        }
    }

    /**
     * Extracts text from a file on disk by path.
     */
    public String extractTextFromPath(String filePath) {
        try {
            return tika.parseToString(new java.io.File(filePath));
        } catch (Exception e) {
            System.err.println("Tika parse failed for " + filePath + ": " + e.getMessage());
            return "";
        }
    }

    /**
     * Identifies skills from raw resume text.
     * Returns a deduplicated list of matched skill names (title-cased).
     */
    public List<String> extractSkills(String resumeText) {
        if (resumeText == null || resumeText.isBlank()) return List.of();

        String lower = resumeText.toLowerCase(Locale.ROOT);
        List<String> found = new ArrayList<>();

        for (String skill : SKILL_DICTIONARY) {
            if (lower.contains(skill) && !found.contains(toTitleCase(skill))) {
                found.add(toTitleCase(skill));
            }
        }
        return found;
    }

    /**
     * Convenience method: extract text from file then identify skills.
     */
    public List<String> parseSkillsFromFile(MultipartFile file) {
        try {
            String text = extractText(file);
            return extractSkills(text);
        } catch (Exception e) {
            System.err.println("Resume skill extraction failed: " + e.getMessage());
            return List.of();
        }
    }

    /**
     * Converts comma-separated skills string back to a list.
     */
    public List<String> skillsFromString(String csv) {
        if (csv == null || csv.isBlank()) return List.of();
        return List.of(csv.split(",\\s*"));
    }

    /**
     * Converts a skill list to a comma-separated string for DB storage.
     */
    public String skillsToString(List<String> skills) {
        return String.join(", ", skills);
    }

    // ---- private ----
    private String toTitleCase(String s) {
        if (s == null || s.isBlank()) return s;
        String[] words = s.split(" ");
        StringBuilder sb = new StringBuilder();
        for (String w : words) {
            if (!w.isEmpty()) {
                sb.append(Character.toUpperCase(w.charAt(0)))
                  .append(w.substring(1)).append(" ");
            }
        }
        return sb.toString().trim();
    }
}
