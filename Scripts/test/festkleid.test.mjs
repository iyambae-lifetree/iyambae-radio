import { test } from 'node:test';
import assert from 'node:assert/strict';
import { istWeihnachtszeit, datumAusSuche, festkleid, WEIHNACHTSKLEID } from '../../assets/lib/festkleid.mjs';

const tag = (j, m, t, h = 12) => new Date(j, m - 1, t, h);

test('das Fenster reicht vom 1.12. bis einschliesslich 6.1.', () => {
  assert.equal(istWeihnachtszeit(tag(2026, 11, 30, 23)), false);
  assert.equal(istWeihnachtszeit(tag(2026, 12, 1, 0)), true);
  assert.equal(istWeihnachtszeit(tag(2026, 12, 24)), true);
  assert.equal(istWeihnachtszeit(tag(2026, 12, 31, 23)), true);
  assert.equal(istWeihnachtszeit(tag(2027, 1, 1, 0)), true);
  assert.equal(istWeihnachtszeit(tag(2027, 1, 6, 23)), true);
  assert.equal(istWeihnachtszeit(tag(2027, 1, 7, 0)), false);
  assert.equal(istWeihnachtszeit(tag(2026, 7, 1)), false);
});

test('der Pruefschalter liest nur JJJJ-MM-TT und meint die Ortszeit', () => {
  const d = datumAusSuche('?mikesch-datum=2026-12-01');
  assert.equal(d.getFullYear(), 2026);
  assert.equal(d.getMonth(), 11);
  assert.equal(d.getDate(), 1);
  assert.equal(datumAusSuche('?mikesch-datum=morgen'), null);
  assert.equal(datumAusSuche('?mikesch-datum=2026-12-01<x>'), null);
  assert.equal(datumAusSuche(''), null);
});

test('ohne Schalter zaehlt das echte Datum, mit Schalter der Schalter', () => {
  assert.equal(festkleid(tag(2026, 12, 16)), WEIHNACHTSKLEID);
  assert.equal(festkleid(tag(2026, 7, 1)), null);
  assert.equal(festkleid(tag(2026, 12, 16), '?mikesch-datum=2026-07-01'), null);
  assert.equal(festkleid(tag(2026, 7, 1), '?mikesch-datum=2026-12-24'), WEIHNACHTSKLEID);
  assert.equal(festkleid(tag(2026, 7, 1), '?mikesch-datum=quatsch'), null);
});
