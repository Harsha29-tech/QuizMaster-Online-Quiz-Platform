import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';

export default [
  {
    ignores: ['dist/**/*', 'node_modules/**/*', 'java-tomcat-quizmaster/**/*'],
  },
  firebaseRulesPlugin.configs['flat/recommended'],
];
