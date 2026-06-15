package com.jobportal.controller;

import com.jobportal.dto.ProjectDTO;
import com.jobportal.model.Project;
import com.jobportal.model.User;
import com.jobportal.repository.ProjectRepository;
import com.jobportal.repository.UserRepository;
import com.jobportal.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/projects")
@CrossOrigin(origins = "http://localhost:3000")
public class ProjectController {

    @Autowired private ProjectRepository projectRepository;
    @Autowired private UserRepository    userRepository;
    @Autowired private JwtUtil           jwtUtil;

    /** GET /api/projects — list logged-in user's projects */
    @GetMapping
    public ResponseEntity<List<ProjectDTO>> getProjects(
            @RequestHeader("Authorization") String authHeader) {
        User user = resolveUser(authHeader);
        if (user == null) return ResponseEntity.notFound().build();
        List<ProjectDTO> list = projectRepository.findByUserId(user.getId())
                .stream().map(ProjectDTO::from).toList();
        return ResponseEntity.ok(list);
    }

    /** POST /api/projects — add a project */
    @PostMapping
    public ResponseEntity<?> addProject(
            @RequestHeader("Authorization") String authHeader,
            @RequestBody ProjectDTO dto) {
        User user = resolveUser(authHeader);
        if (user == null) return ResponseEntity.notFound().build();

        if (dto.getTitle() == null || dto.getTitle().isBlank())
            return ResponseEntity.badRequest().body(Map.of("error", "Title is required."));

        Project project = new Project();
        project.setTitle(dto.getTitle());
        project.setDescription(dto.getDescription());
        project.setTechStack(dto.getTechStack());
        project.setUser(user);

        return ResponseEntity.ok(ProjectDTO.from(projectRepository.save(project)));
    }

    /** DELETE /api/projects/{id} — delete own project */
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteProject(
            @RequestHeader("Authorization") String authHeader,
            @PathVariable Long id) {
        User user    = resolveUser(authHeader);
        Project proj = projectRepository.findById(id).orElse(null);

        if (proj == null) return ResponseEntity.notFound().build();
        if (user == null || !proj.getUser().getId().equals(user.getId()))
            return ResponseEntity.status(403).body(Map.of("error", "Not your project."));

        projectRepository.delete(proj);
        return ResponseEntity.ok(Map.of("message", "Project deleted."));
    }

    private User resolveUser(String authHeader) {
        try {
            String email = jwtUtil.extractEmail(authHeader.substring(7));
            return userRepository.findByEmail(email).orElse(null);
        } catch (Exception e) { return null; }
    }
}
