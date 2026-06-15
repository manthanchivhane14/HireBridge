package com.jobportal.servlet;

import com.jobportal.db.DBConnection;

import javax.servlet.*;
import javax.servlet.http.*;
import javax.servlet.annotation.*;
import java.io.*;
import java.sql.*;

@WebServlet("/uploadresume")
@MultipartConfig(maxFileSize = 5 * 1024 * 1024) // 5 MB
public class UploadResumeServlet extends HttpServlet {

    protected void doPost(HttpServletRequest req, HttpServletResponse res)
            throws ServletException, IOException {

        HttpSession session = req.getSession(false);
        if (session == null || session.getAttribute("user") == null) {
            res.sendRedirect("login.jsp");
            return;
        }

        int userId = (int) session.getAttribute("userId");
        Part filePart = req.getPart("resume");
        String fileName = filePart.getSubmittedFileName();

        if (fileName == null || fileName.isEmpty()) {
            req.setAttribute("error", "Please select a file.");
            req.getRequestDispatcher("uploadResume.jsp").forward(req, res);
            return;
        }

        // Save to WebContent/resumes/
        String uploadDir = getServletContext().getRealPath("/resumes");
        File dir = new File(uploadDir);
        if (!dir.exists()) dir.mkdirs();

        String uniqueName = "user_" + userId + "_" + System.currentTimeMillis() + "_" + fileName;
        String filePath   = "/resumes/" + uniqueName;

        filePart.write(uploadDir + File.separator + uniqueName);

        // Save path to DB
        String sql = "INSERT INTO resumes (user_id, file_path) VALUES (?, ?)";
        try (Connection con = DBConnection.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setInt(1, userId);
            ps.setString(2, filePath);
            ps.executeUpdate();
        } catch (SQLException e) {
            e.printStackTrace();
        }

        res.sendRedirect("dashboard.jsp?msg=resumeuploaded");
    }
}
