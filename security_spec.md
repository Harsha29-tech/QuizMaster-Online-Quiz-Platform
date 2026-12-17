# Quiz Master Firestore Security Specification

## 1. Data Invariants
1. User PII (`email`) is strictly isolated in `/users/{userId}` and readable only by the document owner or a verified administrator.
2. Public leaderboard rankings live in `/leaderboard/{userId}` without any email or PII fields.
3. Quiz results (`/quiz_results/{resultId}`) are immutable once submitted and linked to `request.auth.uid`.
4. Quiz history records (`/quiz_history/{historyId}`) must atomically reference a newly created `/quiz_results/{resultId}` via `existsAfter()`.
5. Subjects and questions can only be created, modified, or deleted by verified administrators.
6. Every document ID and string field enforces strict regex and length bounds, and all timestamps enforce server `request.time`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Field Injection on User Create**: `{ uid: "u1", displayName: "Alice", email: "a@x.com", track: "CS", totalScore: 0, quizzesTaken: 0, averageAccuracy: 0, isAdmin: true, createdAt: SERVER_TIME, updatedAt: SERVER_TIME }` -> `PERMISSION_DENIED` (blocked by `hasOnly`).
2. **Email Spoofing Admin Bypass**: Authenticated user with `email: "rmamatha635@gmail.com"` and `email_verified: false` attempting `POST /subjects/java` -> `PERMISSION_DENIED`.
3. **PII Scrape on Users Collection**: Non-admin user running `list` on `/users` -> `PERMISSION_DENIED`.
4. **Cross-User Result Forgery**: User A creating `/quiz_results/r1` with `userId: "userB"` -> `PERMISSION_DENIED`.
5. **Orphaned History Entry**: Creating `/quiz_history/h1` without matching `/quiz_results/{resultId}` in same atomic batch -> `PERMISSION_DENIED` (`existsAfter` fails).
6. **Immutable Result Tampering**: User updating `/quiz_results/r1` score from 40 to 100 -> `PERMISSION_DENIED`.
7. **ID Poisoning**: Creating `/subjects/invalid$id_with_very_long_chars...` -> `PERMISSION_DENIED` (`isValidId` fails).
8. **Options Array Poisoning**: Admin creating question with `options: [123, 456, 789, 0]` or `options.size() == 2` -> `PERMISSION_DENIED`.
9. **Client-Forged Timestamp**: Creating `/quiz_results/r1` with `createdAt: "2020-01-01"` -> `PERMISSION_DENIED` (`request.time` mismatch).
10. **Non-Owner Leaderboard Hijack**: User A updating `/leaderboard/userB` -> `PERMISSION_DENIED`.
11. **Non-Admin Question Deletion**: Student attempting `delete` on `/questions/q1` -> `PERMISSION_DENIED`.
12. **Unscoped Quiz Results List**: Non-admin querying `/quiz_results` without `where('userId', '==', uid)` -> `PERMISSION_DENIED`.
