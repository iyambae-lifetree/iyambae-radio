# Nutzungsbedingungen alter Sender — Prüfung 16.12.2026

Maßstab wie bei SomaFM (556b92f) und Ella Radio (dbdeb26): Verbieten die Bedingungen des Betreibers, den Strom auf einer fremden Seite einzubinden, weiterzusenden oder zu verändern, oder erlauben sie es nur mit schriftlicher Erlaubnis, fliegt der Sender raus. Die Umstimmung auf 432 Hz gilt dabei als Veränderung. Ungeregelt oder unklar heißt: Der Sender bleibt drin und wird hier vermerkt.

Alle zitierten Stellen wurden am 16.12.2026 beim Betreiber selbst gelesen und wörtlich gegen den Rohtext der Seite geprüft. Die Bedingungen der Ersatzsender haben Hilfsagenten gelesen; Ströme, Format und Kärtchen-Fakten sind danach selbst nachgeprüft.

## Ergebnis

| Sender (ID) | Regal | Betreiber / Plattform | Einstufung | Primärquelle | Maßgebliche Stelle |
|---|---|---|---|---|---|
| FIP (`fip`) | grenzgaenger | Radio France | **verboten** → raus | [radiofrance.com/conditions-generales-dutilisation](https://www.radiofrance.com/conditions-generales-dutilisation) (ohne Datum) | Art. 6.1: „toute reproduction […], représentation, adaptation, traduction, transformation et/ou transfert vers un site Internet de tiers, de tout ou partie des Contenus précités est interdite sans l'autorisation écrite préalable de Radio France“. Art. 7 (Player) verbietet zusätzlich „Toute diffusion des Contenus diffusés sur le Player de fichiers vidéo et audio en dehors des Sites de Radio France“ und jede „altération“. Zu den Inhalten zählen ausdrücklich „sons, musiques“. |
| France Musique (`france-musique`) | klassik | Radio France | **verboten** → raus | wie FIP | wie FIP; die CGU gelten ausdrücklich auch für die Seiten von France Musique. |
| BR-Klassik (`br-klassik`) | klassik | Bayerischer Rundfunk | **verboten** → raus | [br.de, Rechtliche Hinweise](https://www.br.de/unternehmen/service/impressum/rechtliche-hinweise-impressum-unternehmen100.html) (Stand 13.05.2022); [br.de, Nutzungsbedingungen Embedding](https://www.br.de/service/nutzungsbedingungen-embedding-100.html) (Stand 07.10.2025) | „Die Vervielfältigung, Verbreitung und Veröffentlichung sämtlicher Inhalte […], insbesondere von Audios […], bedarf der vorherigen schriftlichen Zustimmung des BR. Dies gilt insbesondere für die Übernahme auf private oder kommerzielle Websites.“ Einbinden ist nur per BR-Player-Embed-Code erlaubt, die Inhalte müssen „unverändert und in voller Länge“ bleiben. |
| KJazz Bebop Channel (`kjazz-bebop`) | jazz | KJazz 88.1 über Live365 | **verboten** → raus | [live365.com/legal/terms](https://live365.com/legal/terms); der Text wird nachgeladen aus [OneTrust-Datei](https://privacyportal-cdn.onetrust.com/2c50ab0f-0490-485b-badd-26274d11c842/privacy-notices/1635bd76-37ad-4417-ab6d-2e08795d309d-en-us.json) (Zeitstempel 05.05.2022) | „You may not attempt, or support others' attempts, to download, copy, distribute, alter or capture this Content.“ und verboten ist „unauthorized framing of, or linking to, the Live365 Products and Services without our express written consent“. KJazz selbst (kkjz.org) hat keine Nutzungsbedingungen, dort also ungeregelt; maßgeblich bleibt Live365. |
| Anime Para Ti (`anime-para-ti`) | japan | Zeno.fm | **verboten** → raus | [zeno.fm/terms](https://zeno.fm/terms/) (Version Date: October 27, 2026) | Verbotene Tätigkeiten: „systematic retrieval of data or other content from the ZenoRadio Service to create or compile […] a collection, compilation, database or directory without written permission from Company; retransmission of streaming content provided through the ZenoRadio Service“. Die eigene Seite animeparati.com ist nicht mehr erreichbar (DNS). |
| La Salsa Maestra (`salsa-maestra`) | barrio | Zeno.fm | **verboten** → raus | wie oben | wie oben. Die eigene Seite lasalsamaestra.com ist nicht mehr erreichbar (DNS). |
| Caracas Salsa Brava (`salsa-brava-ccs`) | barrio | Zeno.fm | **verboten** → raus | wie oben | wie oben; der Sender hat keine eigene Seite. |
| Bamtaare FM 103.4 (`bamtaare-fm`) | fundstuecke | Zeno.fm | **verboten** → raus | wie oben | wie oben; der Sender hat keine eigene Seite. |

**Raus: 8. Bleibt: 0. Unklar: 0.**

Nicht lesbar war die Open API von Radio France (developers.radiofrance.fr, lädt nur per JavaScript). Das ändert nichts: Art. 7 der CGU verbietet die Veränderung unabhängig davon.

## Ersatz im selben Regal

Für jeden Ersatz geprüft: HTTPS, CORS über jede Weiterleitung (`Scripts/pruefe-sender.py`, alle acht mit Rückgabe 0 und „CORS ja“), Format per ffprobe, Bedingungen von Betreiber und Streaming-Plattform ohne Verbot oder Erlaubnisvorbehalt, Fakten der Kärtchen gegen die Quelle geprüft, Kärtchen in allen sieben Sprachen.

| Raus | Ersatz (ID) | Regal | Strom / Format | Bedingungen gelesen | Quellen der Kärtchen |
|---|---|---|---|---|---|
| FIP | WXYC 89.3 FM (`wxyc`), Chapel Hill | grenzgaenger | ibiblio, mp3 128 kbit/s | wxyc.org, wxyc.org/about: keine Klausel; ibiblio-Bedingungen richten sich nur an Beitragende | [wxyc.org/about](https://wxyc.org/about) |
| France Musique | Classical KING FM 98.1 (`king-fm`), Seattle | klassik | StreamGuys, aac 256 kbit/s | classicalking.org (privacy-policy, trust-safety, faqs, about): keine Nutzungsbedingungen, keine Klausel | [classicalking.org/about](https://classicalking.org/about) |
| BR-Klassik | radio klassik Stephansdom (`radio-klassik-stephansdom`), Wien | klassik | Infomaniak, mp3 128 kbit/s | Impressum, Datenschutz, AGB (nur für Werbeaufträge): keine Klausel | [de.wikipedia.org/wiki/Radio_Klassik_Stephansdom](https://de.wikipedia.org/wiki/Radio_Klassik_Stephansdom), [radioklassik.at/impressum](https://radioklassik.at/impressum/) |
| KJazz Bebop | WDCB 90.9 FM (`wdcb`), Glen Ellyn | jazz | StreamGuys, mp3 128 kbit/s | wdcb.org/legal (DMCA, Datenschutz, Gewinnspiele), cod.edu Rechtsseite: keine Klausel | [en.wikipedia.org/wiki/WDCB](https://en.wikipedia.org/wiki/WDCB) |
| Anime Para Ti | RadiCro (`radicro`), Kobe | japan | Airtime Pro, mp3 192 kbit/s | radicro.com (aboutus, privacy): keine Klausel; Airtime-Pro-Bedingungen legen die Rechte beim Sender, kein Hörer- oder Einbettverbot | [radicro.com/aboutus.html](https://www.radicro.com/aboutus.html) |
| La Salsa Maestra | Latina Stereo (`latina-stereo`), Medellín | barrio | eigener Server, mp3 128 kbit/s | AGB nur für den Laden, Datenschutz, Kontakt: keine Klausel | [telemedellin.tv/latina-stereo-celebra-40-anos](https://telemedellin.tv/latina-stereo-celebra-40-anos/), [latinastereo.com](https://latinastereo.com/) |
| Caracas Salsa Brava | Top Salsa Radio (`top-salsa-radio`), Santo Domingo | barrio | eigener Server des Betreibers (dominiserver), mp3 128 kbit/s | latina104.net Start, Senderseite, Kontakte: nur „Todos los derechos reservados“, keine Klausel | [latina104.net](https://latina104.net/), [latina104.net/contactos](https://latina104.net/contactos/) |
| Bamtaare FM | Ràdio Lengadòc (`radio-lengadoc`), Narbonne | fundstuecke | ARRA-Icecast, mp3 128 kbit/s | qui-sommes-nous, Datenschutz, Kontakt: keine Klausel; ARRA ohne Rechtstext | [lengadoc.eu/qui-sommes-nous](https://www.lengadoc.eu/qui-sommes-nous/) |

Erst vorgesehen war Salsa Pal Mundo (Puerto Rico): Für Ort und Land des Senders fand sich keine Quelle, nur die Herkunft des Betreibers — deshalb Top Salsa Radio.

Logos: Top Salsa Radio hat sein Logo (og:image der Senderseite, vollständig). Bei vier weiteren Ersatzsendern fand `hole-logos.py` nur angeschnittene Schriftzüge oder Fotos statt eines Logos (in `VERWORFEN` vermerkt); WXYC, KING und WDCB lieferten nichts Brauchbares. Diese sieben bekommen die gestaltete Hülle.

## Bei der Suche verworfen (Auszug)

Wegen Bedingungen: WFMT, WRTI, KSDS Jazz 88.3, CPR Classical, DR P2/P8 Jazz, AfriOnde, alle Ströme von RadioBreizh, Alta Frequenza, Dakar Musique. Wegen Technik (kein CORS oder ARD-Dispatcher rndfnk): WDR 3, MDR Klassik, Concertzender, Ancient FM, WGMC, NRK Klassisk/Jazz, Colombia Salsa Dura, Capital Salsa, La Clave Stereo.

## Offen

Die Titelabfrage für Zeno.fm in `assets/lib/titel.mjs` ist jetzt ein toter Zweig (wie damals die SomaFM-Abfrage) und bleibt stehen.
