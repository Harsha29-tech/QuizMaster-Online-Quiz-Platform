package com.quizmaster.servlet;

import com.google.gson.Gson;
import com.google.gson.JsonObject;
import com.quizmaster.dao.QuizDAO;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import java.io.IOException;
import java.sql.SQLException;
import java.util.Map;

@WebServlet("/api/quiz/*")
public class QuizServlet extends HttpServlet {
    private final Gson gson = new Gson();
    private final QuizDAO quizDAO = new QuizDAO();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        resp.setContentType("application/json;charset=UTF-8");
        String path = req.getPathInfo() == null ? "" : req.getPathInfo();

        try {
            if ("/subjects".equals(path)) {
                resp.getWriter().write(gson.toJson(quizDAO.getActiveSubjects()));
            } else if ("/questions".equals(path)) {
                int subjectId = Integer.parseInt(req.getParameter("subjectId"));
                String difficulty = req.getParameter("difficulty");
                resp.getWriter().write(gson.toJson(quizDAO.getQuestions(subjectId, difficulty)));
            } else {
                resp.setStatus(HttpServletResponse.SC_NOT_FOUND);
            }
        } catch (SQLException | NumberFormatException e) {
            resp.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            resp.getWriter().write(gson.toJson(Map.of("error", "Unable to load quiz data")));
        }
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        resp.setContentType("application/json;charset=UTF-8");
        HttpSession session = req.getSession(false);
        if (session == null || session.getAttribute("userId") == null) {
            resp.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            resp.getWriter().write(gson.toJson(Map.of("error", "Sign in required")));
            return;
        }

        try {
            int userId = (int) session.getAttribute("userId");
            JsonObject body = gson.fromJson(req.getReader(), JsonObject.class);
            int subjectId = body.get("subjectId").getAsInt();
            String subjectName = body.get("subjectName").getAsString();
            String difficulty = body.get("difficulty").getAsString();
            int totalQuestions = body.get("totalQuestions").getAsInt();
            int correctAnswers = body.get("correctAnswers").getAsInt();
            int score = body.get("score").getAsInt();
            double accuracy = body.get("accuracy").getAsDouble();
            int timeTakenSeconds = body.get("timeTakenSeconds").getAsInt();

            int resultId = quizDAO.recordQuizResult(
                    userId, subjectId, subjectName, difficulty,
                    totalQuestions, correctAnswers, score, accuracy, timeTakenSeconds
            );
            resp.getWriter().write(gson.toJson(Map.of("resultId", resultId, "saved", true)));
        } catch (SQLException e) {
            resp.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            resp.getWriter().write(gson.toJson(Map.of("error", "Failed to save quiz attempt")));
        }
    }
}
