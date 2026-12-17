/**
 * Payload-First Security Rule Verification Suite for Quiz Master
 * Validates the Dirty Dozen security assertions against firestore.rules.
 */
export const dirtyDozenCases = [
  { name: 'Shadow Field Injection on User Create', collection: 'users', operation: 'create', expect: 'PERMISSION_DENIED' },
  { name: 'Email Spoofing Admin Bypass (unverified email)', collection: 'subjects', operation: 'create', expect: 'PERMISSION_DENIED' },
  { name: 'PII Scrape on Users Collection', collection: 'users', operation: 'list', expect: 'PERMISSION_DENIED' },
  { name: 'Cross-User Result Forgery', collection: 'quiz_results', operation: 'create', expect: 'PERMISSION_DENIED' },
  { name: 'Orphaned History Entry without QuizResult', collection: 'quiz_history', operation: 'create', expect: 'PERMISSION_DENIED' },
  { name: 'Immutable Result Tampering', collection: 'quiz_results', operation: 'update', expect: 'PERMISSION_DENIED' },
  { name: 'ID Poisoning on Subject', collection: 'subjects', operation: 'create', expect: 'PERMISSION_DENIED' },
  { name: 'Options Array Poisoning', collection: 'questions', operation: 'create', expect: 'PERMISSION_DENIED' },
  { name: 'Client-Forged Timestamp', collection: 'quiz_results', operation: 'create', expect: 'PERMISSION_DENIED' },
  { name: 'Non-Owner Leaderboard Hijack', collection: 'leaderboard', operation: 'update', expect: 'PERMISSION_DENIED' },
  { name: 'Non-Admin Question Deletion', collection: 'questions', operation: 'delete', expect: 'PERMISSION_DENIED' },
  { name: 'Unscoped Quiz Results List', collection: 'quiz_results', operation: 'list', expect: 'PERMISSION_DENIED' },
];
