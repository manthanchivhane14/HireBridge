package com.jobportal.dao;

import com.jobportal.db.DBConnection;
import com.jobportal.model.Job;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class JobDAO {

    public boolean postJob(Job job) {
        String sql = "INSERT INTO jobs (title, company, location, salary, description, posted_by) VALUES (?,?,?,?,?,?)";
        try (Connection con = DBConnection.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setString(1, job.getTitle());
            ps.setString(2, job.getCompany());
            ps.setString(3, job.getLocation());
            ps.setString(4, job.getSalary());
            ps.setString(5, job.getDescription());
            ps.setInt(6, job.getPostedBy());
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }

    public List<Job> getAllJobs() {
        return searchJobs("", "");
    }

    public List<Job> searchJobs(String keyword, String location) {
        List<Job> jobs = new ArrayList<>();
        String sql = "SELECT * FROM jobs WHERE 1=1";
        if (keyword != null && !keyword.trim().isEmpty())
            sql += " AND (title LIKE ? OR company LIKE ? OR description LIKE ?)";
        if (location != null && !location.trim().isEmpty())
            sql += " AND location LIKE ?";
        sql += " ORDER BY posted_at DESC";

        try (Connection con = DBConnection.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {
            int idx = 1;
            if (keyword != null && !keyword.trim().isEmpty()) {
                String kw = "%" + keyword + "%";
                ps.setString(idx++, kw);
                ps.setString(idx++, kw);
                ps.setString(idx++, kw);
            }
            if (location != null && !location.trim().isEmpty())
                ps.setString(idx, "%" + location + "%");

            ResultSet rs = ps.executeQuery();
            while (rs.next()) {
                Job job = mapJob(rs);
                jobs.add(job);
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return jobs;
    }

    public Job getJobById(int jobId) {
        String sql = "SELECT * FROM jobs WHERE job_id = ?";
        try (Connection con = DBConnection.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setInt(1, jobId);
            ResultSet rs = ps.executeQuery();
            if (rs.next()) return mapJob(rs);
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return null;
    }

    public List<Job> getJobsByEmployer(int userId) {
        List<Job> jobs = new ArrayList<>();
        String sql = "SELECT * FROM jobs WHERE posted_by = ? ORDER BY posted_at DESC";
        try (Connection con = DBConnection.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setInt(1, userId);
            ResultSet rs = ps.executeQuery();
            while (rs.next()) jobs.add(mapJob(rs));
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return jobs;
    }

    public boolean deleteJob(int jobId) {
        String sql = "DELETE FROM jobs WHERE job_id = ?";
        try (Connection con = DBConnection.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setInt(1, jobId);
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }

    private Job mapJob(ResultSet rs) throws SQLException {
        Job job = new Job();
        job.setJobId(rs.getInt("job_id"));
        job.setTitle(rs.getString("title"));
        job.setCompany(rs.getString("company"));
        job.setLocation(rs.getString("location"));
        job.setSalary(rs.getString("salary"));
        job.setDescription(rs.getString("description"));
        job.setPostedBy(rs.getInt("posted_by"));
        job.setPostedAt(rs.getString("posted_at"));
        return job;
    }
}
