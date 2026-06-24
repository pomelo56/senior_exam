// ===== UTILITY FUNCTIONS =====

function shuffleArray(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function getToday() {
  return new Date().toISOString().slice(0, 10);
}

// ===== LEVEL / DIAGNOSTIC =====

function getLevelInfo(level) {
  const levels = {
    beginner: {
      name: '基础巩固', icon: '🌱', color: '#e65100', bg: '#fff3e0', cls: 'level-beginner',
      desc: '基础知识有待加强，建议从简单题开始，逐步提升',
      diffDist: { simple: 60, normal: 30, challenge: 10 }
    },
    intermediate: {
      name: '稳步提升', icon: '🌿', color: '#2e7d32', bg: '#e8f5e9', cls: 'level-intermediate',
      desc: '基础不错，需要加强中等难度题目的训练',
      diffDist: { simple: 30, normal: 45, challenge: 25 }
    },
    advanced: {
      name: '冲刺拔高', icon: '🌳', color: '#1565c0', bg: '#e3f2fd', cls: 'level-advanced',
      desc: '掌握良好，重点攻克难题，冲刺高分',
      diffDist: { simple: 15, normal: 35, challenge: 50 }
    },
    master: {
      name: '学霸级别', icon: '🏆', color: '#c62828', bg: '#fce4ec', cls: 'level-master',
      desc: '非常优秀！保持状态，查漏补缺即可',
      diffDist: { simple: 10, normal: 30, challenge: 60 }
    }
  };
  return levels[level] || levels.intermediate;
}

function calcLevel(score) {
  if (score >= 85) return 'master';
  if (score >= 70) return 'advanced';
  if (score >= 50) return 'intermediate';
  return 'beginner';
}

// ===== DATA / STORAGE =====

function loadData(storage) {
  try {
    const d = JSON.parse(storage.getItem('studyData'));
    if (d) return d;
  } catch (e) { }
  return { answerRecords: [], studyDays: [], settings: { dailyGoal: 20 }, checkins: [] };
}

function saveData(storage, data) {
  storage.setItem('studyData', JSON.stringify(data));
}

function recordStudyDay(storage) {
  const data = loadData(storage);
  const today = getToday();
  if (!data.studyDays.includes(today)) {
    data.studyDays.push(today);
  }
  saveData(storage, data);
}

// ===== CHAPTER STRUCTURE =====

function getChapterStructure(allQuestions) {
  const s = {};
  allQuestions.forEach(q => {
    const subj = q.subject, grade = q.grade, ch = q.chapter, sec = q.section;
    if (!s[subj]) s[subj] = {};
    if (!s[subj][grade]) s[subj][grade] = {};
    if (!s[subj][grade][ch]) s[subj][grade][ch] = [];
    if (!s[subj][grade][ch].includes(sec)) s[subj][grade][ch].push(sec);
  });
  return s;
}

// ===== STATS / ANALYTICS =====

function getChapterStats(data, allQuestions) {
  const map = {};
  data.answerRecords.forEach(r => {
    const q = allQuestions.find(x => x.id === r.questionId);
    if (!q) return;
    const key = q.subject + '|' + q.grade + '|' + q.chapter;
    if (!map[key]) map[key] = { subject: q.subject, grade: q.grade, chapter: q.chapter, correct: 0, total: 0 };
    map[key].total++;
    if (r.isCorrect) map[key].correct++;
  });
  return Object.values(map).map(c => ({ ...c, rate: c.total > 0 ? Math.round(c.correct / c.total * 100) : 0 })).sort((a, b) => a.rate - b.rate);
}

function getSubjectStats(data, subject, allQuestions) {
  const records = data.answerRecords.filter(r => {
    const q = allQuestions.find(x => x.id === r.questionId);
    return q && q.subject === subject;
  });
  const total = records.length;
  const correct = records.filter(r => r.isCorrect).length;
  return { total, correct, rate: total > 0 ? Math.round(correct / total * 100) : 0 };
}

// ===== COUNTDOWN =====

function calcCountdownDays(targetDate, now) {
  const target = new Date(targetDate).setHours(0, 0, 0, 0);
  return Math.max(0, Math.ceil((target - now) / 86400000));
}

// ===== QUIZ ENGINE =====

function filterQuestions(allQuestions, filter) {
  return allQuestions.filter(q => {
    if (filter.subject && q.subject !== filter.subject) return false;
    if (filter.grade && q.grade !== filter.grade) return false;
    if (filter.chapter && q.chapter !== filter.chapter) return false;
    if (filter.section && q.section !== filter.section) return false;
    return true;
  });
}

function pickByLevelDistribution(pool, level) {
  const dist = getLevelInfo(level).diffDist;
  const simple = shuffleArray([...pool.filter(q => q.difficulty === '简单')]).slice(0, Math.ceil(pool.length * dist.simple / 100));
  const normal = shuffleArray([...pool.filter(q => q.difficulty === '一般')]).slice(0, Math.ceil(pool.length * dist.normal / 100));
  const hard = shuffleArray([...pool.filter(q => q.difficulty === '挑战')]).slice(0, Math.ceil(pool.length * dist.challenge / 100));
  return shuffleArray([...simple, ...normal, ...hard]);
}

function checkSingleAnswer(userAnswer, correctAnswer) {
  const ua = Array.isArray(userAnswer) ? userAnswer[0] : userAnswer;
  return ua === correctAnswer;
}

function checkMultiAnswer(userAnswer, correctAnswers) {
  const ua = (Array.isArray(userAnswer) ? userAnswer : [userAnswer]).sort();
  const ca = [...correctAnswers].sort();
  return ua.length === ca.length && ua.every((a, i) => a === ca[i]);
}

function scoreQuiz(questions, answers) {
  let correctCount = 0;
  const wrongList = [];
  questions.forEach(q => {
    const ans = answers[q.id];
    if (!ans) return;
    let isRight = false;
    if (q.type === 'multi') {
      isRight = checkMultiAnswer(ans, q.answer);
    } else {
      isRight = checkSingleAnswer(ans, q.answer);
    }
    if (isRight) correctCount++;
    else wrongList.push(q);
  });
  const total = questions.length;
  const unanswered = total - correctCount - wrongList.length;
  const rate = total > 0 ? Math.round(correctCount / total * 100) : 0;
  let grade = '', gradeColor = '';
  if (rate >= 90) { grade = '优秀'; gradeColor = 'var(--success)'; }
  else if (rate >= 75) { grade = '良好'; gradeColor = 'var(--primary)'; }
  else if (rate >= 60) { grade = '及格'; gradeColor = 'var(--warning)'; }
  else { grade = '需加强'; gradeColor = 'var(--danger)'; }
  return { correctCount, wrongList, unanswered, rate, grade, gradeColor, total };
}

// ===== DIAGNOSTIC SCORING =====

function scoreDiagnostic(questions, answers) {
  let correct = 0, total = 0;
  let simpleOk = 0, normalOk = 0, hardOk = 0;
  let simpleTotal = 0, normalTotal = 0, hardTotal = 0;
  questions.forEach(q => {
    const ans = answers[q.id];
    if (!ans) return;
    let isRight = false;
    if (q.type === 'multi') {
      isRight = checkMultiAnswer(ans, q.answer);
    } else {
      isRight = checkSingleAnswer(ans, q.answer);
    }
    total++;
    if (q.difficulty === '简单') simpleTotal++;
    if (q.difficulty === '一般') normalTotal++;
    if (q.difficulty === '挑战') hardTotal++;
    if (isRight) {
      correct++;
      if (q.difficulty === '简单') simpleOk++;
      if (q.difficulty === '一般') normalOk++;
      if (q.difficulty === '挑战') hardOk++;
    }
  });
  const maxScore = simpleTotal * 1 + normalTotal * 2 + hardTotal * 3;
  const rawScore = simpleOk * 1 + normalOk * 2 + hardOk * 3;
  const score = maxScore > 0 ? Math.round(rawScore / maxScore * 100) : 50;
  const level = calcLevel(score);
  const rate = total > 0 ? Math.round(correct / total * 100) : 0;
  return {
    correct, total, score, level, rate,
    simpleOk, simpleTotal, normalOk, normalTotal, hardOk, hardTotal
  };
}

// ===== ERROR QUESTION HELPERS =====

function getErrorQuestionIds(answerRecords) {
  const errorIds = new Set();
  answerRecords.forEach(r => { if (!r.isCorrect) errorIds.add(r.questionId); });
  return errorIds;
}

function groupErrorsByChapter(errorIds, allQuestions) {
  const chapterErrors = {};
  errorIds.forEach(id => {
    const q = allQuestions.find(x => x.id === id);
    if (!q) return;
    const key = q.subject + '|' + q.grade + '|' + q.chapter;
    if (!chapterErrors[key]) chapterErrors[key] = { subject: q.subject, grade: q.grade, chapter: q.chapter, questions: [] };
    chapterErrors[key].questions.push(q);
  });
  return chapterErrors;
}

// ===== STREAK CALCULATION =====

function calcStreak(studyDays, today) {
  let streak = 0;
  const sorted = [...studyDays].sort().reverse();
  if (sorted.length > 0) {
    const check = new Date(sorted[0]);
    const diff = Math.floor((new Date(today) - check) / 86400000);
    if (diff <= 1) {
      streak = 1;
      for (let i = 1; i < sorted.length; i++) {
        const d1 = new Date(sorted[i - 1]);
        const d2 = new Date(sorted[i]);
        if (Math.floor((d1 - d2) / 86400000) === 1) streak++;
        else break;
      }
    }
  }
  return streak;
}

// ===== MOCK TIMER =====

function formatTimer(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}

// ===== DAILY GOAL =====

function adjustGoal(currentGoal, delta) {
  return Math.max(5, currentGoal + delta);
}

// ===== DIAGNOSTIC QUESTION PICKER =====

function pickDiagnosticQuestions(pool, count) {
  const simple = shuffleArray([...pool.filter(q => q.difficulty === '简单')]).slice(0, Math.ceil(count * 0.4));
  const normal = shuffleArray([...pool.filter(q => q.difficulty === '一般')]).slice(0, Math.ceil(count * 0.4));
  const hard = shuffleArray([...pool.filter(q => q.difficulty === '挑战')]).slice(0, Math.floor(count * 0.2));
  return shuffleArray([...simple, ...normal, ...hard]).slice(0, count);
}

module.exports = {
  shuffleArray,
  getToday,
  getLevelInfo,
  calcLevel,
  loadData,
  saveData,
  recordStudyDay,
  getChapterStructure,
  getChapterStats,
  getSubjectStats,
  calcCountdownDays,
  filterQuestions,
  pickByLevelDistribution,
  checkSingleAnswer,
  checkMultiAnswer,
  scoreQuiz,
  scoreDiagnostic,
  getErrorQuestionIds,
  groupErrorsByChapter,
  calcStreak,
  formatTimer,
  adjustGoal,
  pickDiagnosticQuestions
};
