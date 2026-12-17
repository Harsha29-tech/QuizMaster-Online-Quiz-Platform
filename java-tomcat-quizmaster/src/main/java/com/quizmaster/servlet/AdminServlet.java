package com.quizmaster.servlet;

import com.google.gson.Gson;
import com.google.gson.JsonObject;
import com.quizmaster.util.DBConnection;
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
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@WebServlet("/api/admin/*")
public class AdminServlet extends HttpServlet {
    private final Gson gson = new Gson();

    private boolean isAuthorizedAdmin(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        HttpSession session = req.getSession(false);
        if (session == null || session.getAttribute("adminId") == null) {
            resp.setStatus(HttpServletResponse.SC_FORBIDDEN);
            resp.getWriter().write(gson.toJson(Map.of("error", "Admin authentication required")));
            return false;
        }
        return true;
    }

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        resp.setContentType("application/json;charset=UTF-8");
        if (!isAuthorizedAdmin(req, resp)) return;

        String path = req.getPathInfo() == null ? "" : req.getPathInfo();
        try (Connection conn = DBConnection.getConnection()) {
            if ("/users".equals(path)) {
                String sql = "SELECT id, full_name, email, academic_track, total_score, quizzes_taken, average_accuracy FROM users ORDER BY created_at DESC";
                List<Map<String, Object>> users = new ArrayList<>();
                try (PreparedStatement ps = conn.prepareStatement(sql); ResultSet rs = ps.executeQuery()) {
                    while (rs.next()) {
                        Map<String, Object> row = new HashMap<>();
                        row.put("id", rs.getInt("id"));
                        row.put("fullName", rs.getString("full_name"));
                        row.put("email", rs.getString("email"));
                        row.put("track", rs.getString("academic_track"));
                        row.put("totalScore", rs.getInt("total_score"));
                        row.put("quizzesTaken", rs.getInt("quizzes_taken"));
                        row.put("averageAccuracy", rs.getDouble("average_accuracy"));
                        users.add(row);
                    }
                }
                resp.getWriter().write(gson.toJson(users));
            } else if ("/results".equals(path)) {
                String sql = "SELECT r.id, u.full_name, s.name AS subject_name, r.difficulty, r.score, r.accuracy, r.created_at " +
                             "FROM quiz_results r JOIN users u ON r.user_id = u.id JOIN subjects s ON r.subject_id = s.id ORDER BY r.created_at DESC LIMIT 100";
                List<Map<String, Object>> results = new ArrayList<>();
                try (PreparedStatement ps = conn.prepareStatement(sql); ResultSet rs = ps.executeQuery()) {
                    while (rs.next()) {
                        Map<String, Object> row = new HashMap<>();
                        row.put("id", rs.getInt("id"));
                        row.put("userName", rs.getString("full_name"));
                        row.put("subjectName", rs.getString("subject_name"));
                        row.put("difficulty", rs.getString("difficulty"));
                        row.put("score", rs.getInt("score"));
                        row.put("accuracy", rs.getDouble("accuracy"));
                        row.put("createdAt", rs.getTimestamp("created_at").toString());
                        results.add(row);
                    }
                }
                resp.getWriter().write(gson.toJson(results));
            } else {
                resp.setStatus(HttpServletResponse.SC_NOT_FOUND);
            }
        } catch (SQLException e) {
            resp.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            resp.getWriter().write(gson.toJson(Map.of("error", "Admin query failed")));
        }
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        resp.setContentType("application/json;charset=UTF-8");
        if (!isAuthorizedAdmin(req, resp)) return;

        String path = req.getPathInfo() == null ? "" : req.getPathInfo();
        JsonObject body = gson.fromJson(req.getReader(), JsonObject.class);

        try (Connection conn = DBConnection.getConnection()) {
            if ("/question".equals(path)) {
                String sql = "INSERT INTO questions (subject_id, difficulty, question_text, option_a, option_b, option_c, option_d, correct_option, explanation) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";
                try (PreparedStatement ps = conn.prepareStatement(sql)) {
                    ps.setInt(1, body.get("subjectId").getAsInt());
                    ps.setString(2, body.get("difficulty").getAsString());
                    ps.setString(3, body.get("questionText").getAsString());
                    ps.setString(4, body.get("optionA").getAsString());
                    ps.setString(5, body.get("optionB").getAsString());
                    ps.setString(6, body.get("optionC").getAsString());
                    ps.setString(7, body.get("optionD").getAsString());
                    ps.setInt(8, body.get("correctOption").getAsInt());
                    ps.setString(9, body.get("explanation").getAsString());
                    ps.executeUpdate();
                }
                resp.getWriter().write(gson.toJson(Map.of("ok", true)));
            } else if ("/subject".equals(path)) {
                String sql = "INSERT INTO subjects (slug, name, category, description, accent_color) VALUES (?, ?, ?, ?, ?)";
                try (PreparedStatement ps = conn.prepareStatement(sql)) {
                    ps.setString(1, body.get("slug").getAsString());
                    ps.setString(2, body.get("name").getAsString());
                    ps.setString(3, body.get("category").getAsString());
                    ps.setString(4, body.get("description").getAsString());
                    ps.setString(5, body.get("accentColor").getAsString());
                    ps.executeUpdate();
                }
                resp.getWriter().write(gson.toJson(Map.of("ok", true)));
            }
        } catch (SQLException e) {
            resp.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            resp.getWriter().write(gson.toJson(Map.of("error", "Admin insert failed")));
        }
    }

    @Override
    protected void doDelete(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        resp.setContentType("application/json;charset=UTF-8");
        if (!isAuthorizedAdmin(req, resp)) return;

        String path = req.getPathInfo() == null ? "" : req.getPathInfo();
        try (Connection conn = DBConnection.getConnection()) {
            if ("/question".equals(path)) {
                int id = Integer.parseInt(req.getParameter("id"));
                try (PreparedStatement ps = conn.prepareStatement("DELETE FROM questions WHERE id = ?")) {
                    ps.setInt(1, id);
                    ps.executeUpdate();
                }
                resp.getWriter().write(gson.toJson(Map.of("deleted", true)));
            }
        } catch (SQLException | NumberFormatException e) {
            resp.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            resp.getWriter().write(gson.toJson(Map.of("error", "Delete failed")));
        }
    }
}
