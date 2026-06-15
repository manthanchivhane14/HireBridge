package com.jobportal.servlet;

import com.jobportal.dao.JobDAO;
import com.jobportal.model.Job;

import javax.servlet.*;
import javax.servlet.http.*;
import javax.servlet.annotation.WebServlet;
import java.io.IOException;

@WebServlet("/postjob")
public class PostJobServlet extends HttpServlet {

    protected void doPost(HttpServletRequest req, HttpServletResponse res)
            throws ServletException, IOException {

        HttpSession session = req.getSession(false);
        if (session == null || session.getAttribute("user") == null) {
            res.sendRedirect("login.jsp");
            return;
        }

        String role = (String) session.getAttribute("userRole");
        if (!"employer".equals(role) && !"admin".equals(role)) {
            res.sendRedirect("dashboard.jsp?error=unauthorized");
            return;
        }

        int userId = (int) session.getAttribute("userId");

        Job job = new Job();
        job.setTitle(req.getParameter("title").trim());
        job.setCompany(req.getParameter("company").trim());
        job.setLocation(req.getParameter("location").trim());
        job.setSalary(req.getParameter("salary").trim());
        job.setDescription(req.getParameter("description").trim());
        job.setPostedBy(userId);

        JobDAO dao = new JobDAO();
        if (dao.postJob(job)) {
            res.sendRedirect("jobs.jsp?msg=posted");
        } else {
            req.setAttribute("error", "Failed to post job. Try again.");
            req.getRequestDispatcher("postjob.jsp").forward(req, res);
        }
    }

    protected void doGet(HttpServletRequest req, HttpServletResponse res)
            throws ServletException, IOException {
        res.sendRedirect("postjob.jsp");
    }
}
