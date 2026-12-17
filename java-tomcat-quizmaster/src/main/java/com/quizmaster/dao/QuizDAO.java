package com.quizmaster.dao;

import com.quizmaster.util.DBConnection;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class QuizDAO {

    public List<Map<String, Object>> getActiveSubjects() throws SQLException {
        String sql = "SELECT id, slug, name, category, description, accent_color FROM subjects WHERE is_active = 1 ORDER BY id";
        List<Map<String, Object>> list = new ArrayList<>();
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                Map<String, Object> row = new HashMap<>();
                row.put("id", rs.getInt("id"));
                row.put("slug", rs.getString("slug"));
                row.put("name", rs.getString("name"));
                row.put("category", rs.getString("category"));
                row.put("description", rs.getString("description"));
                row.put("accentColor", rs.getString("accent_color"));
                list.add(row);
            }
        }
        return list;
    }

    public List<Map<String, Object>> getQuestions(int subjectId, String difficulty) throws SQLException {
        String sql = "SELECT id, subject_id, difficulty, question_text, option_a, option_b, option_c, option_d, correct_option, explanation " +
                     "FROM questions WHERE subject_id = ? AND difficulty = ? ORDER BY id";
        List<Map<String, Object>> list = new ArrayList<>();
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, subjectId);
            ps.setString(2, difficulty);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    Map<String, Object> row = new HashMap<>();
                    row.put("id", rs.getInt("id"));
                    row.put("subjectId", rs.getInt("subject_id"));
                    row.put("difficulty", rs.getString("difficulty"));
                    row.put("questionText", rs.getString("question_text"));
                    row.put("options", new String[] {
                        rs.getString("option_a"),
                        rs.getString("option_b"),
                        rs.getString("option_c"),
                        rs.getString("option_d")
                    });
                    row.put("correctIndex", rs.getInt("correct_option"));
                    row.put("explanation", rs.getString("explanation"));
                    list.add(row);
                }
            }
        }
        return list;
    }

    public int recordQuizResult(
            int userId, int subjectId, String subjectName, String difficulty,
            int totalQuestions, int correctAnswers, int score, double accuracy, int timeTakenSeconds
    ) throws SQLException {
        String insertResultSql =
                "INSERT INTO quiz_results (user_id, subject_id, difficulty, total_questions, correct_answers, incorrect_answers, score, accuracy, time_taken_seconds) " +
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";
        String insertHistorySql =
                "INSERT INTO quiz_history (user_id, result_id, subject_name, difficulty, score, accuracy, time_taken_seconds) " +
                "VALUES (?, ?, ?, ?, ?, ?, ?)";
        String updateUserSql =
                "UPDATE users SET total_score = total_score + ?, quizzes_taken = quizzes_taken + 1, " +
                "average_accuracy = ((average_accuracy * quizzes_taken) + ?) / (quizzes_taken + 1) WHERE id = ?";

        try (Connection conn = DBConnection.getConnection()) {
            conn.setAutoCommit(false);
            try {
                int resultId;
                try (PreparedStatement ps = conn.prepareStatement(insertResultSql, Statement.RETURN_GENERATED_KEYS)) {
                    ps.setInt(1, userId);
                    ps.setInt(2, subjectId);
                    ps.setString(3, difficulty);
                    ps.setInt(4, totalQuestions);
                    ps.setInt(5, correctAnswers);
                    ps.setInt(6, totalQuestions - correctAnswers);
                    ps.setInt(7, score);
                    ps.setDouble(8, accuracy);
                    ps.setInt(9, timeTakenSeconds);
                    ps.executeUpdate();
                    try (ResultSet keys = ps.getGeneratedKeys()) {
                        if (!keys.next()) throw new SQLException("Failed to retrieve quiz_results ID");
                        resultId = keys.getInt(1);
                    }
                }

                try (PreparedStatement ps = conn.prepareStatement(insertHistorySql)) {
                    ps.setInt(1, userId);
                    ps.setInt(2, resultId);
                    ps.setString(3, subjectName);
                    ps.setString(4, difficulty);
                    ps.setInt(5, score);
                    ps.setDouble(6, accuracy);
                    ps.setInt(7, timeTakenSeconds);
                    ps.executeUpdate();
                }

                try (PreparedStatement ps = conn.prepareStatement(updateUserSql)) {
                    ps.setInt(1, score);
                    ps.setDouble(2, accuracy);
                    ps.setInt(3, userId);
                    ps.executeUpdate();
                }

                conn.commit();
                return resultId;
            } catch (SQLException ex) {
                conn.rollback();
                throw ex;
            }
        }
    }

    public List<Map<String, Object>> getLeaderboard(int limitCount) throws SQLException {
        String sql = "SELECT id, full_name, academic_track, total_score, quizzes_taken, average_accuracy " +
                     "FROM users ORDER BY total_score DESC, average_accuracy DESC LIMIT ?";
        List<Map<String, Object>> list = new ArrayList<>();
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, limitCount);
            try (ResultSet rs = ps.executeQuery()) {
                int rank = 1;
                while (rs.next()) {
                    Map<String, Object> row = new HashMap<>();
                    row.put("rank", rank++);
                    row.put("userId", rs.getInt("id"));
                    row.put("displayName", rs.getString("full_name"));
                    row.put("track", rs.getString("academic_track"));
                    row.put("totalScore", rs.getInt("total_score"));
                    row.put("quizzesTaken", rs.getInt("quizzes_taken"));
                    row.put("averageAccuracy", rs.getDouble("average_accuracy"));
                    list.add(row);
                }
            }
        }
        return list;
    }
}
