# Quiz Master – NetBeans IDE & Apache Tomcat 10.1 Setup Guide

## Folder Structure
```text
java-tomcat-quizmaster/
├── pom.xml
├── sql/
│   └── quizmaster.sql
└── src/
    └── main/
        ├── java/com/quizmaster/
        │   ├── util/
        │   │   ├── DBConnection.java
        │   │   └── PasswordUtil.java
        │   ├── dao/
        │   │   └── QuizDAO.java
        │   └── servlet/
        │       ├── AuthServlet.java
        │       ├── QuizServlet.java
        │       ├── LeaderboardServlet.java
        │       └── AdminServlet.java
        └── webapp/
            └── WEB-INF/
                └── web.xml
```

## Step 1: Set Up MySQL Database (`quizmaster`)
1. Start MySQL 8.0+ on `localhost:3306`.
2. Run the schema and seed script:
   ```bash
   mysql -u root -p < sql/quizmaster.sql
   ```
3. Verify the 6 tables exist inside `quizmaster`:
   `users`, `admins`, `subjects`, `questions`, `quiz_results`, `quiz_history`.

## Step 2: Configure Environment Variables for JDBC
Set these environment variables in Apache Tomcat's `setenv.sh` (or `setenv.bat` on Windows) or NetBeans Run Properties:
- `QUIZMASTER_DB_URL=jdbc:mysql://localhost:3306/quizmaster?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC`
- `QUIZMASTER_DB_USER=root`
- `QUIZMASTER_DB_PASS=your_mysql_password`

## Step 3: Import & Run in NetBeans IDE + Apache Tomcat 10.1
1. Install **JDK 17+** and **Apache Tomcat 10.1** (Jakarta EE 10 / `jakarta.servlet.*`).
2. In NetBeans IDE: **Tools → Servers → Add Server → Apache Tomcat or TomEE**, point to your Tomcat 10.1 directory.
3. Choose **File → Open Project** and select `java-tomcat-quizmaster/` (Maven Web Application).
4. Right-click the project → **Properties → Run**, choose **Apache Tomcat 10.1** and Java **JDK 17+**.
5. Click **Run Project** (F6). NetBeans compiles the WAR and opens `http://localhost:8080/QuizMaster/`.
