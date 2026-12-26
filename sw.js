// ============================================================
// Service Worker — 432Hz Radio PWA
// Caches the app shell & manifest, network-first for live
// metadata/stream endpoints, falls back to cache when offline.
// ============================================================

// Bei JEDER Änderung an SHELL_FILES hochzählen. Ohne neue Fassung behalten
// bestehende Besucher ihren alten Zwischenspeicher — und damit alles, was
// darin fehlt. Genau daran hing der Offline-Fehler mit den drei nicht
// gelisteten Modulen.
// v47: Eine Sprungmarke fuer die Tastatur. Die Seite hat 768 mit Tab
// erreichbare Stellen und hatte keinen Weg daran vorbei.
// index.html, styles.css.
//
// v46: Die schwaechste Bitratenstufe war mit 4,05 : 1 knapp unlesbar.
// Nur styles.css.
//
// v45: Der Abspielknopf war unlesbar — fast weisser Text auf Gold,
// 1,58 : 1. Jetzt dunkel auf Gold, 11,33 : 1. Nur styles.css.
//
// v44: Die drei Schriften des ersten Anblicks werden vorab geholt. Vorher
// entdeckte der Browser sie erst nach dem Stylesheet. Nur index.html.
//
// v43: Das Burgermenue fuehrt jetzt auch auf die neue Elternseite bei
// apps.iyambae.fm. Nur index.html.
//
// v42: Regalseiten — jedes Regal hat jetzt eine eigene Adresse, und app.js
// liest den neuen Tiefverweis #regal=. Dazu verlinkt der Katalogtext in
// index.html die Regalnamen dorthin. app.js, index.html.
//
// v41: Der laufende Titel wurde nie nachgeholt — die Abfrage gab nach 100
// Sekunden auf, auch die ans eigene Brett. Nur assets/lib/titel.mjs.
//
// v40: Senderlogos ueberleben eine Auslieferung. Sie lagen im
// fassungsabhaengigen Speicher und flogen bei jedem Hochzaehlen raus.
// Nur sw.js.
//
// v39: Teilen steht jetzt auch am grossen Sendernamen oben — der Ort, den
// man ansieht, wenn man den Sender meint. Die Leiste unten behaelt ihren
// Knopf fuer den Fall, dass man weit heruntergescrollt ist.
// index.html, styles.css, app.js.
//
// v38: Der Teilen-Knopf im Abspieler war zu leise — Saemi-Ra hat ihn nicht
// gefunden, obwohl er danach gesucht hat. Jetzt Gold auf eigenem Grund.
// index.html, styles.css.
//
// v37: Teilen neben dem laufenden Sender, Teilen auf der Karte bleibt beim
// Ueberfahren stehen — und titel.mjs rief an drei Stellen eine Funktion, die
// es nicht gibt. index.html, styles.css, app.js, lib/titel.mjs.
//
// v36: Der Teilen-Knopf auf den Senderkarten ist nicht mehr unsichtbar.
// Nur styles.css.
//
// v35: Der Kasten im Kopf verkauft jetzt den Tuner — Saemi-Ras Text vom
// 03.09. Dazu ein neuer Satz mit dem Verweis auf den Blindtest. index.html,
// styles.css und alle sieben Kataloge.
//
// v34: „Zum Einschlafen" in der Filterleiste — und die Chips haben endlich
// einen Stil. app.js, achsen.mjs, styles.css und alle sieben Kataloge.
//
// v33: Der Sender der Woche zieht wieder aus der gefilterten Menge. Nur
// app.js hat sich geaendert — aber die steht im Vorrat, also zaehlt es.
//
// v32: Das Menue im Kopf. index.html, styles.css, app.js, symbole.mjs und
// alle sieben Kataloge haben sich geaendert — und damit auch alle sieben
// Sprachseiten.
//
// ERSTE FASSUNG, DIE NICHT VON HAND GEFUNDEN WURDE. pruefe-zwischenspeicher.py
// hat die vierzehn geaenderten Dateien gemeldet, bevor irgendetwas gepusht
// war. Genau dafuer ist es da.
//
// v31: Die Regalnamen sind jetzt auch uebersetzt. app.js und alle sieben
// Sprachseiten haben sich geaendert.
//
// v30: NACHGEZOGEN, NICHT SELBST VERURSACHT.
//
// 97250be hat die Katalogtexte in sechs Sprachen uebersetzt — 165 Sender
// und 11 Regale je Sprache —, dazu assets/app.js und alle sieben
// Sprachseiten geaendert. Die Fassung blieb dabei auf v29 stehen.
//
// Beides liegt im Zwischenspeicher: app.js steht in SHELL_FILES, die
// Sprachseiten kommen ueber SPRACHEN.flatMap dazu. Ohne neue Nummer haette
// jeder BESTEHENDE Besucher seine alte deutsche Seite behalten — dauerhaft.
//
// Genau das hat Sāmi-Ra am 01.09.2026 gemeldet: „Die internationalen Seiten
// ergeben keinen Sinn, wenn der meiste Text immer noch auf deutsch ist."
// Frisch aufgerufen war die Uebersetzung schon da; er sah seinen eigenen
// Zwischenspeicher.
//
// Der Satz ganz oben in dieser Datei sagt es seit jeher: Bei JEDER Aenderung
// an SHELL_FILES hochzaehlen.
//
// v29: Das Lichtspiel am Tellerrand und der Glanz auf den Rillen.
//
// v28: Kopfknopf „Mitnehmen", und die Statusleiste sagt nicht mehr
// „gemessen", wo nichts gemessen wird. app.js und alle sieben Kataloge
// haben sich geaendert.
//
// v27: retuner.wasm und retuner-worklet.js haben denselben Namen, aber
// anderen Inhalt — die gute Engine ist dazugekommen. Ohne neue Fassung
// behielte jeder bestehende Besucher fuer immer die alte Datei.
// v48: Der Tonarm schwenkte um einen falschen Punkt — 10,6 % zu kurz —
// und im Deckbild lag der Geist des Arms: seine Spiegelung auf dem Vinyl
// und sein Schatten auf der Zarge, beim Freistellen stehen geblieben.
// styles.css und plattenspieler.webp.
// v49: Das Kardanlager schwenkt mit — eigene Ebene lager.webp, von Olaf
// von Hand freigestellt. index.html, styles.css, plattenspieler.webp.
// v50: Die Werkzeugseite bietet 0.27.2 statt 0.21.1 an — sechs Fassungen
// aufgeholt, nachdem die Datei endlich im Speicher liegt. apps/index.html
// und die sieben Sprachkataloge der Werkzeugseite.
// v51: Die Ladeseite bietet 0.28.0 an — die erste Fassung, die von Apple
// beglaubigt ist. apps/index.html und die sieben Sprachkataloge.
// v52: Der Telegram-Kanal @iyambae_fm steht im Menue und im Fuss.
// index.html, styles.css und die sieben Sprachkataloge.
// v53: /de/mitmachen/ — die Seite, auf die der QR-Code des gedruckten
// Flyers zeigt. Dazu die Ladegroesse berichtigt: 1,7 MB stammte von
// 0.21.1, die Datei hat 2,0.
// v54: Eine vierte Frage auf /mitmachen/ — was mit einer Rueckmeldung
// geschieht. Vorschlag der Sonarium-Sitzung.
// v55: Der Converter steht auf der Ladeseite, und die Mac-Schritte sagen
// nicht mehr „nicht signiert, Dennoch oeffnen" — seit 0.28.0 beglaubigt.
// apps/index.html, mitmachen.html, die sieben Sprachkataloge.
// v56: Filterknopf verdrahtet, Tastenkuerzel ohne Nebenwirkungen, geteilte
// Platte spielbar, Titelabfrage ruht beim Anhalten, Suche zugeklappt nicht
// im Tab-Weg. Dazu der Bildspeicher enger gefasst — /assets/logo/ und
// schriften.css liegen nicht mehr fuer immer darin. app.js, titel.mjs,
// messung.mjs, styles.css, index.html, die sieben Sprachkataloge.
// v57: Buchstabenkuerzel wirken auch nach einem Mausklick auf einen Knopf;
// activate raeumt Altlasten aus dem Bildspeicher; der Abgleich laesst eine
// empfangene Liste stehen. app.js, sw.js, die sieben Sprachkataloge.
// v58: „Kostenlos testen“ statt „Kostenlos“ beim Tuner — er kostet fertig
// 29 €. index.html, die sieben Sprachkataloge.
// v59: Französisch durchgehend tu — fr.json und die Regaltexte.
// v60: Knöpfe nennen den Sender, Sender der Woche für alle gleich, tote
// Gestaltungsregeln entfernt; 14 neue Senderlogos; Texte berichtigt.
// app.js, styles.css, sender.json, die sieben Sprachkataloge.
// v61: Senderkatalog neu geprueft (01.10.) — zwei neue Stromadressen, drei
// Sender als tot markiert, Datenraten, CORS und Homepages nachgetragen.
// Tote Sender fallen auch aus den erzeugten Seiten und Manifesten heraus.
// sender.json und damit die sieben Sprachseiten samt Manifest.
// v62: Die drei toten Sender sind raus (Sāmi-Ra), sechs neue dazu,
// Keygen FM nach Moskau berichtigt. sender.json, die Sendertexte in
// sechs Sprachen, die sieben Sprachseiten samt Manifest.
// v63: Elf Sender zeigen direkt auf die Adresse, die den Zugriff erlaubt —
// die Umleitung davor tat es nicht, und der Browser fiel auf die ungenaue
// Umstimmung zurück. Gensokyo verlangt eine Anmeldung: tot. sender.json, de.json.
// v64: Gensokyo Radio raus — der Strom verlangt seit 01.10. eine Anmeldung
// (401). sender.json.
// v65: Die Stillewache stuft stummgeschaltete Hoerer nicht mehr herab.
// app.js.
// v66: Der Ladeschirm dreht das Logo um den blauen Punkt. styles.css.
// v67: Senderprüfung 11.10. — Cowabunga tot (502, nur noch Podcasts), XJAZZ
// direkt über https. sender.json.
// v68: Radio Cowabunga raus, samt Texten und Logo. sender.json.
// v69: 25 neue Sender (Prüfung 12.10.), Logos für sieben davon, „Ungarisch“
// als Sprachname. sender.json, sender-texte.*.json, lang/*.json.
// v70: CORS über jeden Sprung geprüft — Klara Continuo, Rai Radio 3, Le Grigri,
// Wraith Vision direkt auf die freigebende Adresse; ByteFM, WALM 2 HD ohne. sender.json.
// v71: drei Kärtchen auf Belegtes zurückgeschnitten. sender.json, sender-texte.*.json.
// v72: „Ganz lesen“ — das Kärtchen auf der Hülle hatte sechs Zeilen und war
// bei 1024 px nie ganz zu sehen; jetzt öffnet es in voller Länge, ohne
// einzuschalten (wie in Sonarium). app.js, styles.css, die sieben Sprachen.
// v73: Tuner-Versprechen eingeschränkt (misst nur bei gehaltenen Tönen). lang/*.json, apps.
// v74: ByteFM und Shoot em Up Radio raus — beide haben die CORS-Freigabe
// abgelehnt (15.10.), samt Texten und Logos. sender.json, sender-texte.*.json.
// v75: Einschlaf-Timer in der Spielerleiste; Name überall IYAMBAE FM. app.js,
// schlummer.mjs, styles.css, die sieben Sprachen, index.html, Manifeste.
// v76: „Diesen Sender unterstützen“ auf Kärtchen und im Fenster, der leise
// Tuner-Hinweis nach zwanzig Minuten in 432 Hz, der Feed „Neu im Laden“ im
// Fuß. app.js, unterstuetzen.mjs, tunerhinweis.mjs, sender.json, die Sprachen.
// v77: SomaFM raus, alle 23 Kanäle samt Texten und Logos — die Bedingungen
// (Stand 04.09.2026) verbieten Einbetten und Verändern ohne schriftliche
// Erlaubnis, und Erlaubnisse für fremde Seiten gibt SomaFM nicht. sender.json,
// sender-texte.*.json.
// v78: 25 neue Sender als Ersatz für SomaFM, ByteFM und Shoot em Up Radio,
// jeder mit CORS über die ganze Kette und ohne Verbot in den Bedingungen.
// sender.json, sender-texte.*.json, sechs Logos.
// v79: Ella Radio Bebop raus, samt Texten und Logo — das Impressum erlaubt
// das Einfügen der Ströme in fremde Angebote nur mit schriftlichem
// Einverständnis. sender.json, sender-texte.*.json.
// v80: Fußtext zum Tuner berichtigt — beim ersten Mal verbindet ein Klick die
// App, erst danach erkennt die Seite sie von selbst. lang/*.json, index.html.
// v81: AAC-Sender nicht mehr als „MP3“ ausgewiesen; die Einstellungen nennen
// vollständig, was auf dem Gerät liegt und was gemessen wird. app.js, lang/*.json,
// index.html. (v80 ist der Fußtext-PR; die Zählung bleibt so auch bei
// anderer Merge-Reihenfolge eindeutig.)
// v82: Kleinste Lesegroesse 12 px, Leisetext heller; auf dem Handy eine
// Kopfzeile statt zwei und eine niedrigere Leiste unten. styles.css.
// (v80/v81 sind die beiden Text-PRs.)
// v84: Der Laden bei Tag — eine helle Fassung, die der Systemeinstellung
// folgt; dunkel bleibt unverändert. (v80 bis v83 sind in offenen Zweigen
// vergeben.) styles.css.
// v85: Sprungmarke ohne left:-9999px — auf /ar/ machte sie die Seite
// 10.374 px breit und schob sie beim Laden seitlich weg. styles.css.
// v86: Kater Mikesch — Kopf, Gespraech und Schnurrpost. index.html,
// app.js, mikesch.css, lib/mikesch.mjs, drei Bilder, alle sieben Kataloge.
// (v83 war sein Platzhalter, solange er offen lag.)
// v88: Rückweg „frische Anmeldung nötig“ (432hz-radio#40) zeigt eine Meldung.
// app.js, die sieben Sprachen. (Im Zweig hiess das v73, die Nummer war beim
// Zusammenfuehren schon vergeben.)
// v89: Nichts mehr ablegen, was der Server nicht abgelegt haben will —
// `Cache-Control: no-store` oder `private`, und /api/ nie (432hz-radio#47).
// Die neue Nummer raeumt, was frueher so hineingeraten ist, z. B. /gesund
// und /.well-known/*. sw.js, lib/sw-regel.mjs. (Im Zweig hiess das v74,
// die Nummer war beim Zusammenfuehren schon vergeben.)
// v90: Jeder veraendernde Aufruf schickt `Content-Type: application/json`,
// der Dienst weist ihn sonst mit 415 ab (432hz-radio#46, Punkt 5).
// lib/konto.mjs, lib/fehlerbericht.mjs.
// v91: `?anmeldung=bitte` oeffnet das Anmeldefenster — der Link aus der
// Warnmail vor der Loeschung eines inaktiven Kontos (432hz-radio#49). app.js.
// v92: CORS-Frist 9.11. abgelaufen — 12 Sender ohne Freigabe raus (Rinse FM,
// Kool FM, WFMU, LISTEN.moe J-Pop/K-Pop, WALM ×3, Colombia Salsa Dura,
// Radio Cumbia 90s, Ancient FM, Concertzender Jazz). sender.json, sender-texte.*.json, Logos.
// v93: Das Anschlagbrett /api/titel hoechstens einmal je Minute fragen, auch
// nach einem Fehlschlag, und gar nicht, solange der Tab verborgen ist
// (432hz-radio#59). lib/titel.mjs.
// v94: „Den Laden unterstützen (Ko-fi)“ im Fuß und im Menü, ein schlichter Link ohne
// Widget. index.html, styles.css, die sieben Sprachen.
// v95: Radio Paradise Main und World/Etc senden aus Eureka, nicht aus
// Paradise (Umzug 2022). sender.json.
// v96: Mikesch traegt vom 1.12. bis 6.1. eine Zipfelmuetze — neue Ebene
//      bild/mikesch/weihnacht-a.webp und lib/festkleid.mjs, mikesch.mjs geaendert.
// v97: Senderrunde Dezember — 70 neue Sender, Regale „Wurzeln“ und „Unterm Baum“,
//      drei tote raus, Keygen FM ruht. sender.json, Sprachtexte, index.html, Logos.
// v98: Saisonregale — „Unterm Baum“ blendet sich ab 7.1. selbst aus und
//      kommt am 1.12. wieder (lib/saison.mjs, app.js). Acht Sender wegen
//      Einbett-/Weitersendeverbot raus (Radio France, BR, Live365, Zeno.fm),
//      acht Ersatz. sender.json, Sprachtexte, Logos.
// v99: Gamesboro Radio — Senderseite zeigte ins Leere (gamesboro.org ohne Adresse),
//      Ort und Kaertchen berichtigt. sender.json, Sprachtexte.
// v100: Retro Plum Radio stillgelegt (seit 18.12. HTTP 502, am 21.12. erneut). sender.json.
// v101: Aufgeraeumt — Oberzeilen, Emoji und Seitenbalken weg, „unbekannt“ und
//      falsche Angaben raus, Texte geglaettet, groessere Trefferflaechen.
const SW_VERSION = 'iyambae-v101';
const SHELL_CACHE = `${SW_VERSION}-shell`;
const RUNTIME_CACHE = `${SW_VERSION}-runtime`;

/*
 Bilder liegen bewusst NICHT im Fassungsspeicher.

 Am 04.09.2026 hat Saemi-Ra gemeldet, dass Senderlogos als kaputte Bilder
 erscheinen. Ursache war diese Datei: Logos wurden in SHELL_CACHE gelegt,
 und der traegt die Fassungsnummer im Namen. `activate` loescht jeden
 Speicher, der nicht der neue ist — also flogen bei JEDER Auslieferung alle
 125 Logos raus und mussten auf einen Schlag neu geholt werden. An dem Tag
 ist die Fassung dreimal gestiegen.

 Ein Logo aendert sich aber nicht, wenn die App sich aendert. Es ist ueber
 seinen Dateinamen eindeutig; wird eines ausgetauscht, bekommt es einen
 neuen Namen. Deshalb ein eigener Speicher ohne Fassung, der Auslieferungen
 ueberlebt.
*/
const BILD_CACHE = 'iyambae-bilder';
// Was in den Bildspeicher darf. Bis v55 war das Muster weiter und nahm
// Marke, schriften.css und LIZENZEN.txt mit; activate raeumt solche
// Altlasten anhand desselben Musters wieder aus.
const IST_BILD = /\/assets\/logos\/|\/assets\/schrift\/[^/]+\.woff2$/;

// Die sieben Sprachen. Muss zu Scripts/baue-sprachen.py und zu
// assets/lib/sprache.mjs passen — Scripts/pruefe-sprachen.py haelt die drei
// Listen gegeneinander.
const SPRACHEN = ['de', 'en', 'fr', 'es', 'it', 'ja', 'ar'];

const SHELL_FILES = [
    // Jede Sprachseite und ihr Manifest. Sieben Seiten statt einer, weil
    // jede Sprache jetzt eine eigene Adresse hat — und weil ein Umschalten
    // ohne Netz sonst ins Leere liefe.
    //
    // Die Wurzel '/' steht bewusst NICHT hier: Sie antwortet mit einer
    // Umleitung, und eine Umleitung im Zwischenspeicher waere eine
    // eingefrorene Sprachentscheidung.
    ...SPRACHEN.flatMap((s) => [`/${s}/`, `/${s}/manifest.webmanifest`]),
    // Und jede Sprachdatei, aus demselben Grund.
    ...SPRACHEN.map((s) => `/assets/lang/${s}.json`),

    '/icon.svg',
    '/icon-192.png',
    // Vom Manifest verlangt, fehlte bisher.
    '/icon-512.png',
    '/assets/logo/icon-maskable-512.png',
    // Ladeschirm und Logo im Kopf. Ohne dieses Bild oeffnet der Laden
    // offline mit einer leeren Flaeche.
    '/assets/logo/iyambae-marke.svg',
    // Die runde Fassung fuer das Plattenlabel, auf den blauen Punkt
    // ausgerichtet — der sitzt beim Drehen auf der Spindel.
    '/assets/logo/iyambae-label.svg',
    /*
      Das Foto des Plattenspielers (92 KiB) steht BEWUSST NICHT hier —
      aus demselben Grund, aus dem vorher die drei Texturen fehlten:

      Es steht ueber der Falz, das HTML holt es also ohnehin beim ersten
      Anstrich. Der Neuladen-Schalter am Request geht am
      HTTP-Zwischenspeicher vorbei (siehe install-Behandler weiter unten)
      — es kaeme also ZWEIMAL ueber die Leitung, rund 184 KiB auf einem
      kalten Erstbesuch, fuer null zusaetzliche Offlinedeckung.

      Im Laufzeit-Zwischenspeicher landet es trotzdem, sobald das HTML es
      geholt hat. Ab dem zweiten Besuch ist es offline da.

      iyambae-label.svg steht dagegen weiter im Vorrat: Das wird offline
      gebraucht, bevor das CSS ueberhaupt laeuft.

      Die drei erzeugten Texturen (vinyl, filz, metall) sind fort — mit
      dem gezeichneten Plattenspieler, den sie ueberzogen haben.
    */
    '/assets/styles.css',
    '/assets/mikesch.css',
    '/assets/schrift/schriften.css',
    // Die SIL OFL verlangt, dass der Lizenztext die Schriften begleitet.
    '/assets/schrift/LIZENZEN.txt',
    '/assets/app.js',
    // Jedes Modul, das app.js importiert, muss hier stehen. Fehlt eines,
    // bricht offline der ganze Start ab — ein fehlendes ES-Modul reisst das
    // Skript mit. Scripts/pruefe-shell-dateien.py wacht darueber.
    '/assets/lib/gewichtung.mjs',
    '/assets/lib/verlauf.mjs',
    '/assets/lib/verwandt.mjs',
    '/assets/lib/myretuner.mjs',
    '/assets/lib/titel.mjs',
    '/assets/lib/wochentipp.mjs',
    '/assets/lib/senderbild.mjs',
    '/assets/lib/unterstuetzen.mjs',
    '/assets/lib/tunerhinweis.mjs',
    '/assets/lib/mikesch.mjs',
    '/assets/lib/festkleid.mjs',
    '/assets/lib/saison.mjs',
    '/assets/bild/mikesch/kopf.webp',
    '/assets/bild/mikesch/ohr.webp',
    '/assets/bild/mikesch/lider.webp',
    // Nur das getragene Festkleid (festkleid.mjs, WEIHNACHTSKLEID).
    '/assets/bild/mikesch/weihnacht-a.webp',
    '/assets/lib/schlummer.mjs',
    // lib/hls.light.min.mjs steht BEWUSST NICHT hier: app.js laedt es erst
    // beim ersten HLS-Sender nach, und ohne Netz gibt es keinen Stream.
    '/assets/lib/symbole.mjs',
    '/assets/lib/achsen.mjs',
    '/assets/lib/messung.mjs',
    '/assets/lib/sprache.mjs',
    '/assets/lib/aktualisierung.mjs',
    '/assets/lib/fehlerbericht.mjs',
    // Das Konto. Es steht hier NICHT, damit die Anmeldung offline liefe —
    // sie tut es nicht, und soll es auch nicht. Es steht hier, weil app.js
    // es importiert: Ein fehlendes ES-Modul reisst offline den ganzen Start
    // mit, und dann laeuft nicht einmal mehr die Musik. Der Zugriff auf
    // /api/ selbst wird vom fetch-Behandler weiter unten ausdruecklich
    // durchgereicht und nie abgelegt.
    '/assets/lib/konto.mjs',
    // Der Signalkern des IYAMBAE Tuners. Der Worklet wird nicht importiert, sondern per
    // addModule geladen, und die .wasm per fetch — beides sieht der
    // import-Ausdruck nicht. Scripts/pruefe-shell-dateien.py prueft deshalb
    // auch diese beiden Wege.
    '/assets/lib/retuner-worklet.js',
    '/assets/wasm/retuner.wasm',
    '/data/sender.json',
];

/*
 Ob eine Antwort in einen Zwischenspeicher darf. Steht vor JEDEM cache.put.

 Bis v73 kam jede 200-Antwort des eigenen Ursprungs hinein — auch die, zu
 denen nginx ausdruecklich `Cache-Control: no-store` sagt (/gesund,
 /.well-known/*). Gemeldet in 432hz-radio#47. /api/ wurde schon vorher
 durchgereicht; die Regel sagt es trotzdem selbst, damit eine spaetere
 Aenderung am fetch-Behandler nicht still eine Merkliste ablegt.

 Dieselbe Funktion steht in assets/lib/sw-regel.mjs und wird dort getestet.
 Scripts/test/sw-regel.test.mjs prueft, dass beide gleich lauten.
*/
function darfAblegen(antwort, pfad) {
    if (!antwort || !antwort.ok || antwort.status !== 200) return false;
    if (pfad.startsWith('/api/')) return false;
    const steuerung = (antwort.headers.get('Cache-Control') || '')
        .split(',')
        .map((teil) => teil.split('=')[0].trim().toLowerCase());
    return !steuerung.includes('no-store') && !steuerung.includes('private');
}

/** Welche Sprachseite zu dieser Adresse gehoert — Rueckfall Englisch. */
function sprachseite(url) {
    const erster = url.pathname.split('/').filter(Boolean)[0];
    return SPRACHEN.includes(erster) ? `/${erster}/` : '/en/';
}

// Install: pre-cache app shell so the page loads offline.
//
// Jede Datei einzeln, nicht addAll: Scheitert dort EINE, scheitert alles —
// und der Fehler wurde bisher verschluckt. Danach loeschte activate den
// alten, funktionierenden Speicher, und offline blieb nichts. Jetzt wird
// gespeichert, was ankommt, und was fehlt, steht in der Konsole.
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(SHELL_CACHE).then((cache) =>
            Promise.allSettled(SHELL_FILES.map((u) =>
                fetch(new Request(u, { cache: 'reload' })).then((res) => {
                    if (!res.ok) throw new Error(`${u}: ${res.status}`);
                    if (!darfAblegen(res, u)) throw new Error(`${u}: Server sagt no-store/private`);
                    return cache.put(u, res);
                })
            )).then((ergebnisse) => {
                const fehlend = ergebnisse
                    .map((e, i) => (e.status === 'rejected' ? `${SHELL_FILES[i]} (${e.reason?.message || e.reason})` : null))
                    .filter(Boolean);
                if (fehlend.length) console.warn('[sw] nicht im Zwischenspeicher:', fehlend);
            })
        )
    );
    self.skipWaiting();
});

// Activate: clean old caches.
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(
                keys
                    .filter((k) => k !== SHELL_CACHE && k !== RUNTIME_CACHE && k !== BILD_CACHE)
                    .map((k) => caches.delete(k))
            )
        ).then(() =>
            caches.open(BILD_CACHE).then((speicher) =>
                speicher.keys().then((anfragen) =>
                    Promise.all(
                        anfragen
                            .filter((r) => !IST_BILD.test(new URL(r.url).pathname))
                            .map((r) => speicher.delete(r))
                    )
                )
            )
        )
    );
    self.clients.claim();
});

// Wie geholt wird:
//   - eigene Dateien          → erst Netz, dann Zwischenspeicher
//   - eigene Logos            → erst Zwischenspeicher, dann Netz
//   - Schriftarten (fremd)    → aus dem Speicher, im Hintergrund erneuern
//   - Audioströme, Metadaten  → gar nicht abfangen
//
// Der Kommentar sagte hier lange „cache-first" für die eigenen Dateien. Das
// stimmte einmal und war seit der Umstellung falsch — nachgezogen, damit
// niemand danach sucht.
self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.method !== 'GET') return;

    const url = new URL(req.url);

    // Audioströme niemals abfangen. Icecast-Adressen haben oft gar keine
    // Dateiendung (…/groovesalad-128-mp3), deshalb reicht ein Endungstest nicht —
    // genau daran ist die alte Regel gescheitert. Alles, was nicht ausdrücklich
    // zur App gehört, wird jetzt durchgereicht.
    // Alles Fremde wird durchgereicht. Frueher gab es hier eine Ausnahme
    // fuer fonts.googleapis.com und fonts.gstatic.com — die ist weg, seit
    // die Schriften im eigenen Haus liegen. Damit faellt auch der
    // stale-while-revalidate-Zweig ganz unten weg.
    if (url.origin !== self.location.origin) return;

    /*
     /api/ und /messung fasst der Worker NICHT an.

     Das ist keine Feinheit, sondern verhindert eine Datenpanne: Unter /api/
     liegt die Merkliste eines angemeldeten Menschen. Legte der Worker die
     Antwort ab, bekaeme sie der naechste am selben Geraet vorgesetzt — auch
     nach dem Abmelden. Auf einem Familien-Tablett waere das genau das.

     /messung steht aus einem anderen Grund hier: Eine zwischengespeicherte
     Messung waere eine Zahl, die zweimal gezaehlt wird.
    */
    if (url.pathname.startsWith('/api/') || url.pathname === '/messung') return;

    // Eigene Dateien: erst das Netz, dann der Zwischenspeicher.
    //
    // Vorher andersherum — und genau daran ist eine Fehlerbehebung hängen
    // geblieben: Der Zwischenspeicher lieferte weiter die alte Fassung, die
    // Tester bekamen die Korrektur nie zu sehen. Solange sich die App noch
    // ändert, muss das Netz gewinnen.
    //
    // Ausnahme sind Logos: die ändern sich so gut wie nie, und 84 Bilder bei
    // jedem Aufruf neu zu holen wäre Verschwendung.
    if (url.origin === self.location.origin) {
        // Senderlogos und Schriftdateien aendern sich praktisch nie. Nur
        // die — nicht /assets/logo/ (Marke, Symbole), nicht schriften.css,
        // nicht LIZENZEN.txt: Die landeten sonst fuer immer im Bildspeicher,
        // der keine Fassungsnummer traegt.
        const istBild = IST_BILD.test(url.pathname);

        if (istBild) {
            /*
             Zuerst der eigene Bildspeicher, dann das Netz — und wenn das
             Netz nicht antwortet, ein zweiter Versuch nach kurzer Pause.

             Der zweite Versuch ist kein Schmuck: Ein Bild, dessen Abruf
             einmal fehlschlaegt, bleibt im Browser kaputt, bis die Seite neu
             geladen wird. Es gibt kein spaeteres Nachholen. Genau das ist
             passiert, als nach einer Auslieferung 125 Logos gleichzeitig
             losliefen.
            */
            event.respondWith(
                caches.open(BILD_CACHE).then((speicher) =>
                    speicher.match(req).then((gespeichert) => {
                        if (gespeichert) return gespeichert;
                        const hole = () => fetch(req).then((res) => {
                            if (darfAblegen(res, url.pathname)) speicher.put(req, res.clone());
                            return res;
                        });
                        return hole().catch(() =>
                            new Promise((weiter) => setTimeout(weiter, 400))
                                .then(hole)
                                // Auch der zweite Versuch kann scheitern. Dann
                                // noch der uebrige Zwischenspeicher, und erst
                                // danach eine echte Antwort statt eines
                                // unerklaerten Netzwerkfehlers.
                                .catch(() => caches.match(req).then((g) =>
                                    g || new Response('', { status: 504, statusText: 'bild nicht erreichbar' })))
                        );
                    })
                )
            );
            return;
        }

        event.respondWith(
            fetch(req)
                .then((res) => {
                    if (res && res.type === 'basic' && darfAblegen(res, url.pathname)) {
                        const kopie = res.clone();
                        caches.open(SHELL_CACHE).then((c) => c.put(req, kopie));
                    }
                    return res;
                })
                .catch(() =>
                    // Kein Netz: aus dem Zwischenspeicher, sonst die Hülle
                    caches.match(req).then((gespeichert) =>
                        gespeichert
                        || (req.mode === 'navigate'
                            // Die Seite DER angefragten Sprache. Frueher stand
                            // hier './index.html' — das lieferte offline unter
                            // /ja/ die deutsche Seite aus.
                            ? caches.match(sprachseite(url))
                            // Ein mit undefined aufgeloestes respondWith wird
                            // zum Netzwerkfehler ohne Erklaerung. Eine echte
                            // Antwort sagt wenigstens, was los ist.
                            : new Response('', { status: 504, statusText: 'offline' })))
                )
        );
        return;
    }
});

// Failsafe: when the page becomes available again, ping clients to refetch.
self.addEventListener('message', (event) => {
    if (event.data === 'SKIP_WAITING') self.skipWaiting();
});
