const { shuffleArray, getToday, formatTimer, adjustGoal } = require('../src/logic');

describe('shuffleArray', () => {
  test('returns the same array reference', () => {
    const arr = [1, 2, 3, 4, 5];
    const result = shuffleArray(arr);
    expect(result).toBe(arr);
  });

  test('preserves all elements', () => {
    const arr = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const copy = [...arr];
    shuffleArray(arr);
    expect(arr.sort()).toEqual(copy.sort());
  });

  test('preserves array length', () => {
    const arr = [1, 2, 3, 4, 5];
    shuffleArray(arr);
    expect(arr).toHaveLength(5);
  });

  test('handles empty array', () => {
    const arr = [];
    const result = shuffleArray(arr);
    expect(result).toEqual([]);
  });

  test('handles single element', () => {
    const arr = [42];
    const result = shuffleArray(arr);
    expect(result).toEqual([42]);
  });

  test('handles two elements', () => {
    const arr = ['a', 'b'];
    shuffleArray(arr);
    expect(arr).toHaveLength(2);
    expect(arr).toContain('a');
    expect(arr).toContain('b');
  });

  test('actually shuffles (statistical test)', () => {
    const original = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    let sameOrderCount = 0;
    for (let trial = 0; trial < 50; trial++) {
      const arr = [...original];
      shuffleArray(arr);
      if (arr.every((v, i) => v === original[i])) sameOrderCount++;
    }
    expect(sameOrderCount).toBeLessThan(50);
  });
});

describe('getToday', () => {
  test('returns a string in YYYY-MM-DD format', () => {
    const result = getToday();
    expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  test('returns today\'s date', () => {
    const now = new Date();
    const expected = now.toISOString().slice(0, 10);
    expect(getToday()).toBe(expected);
  });
});

describe('formatTimer', () => {
  test('formats zero seconds', () => {
    expect(formatTimer(0)).toBe('00:00');
  });

  test('formats seconds only', () => {
    expect(formatTimer(5)).toBe('00:05');
  });

  test('formats minutes and seconds', () => {
    expect(formatTimer(65)).toBe('01:05');
  });

  test('formats 30 minutes', () => {
    expect(formatTimer(1800)).toBe('30:00');
  });

  test('formats 60 minutes', () => {
    expect(formatTimer(3600)).toBe('60:00');
  });

  test('pads single-digit values', () => {
    expect(formatTimer(61)).toBe('01:01');
  });

  test('formats large values', () => {
    expect(formatTimer(5999)).toBe('99:59');
  });
});

describe('adjustGoal', () => {
  test('increases goal by delta', () => {
    expect(adjustGoal(20, 5)).toBe(25);
  });

  test('decreases goal by delta', () => {
    expect(adjustGoal(20, -5)).toBe(15);
  });

  test('enforces minimum of 5', () => {
    expect(adjustGoal(5, -5)).toBe(5);
  });

  test('enforces minimum even with large negative delta', () => {
    expect(adjustGoal(10, -100)).toBe(5);
  });

  test('allows increasing from minimum', () => {
    expect(adjustGoal(5, 10)).toBe(15);
  });

  test('handles zero delta', () => {
    expect(adjustGoal(20, 0)).toBe(20);
  });
});
