package com.jobportal.servlet;

import com.jobportal.dao.ApplicationDAO;

import javax.servlet.*;
import javax.servlet.http.*;
import javax.servlet.annotation.WebServlet;
import java.io.IOException;

@WebServlet("/updatestatus")
public class UpdateStatusServlet extends HttpServlet {

    protected void doPost(HttpServletRequest req, HttpServletResponse res)
            throws ServletException, IOException {

        HttpSession session = req.getSession(false);
        if (session == null || session.getAttribute("user") == null) {
            res.sendRedirect("login.jsp");
            return;
        }

        String role = (String) session.getAttribute("userRole");
        if (!"employer".equals(role) && !"admin".equals(role)) {
            res.sendRedirect("dashboard.jsp");
            return;
        }

        int    appId  = Integer.parseInt(req.getParameter("applicationId"));
        String status = req.getParameter("status");

        ApplicationDAO dao = new ApplicationDAO();
        dao.updateStatus(appId, status);
        res.sendRedirect("applications.jsp?msg=updated");
    }
}
