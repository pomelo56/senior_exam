const { calcCountdownDays, calcStreak } = require('../src/logic');

describe('calcCountdownDays', () => {
  test('returns positive days for future date', () => {
    const now = new Date(2026, 0, 1); // Jan 1, 2026
    const target = new Date(2026, 0, 10); // Jan 10, 2026
    const days = calcCountdownDays(target, now);
    expect(days).toBe(9);
  });

  test('returns 0 for past date', () => {
    const now = new Date(2026, 5, 30); // June 30
    const target = new Date(2026, 5, 23); // June 23
    const days = calcCountdownDays(target, now);
    expect(days).toBe(0);
  });

  test('returns 0 for today', () => {
    const now = new Date(2026, 5, 23, 12, 0, 0);
    const target = new Date(2026, 5, 23);
    const days = calcCountdownDays(target, now);
    expect(days).toBe(0);
  });

  test('returns 1 for tomorrow', () => {
    const now = new Date(2026, 5, 22, 12, 0, 0);
    const target = new Date(2026, 5, 23);
    const days = calcCountdownDays(target, now);
    expect(days).toBe(1);
  });

  test('counts correctly for exam dates', () => {
    const now = new Date(2026, 4, 1); // May 1
    const target1 = new Date(2026, 4, 8); // May 8 (市质检)
    const days1 = calcCountdownDays(target1, now);
    expect(days1).toBe(7);
  });

  test('never returns negative', () => {
    const now = new Date(2030, 0, 1);
    const target = new Date(2026, 5, 23);
    const days = calcCountdownDays(target, now);
    expect(days).toBe(0);
  });
});

describe('calcStreak', () => {
  test('returns 0 for empty study days', () => {
    expect(calcStreak([], '2026-06-24')).toBe(0);
  });

  test('returns 1 for today only', () => {
    expect(calcStreak(['2026-06-24'], '2026-06-24')).toBe(1);
  });

  test('returns 1 for yesterday only', () => {
    expect(calcStreak(['2026-06-23'], '2026-06-24')).toBe(1);
  });

  test('returns 0 for day before yesterday only', () => {
    expect(calcStreak(['2026-06-22'], '2026-06-24')).toBe(0);
  });

  test('counts consecutive days including today', () => {
    const days = ['2026-06-22', '2026-06-23', '2026-06-24'];
    expect(calcStreak(days, '2026-06-24')).toBe(3);
  });

  test('counts consecutive days including yesterday', () => {
    const days = ['2026-06-21', '2026-06-22', '2026-06-23'];
    expect(calcStreak(days, '2026-06-24')).toBe(3);
  });

  test('breaks streak at gap', () => {
    const days = ['2026-06-20', '2026-06-22', '2026-06-23', '2026-06-24'];
    expect(calcStreak(days, '2026-06-24')).toBe(3);
  });

  test('handles unsorted input', () => {
    const days = ['2026-06-24', '2026-06-22', '2026-06-23'];
    expect(calcStreak(days, '2026-06-24')).toBe(3);
  });

  test('returns 0 when no recent days', () => {
    const days = ['2026-01-01', '2026-01-02'];
    expect(calcStreak(days, '2026-06-24')).toBe(0);
  });

  test('handles long streak', () => {
    const days = [];
    for (let i = 0; i < 30; i++) {
      const d = new Date(2026, 5, 24 - i);
      days.push(d.toISOString().slice(0, 10));
    }
    expect(calcStreak(days, '2026-06-24')).toBe(30);
  });
});
