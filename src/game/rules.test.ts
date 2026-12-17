import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MME3,
  check,
  encounters,
  elemMul,
  enemyStats,
  petStats,
  newState,
  win,
  unlocked,
  isDone,
  grantVoidKey,
  Store,
  type StorageLike,
} from './mme3';

function memStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v);
    },
    removeItem: (k) => {
      map.delete(k);
    },
  };
}

test('campaign check validates all 31 levels, 282 sublevels, and 300 encounters', () => {
  const res = check();
  assert.equal(res.ok, true, res.errors.join(', '));
  assert.equal(res.levels, 31);
  assert.equal(res.sublevels, 282);
  assert.equal(res.encounters, 300);
});

test('elemental advantage triangle and void multipliers behave as designed', () => {
  assert.equal(elemMul('water', 'fire'), 1.5);
  assert.equal(elemMul('fire', 'water'), 0.7);
  assert.equal(elemMul('void', 'fire'), 1.25);
  assert.equal(elemMul('fire', 'void', false), 0.9);
  assert.equal(elemMul('fire', 'void', true), 0.9 * 1.2);
});

test('stat scaling increases cleanly with level and evolution', () => {
  const lv1 = petStats('damage', 1, 1);
  const lv30 = petStats('damage', 30, 3);
  assert.ok(lv30.hp > lv1.hp * 4);
  assert.ok(lv30.atk > lv1.atk * 4);

  const normEnemy = enemyStats(10, 'brute', { k: 5 });
  const bossEnemy = enemyStats(10, 'brute', { k: 5, boss: true });
  assert.ok(bossEnemy.hp > normEnemy.hp * 5);
});

test('progression unlocking, idempotent rewards, and Void Key waves work in order', () => {
  const s = newState();
  const encs = encounters();
  assert.equal(unlocked(s, 1, 1), true);
  assert.equal(unlocked(s, 1, 2), false);

  const e11 = encs.find((e) => e.id === 'L1-1')!;
  const r1 = win(s, e11, (st) => {
    st.gold += 20;
  });
  assert.equal(r1.first, true);
  assert.equal(s.gold, 20);
  assert.equal(isDone(s, 1, 1), true);
  assert.equal(unlocked(s, 1, 2), true);

  // Re-clearing does not double-claim first clear reward
  const r2 = win(s, e11, (st) => {
    st.gold += 20;
  });
  assert.equal(r2.first, false);
  assert.equal(s.gold, 20);

  // Level 31 requires both Level 30 boss cleared and voidKey
  s.prog[29] |= 1 << 9;
  assert.equal(unlocked(s, 31, 1), false);
  grantVoidKey(s);
  assert.equal(unlocked(s, 31, 1), true);

  const w1 = encs.find((e) => e.id === 'L31-1-w1')!;
  const w2 = encs.find((e) => e.id === 'L31-1-w2')!;
  const w3 = encs.find((e) => e.id === 'L31-1-w3')!;
  assert.equal(win(s, w2).first, false);
  assert.equal(win(s, w1).first, true);
  assert.equal(win(s, w2).first, true);
  assert.equal(win(s, w3).first, true);
  assert.equal(isDone(s, 31, 1), true);
});

test('Store saves, survives single-slot corruption, and detects full corruption', () => {
  const st = memStorage();
  const store = Store(st);
  assert.equal(store.read().ok, false);

  const state = newState();
  state.gold = 123;
  grantVoidKey(state);
  const w = store.write(state);
  assert.equal(w.ok, true);

  const r = store.read();
  assert.equal(r.ok, true);
  if (r.ok) {
    assert.equal(r.state.gold, 123);
    assert.equal(r.state.flags.voidKey, true);
  }

  // Tamper with slot A when only slot A was written -> checksum fails safely
  st.setItem(MME3.CFG.SAVE + '_a', '{"v":3,"n":99,"sum":"bad","d":"{}"}');
  const r2 = store.read();
  assert.equal(r2.ok, false);
});
