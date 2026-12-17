const state = {
  subjects: [],
  questions: [],
  selectedSubject: null,
  difficulty: 'Easy',
  answers: {},
  secondsLeft: 180,
  timerId: null,
};

async function loadSubjects() {
  const res = await fetch('api/quiz/subjects');
  state.subjects = await res.json();
  const grid = document.getElementById('subjects-grid');
  grid.innerHTML = '';
  state.subjects.forEach((subj) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <strong>${subj.name}</strong>
      <small>${subj.category}</small>
      <p>${subj.description}</p>
      <div style="display:flex;gap:8px;margin-top:auto;">
        <button class="btn-primary" data-id="${subj.id}" data-diff="Easy">Easy</button>
        <button class="btn-primary" data-id="${subj.id}" data-diff="Medium">Medium</button>
        <button class="btn-primary" data-id="${subj.id}" data-diff="Hard">Hard</button>
      </div>
    `;
    card.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => startQuiz(subj, btn.dataset.diff));
    });
    grid.appendChild(card);
  });
}

async function startQuiz(subject, difficulty) {
  state.selectedSubject = subject;
  state.difficulty = difficulty;
  state.answers = {};
  const res = await fetch(`api/quiz/questions?subjectId=${subject.id}&difficulty=${encodeURIComponent(difficulty)}`);
  state.questions = await res.json();

  document.getElementById('quiz-area').classList.remove('hidden');
  document.getElementById('result-box').classList.add('hidden');
  document.getElementById('quiz-title').textContent = `${subject.name} (${difficulty})`;

  const box = document.getElementById('question-box');
  box.innerHTML = '';
  state.questions.forEach((q, idx) => {
    const div = document.createElement('div');
    div.className = 'card';
    div.style.marginBottom = '12px';
    div.innerHTML = `<p><strong>Q${idx + 1}. ${q.questionText}</strong></p>` +
      q.options.map((opt, i) => `
        <label style="display:flex;gap:8px;align-items:center;cursor:pointer;">
          <input type="radio" name="q_${q.id}" value="${i}" />
          <span>${opt}</span>
        </label>
      `).join('');
    div.querySelectorAll('input').forEach((inp) => {
      inp.addEventListener('change', () => { state.answers[q.id] = Number(inp.value); });
    });
    box.appendChild(div);
  });

  clearInterval(state.timerId);
  state.secondsLeft = difficulty === 'Easy' ? 180 : difficulty === 'Medium' ? 240 : 300;
  state.timerId = setInterval(() => {
    state.secondsLeft -= 1;
    const m = String(Math.floor(state.secondsLeft / 60)).padStart(2, '0');
    const s = String(state.secondsLeft % 60).padStart(2, '0');
    document.getElementById('quiz-timer').textContent = `${m}:${s}`;
    if (state.secondsLeft <= 0) submitQuiz();
  }, 1000);
}

async function submitQuiz() {
  clearInterval(state.timerId);
  let correct = 0;
  state.questions.forEach((q) => {
    if (state.answers[q.id] === q.correctIndex) correct += 1;
  });
  const total = state.questions.length || 1;
  const accuracy = Math.round((correct / total) * 1000) / 10;
  const score = correct * (state.difficulty === 'Easy' ? 10 : state.difficulty === 'Medium' ? 20 : 30);

  const resultBox = document.getElementById('result-box');
  resultBox.classList.remove('hidden');
  resultBox.textContent = `Score: ${score} pts | Correct: ${correct}/${total} | Accuracy: ${accuracy}%`;

  await fetch('api/quiz/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      subjectId: state.selectedSubject.id,
      subjectName: state.selectedSubject.name,
      difficulty: state.difficulty,
      totalQuestions: total,
      correctAnswers: correct,
      score,
      accuracy,
      timeTakenSeconds: 60,
    }),
  });
  loadLeaderboard();
}

async function loadLeaderboard() {
  const res = await fetch('api/leaderboard');
  const rows = await res.json();
  const tbody = document.getElementById('leaderboard-body');
  tbody.innerHTML = rows.map((r) => `
    <tr>
      <td>#${r.rank}</td>
      <td>${r.displayName}</td>
      <td>${r.track}</td>
      <td>${r.quizzesTaken}</td>
      <td>${r.averageAccuracy}%</td>
      <td><strong>${r.totalScore}</strong></td>
    </tr>
  `).join('');
}

document.getElementById('submit-quiz-btn').addEventListener('click', submitQuiz);
document.getElementById('register-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const res = await fetch('api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(Object.fromEntries(fd.entries())),
  });
  const data = await res.json();
  document.getElementById('auth-status').textContent = data.fullName ? `Registered as ${data.fullName}` : data.error;
});

document.getElementById('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const res = await fetch('api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(Object.fromEntries(fd.entries())),
  });
  const data = await res.json();
  document.getElementById('auth-status').textContent = data.fullName ? `Signed in as ${data.fullName}` : data.error;
});

loadSubjects();
loadLeaderboard();
