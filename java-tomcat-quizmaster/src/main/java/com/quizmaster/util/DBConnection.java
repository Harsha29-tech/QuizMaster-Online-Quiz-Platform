package com.quizmaster.util;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

public final class DBConnection {

    private static final String DEFAULT_URL =
            "jdbc:mysql://localhost:3306/quizmaster?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC";

    static {
        try {
            Class.forName("com.mysql.cj.jdbc.Driver");
        } catch (ClassNotFoundException e) {
            throw new IllegalStateException("MySQL JDBC Driver not found on classpath.", e);
        }
    }

    private DBConnection() {}

    public static Connection getConnection() throws SQLException {
        String url = System.getenv("QUIZMASTER_DB_URL");
        String user = System.getenv("QUIZMASTER_DB_USER");
        String pass = System.getenv("QUIZMASTER_DB_PASS");

        if (url == null || url.isBlank()) {
            url = DEFAULT_URL;
        }
        if (user == null || user.isBlank()) {
            user = "root";
        }
        if (pass == null) {
            pass = "";
        }
        return DriverManager.getConnection(url, user, pass);
    }
}
