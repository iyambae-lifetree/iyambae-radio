/*
 ── MIKESCHS FESTKLEID ──────────────────────────────────────────────

 Vom 1. Dezember bis zum 6. Januar (beide eingeschlossen, Ortszeit des
 Besuchers) traegt Mikesch eine Zipfelmuetze. Sie ist eine vierte
 deckungsgleiche Ebene ueber kopf/ohr/lider (320 × 425) und liegt zwischen
 den Ohren: Das rechte Ohr zuckt frei darunter weg, die Lider blinzeln wie
 immer.

 Drei Kleider liegen bereit (Scripts/zeichne-mikesch-weihnacht.py):
   weihnacht-a.webp   rote Zipfelmuetze mit weissem Bommel
   weihnacht-b.webp   Zipfelmuetze und gestrickter Schal
   weihnacht-c.webp   Haarreif mit Rentiergeweih
 Tauschen heisst: die Zeile unten aendern — und in sw.js denselben Namen in
 SHELL_FILES eintragen (dort steht nur das getragene Kleid).

 Pruefschalter: `?mikesch-datum=2026-07-01` tut so, als waere dieser Tag.
 Er wirkt nur auf das Kleid und liest nur Ziffern.
*/

export const WEIHNACHTSKLEID = 'weihnacht-a.webp';

/** Liegt der Tag im Weihnachtsfenster 1.12. … 6.1.? (lokale Uhr) */
export function istWeihnachtszeit(datum) {
  const monat = datum.getMonth();   // 0 = Januar
  const tag = datum.getDate();
  return monat === 11 || (monat === 0 && tag <= 6);
}

/*
 Der Pruefschalter als Datum — nach Bestandteilen gebaut, nicht mit
 `new Date('2026-12-01')`: Das waere Mitternacht UTC und laege westlich
 von Greenwich noch am 30. November.
*/
export function datumAusSuche(suche) {
  const roh = new URLSearchParams(suche).get('mikesch-datum');
  const m = roh && /^(\d{4})-(\d{2})-(\d{2})$/.exec(roh);
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** Welches Kleid heute? Dateiname oder null. */
export function festkleid(jetzt = new Date(), suche = '') {
  const tag = datumAusSuche(suche) ?? jetzt;
  return istWeihnachtszeit(tag) ? WEIHNACHTSKLEID : null;
}
