// 단별 색상
const DAN_COLORS = [
  '#ff6b9d','#ff9f43','#ffd93d','#6bcb77',
  '#4d96ff','#a855f7','#ff6b6b','#20bf6b'
];
const DAN_EMOJIS = ['🍎','🐱','🌻','🐸','🌊','🦋','🍓','🌟'];

// ===== 초기화 =====
window.addEventListener('DOMContentLoaded', () => {
  buildDanSelector();
  loadHighscore();
  document.getElementById('answerInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') checkAnswer();
  });
  document.getElementById('speedAnswerInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') checkSpeedAnswer();
  });
});

// ===== 탭 전환 =====
function switchTab(tab) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.mode-section').forEach(s => s.classList.remove('active'));
  document.getElementById('tab-' + tab).classList.add('active');
  document.getElementById('section-' + tab).classList.add('active');
}

// =====================
// 학습 모드
// =====================
function buildDanSelector() {
  const wrap = document.getElementById('danSelector');
  for (let d = 2; d <= 9; d++) {
    const btn = document.createElement('button');
    btn.className = 'dan-btn';
    btn.style.background = DAN_COLORS[d - 2];
    btn.textContent = `${d}단 ${DAN_EMOJIS[d - 2]}`;
    btn.onclick = () => showDan(d, btn);
    wrap.appendChild(btn);
  }
}

function showDan(dan, clicked) {
  document.querySelectorAll('.dan-btn').forEach(b => b.classList.remove('selected'));
  clicked.classList.add('selected');
  const grid = document.getElementById('cardGrid');
  grid.innerHTML = '';
  for (let i = 1; i <= 9; i++) {
    const card = document.createElement('div');
    card.className = 'gugu-card';
    card.innerHTML = `<div class="eq">${dan} × ${i}</div><div class="ans">${dan * i}</div>`;
    grid.appendChild(card);
  }
}

// =====================
// 퀴즈 모드
// =====================
let quizList = [], quizIdx = 0, quizCorrect = 0, quizRunning = false;
let currentQ = null;

function makeQuestion() {
  const a = 2 + Math.floor(Math.random() * 8);
  const b = 1 + Math.floor(Math.random() * 9);
  return { a, b, ans: a * b };
}

function startQuiz() {
  quizList = Array.from({length: 10}, makeQuestion);
  quizIdx = 0; quizCorrect = 0; quizRunning = true;
  document.getElementById('quizStartBtn').style.display = 'none';
  document.getElementById('answerInput').disabled = false;
  showNextQuiz();
}

function showNextQuiz() {
  if (quizIdx >= quizList.length) { endQuiz(); return; }
  currentQ = quizList[quizIdx];
  document.getElementById('quizProgress').style.width = (quizIdx / quizList.length * 100) + '%';
  document.getElementById('questionNum').textContent = `문제 ${quizIdx + 1} / ${quizList.length}`;
  document.getElementById('questionText').textContent = `${currentQ.a} × ${currentQ.b} = ?`;
  document.getElementById('answerInput').value = '';
  document.getElementById('feedbackMsg').textContent = '';
  document.getElementById('feedbackMsg').className = 'feedback';
  document.getElementById('answerInput').focus();
}

function checkAnswer() {
  if (!quizRunning) return;
  const val = parseInt(document.getElementById('answerInput').value, 10);
  const fb = document.getElementById('feedbackMsg');
  if (isNaN(val)) return;

  if (val === currentQ.ans) {
    quizCorrect++;
    fb.textContent = '⭐ 정답!';
    fb.className = 'feedback ok';
  } else {
    fb.textContent = `❌ 정답: ${currentQ.ans}`;
    fb.className = 'feedback err';
    document.getElementById('questionText').classList.add('shake');
    setTimeout(() => document.getElementById('questionText').classList.remove('shake'), 400);
  }
  quizIdx++;
  setTimeout(showNextQuiz, 800);
}

function endQuiz() {
  quizRunning = false;
  document.getElementById('quizProgress').style.width = '100%';
  document.getElementById('quizStartBtn').style.display = '';
  document.getElementById('answerInput').disabled = true;

  const pct = quizCorrect / quizList.length;
  const stars   = pct === 1 ? '⭐⭐⭐' : pct >= 0.7 ? '⭐⭐' : '⭐';
  const comment = pct === 1 ? '만점이에요! 대단해요! 🎉' : pct >= 0.7 ? '잘했어요! 💪' : '다시 해봐요! 🌈';
  showModal('퀴즈 완료! 🎯', `${quizCorrect} / ${quizList.length}`, stars, comment, 'quiz');
}

// =====================
// 스피드 모드
// =====================
let speedTimer = null, speedTimeLeft = 30, speedScore = 0, speedQ = null, speedRunning = false;

function loadHighscore() {
  document.getElementById('highscoreVal').textContent = localStorage.getItem('gg_hs') || 0;
}

function startSpeed() {
  speedScore = 0; speedTimeLeft = 30; speedRunning = true;
  document.getElementById('speedStartBtn').style.display = 'none';
  document.getElementById('speedInputWrap').style.display = '';
  document.getElementById('speedScore').textContent = 0;
  document.getElementById('speedFeedback').textContent = '';
  nextSpeedQ();

  speedTimer = setInterval(() => {
    speedTimeLeft--;
    document.getElementById('timerText').textContent = speedTimeLeft;
    document.getElementById('timerBar').style.width = (speedTimeLeft / 30 * 100) + '%';
    if (speedTimeLeft <= 5) document.getElementById('timerText').className = 'timer-text urgent';
    if (speedTimeLeft <= 0) { clearInterval(speedTimer); endSpeed(); }
  }, 1000);
}

function nextSpeedQ() {
  speedQ = makeQuestion();
  document.getElementById('speedQuestionText').textContent = `${speedQ.a} × ${speedQ.b} = ?`;
  document.getElementById('speedAnswerInput').value = '';
  document.getElementById('speedAnswerInput').focus();
}

function checkSpeedAnswer() {
  if (!speedRunning) return;
  const val = parseInt(document.getElementById('speedAnswerInput').value, 10);
  if (isNaN(val)) return;
  const fb = document.getElementById('speedFeedback');

  if (val === speedQ.ans) {
    speedScore++;
    document.getElementById('speedScore').textContent = speedScore;
    fb.textContent = '⭐ 정답!';
    fb.className = 'feedback ok';
  } else {
    fb.textContent = `❌ ${speedQ.ans}`;
    fb.className = 'feedback err';
  }
  nextSpeedQ();
  setTimeout(() => { fb.textContent = ''; }, 500);
}

function endSpeed() {
  speedRunning = false;
  document.getElementById('speedStartBtn').style.display = '';
  document.getElementById('speedInputWrap').style.display = 'none';
  document.getElementById('timerText').className = 'timer-text';

  const prev = parseInt(localStorage.getItem('gg_hs') || '0', 10);
  const isNew = speedScore > prev;
  if (isNew) { localStorage.setItem('gg_hs', speedScore); document.getElementById('highscoreVal').textContent = speedScore; }

  const stars   = speedScore >= 15 ? '⭐⭐⭐' : speedScore >= 8 ? '⭐⭐' : '⭐';
  const comment = isNew && speedScore > 0 ? '🏆 최고기록!' : speedScore >= 15 ? '엄청 빠르네요! ⚡' : '더 빨라질 수 있어요! 💪';
  showModal('⚡ 스피드 결과', `${speedScore}개`, stars, comment, 'speed');
}

// =====================
// 결과 모달
// =====================
function showModal(title, score, stars, comment, mode) {
  document.getElementById('modalTitle').textContent   = title;
  document.getElementById('modalScore').textContent   = score;
  document.getElementById('modalStars').textContent   = stars;
  document.getElementById('modalComment').textContent = comment;
  document.getElementById('resultModal').dataset.mode = mode;
  document.getElementById('resultModal').classList.add('show');
}
function closeModal() {
  document.getElementById('resultModal').classList.remove('show');
}
function retryFromModal() {
  const mode = document.getElementById('resultModal').dataset.mode;
  closeModal();
  if (mode === 'quiz')  startQuiz();
  if (mode === 'speed') startSpeed();
}
