package com.quizmaster.servlet;

import com.google.gson.Gson;
import com.google.gson.JsonObject;
import com.quizmaster.util.DBConnection;
import com.quizmaster.util.PasswordUtil;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import java.io.IOException;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.Map;

@WebServlet("/api/auth/*")
public class AuthServlet extends HttpServlet {
    private final Gson gson = new Gson();

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        resp.setContentType("application/json;charset=UTF-8");
        String path = req.getPathInfo() == null ? "" : req.getPathInfo();

        try {
            JsonObject body = gson.fromJson(req.getReader(), JsonObject.class);
            if ("/register".equals(path)) {
                handleRegister(body, req, resp);
            } else if ("/login".equals(path)) {
                handleLogin(body, req, resp);
            } else if ("/admin-login".equals(path)) {
                handleAdminLogin(body, req, resp);
            } else if ("/logout".equals(path)) {
                HttpSession session = req.getSession(false);
                if (session != null) session.invalidate();
                resp.getWriter().write(gson.toJson(Map.of("ok", true)));
            } else {
                resp.setStatus(HttpServletResponse.SC_NOT_FOUND);
            }
        } catch (SQLException e) {
            resp.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            resp.getWriter().write(gson.toJson(Map.of("error", "Database operation failed")));
        }
    }

    private void handleRegister(JsonObject body, HttpServletRequest req, HttpServletResponse resp)
            throws SQLException, IOException {
        String name = body.get("fullName").getAsString().trim();
        String email = body.get("email").getAsString().trim().toLowerCase();
        String password = body.get("password").getAsString();
        String track = body.has("track") ? body.get("track").getAsString().trim() : "Computer Science";

        String hash = PasswordUtil.hashPassword(password);
        String sql = "INSERT INTO users (full_name, email, password_hash, academic_track) VALUES (?, ?, ?, ?)";

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            ps.setString(1, name);
            ps.setString(2, email);
            ps.setString(3, hash);
            ps.setString(4, track);
            ps.executeUpdate();
            try (ResultSet keys = ps.getGeneratedKeys()) {
                keys.next();
                int userId = keys.getInt(1);
                HttpSession session = req.getSession(true);
                session.setAttribute("userId", userId);
                session.setAttribute("userName", name);
                resp.getWriter().write(gson.toJson(Map.of("userId", userId, "fullName", name, "email", email)));
            }
        }
    }

    private void handleLogin(JsonObject body, HttpServletRequest req, HttpServletResponse resp)
            throws SQLException, IOException {
        String email = body.get("email").getAsString().trim().toLowerCase();
        String password = body.get("password").getAsString();
        String sql = "SELECT id, full_name, password_hash, academic_track FROM users WHERE email = ?";

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, email);
            try (ResultSet rs = ps.executeQuery()) {
                if (!rs.next() || !PasswordUtil.verifyPassword(password, rs.getString("password_hash"))) {
                    resp.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                    resp.getWriter().write(gson.toJson(Map.of("error", "Invalid email or password")));
                    return;
                }
                int userId = rs.getInt("id");
                String fullName = rs.getString("full_name");
                HttpSession session = req.getSession(true);
                session.setAttribute("userId", userId);
                session.setAttribute("userName", fullName);
                resp.getWriter().write(gson.toJson(Map.of("userId", userId, "fullName", fullName, "email", email)));
            }
        }
    }

    private void handleAdminLogin(JsonObject body, HttpServletRequest req, HttpServletResponse resp)
            throws SQLException, IOException {
        String email = body.get("email").getAsString().trim().toLowerCase();
        String password = body.get("password").getAsString();
        String sql = "SELECT id, username, password_hash FROM admins WHERE email = ?";

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, email);
            try (ResultSet rs = ps.executeQuery()) {
                if (!rs.next() || !PasswordUtil.verifyPassword(password, rs.getString("password_hash"))) {
                    resp.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                    resp.getWriter().write(gson.toJson(Map.of("error", "Unauthorized admin credentials")));
                    return;
                }
                HttpSession session = req.getSession(true);
                session.setAttribute("adminId", rs.getInt("id"));
                session.setAttribute("adminUsername", rs.getString("username"));
                resp.getWriter().write(gson.toJson(Map.of("ok", true, "username", rs.getString("username"))));
            }
        }
    }
}
