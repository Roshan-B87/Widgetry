const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const db = require('../database');

const DB_FILE = path.join(__dirname, '..', 'widgets.json');
const originalDbContent = fs.existsSync(DB_FILE)
  ? fs.readFileSync(DB_FILE, 'utf8')
  : null;

function resetDatabase(widgets) {
  fs.writeFileSync(DB_FILE, JSON.stringify(widgets, null, 2), 'utf8');
}

test.after(() => {
  if (originalDbContent === null) {
    if (fs.existsSync(DB_FILE)) fs.unlinkSync(DB_FILE);
    return;
  }
  fs.writeFileSync(DB_FILE, originalDbContent, 'utf8');
});

test('database module exports saveAll function', () => {
  assert.equal(typeof db.saveAll, 'function');
});

test('database update merges config and persists extra top-level fields', () => {
  const initial = [
    {
      id: 'w1',
      userId: null,
      type: 'clock',
      name: 'Original',
      config: { color: 'blue', size: 'small' },
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z',
      history: [],
    },
  ];
  resetDatabase(initial);

  const result = db.update('w1', {
    name: 'Updated',
    config: { color: 'red' },
    history: [{ versionId: 'v_1' }],
  });

  assert.equal(result.name, 'Updated');
  assert.equal(result.config.color, 'red');
  assert.equal(result.config.size, 'small');
  assert.equal(Array.isArray(result.history), true);
  assert.equal(result.history.length, 1);

  const persisted = db.getById('w1');
  assert.equal(persisted.history.length, 1);
});
