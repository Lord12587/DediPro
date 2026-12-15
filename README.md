# DediPro

Kleine Web-App für Hobby-BaristInnen: Setup und Bohne wählen, Startwerte bekommen, Ist-Werte eintragen, Bezug bewerten. Bei „Passt nicht“ schlägt die App eine Änderung für den nächsten Bezug vor.

Angelegt nach der Vorlage für einen neuen Fall.

## App öffnen
Im Browser: https://lord12587.github.io/DediPro/ (nach dem Einschalten von GitHub Pages). Es gibt keinen Server und kein Login. Die Daten bleiben nur auf dem jeweiligen Gerät.

### Auf dem iPhone installieren
1. Die Adresse oben in **Safari** öffnen.
2. Auf **Teilen** tippen, dann **Zum Home-Bildschirm**.
3. DediPro startet danach mit eigenem Icon im Vollbild, auch ohne Netz.

### Daten sichern
Die Daten liegen nur in der App auf dem Gerät. Wird die App gelöscht oder das Gerät gewechselt, sind sie weg. Deshalb ab und zu unter „Setups“ auf **Export kopieren** tippen und den Text z. B. in einer Notiz ablegen. Zurück geht es über „Import übernehmen“.

## Dateien
1. BESCHREIBUNG.md: was die App können soll (Block 3).
2. PROMPT.md: Claude Code erst Rückfragen stellen lassen, bevor gebaut wird.
3. TESTFAELLE.md: Testfälle mit Ergebnis des letzten Testlaufs (Blöcke 4 und 5).
4. EINSATZREIFE.md: Bewertung am Ende (Block 7). Aktuell: Grün.

## Tests
Die Fälle aus TESTFAELLE.md prüft `node tests/testfaelle.js` automatisch im Browser. Voraussetzung sind Node.js und Playwright mit Chromium. Das Skript startet selbst einen kleinen lokalen Webserver und meldet je Fall „bestanden“ oder „NICHT bestanden“.

## Pflegehinweis
Nach jeder Änderung an `index.html`, `manifest.webmanifest` oder den Icons in `sw.js` die `VERSION` erhöhen, z. B. `dedipro-v2`. Sonst zeigt die installierte App unter Umständen den alten Stand.

## Stand
Prototyp. 28 von 28 Testfällen bestanden (15.12.2026). Einsatzreife: Grün. Gepflegt von der Repository-Inhaberin bzw. dem Repository-Inhaber.

Keine echten Daten oder Namen in die Dateien schreiben.
