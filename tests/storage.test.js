const { loadData, saveData, recordStudyDay, getToday } = require('../src/logic');

function createMockStorage() {
  const store = {};
  return {
    getItem: jest.fn(key => store[key] || null),
    setItem: jest.fn((key, value) => { store[key] = value; }),
    removeItem: jest.fn(key => { delete store[key]; }),
    _store: store
  };
}

describe('loadData', () => {
  test('returns default data when storage is empty', () => {
    const storage = createMockStorage();
    const data = loadData(storage);
    expect(data).toEqual({
      answerRecords: [],
      studyDays: [],
      settings: { dailyGoal: 20 },
      checkins: []
    });
  });

  test('returns stored data when available', () => {
    const storage = createMockStorage();
    const stored = {
      answerRecords: [{ questionId: 'q1', isCorrect: true }],
      studyDays: ['2026-01-01'],
      settings: { dailyGoal: 30 },
      checkins: ['2026-01-01']
    };
    storage._store.studyData = JSON.stringify(stored);
    const data = loadData(storage);
    expect(data).toEqual(stored);
  });

  test('returns default data on invalid JSON', () => {
    const storage = createMockStorage();
    storage._store.studyData = 'not valid json{{{';
    const data = loadData(storage);
    expect(data).toEqual({
      answerRecords: [],
      studyDays: [],
      settings: { dailyGoal: 20 },
      checkins: []
    });
  });

  test('returns default data when stored value is null string', () => {
    const storage = createMockStorage();
    storage._store.studyData = 'null';
    const data = loadData(storage);
    expect(data).toEqual({
      answerRecords: [],
      studyDays: [],
      settings: { dailyGoal: 20 },
      checkins: []
    });
  });
});

describe('saveData', () => {
  test('saves data to storage', () => {
    const storage = createMockStorage();
    const data = { answerRecords: [], studyDays: [], settings: { dailyGoal: 20 }, checkins: [] };
    saveData(storage, data);
    expect(storage.setItem).toHaveBeenCalledWith('studyData', JSON.stringify(data));
  });

  test('saved data can be loaded back', () => {
    const storage = createMockStorage();
    const original = {
      answerRecords: [{ questionId: 'q1', isCorrect: true, timestamp: 12345 }],
      studyDays: ['2026-06-01'],
      settings: { dailyGoal: 25 },
      checkins: []
    };
    saveData(storage, original);
    const loaded = loadData(storage);
    expect(loaded).toEqual(original);
  });
});

describe('recordStudyDay', () => {
  test('adds today to studyDays if not present', () => {
    const storage = createMockStorage();
    recordStudyDay(storage);
    const data = loadData(storage);
    const today = getToday();
    expect(data.studyDays).toContain(today);
  });

  test('does not add duplicate days', () => {
    const storage = createMockStorage();
    recordStudyDay(storage);
    recordStudyDay(storage);
    const data = loadData(storage);
    const today = getToday();
    const count = data.studyDays.filter(d => d === today).length;
    expect(count).toBe(1);
  });

  test('preserves existing study days', () => {
    const storage = createMockStorage();
    const existing = {
      answerRecords: [],
      studyDays: ['2026-01-01', '2026-01-02'],
      settings: { dailyGoal: 20 },
      checkins: []
    };
    saveData(storage, existing);
    recordStudyDay(storage);
    const data = loadData(storage);
    expect(data.studyDays).toContain('2026-01-01');
    expect(data.studyDays).toContain('2026-01-02');
    expect(data.studyDays.length).toBeGreaterThanOrEqual(2);
  });
});
