const { getChapterStructure, getChapterStats, getSubjectStats } = require('../src/logic');

const SAMPLE_QUESTIONS = [
  { id: 'geo-1', subject: '地理', grade: '七年级上册', chapter: '第一章 地球', section: '第一节 宇宙' },
  { id: 'geo-2', subject: '地理', grade: '七年级上册', chapter: '第一章 地球', section: '第二节 地图' },
  { id: 'geo-3', subject: '地理', grade: '七年级上册', chapter: '第二章 天气', section: '第一节 气候' },
  { id: 'geo-4', subject: '地理', grade: '七年级下册', chapter: '第三章 大洲', section: '第一节 亚洲' },
  { id: 'bio-1', subject: '生物', grade: '七年级上册', chapter: '第一章 生命', section: '第一节 细胞' },
  { id: 'bio-2', subject: '生物', grade: '七年级上册', chapter: '第一章 生命', section: '第二节 组织' },
];

describe('getChapterStructure', () => {
  test('returns correct structure', () => {
    const struct = getChapterStructure(SAMPLE_QUESTIONS);
    expect(struct).toHaveProperty('地理');
    expect(struct).toHaveProperty('生物');
  });

  test('contains correct grade levels', () => {
    const struct = getChapterStructure(SAMPLE_QUESTIONS);
    expect(struct['地理']).toHaveProperty('七年级上册');
    expect(struct['地理']).toHaveProperty('七年级下册');
    expect(struct['生物']).toHaveProperty('七年级上册');
  });

  test('contains correct chapters', () => {
    const struct = getChapterStructure(SAMPLE_QUESTIONS);
    expect(struct['地理']['七年级上册']).toHaveProperty('第一章 地球');
    expect(struct['地理']['七年级上册']).toHaveProperty('第二章 天气');
  });

  test('contains correct sections', () => {
    const struct = getChapterStructure(SAMPLE_QUESTIONS);
    const sections = struct['地理']['七年级上册']['第一章 地球'];
    expect(sections).toContain('第一节 宇宙');
    expect(sections).toContain('第二节 地图');
    expect(sections).toHaveLength(2);
  });

  test('does not duplicate sections', () => {
    const questions = [
      { id: '1', subject: '地理', grade: 'G7', chapter: 'C1', section: 'S1' },
      { id: '2', subject: '地理', grade: 'G7', chapter: 'C1', section: 'S1' },
      { id: '3', subject: '地理', grade: 'G7', chapter: 'C1', section: 'S1' },
    ];
    const struct = getChapterStructure(questions);
    expect(struct['地理']['G7']['C1']).toHaveLength(1);
  });

  test('handles empty input', () => {
    const struct = getChapterStructure([]);
    expect(struct).toEqual({});
  });
});

describe('getChapterStats', () => {
  test('calculates correct stats', () => {
    const data = {
      answerRecords: [
        { questionId: 'geo-1', isCorrect: true },
        { questionId: 'geo-2', isCorrect: false },
        { questionId: 'bio-1', isCorrect: true },
      ]
    };
    const stats = getChapterStats(data, SAMPLE_QUESTIONS);
    expect(stats.length).toBe(2);
    const geoChapter = stats.find(s => s.chapter === '第一章 地球');
    expect(geoChapter.total).toBe(2);
    expect(geoChapter.correct).toBe(1);
    expect(geoChapter.rate).toBe(50);
    const bioChapter = stats.find(s => s.chapter === '第一章 生命');
    expect(bioChapter.total).toBe(1);
    expect(bioChapter.correct).toBe(1);
    expect(bioChapter.rate).toBe(100);
  });

  test('sorts by rate ascending', () => {
    const data = {
      answerRecords: [
        { questionId: 'geo-1', isCorrect: true },
        { questionId: 'geo-2', isCorrect: true },
        { questionId: 'bio-1', isCorrect: false },
        { questionId: 'bio-2', isCorrect: false },
      ]
    };
    const stats = getChapterStats(data, SAMPLE_QUESTIONS);
    expect(stats[0].rate).toBeLessThanOrEqual(stats[stats.length - 1].rate);
  });

  test('handles empty records', () => {
    const data = { answerRecords: [] };
    const stats = getChapterStats(data, SAMPLE_QUESTIONS);
    expect(stats).toHaveLength(0);
  });

  test('handles unknown question ids', () => {
    const data = {
      answerRecords: [
        { questionId: 'unknown-1', isCorrect: true },
      ]
    };
    const stats = getChapterStats(data, SAMPLE_QUESTIONS);
    expect(stats).toHaveLength(0);
  });

  test('calculates rate as 0 for all wrong', () => {
    const data = {
      answerRecords: [
        { questionId: 'geo-1', isCorrect: false },
        { questionId: 'geo-2', isCorrect: false },
      ]
    };
    const stats = getChapterStats(data, SAMPLE_QUESTIONS);
    const geoChapter = stats.find(s => s.chapter === '第一章 地球');
    expect(geoChapter.rate).toBe(0);
  });

  test('calculates rate as 100 for all correct', () => {
    const data = {
      answerRecords: [
        { questionId: 'geo-1', isCorrect: true },
        { questionId: 'geo-2', isCorrect: true },
      ]
    };
    const stats = getChapterStats(data, SAMPLE_QUESTIONS);
    const geoChapter = stats.find(s => s.chapter === '第一章 地球');
    expect(geoChapter.rate).toBe(100);
  });

  test('rounds rate to nearest integer', () => {
    const data = {
      answerRecords: [
        { questionId: 'geo-1', isCorrect: true },
        { questionId: 'geo-2', isCorrect: false },
        { questionId: 'geo-3', isCorrect: false },
      ]
    };
    const stats = getChapterStats(data, SAMPLE_QUESTIONS);
    stats.forEach(s => {
      expect(Number.isInteger(s.rate)).toBe(true);
    });
  });
});

describe('getSubjectStats', () => {
  test('calculates geography stats', () => {
    const data = {
      answerRecords: [
        { questionId: 'geo-1', isCorrect: true },
        { questionId: 'geo-2', isCorrect: false },
        { questionId: 'bio-1', isCorrect: true },
      ]
    };
    const stats = getSubjectStats(data, '地理', SAMPLE_QUESTIONS);
    expect(stats.total).toBe(2);
    expect(stats.correct).toBe(1);
    expect(stats.rate).toBe(50);
  });

  test('calculates biology stats', () => {
    const data = {
      answerRecords: [
        { questionId: 'geo-1', isCorrect: true },
        { questionId: 'bio-1', isCorrect: true },
        { questionId: 'bio-2', isCorrect: true },
      ]
    };
    const stats = getSubjectStats(data, '生物', SAMPLE_QUESTIONS);
    expect(stats.total).toBe(2);
    expect(stats.correct).toBe(2);
    expect(stats.rate).toBe(100);
  });

  test('handles no records for subject', () => {
    const data = { answerRecords: [] };
    const stats = getSubjectStats(data, '地理', SAMPLE_QUESTIONS);
    expect(stats.total).toBe(0);
    expect(stats.correct).toBe(0);
    expect(stats.rate).toBe(0);
  });

  test('handles unknown subject', () => {
    const data = {
      answerRecords: [
        { questionId: 'geo-1', isCorrect: true },
      ]
    };
    const stats = getSubjectStats(data, '化学', SAMPLE_QUESTIONS);
    expect(stats.total).toBe(0);
    expect(stats.rate).toBe(0);
  });
});
