/*
 ── SAISONREGALE ────────────────────────────────────────────────────

 Ein Regal mit `saison: {von: "MM-TT", bis: "MM-TT"}` in data/sender.json
 steht nur in diesem Fenster im Radio — beide Tage eingeschlossen, nach der
 Ortszeit des Besuchers. Das Fenster darf ueber den Jahreswechsel reichen
 („12-01" bis „01-06"). Ein Regal ohne `saison` steht immer da.

 WARUM HIER UND NICHT IM BAU: Die Seiten werden nur bei einem Push gebaut.
 Rechnete der Bau mit dem heutigen Datum, stuende „Unterm Baum" bis zum
 naechsten Push im Februar noch da — und der Zwischenspeicher-Stand haenge
 am Bautag. Also ist der Bau datumsfrei (er zeigt das ganzjaehrige
 Sortiment), und erst der Browser des Besuchers entscheidet, ob heute
 Saison ist. Niemand muss am 7. Januar oder 1. Dezember etwas tun.

 Wer es benutzt:
   assets/app.js          filtert Regale und Sender gleich nach dem Laden —
                          damit folgen Regalwand, Zaehler, Suche, Zufall,
                          Sender der Woche und Tiefverweise von selbst
   assets/regal-saison.mjs  Regalseiten: Hinweis „kommt am … wieder",
                          Verweise auf eingelagerte Regale ausblenden

 Pruefschalter: `?saison-datum=2027-02-01` tut so, als waere dieser Tag.
 Liest nur JJJJ-MM-TT (dieselbe Regel wie `?mikesch-datum=`).
*/

const MMTT = /^(\d{2})-(\d{2})$/;

/** "12-01" → 1201, sonst null. Monat 1–12, Tag 1–31. */
function zahlAus(mmtt) {
  const m = typeof mmtt === 'string' && MMTT.exec(mmtt);
  if (!m) return null;
  const monat = Number(m[1]);
  const tag = Number(m[2]);
  if (monat < 1 || monat > 12 || tag < 1 || tag > 31) return null;
  return monat * 100 + tag;
}

/** Ist die Saisonangabe brauchbar? (Der Test prueft damit den Katalog.) */
export function istGueltigeSaison(saison) {
  return !!saison && zahlAus(saison.von) !== null && zahlAus(saison.bis) !== null;
}

/**
 * Liegt `datum` (lokale Uhr) im Fenster? Mit Jahreswechsel, wenn von > bis.
 * Eine unbrauchbare Angabe gilt als „immer offen": lieber ein Regal zu viel
 * als ein still verschwundenes.
 */
export function imFenster(saison, datum) {
  const von = zahlAus(saison?.von);
  const bis = zahlAus(saison?.bis);
  if (von === null || bis === null) return true;
  const heute = (datum.getMonth() + 1) * 100 + datum.getDate();
  return von <= bis ? heute >= von && heute <= bis
                    : heute >= von || heute <= bis;
}

/** Steht dieses Regal heute im Radio? */
export function regalOffen(regal, datum) {
  return !regal?.saison || imFenster(regal.saison, datum);
}

/**
 * Der Katalog, wie er heute im Radio steht: ohne die eingelagerten Regale
 * und ohne deren Sender. Gibt neue Listen zurueck, veraendert nichts.
 */
export function heutigerKatalog(katalog, datum) {
  const regale = (katalog.regale ?? []).filter((r) => regalOffen(r, datum));
  const offen = new Set(regale.map((r) => r.id));
  const sender = (katalog.sender ?? []).filter((s) => offen.has(s.regal));
  return { ...katalog, regale, sender };
}

/**
 * Der naechste erste Saisontag ab `datum` als Date (lokale Mitternacht).
 * Fuer den Satz „kommt am 1. Dezember wieder".
 */
export function naechsterStart(saison, datum) {
  const von = zahlAus(saison?.von);
  if (von === null) return null;
  const monat = Math.floor(von / 100) - 1;
  const tag = von % 100;
  let start = new Date(datum.getFullYear(), monat, tag);
  const heute = new Date(datum.getFullYear(), datum.getMonth(), datum.getDate());
  if (start < heute) start = new Date(datum.getFullYear() + 1, monat, tag);
  return start;
}

/** Der Pruefschalter als Datum, nach Bestandteilen gebaut (nie UTC-Mitternacht). */
export function datumAusSuche(suche) {
  const roh = new URLSearchParams(suche).get('saison-datum');
  const m = roh && /^(\d{4})-(\d{2})-(\d{2})$/.exec(roh);
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** Heute — oder der Tag aus dem Pruefschalter. */
export function heute(jetzt = new Date(), suche = '') {
  return datumAusSuche(suche) ?? jetzt;
}
