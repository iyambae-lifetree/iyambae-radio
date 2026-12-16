/*
 ── SAISONREGALE AUF DEN REGALSEITEN ────────────────────────────────

 Die Regalseiten sind vorgebaut und kennen das heutige Datum nicht (siehe
 ganzjaehrig() in Scripts/baue-sprachen.py). Was ein Saisonregal ist, steht
 als data-saison-von/-bis im Markup; ob es heute eingelagert ist, rechnet
 erst der Browser des Besuchers:

   p.regal__saison[data-saison-von]   der Hinweis „kommt am … wieder" —
                                      auf der Seite des Saisonregals selbst
   li[data-saison-von]                Verweis unter „Andere Regale" —
                                      verschwindet ausserhalb der Saison

 Ausserhalb der Saison bekommt <body> die Klasse ist-eingelagert: Der Knopf
 „Im Radio hoeren" verschwindet (das Radio zeigt das Regal dann ja nicht),
 die Senderliste bleibt zum Nachlesen stehen.

 Pruefschalter wie im Radio: ?saison-datum=2027-02-01
*/
import { imFenster, naechsterStart, heute } from './lib/saison.mjs';

const tag = heute(new Date(), location.search);
const sprache = document.documentElement.lang || 'de';

for (const el of document.querySelectorAll('[data-saison-von]')) {
  const saison = { von: el.dataset.saisonVon, bis: el.dataset.saisonBis };
  if (imFenster(saison, tag)) continue;

  if (!el.classList.contains('regal__saison')) {
    el.hidden = true;
    continue;
  }
  const start = naechsterStart(saison, tag);
  const satz = el.dataset.satz ?? '';
  if (!start || !satz.includes('{datum}')) continue;
  let datum;
  try {
    datum = new Intl.DateTimeFormat(sprache, { day: 'numeric', month: 'long' }).format(start);
  } catch {
    datum = start.toLocaleDateString();
  }
  el.textContent = satz.replace('{datum}', datum);
  el.hidden = false;
  document.body.classList.add('ist-eingelagert');
}
