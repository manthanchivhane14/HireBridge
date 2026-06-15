package com.jobportal.servlet;

import com.jobportal.dao.ApplicationDAO;

import javax.servlet.*;
import javax.servlet.http.*;
import javax.servlet.annotation.WebServlet;
import java.io.IOException;

@WebServlet("/applyjob")
public class ApplyJobServlet extends HttpServlet {

    protected void doPost(HttpServletRequest req, HttpServletResponse res)
            throws ServletException, IOException {

        HttpSession session = req.getSession(false);
        if (session == null || session.getAttribute("user") == null) {
            res.sendRedirect("login.jsp");
            return;
        }

        int userId = (int) session.getAttribute("userId");
        int jobId  = Integer.parseInt(req.getParameter("jobId"));

        ApplicationDAO dao = new ApplicationDAO();

        if (dao.hasApplied(userId, jobId)) {
            res.sendRedirect("jobs.jsp?msg=alreadyapplied");
            return;
        }

        if (dao.applyForJob(userId, jobId)) {
            res.sendRedirect("applications.jsp?msg=applied");
        } else {
            res.sendRedirect("jobs.jsp?error=applyfailed");
        }
    }
}
