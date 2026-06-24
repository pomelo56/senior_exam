const { calcLevel, getLevelInfo } = require('../src/logic');

describe('calcLevel', () => {
  test('returns beginner for score < 50', () => {
    expect(calcLevel(0)).toBe('beginner');
    expect(calcLevel(25)).toBe('beginner');
    expect(calcLevel(49)).toBe('beginner');
  });

  test('returns intermediate for score 50-69', () => {
    expect(calcLevel(50)).toBe('intermediate');
    expect(calcLevel(60)).toBe('intermediate');
    expect(calcLevel(69)).toBe('intermediate');
  });

  test('returns advanced for score 70-84', () => {
    expect(calcLevel(70)).toBe('advanced');
    expect(calcLevel(75)).toBe('advanced');
    expect(calcLevel(84)).toBe('advanced');
  });

  test('returns master for score >= 85', () => {
    expect(calcLevel(85)).toBe('master');
    expect(calcLevel(90)).toBe('master');
    expect(calcLevel(100)).toBe('master');
  });

  test('handles boundary values exactly', () => {
    expect(calcLevel(49)).toBe('beginner');
    expect(calcLevel(50)).toBe('intermediate');
    expect(calcLevel(69)).toBe('intermediate');
    expect(calcLevel(70)).toBe('advanced');
    expect(calcLevel(84)).toBe('advanced');
    expect(calcLevel(85)).toBe('master');
  });
});

describe('getLevelInfo', () => {
  test('returns beginner info', () => {
    const info = getLevelInfo('beginner');
    expect(info.name).toBe('基础巩固');
    expect(info.cls).toBe('level-beginner');
    expect(info.diffDist).toEqual({ simple: 60, normal: 30, challenge: 10 });
  });

  test('returns intermediate info', () => {
    const info = getLevelInfo('intermediate');
    expect(info.name).toBe('稳步提升');
    expect(info.cls).toBe('level-intermediate');
    expect(info.diffDist).toEqual({ simple: 30, normal: 45, challenge: 25 });
  });

  test('returns advanced info', () => {
    const info = getLevelInfo('advanced');
    expect(info.name).toBe('冲刺拔高');
    expect(info.cls).toBe('level-advanced');
    expect(info.diffDist).toEqual({ simple: 15, normal: 35, challenge: 50 });
  });

  test('returns master info', () => {
    const info = getLevelInfo('master');
    expect(info.name).toBe('学霸级别');
    expect(info.cls).toBe('level-master');
    expect(info.diffDist).toEqual({ simple: 10, normal: 30, challenge: 60 });
  });

  test('falls back to intermediate for unknown level', () => {
    const info = getLevelInfo('unknown');
    expect(info.name).toBe('稳步提升');
    expect(info.cls).toBe('level-intermediate');
  });

  test('falls back to intermediate for null', () => {
    const info = getLevelInfo(null);
    expect(info.name).toBe('稳步提升');
  });

  test('falls back to intermediate for undefined', () => {
    const info = getLevelInfo(undefined);
    expect(info.name).toBe('稳步提升');
  });

  test('all levels have required properties', () => {
    const required = ['name', 'icon', 'color', 'bg', 'cls', 'desc', 'diffDist'];
    for (const level of ['beginner', 'intermediate', 'advanced', 'master']) {
      const info = getLevelInfo(level);
      for (const prop of required) {
        expect(info).toHaveProperty(prop);
      }
    }
  });

  test('diffDist values sum to 100 for all levels', () => {
    for (const level of ['beginner', 'intermediate', 'advanced', 'master']) {
      const dist = getLevelInfo(level).diffDist;
      expect(dist.simple + dist.normal + dist.challenge).toBe(100);
    }
  });
});
