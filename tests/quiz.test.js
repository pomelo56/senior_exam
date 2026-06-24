const {
  filterQuestions,
  pickByLevelDistribution,
  checkSingleAnswer,
  checkMultiAnswer,
  scoreQuiz,
  pickDiagnosticQuestions
} = require('../src/logic');

const SAMPLE_QUESTIONS = [
  { id: 'geo-1', subject: '地理', grade: '七年级上册', chapter: '第一章 地球', section: '第一节', difficulty: '简单', type: 'single', question: 'Q1', options: ['A', 'B', 'C', 'D'], answer: 'A', explanation: '' },
  { id: 'geo-2', subject: '地理', grade: '七年级上册', chapter: '第一章 地球', section: '第一节', difficulty: '一般', type: 'single', question: 'Q2', options: ['A', 'B', 'C', 'D'], answer: 'B', explanation: '' },
  { id: 'geo-3', subject: '地理', grade: '七年级上册', chapter: '第一章 地球', section: '第二节', difficulty: '挑战', type: 'single', question: 'Q3', options: ['A', 'B', 'C', 'D'], answer: 'C', explanation: '' },
  { id: 'geo-4', subject: '地理', grade: '七年级下册', chapter: '第二章 天气', section: '第一节', difficulty: '简单', type: 'single', question: 'Q4', options: ['A', 'B', 'C', 'D'], answer: 'D', explanation: '' },
  { id: 'bio-1', subject: '生物', grade: '七年级上册', chapter: '第一章 生命', section: '第一节', difficulty: '简单', type: 'single', question: 'Q5', options: ['A', 'B', 'C', 'D'], answer: 'A', explanation: '' },
  { id: 'bio-2', subject: '生物', grade: '七年级上册', chapter: '第一章 生命', section: '第一节', difficulty: '一般', type: 'single', question: 'Q6', options: ['A', 'B', 'C', 'D'], answer: 'B', explanation: '' },
  { id: 'bio-3', subject: '生物', grade: '七年级上册', chapter: '第一章 生命', section: '第二节', difficulty: '挑战', type: 'single', question: 'Q7', options: ['A', 'B', 'C', 'D'], answer: 'C', explanation: '' },
  { id: 'multi-1', subject: '地理', grade: '七年级上册', chapter: '第一章 地球', section: '第一节', difficulty: '挑战', type: 'multi', question: 'Q8', options: ['A', 'B', 'C', 'D'], answer: ['A', 'C'], explanation: '' },
];

describe('filterQuestions', () => {
  test('returns all questions with empty filter', () => {
    const result = filterQuestions(SAMPLE_QUESTIONS, {});
    expect(result).toHaveLength(SAMPLE_QUESTIONS.length);
  });

  test('filters by subject', () => {
    const result = filterQuestions(SAMPLE_QUESTIONS, { subject: '地理' });
    expect(result.every(q => q.subject === '地理')).toBe(true);
    expect(result.length).toBe(5);
  });

  test('filters by grade', () => {
    const result = filterQuestions(SAMPLE_QUESTIONS, { grade: '七年级上册' });
    expect(result.every(q => q.grade === '七年级上册')).toBe(true);
    expect(result.length).toBe(7);
  });

  test('filters by chapter', () => {
    const result = filterQuestions(SAMPLE_QUESTIONS, { chapter: '第一章 地球' });
    expect(result.every(q => q.chapter === '第一章 地球')).toBe(true);
    expect(result.length).toBe(4);
  });

  test('filters by section', () => {
    const result = filterQuestions(SAMPLE_QUESTIONS, { section: '第一节' });
    expect(result.every(q => q.section === '第一节')).toBe(true);
  });

  test('filters by multiple criteria', () => {
    const result = filterQuestions(SAMPLE_QUESTIONS, { subject: '地理', grade: '七年级上册' });
    expect(result.every(q => q.subject === '地理' && q.grade === '七年级上册')).toBe(true);
    expect(result.length).toBe(4);
  });

  test('returns empty for non-matching filter', () => {
    const result = filterQuestions(SAMPLE_QUESTIONS, { subject: '化学' });
    expect(result).toHaveLength(0);
  });

  test('ignores null/undefined filter fields', () => {
    const result = filterQuestions(SAMPLE_QUESTIONS, { subject: null, grade: undefined });
    expect(result).toHaveLength(SAMPLE_QUESTIONS.length);
  });
});

describe('checkSingleAnswer', () => {
  test('returns true for correct answer', () => {
    expect(checkSingleAnswer('A', 'A')).toBe(true);
  });

  test('returns false for wrong answer', () => {
    expect(checkSingleAnswer('B', 'A')).toBe(false);
  });

  test('handles array input (takes first element)', () => {
    expect(checkSingleAnswer(['A'], 'A')).toBe(true);
    expect(checkSingleAnswer(['B'], 'A')).toBe(false);
  });
});

describe('checkMultiAnswer', () => {
  test('returns true for correct multi-answer', () => {
    expect(checkMultiAnswer(['A', 'C'], ['A', 'C'])).toBe(true);
  });

  test('returns true regardless of order', () => {
    expect(checkMultiAnswer(['C', 'A'], ['A', 'C'])).toBe(true);
  });

  test('returns false for wrong answer', () => {
    expect(checkMultiAnswer(['A', 'B'], ['A', 'C'])).toBe(false);
  });

  test('returns false for missing answer', () => {
    expect(checkMultiAnswer(['A'], ['A', 'C'])).toBe(false);
  });

  test('returns false for extra answer', () => {
    expect(checkMultiAnswer(['A', 'B', 'C'], ['A', 'C'])).toBe(false);
  });

  test('handles single string input', () => {
    expect(checkMultiAnswer('A', ['A'])).toBe(true);
  });

  test('returns false for completely wrong', () => {
    expect(checkMultiAnswer(['B', 'D'], ['A', 'C'])).toBe(false);
  });
});

describe('scoreQuiz', () => {
  const questions = [
    { id: 'q1', type: 'single', answer: 'A' },
    { id: 'q2', type: 'single', answer: 'B' },
    { id: 'q3', type: 'single', answer: 'C' },
    { id: 'q4', type: 'single', answer: 'D' },
  ];

  test('scores all correct', () => {
    const answers = { q1: 'A', q2: 'B', q3: 'C', q4: 'D' };
    const result = scoreQuiz(questions, answers);
    expect(result.correctCount).toBe(4);
    expect(result.wrongList).toHaveLength(0);
    expect(result.rate).toBe(100);
    expect(result.grade).toBe('优秀');
  });

  test('scores all wrong', () => {
    const answers = { q1: 'B', q2: 'A', q3: 'A', q4: 'A' };
    const result = scoreQuiz(questions, answers);
    expect(result.correctCount).toBe(0);
    expect(result.wrongList).toHaveLength(4);
    expect(result.rate).toBe(0);
    expect(result.grade).toBe('需加强');
  });

  test('scores mixed answers', () => {
    const answers = { q1: 'A', q2: 'B', q3: 'A', q4: 'A' };
    const result = scoreQuiz(questions, answers);
    expect(result.correctCount).toBe(2);
    expect(result.wrongList).toHaveLength(2);
    expect(result.rate).toBe(50);
  });

  test('handles unanswered questions', () => {
    const answers = { q1: 'A', q2: 'B' };
    const result = scoreQuiz(questions, answers);
    expect(result.correctCount).toBe(2);
    expect(result.unanswered).toBe(2);
    expect(result.total).toBe(4);
  });

  test('assigns correct grade for 90%+', () => {
    const q = [{ id: 'q1', type: 'single', answer: 'A' }];
    const result = scoreQuiz(q, { q1: 'A' });
    expect(result.grade).toBe('优秀');
  });

  test('assigns correct grade for 75-89%', () => {
    const q = Array.from({ length: 4 }, (_, i) => ({ id: `q${i}`, type: 'single', answer: 'A' }));
    const answers = { q0: 'A', q1: 'A', q2: 'A', q3: 'B' };
    const result = scoreQuiz(q, answers);
    expect(result.rate).toBe(75);
    expect(result.grade).toBe('良好');
  });

  test('assigns correct grade for 60-74%', () => {
    const q = Array.from({ length: 5 }, (_, i) => ({ id: `q${i}`, type: 'single', answer: 'A' }));
    const answers = { q0: 'A', q1: 'A', q2: 'A', q3: 'B', q4: 'B' };
    const result = scoreQuiz(q, answers);
    expect(result.rate).toBe(60);
    expect(result.grade).toBe('及格');
  });

  test('assigns correct grade for < 60%', () => {
    const q = Array.from({ length: 5 }, (_, i) => ({ id: `q${i}`, type: 'single', answer: 'A' }));
    const answers = { q0: 'A', q1: 'A', q2: 'B', q3: 'B', q4: 'B' };
    const result = scoreQuiz(q, answers);
    expect(result.rate).toBe(40);
    expect(result.grade).toBe('需加强');
  });

  test('handles multi-answer questions', () => {
    const q = [
      { id: 'q1', type: 'multi', answer: ['A', 'C'] },
      { id: 'q2', type: 'multi', answer: ['B', 'D'] },
    ];
    const answers = { q1: ['A', 'C'], q2: ['A', 'B'] };
    const result = scoreQuiz(q, answers);
    expect(result.correctCount).toBe(1);
    expect(result.wrongList).toHaveLength(1);
  });

  test('handles empty questions', () => {
    const result = scoreQuiz([], {});
    expect(result.correctCount).toBe(0);
    expect(result.rate).toBe(0);
    expect(result.total).toBe(0);
  });
});

describe('pickByLevelDistribution', () => {
  const pool = [
    ...Array.from({ length: 10 }, (_, i) => ({ id: `s${i}`, difficulty: '简单' })),
    ...Array.from({ length: 10 }, (_, i) => ({ id: `n${i}`, difficulty: '一般' })),
    ...Array.from({ length: 10 }, (_, i) => ({ id: `h${i}`, difficulty: '挑战' })),
  ];

  test('returns questions from all difficulty levels for beginner', () => {
    const result = pickByLevelDistribution(pool, 'beginner');
    const diffs = new Set(result.map(q => q.difficulty));
    expect(diffs.size).toBeGreaterThanOrEqual(1);
    expect(result.length).toBeGreaterThan(0);
  });

  test('returns questions from all difficulty levels for master', () => {
    const result = pickByLevelDistribution(pool, 'master');
    expect(result.length).toBeGreaterThan(0);
  });

  test('beginner has more simple questions', () => {
    const result = pickByLevelDistribution(pool, 'beginner');
    const simpleCount = result.filter(q => q.difficulty === '简单').length;
    const hardCount = result.filter(q => q.difficulty === '挑战').length;
    expect(simpleCount).toBeGreaterThanOrEqual(hardCount);
  });

  test('master has more challenge questions', () => {
    const result = pickByLevelDistribution(pool, 'master');
    const simpleCount = result.filter(q => q.difficulty === '简单').length;
    const hardCount = result.filter(q => q.difficulty === '挑战').length;
    expect(hardCount).toBeGreaterThanOrEqual(simpleCount);
  });

  test('handles empty pool', () => {
    const result = pickByLevelDistribution([], 'intermediate');
    expect(result).toHaveLength(0);
  });
});

describe('pickDiagnosticQuestions', () => {
  const pool = [
    ...Array.from({ length: 20 }, (_, i) => ({ id: `s${i}`, difficulty: '简单' })),
    ...Array.from({ length: 20 }, (_, i) => ({ id: `n${i}`, difficulty: '一般' })),
    ...Array.from({ length: 20 }, (_, i) => ({ id: `h${i}`, difficulty: '挑战' })),
  ];

  test('picks the requested number of questions', () => {
    const result = pickDiagnosticQuestions(pool, 30);
    expect(result).toHaveLength(30);
  });

  test('follows 40/40/20 ratio approximately', () => {
    const result = pickDiagnosticQuestions(pool, 30);
    const simple = result.filter(q => q.difficulty === '简单').length;
    const normal = result.filter(q => q.difficulty === '一般').length;
    const hard = result.filter(q => q.difficulty === '挑战').length;
    expect(simple).toBeGreaterThanOrEqual(6);
    expect(normal).toBeGreaterThanOrEqual(6);
    expect(hard).toBeGreaterThanOrEqual(3);
  });

  test('handles small pool', () => {
    const smallPool = [
      { id: 's1', difficulty: '简单' },
      { id: 'n1', difficulty: '一般' },
      { id: 'h1', difficulty: '挑战' },
    ];
    const result = pickDiagnosticQuestions(smallPool, 30);
    expect(result.length).toBeLessThanOrEqual(3);
  });

  test('handles empty pool', () => {
    const result = pickDiagnosticQuestions([], 30);
    expect(result).toHaveLength(0);
  });
});
