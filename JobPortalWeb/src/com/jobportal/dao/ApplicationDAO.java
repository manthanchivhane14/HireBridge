package com.jobportal.dao;

import com.jobportal.db.DBConnection;
import com.jobportal.model.Application;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class ApplicationDAO {

    public boolean applyForJob(int userId, int jobId) {
        if (hasApplied(userId, jobId)) return false;
        String sql = "INSERT INTO applications (user_id, job_id) VALUES (?, ?)";
        try (Connection con = DBConnection.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setInt(1, userId);
            ps.setInt(2, jobId);
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }

    public boolean hasApplied(int userId, int jobId) {
        String sql = "SELECT application_id FROM applications WHERE user_id=? AND job_id=?";
        try (Connection con = DBConnection.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setInt(1, userId);
            ps.setInt(2, jobId);
            return ps.executeQuery().next();
        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }

    public List<Application> getApplicationsByUser(int userId) {
        List<Application> list = new ArrayList<>();
        String sql = "SELECT a.*, j.title AS job_title, j.company FROM applications a " +
                     "JOIN jobs j ON a.job_id = j.job_id WHERE a.user_id = ? ORDER BY a.apply_date DESC";
        try (Connection con = DBConnection.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setInt(1, userId);
            ResultSet rs = ps.executeQuery();
            while (rs.next()) {
                Application app = new Application();
                app.setApplicationId(rs.getInt("application_id"));
                app.setUserId(rs.getInt("user_id"));
                app.setJobId(rs.getInt("job_id"));
                app.setApplyDate(rs.getString("apply_date"));
                app.setStatus(rs.getString("status"));
                app.setJobTitle(rs.getString("job_title"));
                app.setCompany(rs.getString("company"));
                list.add(app);
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return list;
    }

    public List<Application> getApplicationsByJob(int jobId) {
        List<Application> list = new ArrayList<>();
        String sql = "SELECT a.*, u.name AS applicant_name, u.email AS applicant_email " +
                     "FROM applications a JOIN users u ON a.user_id = u.user_id " +
                     "WHERE a.job_id = ? ORDER BY a.apply_date DESC";
        try (Connection con = DBConnection.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setInt(1, jobId);
            ResultSet rs = ps.executeQuery();
            while (rs.next()) {
                Application app = new Application();
                app.setApplicationId(rs.getInt("application_id"));
                app.setUserId(rs.getInt("user_id"));
                app.setJobId(rs.getInt("job_id"));
                app.setApplyDate(rs.getString("apply_date"));
                app.setStatus(rs.getString("status"));
                app.setApplicantName(rs.getString("applicant_name"));
                app.setApplicantEmail(rs.getString("applicant_email"));
                list.add(app);
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return list;
    }

    public List<Application> getAllApplications() {
        List<Application> list = new ArrayList<>();
        String sql = "SELECT a.*, j.title AS job_title, j.company, u.name AS applicant_name, u.email AS applicant_email " +
                     "FROM applications a JOIN jobs j ON a.job_id = j.job_id " +
                     "JOIN users u ON a.user_id = u.user_id ORDER BY a.apply_date DESC";
        try (Connection con = DBConnection.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ResultSet rs = ps.executeQuery();
            while (rs.next()) {
                Application app = new Application();
                app.setApplicationId(rs.getInt("application_id"));
                app.setUserId(rs.getInt("user_id"));
                app.setJobId(rs.getInt("job_id"));
                app.setApplyDate(rs.getString("apply_date"));
                app.setStatus(rs.getString("status"));
                app.setJobTitle(rs.getString("job_title"));
                app.setCompany(rs.getString("company"));
                app.setApplicantName(rs.getString("applicant_name"));
                app.setApplicantEmail(rs.getString("applicant_email"));
                list.add(app);
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return list;
    }

    public boolean updateStatus(int applicationId, String status) {
        String sql = "UPDATE applications SET status = ? WHERE application_id = ?";
        try (Connection con = DBConnection.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setString(1, status);
            ps.setInt(2, applicationId);
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }
}
