import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { imFenster, regalOffen, heutigerKatalog, naechsterStart, datumAusSuche, heute,
         istGueltigeSaison } from '../../assets/lib/saison.mjs';
import { tippDerWoche } from '../../assets/lib/wochentipp.mjs';

// Saisonregale: „Unterm Baum" steht vom 1.12. bis einschliesslich 6.1. im
// Radio und kommt danach von selbst wieder — ohne Push, ohne Handarbeit.

const tag = (j, m, t, h = 12) => new Date(j, m - 1, t, h);
const katalog = JSON.parse(await readFile(new URL('../../data/sender.json', import.meta.url), 'utf8'));
const WEIHNACHT = { von: '12-01', bis: '01-06' };

test('das Fenster reicht ueber den Jahreswechsel, beide Enden eingeschlossen', () => {
  assert.equal(imFenster(WEIHNACHT, tag(2026, 11, 30, 23)), false);
  assert.equal(imFenster(WEIHNACHT, tag(2026, 12, 1, 0)), true);
  assert.equal(imFenster(WEIHNACHT, tag(2026, 12, 31, 23)), true);
  assert.equal(imFenster(WEIHNACHT, tag(2027, 1, 1, 0)), true);
  assert.equal(imFenster(WEIHNACHT, tag(2027, 1, 6, 23)), true);
  assert.equal(imFenster(WEIHNACHT, tag(2027, 1, 7, 0)), false);
  assert.equal(imFenster(WEIHNACHT, tag(2027, 2, 1)), false);
  assert.equal(imFenster(WEIHNACHT, tag(2027, 7, 15)), false);
});

test('ein Fenster innerhalb eines Jahres geht auch', () => {
  const sommer = { von: '06-21', bis: '08-31' };
  assert.equal(imFenster(sommer, tag(2027, 6, 20)), false);
  assert.equal(imFenster(sommer, tag(2027, 6, 21)), true);
  assert.equal(imFenster(sommer, tag(2027, 8, 31)), true);
  assert.equal(imFenster(sommer, tag(2027, 9, 1)), false);
});

test('ohne oder mit kaputter Saison bleibt ein Regal offen — nie still verschwunden', () => {
  assert.equal(regalOffen({ id: 'tiefe' }, tag(2027, 2, 1)), true);
  assert.equal(regalOffen({ id: 'x', saison: { von: '13-01', bis: '01-06' } }, tag(2027, 2, 1)), true);
  assert.equal(regalOffen({ id: 'x', saison: { von: '12-1', bis: '01-06' } }, tag(2027, 2, 1)), true);
});

test('der Katalog: jede Saisonangabe ist gueltig, und Unterm Baum hat die richtige', () => {
  for (const r of katalog.regale.filter((r) => r.saison)) {
    assert.ok(istGueltigeSaison(r.saison), `${r.id}: ${JSON.stringify(r.saison)}`);
  }
  const baum = katalog.regale.find((r) => r.id === 'weihnachten');
  assert.ok(baum, 'das Regal weihnachten fehlt');
  assert.deepEqual(baum.saison, WEIHNACHT);
});

test('heutigerKatalog: im Februar ohne Unterm Baum und ohne seine Sender, im Dezember mit', () => {
  const baumSender = katalog.sender.filter((s) => s.regal === 'weihnachten').length;
  assert.ok(baumSender > 0);

  const feb = heutigerKatalog(katalog, tag(2027, 2, 1));
  assert.ok(!feb.regale.some((r) => r.id === 'weihnachten'));
  assert.ok(!feb.sender.some((s) => s.regal === 'weihnachten'));
  assert.equal(feb.regale.length, katalog.regale.length - 1);
  assert.equal(feb.sender.length, katalog.sender.length - baumSender);

  const dez = heutigerKatalog(katalog, tag(2026, 12, 16));
  assert.equal(dez.regale.length, katalog.regale.length);
  assert.equal(dez.sender.length, katalog.sender.length);

  // Nichts am Original veraendert.
  assert.ok(katalog.regale.some((r) => r.id === 'weihnachten'));
});

test('der Sender der Woche ist in und ausserhalb der Saison derselbe', () => {
  // Unterm Baum ist zurueckgenommen — er darf den Wochentipp nicht verschieben.
  const ohne = (k) => {
    const zurueck = new Set(k.regale.filter((r) => r.zurueckgenommen).map((r) => r.id));
    return k.sender.filter((s) => !zurueck.has(s.regal));
  };
  const feb = ohne(heutigerKatalog(katalog, tag(2027, 2, 1)));
  const dez = ohne(heutigerKatalog(katalog, tag(2026, 12, 16)));
  assert.deepEqual(feb.map((s) => s.id), dez.map((s) => s.id));
  const woche = new Date(Date.UTC(2027, 0, 11));
  assert.equal(tippDerWoche(feb, woche).sender.id, tippDerWoche(dez, woche).sender.id);
});

test('naechsterStart: nach der Saison das kommende Jahr, davor dasselbe', () => {
  const s1 = naechsterStart(WEIHNACHT, tag(2027, 2, 1));
  assert.deepEqual([s1.getFullYear(), s1.getMonth(), s1.getDate()], [2027, 11, 1]);
  const s2 = naechsterStart(WEIHNACHT, tag(2027, 1, 7));
  assert.deepEqual([s2.getFullYear(), s2.getMonth(), s2.getDate()], [2027, 11, 1]);
  const s3 = naechsterStart(WEIHNACHT, tag(2027, 12, 2));
  assert.deepEqual([s3.getFullYear(), s3.getMonth(), s3.getDate()], [2028, 11, 1]);
});

test('der Pruefschalter liest nur JJJJ-MM-TT und meint die Ortszeit', () => {
  const d = datumAusSuche('?saison-datum=2027-02-01');
  assert.deepEqual([d.getFullYear(), d.getMonth(), d.getDate()], [2027, 1, 1]);
  assert.equal(datumAusSuche('?saison-datum=morgen'), null);
  assert.equal(datumAusSuche('?saison-datum=2027-02-01<x>'), null);
  assert.equal(datumAusSuche(''), null);
  const jetzt = tag(2026, 12, 16);
  assert.equal(heute(jetzt, ''), jetzt);
  assert.equal(heute(jetzt, '?saison-datum=2027-02-01').getMonth(), 1);
});

test('app.js filtert den Katalog gleich nach dem Laden — vor Regalen, Sendern und Zaehlern', async () => {
  const app = await readFile(new URL('../../assets/app.js', import.meta.url), 'utf8');
  const filter = app.indexOf('KATALOG = heutigerKatalog(KATALOG');
  assert.ok(filter > 0, 'der Saisonfilter fehlt in app.js');
  for (const spaeter of ['const REGALE = KATALOG.regale', 'const SENDER = KATALOG.sender', 'setzeZahlen({']) {
    const stelle = app.indexOf(spaeter);
    assert.ok(stelle > filter, `${spaeter} steht vor dem Saisonfilter`);
  }
  assert.match(app, /saisonHeute\(new Date\(\), location\.search\)/);
});

test('der Bau ist datumsfrei: Zahlen und Katalogtext zeigen das ganzjaehrige Sortiment', () => {
  // ganzjaehrig() aus baue-sprachen.py, ausgefuehrt — nicht nachgebaut.
  const roh = execFileSync('python3', ['-I', '-c', `
import importlib.util, json, pathlib, sys
p = pathlib.Path(sys.argv[1])
spec = importlib.util.spec_from_file_location("b", p / "Scripts" / "baue-sprachen.py")
m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
k = json.loads((p / "data" / "sender.json").read_text(encoding="utf-8"))
k["sender"] = [s for s in k["sender"] if s.get("status") != "tot"]
g = m.ganzjaehrig(k)
print(json.dumps({"zahlen": m.kennzahlen(g), "regale": [r["id"] for r in g["regale"]]}))
`, fileURLToPath(new URL('../..', import.meta.url))], { encoding: 'utf8' });
  const { zahlen, regale } = JSON.parse(roh);
  const lebend = katalog.sender.filter((s) => s.status !== 'tot');
  const feb = heutigerKatalog({ ...katalog, sender: lebend }, tag(2027, 2, 1));
  assert.ok(!regale.includes('weihnachten'));
  assert.equal(zahlen.regalzahl, feb.regale.length);
  assert.equal(zahlen.senderzahl, feb.sender.length);
});
