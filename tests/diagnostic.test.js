const { scoreDiagnostic, getErrorQuestionIds, groupErrorsByChapter } = require('../src/logic');

describe('scoreDiagnostic', () => {
  test('scores all correct simple questions', () => {
    const questions = [
      { id: 'q1', type: 'single', answer: 'A', difficulty: '简单' },
      { id: 'q2', type: 'single', answer: 'B', difficulty: '简单' },
    ];
    const answers = { q1: 'A', q2: 'B' };
    const result = scoreDiagnostic(questions, answers);
    expect(result.correct).toBe(2);
    expect(result.total).toBe(2);
    expect(result.simpleOk).toBe(2);
    expect(result.simpleTotal).toBe(2);
    expect(result.score).toBe(100);
    expect(result.rate).toBe(100);
    expect(result.level).toBe('master');
  });

  test('scores mixed difficulty', () => {
    const questions = [
      { id: 'q1', type: 'single', answer: 'A', difficulty: '简单' },
      { id: 'q2', type: 'single', answer: 'B', difficulty: '一般' },
      { id: 'q3', type: 'single', answer: 'C', difficulty: '挑战' },
    ];
    const answers = { q1: 'A', q2: 'B', q3: 'C' };
    const result = scoreDiagnostic(questions, answers);
    expect(result.correct).toBe(3);
    expect(result.simpleOk).toBe(1);
    expect(result.normalOk).toBe(1);
    expect(result.hardOk).toBe(1);
    expect(result.score).toBe(100);
  });

  test('weighted scoring favors harder questions', () => {
    const questions = [
      { id: 'q1', type: 'single', answer: 'A', difficulty: '简单' },
      { id: 'q2', type: 'single', answer: 'B', difficulty: '挑战' },
    ];
    // Only get hard question right
    const answers1 = { q1: 'X', q2: 'B' };
    const result1 = scoreDiagnostic(questions, answers1);
    // Only get simple question right
    const answers2 = { q1: 'A', q2: 'X' };
    const result2 = scoreDiagnostic(questions, answers2);
    expect(result1.score).toBeGreaterThan(result2.score);
  });

  test('handles unanswered questions', () => {
    const questions = [
      { id: 'q1', type: 'single', answer: 'A', difficulty: '简单' },
      { id: 'q2', type: 'single', answer: 'B', difficulty: '简单' },
    ];
    const answers = { q1: 'A' };
    const result = scoreDiagnostic(questions, answers);
    expect(result.total).toBe(1);
    expect(result.correct).toBe(1);
  });

  test('handles all wrong', () => {
    const questions = [
      { id: 'q1', type: 'single', answer: 'A', difficulty: '简单' },
      { id: 'q2', type: 'single', answer: 'B', difficulty: '一般' },
      { id: 'q3', type: 'single', answer: 'C', difficulty: '挑战' },
    ];
    const answers = { q1: 'X', q2: 'X', q3: 'X' };
    const result = scoreDiagnostic(questions, answers);
    expect(result.correct).toBe(0);
    expect(result.score).toBe(0);
    expect(result.level).toBe('beginner');
  });

  test('handles empty questions', () => {
    const result = scoreDiagnostic([], {});
    expect(result.total).toBe(0);
    expect(result.correct).toBe(0);
    expect(result.score).toBe(50);
    expect(result.level).toBe('intermediate');
  });

  test('handles multi-choice questions', () => {
    const questions = [
      { id: 'q1', type: 'multi', answer: ['A', 'C'], difficulty: '挑战' },
    ];
    const answers = { q1: ['A', 'C'] };
    const result = scoreDiagnostic(questions, answers);
    expect(result.correct).toBe(1);
    expect(result.hardOk).toBe(1);
  });

  test('level calculation integrates with scoring', () => {
    // 6 simple right out of 12, 0 normal, 0 hard -> score = 6/(12+0+0) = 50%
    const questions = Array.from({ length: 12 }, (_, i) => ({
      id: `q${i}`, type: 'single', answer: 'A', difficulty: '简单'
    }));
    const answers = {};
    for (let i = 0; i < 6; i++) answers[`q${i}`] = 'A';
    for (let i = 6; i < 12; i++) answers[`q${i}`] = 'X';
    const result = scoreDiagnostic(questions, answers);
    expect(result.score).toBe(50);
    expect(result.level).toBe('intermediate');
  });
});

describe('getErrorQuestionIds', () => {
  test('returns set of wrong question ids', () => {
    const records = [
      { questionId: 'q1', isCorrect: false },
      { questionId: 'q2', isCorrect: true },
      { questionId: 'q3', isCorrect: false },
    ];
    const errorIds = getErrorQuestionIds(records);
    expect(errorIds).toBeInstanceOf(Set);
    expect(errorIds.size).toBe(2);
    expect(errorIds.has('q1')).toBe(true);
    expect(errorIds.has('q3')).toBe(true);
    expect(errorIds.has('q2')).toBe(false);
  });

  test('returns empty set for all correct', () => {
    const records = [
      { questionId: 'q1', isCorrect: true },
      { questionId: 'q2', isCorrect: true },
    ];
    const errorIds = getErrorQuestionIds(records);
    expect(errorIds.size).toBe(0);
  });

  test('returns empty set for no records', () => {
    const errorIds = getErrorQuestionIds([]);
    expect(errorIds.size).toBe(0);
  });

  test('does not duplicate same question', () => {
    const records = [
      { questionId: 'q1', isCorrect: false },
      { questionId: 'q1', isCorrect: false },
    ];
    const errorIds = getErrorQuestionIds(records);
    expect(errorIds.size).toBe(1);
  });
});

describe('groupErrorsByChapter', () => {
  const allQuestions = [
    { id: 'q1', subject: '地理', grade: '七上', chapter: '第一章', section: '1' },
    { id: 'q2', subject: '地理', grade: '七上', chapter: '第一章', section: '2' },
    { id: 'q3', subject: '生物', grade: '七上', chapter: '第二章', section: '1' },
  ];

  test('groups errors by chapter', () => {
    const errorIds = new Set(['q1', 'q2', 'q3']);
    const result = groupErrorsByChapter(errorIds, allQuestions);
    expect(Object.keys(result)).toHaveLength(2);
  });

  test('groups same-chapter errors together', () => {
    const errorIds = new Set(['q1', 'q2']);
    const result = groupErrorsByChapter(errorIds, allQuestions);
    const geoKey = '地理|七上|第一章';
    expect(result[geoKey].questions).toHaveLength(2);
  });

  test('includes subject, grade, chapter in each group', () => {
    const errorIds = new Set(['q1']);
    const result = groupErrorsByChapter(errorIds, allQuestions);
    const group = Object.values(result)[0];
    expect(group.subject).toBe('地理');
    expect(group.grade).toBe('七上');
    expect(group.chapter).toBe('第一章');
  });

  test('handles empty error ids', () => {
    const result = groupErrorsByChapter(new Set(), allQuestions);
    expect(Object.keys(result)).toHaveLength(0);
  });

  test('skips unknown question ids', () => {
    const errorIds = new Set(['unknown']);
    const result = groupErrorsByChapter(errorIds, allQuestions);
    expect(Object.keys(result)).toHaveLength(0);
  });
});
