# Testfälle

Mindestens acht Fälle, darunter drei Problemfälle. Nach jeder Änderung alle Fälle wiederholen.

Letzter Testlauf: 15.12.2026, automatisiert im Browser (Chromium) mit `node tests/testfaelle.js` gegen `index.html` auf dem Branch `claude/pwa`, mit den Beispieldaten der App und den erfundenen Testdaten aus BESCHREIBUNG.md. Ergebnis: **28 von 28 bestanden**, keine JavaScript-Fehler.

| Nr. | Situation | Erwartet | Bestanden? |
|-----|-----------|----------|------------|
| 1 | Normalfall: erster Bezug ohne vorhandene Bezüge, Espresso mit Setup A und mit Setup B | A: 14 g, 28 g, 29 s, Mahlgrad 69 (Mitte des Espresso-Bereichs 68–70), Stufe 2. B: 18 g, 36 g, 29 s, Mahlgrad 26, 93 °C. Quelle „Startwerte nach Faustregel“ | Ja |
| 2 | Pflichtfeld fehlt: Lungo mit Setup A, Zeit leer (Testdaten 5) | Fehlermeldung mit Hinweis auf die fehlende Zeit, nichts wird gespeichert | Ja |
| 3 | Testdaten 1: Setup A, 20 s, Mahlgrad 68, sauer, Vorschlag übernehmen | Vorschlag „Feiner mahlen (Mahlgrad 68 → 69)“. Nächster Bezug startet mit Mahlgrad 69 und Hinweis „Übernommener Vorschlag“ | Ja |
| 4 | Testdaten 2: 27 s, Mahlgrad 69, Passt | Nächster Bezug startet mit 14 g, 28 g, 27 s, Mahlgrad 69, Stufe 2. Hinweis „letzter guter Bezug“ | Ja |
| 5 | Testdaten 3: Ristretto, 24 s, 94 °C, bitter | Vorschläge „Temperatur um 2 °C senken“ und „Ausbeute 27 g → 25 g“, kein Altershinweis | Ja |
| 6 | Testdaten 4: Americano, wässrig | Zwei getrennte Vorschläge „Wasser 120 ml → 100 ml“ und „Dosis 18 g → 18,5 g“ (mit Ausbeute 36 → 37 g); nur einer lässt sich übernehmen | Ja |
| 7 | Testdaten 6: Bohne ohne Röstdatum, 36 s, erst unbewertet, dann Passt nicht | Verlauf zeigt „offen“. Danach Vorschlag „Gröber mahlen (Mahlgrad 14 → 15)“, kein Altershinweis | Ja |
| 8 | Sonderzeichen (ä, ö, ü, ß) im Bohnennamen | Werden in Auswahl und Verlauf korrekt angezeigt | Ja |
| 9 | Langer Text bei 375 px Breite: Bohnenname mit 61 Zeichen, Setup-Name mit 41 Zeichen, Notiz mit 500 Zeichen | Beide Namen werden mit Hinweis abgelehnt, 60 bzw. 40 Zeichen werden angenommen. Die lange Notiz ist lesbar, kein seitliches Scrollen in allen vier Ansichten | Ja |
| 10 | Leere Übersicht: Verlauf nach einer Bohne ohne Bezüge gefiltert | Verständlicher Hinweis statt leerer Seite | Ja |
| 11 | Problemfall: Mahlgrad 80 bei Setup A (Skala 1–70) | Abschluss wird abgelehnt mit Hinweis auf die Skala | Ja |
| 12 | Problemfall: ungültiger Import (kein JSON und JSON mit falschem Aufbau) | Meldung „kein gültiger DediPro-Export“, vorhandene Daten bleiben unverändert | Ja |
| 13 | Skalengrenze: Setup A, Mahlgrad 70 (feinste Stufe) bei 12 s (zu schnell); Stufe 3 bei passender Zeit und „sauer“ | „Feiner mahlen“ und „Temperatur erhöhen“ werden nicht angezeigt, weil sie nichts ändern würden. Andere Vorschläge (z. B. „Ausbeute erhöhen“) bleiben | Ja |
| 14 | Neuladen der Seite | Alle Setups, Bohnen und Bezüge sind noch da | Ja |
| 15 | Löschen von Bezug und Bohne | Erster Klick zeigt „Wirklich löschen?“ und löscht nichts, erst der zweite löscht | Ja |
| 16 | Export in einem zweiten, leeren Browser importieren (mit Bestätigung) | Alle Setups, Bohnen und Bezüge sind vollständig da | Ja |
| 17 | Bedienung per Tastatur und im Dunkelmodus | Alle Ansichten und Bewertung per Tab und Enter erreichbar, Fokus sichtbar. Texte und Buttons haben in beiden Modi einen Kontrast von mindestens 4,5 : 1 | Ja |
| 18 | Auswahl „Flach, ohne Aroma“: Espresso mit Setup B bei 29 s, dann Lungo bei 20 s (zu schnell) | Bei passender Zeit Vorschläge „Temperatur um 2 °C erhöhen“ und „Frische der Bohnen prüfen“, übernommen ergibt 95 °C. Bei zu schneller Zeit kein Temperaturvorschlag, stattdessen „Feiner mahlen“ und der Frische-Hinweis. Die Auswahl erscheint im Verlauf | Ja |
| 19 | Problemfall: Import eines gültigen Exports | Erster Klick fragt „Ersetzt alle Daten. Wirklich?“ und ändert nichts, erst der zweite Klick ersetzt die Daten | Ja |
| 20 | Temperaturgrenzen Setup B (88–96 °C): Bezug mit 96 °C bei passender Zeit, „sauer“; danach Eingabe von 101 °C | Kein Vorschlag „Temperatur erhöhen“, dafür „Ausbeute erhöhen“. Die Eingabe 101 °C wird mit Hinweis abgelehnt. Ein neues Setup ist mit 88 und 96 °C vorbelegt | Ja |
| 21 | Problemfall: unplausible Werte (Dosis 0 g, Ausbeute 150 g, Zeit 500 s, Röstdatum morgen) | Jede Eingabe wird mit Hinweis am Feld abgelehnt, nichts wird gespeichert | Ja |
| 22 | Startwerte nur aus gleicher Zubereitung: Setup B, Lungo mit „Passt“ für eine Bohne, danach erster Espresso mit derselben Bohne | Der Espresso startet mit der Faustregel (18 g, 36 g, 29 s, Mahlgrad 26, 93 °C), nicht mit den Lungo-Werten | Ja |
| 23 | Mittlere Stufe bei gerader Anzahl: neues Setup mit 4 Temperaturstufen, erster Espresso | Startwert Stufe 2 | Ja |
| 24 | Mahlgrad-Richtung „Größere Zahl = feiner“: Setup A, Espresso, 36 s (zu langsam), Mahlgrad 69 | Vorschlag „Gröber mahlen (Mahlgrad 69 → 68)“. Ein neues Setup ohne Espresso-Bereich startet in der Mitte der ganzen Skala | Ja |
| 25 | Feinste Stufe erreicht: Setup A, Espresso, Mahlgrad 70, 18 s (zu schnell), nichts angekreuzt | Kein „Feiner mahlen“, stattdessen Vorschlag „Dosis erhöhen (14 g → 14,5 g)“ und Hinweis, dass die Mühle am Ende ihrer Skala ist | Ja |
| 26 | Timer: starten, etwa 2 Sekunden laufen lassen, stoppen | Anzeige läuft in Zehntelsekunden mit, nach dem Stopp steht 2 im Feld „Zeit“, der Zeitbalken zeigt „zu schnell“. Erneuter Klick startet wieder bei 0 | Ja |
| 27 | Ratio-Rechner: Setup A, Lungo, Dosis 14,5 g, Ziel-Ausbeute übernehmen | Anzeige „Ziel bei 1 : 3: 43,5 g in 30–40 s“; nach dem Klick steht 43,5 im Feld „Ausbeute“ | Ja |
| 28 | Installierbar und offline: App laden, neu laden, dann ohne Netz neu laden | Manifest mit Name „DediPro“ und Vollbild, alle Icons erreichbar, Service Worker aktiv, die App startet auch ohne Netz | Ja |

## Was der Test nicht abdeckt
- WCAG 2.1 AA wird nur in Auszügen geprüft: Kontraste, Tastatur, Fokus, beschriftete Felder. Eine vollständige Prüfung mit einem Prüfwerkzeug und einem Screenreader steht aus.
- Fall 28 läuft in Chromium. Das Verhalten auf dem iPhone (Safari, Home-Bildschirm) ist damit nicht geprüft und muss einmal von Hand getestet werden.
- Fall 16 läuft im selben Browser in einem zweiten, leeren Profil, nicht auf einem echten zweiten Gerät.
- Leere Pflichtfelder bei Setup und Bohne (Name, Maschine, Mühle) lehnt die App ab, das ist aber nicht als eigener Fall getestet. Ebenso die Grenzen für Espresso-Bereich, Temperatur min/max und Anzahl der Stufen im Setup-Formular.
