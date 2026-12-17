-- Quiz Master MySQL 8+ Database Schema & Sample Seed Data
CREATE DATABASE IF NOT EXISTS quizmaster
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE quizmaster;

-- 1. Users table
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(80) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  academic_track VARCHAR(80) NOT NULL DEFAULT 'Computer Science',
  total_score INT NOT NULL DEFAULT 0,
  quizzes_taken INT NOT NULL DEFAULT 0,
  average_accuracy DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. Admins table
CREATE TABLE IF NOT EXISTS admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(64) NOT NULL UNIQUE,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3. Subjects table
CREATE TABLE IF NOT EXISTS subjects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(64) NOT NULL UNIQUE,
  name VARCHAR(80) NOT NULL UNIQUE,
  category VARCHAR(60) NOT NULL,
  description VARCHAR(300) NOT NULL,
  accent_color VARCHAR(30) NOT NULL DEFAULT '#2563EB',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4. Questions table
CREATE TABLE IF NOT EXISTS questions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  subject_id INT NOT NULL,
  difficulty ENUM('Easy', 'Medium', 'Hard') NOT NULL,
  question_text VARCHAR(600) NOT NULL,
  option_a VARCHAR(240) NOT NULL,
  option_b VARCHAR(240) NOT NULL,
  option_c VARCHAR(240) NOT NULL,
  option_d VARCHAR(240) NOT NULL,
  correct_option TINYINT NOT NULL CHECK (correct_option BETWEEN 0 AND 3),
  explanation VARCHAR(500) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_questions_subject FOREIGN KEY (subject_id)
    REFERENCES subjects(id) ON DELETE CASCADE
);

-- 5. Quiz Results table
CREATE TABLE IF NOT EXISTS quiz_results (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  subject_id INT NOT NULL,
  difficulty ENUM('Easy', 'Medium', 'Hard') NOT NULL,
  total_questions INT NOT NULL,
  correct_answers INT NOT NULL,
  incorrect_answers INT NOT NULL,
  score INT NOT NULL,
  accuracy DECIMAL(5,2) NOT NULL,
  time_taken_seconds INT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_results_user FOREIGN KEY (user_id)
    REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_results_subject FOREIGN KEY (subject_id)
    REFERENCES subjects(id) ON DELETE CASCADE
);

-- 6. Quiz History table
CREATE TABLE IF NOT EXISTS quiz_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  result_id INT NOT NULL,
  subject_name VARCHAR(80) NOT NULL,
  difficulty ENUM('Easy', 'Medium', 'Hard') NOT NULL,
  score INT NOT NULL,
  accuracy DECIMAL(5,2) NOT NULL,
  time_taken_seconds INT NOT NULL,
  attempted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_history_user FOREIGN KEY (user_id)
    REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_history_result FOREIGN KEY (result_id)
    REFERENCES quiz_results(id) ON DELETE CASCADE
);

CREATE INDEX idx_questions_subject_diff ON questions(subject_id, difficulty);
CREATE INDEX idx_results_user ON quiz_results(user_id, created_at DESC);
CREATE INDEX idx_history_user ON quiz_history(user_id, attempted_at DESC);
CREATE INDEX idx_users_leaderboard ON users(total_score DESC, average_accuracy DESC);

-- Seed 8 Subjects
INSERT INTO subjects (slug, name, category, description, accent_color) VALUES
('java-programming', 'Java Programming', 'Programming', 'Object-oriented principles, JVM memory model, collections framework, streams, and concurrency.', '#2563EB'),
('python-programming', 'Python Programming', 'Programming', 'Data structures, list comprehensions, decorators, generators, and standard library fluency.', '#059669'),
('c-programming', 'C Programming', 'Programming', 'Pointers, manual memory management, structs, preprocessor directives, and low-level execution.', '#475569'),
('mathematics', 'Mathematics', 'STEM', 'Calculus, linear algebra, discrete probability, number theory, and analytical problem solving.', '#7C3AED'),
('computer-science', 'Computer Science', 'STEM', 'Algorithms, Big-O complexity, operating systems, computer networks, and relational databases.', '#0284C7'),
('general-knowledge', 'General Knowledge', 'General', 'World geography, international institutions, historical milestones, economics, and civic literacy.', '#D97706'),
('science', 'Science', 'STEM', 'Classical mechanics, thermodynamics, chemical bonding, molecular biology, and astrophysics.', '#0D9488'),
('english', 'English', 'General', 'Academic grammar, rhetorical precision, nuanced vocabulary, syntax, and reading comprehension.', '#E11D48')
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- Sample Questions (All 8 subjects, Easy/Medium/Hard)
INSERT INTO questions (subject_id, difficulty, question_text, option_a, option_b, option_c, option_d, correct_option, explanation)
SELECT id, 'Easy', 'Which keyword is used to inherit a class in Java?', 'implements', 'extends', 'inherits', 'super', 1, 'Classes inherit from a superclass using extends.' FROM subjects WHERE slug = 'java-programming';

INSERT INTO questions (subject_id, difficulty, question_text, option_a, option_b, option_c, option_d, correct_option, explanation)
SELECT id, 'Medium', 'Which collection guarantees unique elements AND maintains insertion order?', 'HashSet', 'TreeSet', 'LinkedHashSet', 'ArrayList', 2, 'LinkedHashSet combines hashing with a doubly linked list.' FROM subjects WHERE slug = 'java-programming';

INSERT INTO questions (subject_id, difficulty, question_text, option_a, option_b, option_c, option_d, correct_option, explanation)
SELECT id, 'Hard', 'In Java 17+, what is the primary purpose of a sealed class?', 'Prevent GC', 'Restrict which classes may extend it', 'Force immutability', 'Enable multiple inheritance', 1, 'Sealed classes use permits to restrict subclassing.' FROM subjects WHERE slug = 'java-programming';

INSERT INTO questions (subject_id, difficulty, question_text, option_a, option_b, option_c, option_d, correct_option, explanation)
SELECT id, 'Easy', 'Which built-in Python data type is immutable?', 'list', 'dict', 'set', 'tuple', 3, 'Tuples are ordered and immutable once created.' FROM subjects WHERE slug = 'python-programming';

INSERT INTO questions (subject_id, difficulty, question_text, option_a, option_b, option_c, option_d, correct_option, explanation)
SELECT id, 'Easy', 'Which header file declares malloc() and free() in C?', '<stdio.h>', '<stdlib.h>', '<string.h>', '<math.h>', 1, 'Dynamic allocation utilities live in <stdlib.h>.' FROM subjects WHERE slug = 'c-programming';

INSERT INTO questions (subject_id, difficulty, question_text, option_a, option_b, option_c, option_d, correct_option, explanation)
SELECT id, 'Easy', 'What is the derivative of f(x) = 3x^2 + 5x - 7?', '3x + 5', '6x + 5', '6x^2 + 5', '3x^2 + 5', 1, 'Power rule yields 6x + 5.' FROM subjects WHERE slug = 'mathematics';

INSERT INTO questions (subject_id, difficulty, question_text, option_a, option_b, option_c, option_d, correct_option, explanation)
SELECT id, 'Easy', 'What is the time complexity of binary search on a sorted array?', 'O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 1, 'Binary search halves the search range each step.' FROM subjects WHERE slug = 'computer-science';

INSERT INTO questions (subject_id, difficulty, question_text, option_a, option_b, option_c, option_d, correct_option, explanation)
SELECT id, 'Easy', 'Which city serves as the headquarters of the United Nations?', 'Geneva', 'Vienna', 'New York City', 'Brussels', 2, 'UN headquarters is located in New York City.' FROM subjects WHERE slug = 'general-knowledge';

INSERT INTO questions (subject_id, difficulty, question_text, option_a, option_b, option_c, option_d, correct_option, explanation)
SELECT id, 'Easy', 'Which organelle generates most of a eukaryotic cell''s ATP?', 'Ribosome', 'Golgi apparatus', 'Mitochondrion', 'Lysosome', 2, 'Mitochondria synthesize ATP via oxidative phosphorylation.' FROM subjects WHERE slug = 'science';

INSERT INTO questions (subject_id, difficulty, question_text, option_a, option_b, option_c, option_d, correct_option, explanation)
SELECT id, 'Easy', 'Which word is closest in meaning to ephemeral?', 'Permanent', 'Short-lived', 'Mysterious', 'Abundant', 1, 'Ephemeral means lasting a very short time.' FROM subjects WHERE slug = 'english';
