# DediPro

## Ziel
Hobby-BaristInnen kommen mit DediPro in wenigen Bezügen zu einem Espresso, der ihnen schmeckt, und rufen die passenden Werte beim nächsten Mal sofort wieder ab.

## Rollen
- Nutzende Person: legt Setups (Maschine und Mühle) und Bohnen an, erfasst Bezüge, bewertet sie und übernimmt Vorschläge.
- Weitere Person oder weiteres Gerät: übernimmt die Daten per Export und Import. Es gibt kein Login und keine Rechteverwaltung.

## Ablauf und Status
1. Einmalig: Setup und Bohne anlegen.
2. Setup, Zubereitung und Bohne wählen.
3. Startwerte ablesen: Dosis, Ausbeute, Zeit, Mahlgrad, Temperatur. Die App zeigt an, woher die Werte stammen.
4. Bezug machen und die Ist-Werte eintragen. Ein Balken zeigt live, ob die Zeit im Zielbereich liegt.
5. Bezug abschließen.
6. Bewerten. Bei „Passt“ werden die Werte zum Startwert für diese Kombination. Bei „Passt nicht“ wählt man, was nicht gepasst hat, und übernimmt einen Vorschlag als Startwert für den nächsten Bezug.

Mögliche Status eines Bezugs: offen (abgeschlossen, noch nicht bewertet), Passt, Passt nicht

## Angaben
### Setup
| Feld | Pflicht? | Format |
|------|----------|--------|
| Name | Ja | Text, höchstens 40 Zeichen; längere Eingaben werden abgelehnt |
| Maschine | Ja | Text |
| Mühle | Ja | Text |
| Standard-Dosis | Ja | Zahl in g, Schritt 0,5 |
| Mahlgrad min und max | Ja | Ganzzahl, min kleiner als max |
| Mahlgrad-Schritt | Ja | Zahl, Schritt 0,5 |
| Mahlgrad-Richtung | Ja | Liste: Kleinere Zahl = feiner, Größere Zahl = feiner |
| Espresso-Bereich von und bis | Nein | Ganzzahl innerhalb der Skala, „von“ kleiner als „bis“; ohne Angabe gilt die ganze Skala |
| Temperatur | Ja | Liste: in °C regelbar, in Stufen, nicht einstellbar |
| Temperatur min und max | Nur bei °C | Zahl in °C, Schritt 0,5, min kleiner als max; vorbelegt mit 88 und 96 |
| Anzahl Stufen | Nur bei Stufen | Ganzzahl |
| Wasserhärte | Nein | Zahl in °dH |
| Notiz | Nein | Text |

### Bohne
| Feld | Pflicht? | Format |
|------|----------|--------|
| Name | Ja | Text, höchstens 60 Zeichen; längere Eingaben werden abgelehnt |
| Rösterei | Nein | Text |
| Röstgrad | Ja | Liste: hell, mittel, dunkel |
| Röstdatum | Nein | Datum, nicht in der Zukunft; ohne Datum kein Hinweis zum Alter |
| Notiz | Nein | Text |

### Bezug
| Feld | Pflicht? | Format |
|------|----------|--------|
| Setup, Zubereitung, Bohne | Ja | Auswahl aus den angelegten Einträgen |
| Dosis | Ja | Zahl in g, Schritt 0,1, von 5 bis 30 |
| Ausbeute | Ja | Zahl in g, Schritt 0,1, von 5 bis 120 |
| Zeit | Ja | Ganzzahl in s, von 5 bis 90 |
| Mahlgrad | Ja | Zahl innerhalb der Skala des Setups |
| Temperatur | Nur wenn einstellbar | °C (Schritt 0,5) innerhalb von min und max des Setups oder Stufe |
| Wasser und Wassertemperatur | Nur bei Americano | ml und °C; das Wasser kommt getrennt hinzu (z. B. aus dem Wasserkocher), Standard 120 ml bei 85 °C |
| Bewertung | Nein | Liste: Passt, Passt nicht |
| Was nicht gepasst hat | Nein, nur bei Passt nicht | Mehrfachauswahl: sauer, bitter, wässrig, zu intensiv, trocken, flach und ohne Aroma |
| Zeitpunkt | Automatisch | Datum und Uhrzeit |

## Regeln

### Zielwerte je Zubereitung
| Zubereitung | Verhältnis Kaffee : Ausbeute | Zielzeit (s) |
|-------------|------------------------------|--------------|
| Ristretto | 1 : 1,5 | 20–28 |
| Espresso | 1 : 2 | 25–32 |
| Milchgetränk (Espresso-Basis) | 1 : 2 | 25–32 |
| Americano (Espresso mit der Temperatur des Setups, dazu getrennt 120 ml Wasser bei 85 °C) | 1 : 2 | 25–32 |
| Lungo | 1 : 3 | 30–40 |

### Startwerte
- Wenn für die Kombination aus Setup, Zubereitung und Bohne ein übernommener Vorschlag gespeichert ist, dann startet der nächste Bezug damit.
- Wenn es keinen Vorschlag gibt, aber einen Bezug mit „Passt“ für diese Bohne mit gleichem Setup und gleicher Zubereitung, dann gelten dessen Werte.
- Wenn es mit gleichem Setup und gleicher Zubereitung nur einen unbewerteten Bezug dieser Bohne oder einen guten Bezug einer anderen Bohne gibt, dann gelten dessen Werte, mit dem Hinweis, den Mahlgrad anzupassen.
- Bezüge mit anderem Setup oder anderer Zubereitung zählen für Startwerte nie.
- Wenn es gar nichts gibt, dann gilt die Faustregel: Standard-Dosis des Setups, Ausbeute nach Verhältnis, Zeit in der Mitte des Zielbereichs, Mahlgrad in der Mitte des Espresso-Bereichs (bei ,5 aufgerundet), 93 °C (innerhalb von min und max des Setups) bzw. die mittlere Stufe; bei gerader Stufenzahl die untere der beiden mittleren.
- Wenn ein Bezug „Passt“ bekommt, dann wird ein gespeicherter Vorschlag für diese Kombination verworfen.

### Vorschläge bei „Passt nicht“
- Wenn die Zeit unter dem Zielbereich liegt, dann eine Stufe feiner mahlen.
- Wenn die Zeit unter dem Zielbereich liegt und die Mühle schon auf der feinsten Stufe steht, dann Dosis +0,5 g, mit dem Hinweis, dass die Mühle am Ende ihrer Skala ist und sich gegebenenfalls innen feiner justieren lässt.
- Wenn die Zeit über dem Zielbereich liegt, dann eine Stufe gröber mahlen.
- Wenn sauer bei passender Zeit, dann Temperatur +2 °C bzw. +1 Stufe oder Ausbeute +2 g.
- Wenn bitter bei passender Zeit, dann Temperatur −2 °C bzw. −1 Stufe oder Ausbeute −2 g; beim Americano als weiterer, eigener Vorschlag Wasser 5 °C kühler.
- Wenn wässrig, dann Dosis +0,5 g und Ausbeute +1 g als ein Vorschlag, weil das Verhältnis gleich bleibt; beim Americano als weiterer, eigener Vorschlag 20 ml weniger Wasser.
- Wenn zu intensiv, dann Ausbeute +3 g; beim Americano stattdessen 20 ml mehr Wasser.
- Wenn trocken, dann Hinweis auf gleichmäßiges Verteilen und Tampen, bei nicht zu schneller Zeit zusätzlich etwas gröber mahlen.
- Wenn flach und ohne Aroma bei passender Zeit, dann Temperatur +2 °C bzw. +1 Stufe; in jedem Fall ein Hinweis, die Frische und Lagerung der Bohnen zu prüfen (ohne Werteänderung).
- Wenn die Bohne jünger als 7 oder älter als 42 Tage ist, dann ein Hinweis zum Alter (ohne Werteänderung).
- Wenn nichts ausgewählt ist und die Zeit passt, dann bittet die App um eine Auswahl.
- Man übernimmt genau einen Vorschlag, also eine Stellschraube pro Bezug.
- Mahlgrad, Temperaturstufe und Temperatur in °C bleiben immer innerhalb der Grenzen des Setups.
- Wenn ein Vorschlag wegen einer Grenze nichts ändern würde, dann wird er nicht angezeigt.

### Timer und Ratio-Rechner
- Wenn der Timer gestartet wird, dann läuft die Zeit in Zehntelsekunden sichtbar mit, und der Zeitbalken folgt live.
- Wenn der Timer gestoppt wird, dann wird die gerundete Zeit in ganzen Sekunden ins Feld „Zeit“ übernommen. Ein weiterer Klick setzt ihn zurück und startet neu.
- Wenn eine Dosis eingetragen ist, dann zeigt der Ratio-Rechner die Ziel-Ausbeute nach dem Verhältnis der Zubereitung und die Zielzeit, z. B. „Ziel bei 1 : 2: 28 g in 25–32 s“. Ein Knopf übernimmt die Ziel-Ausbeute ins Feld „Ausbeute“.

### Eingaben
- Wenn eine Pflichtangabe fehlt, außerhalb ihres Bereichs liegt oder zu lang ist, dann wird nichts gespeichert und das Feld mit einem verständlichen Hinweis markiert.

### Daten
- Wenn ein Bezug, ein Setup oder eine Bohne gelöscht wird, dann erst nach einer zweiten Bestätigung.
- Wenn ein Import übernommen werden soll, dann erst nach einer zweiten Bestätigung, weil er alle vorhandenen Daten ersetzt. Ein ungültiger Import wird abgelehnt.

## Ansichten
- Bezug: Formular mit Auswahl, Startwerten, Ist-Werten, Timer, Ratio-Rechner, Zeitbalken und Bewertung.
- Verlauf: Tabelle aller Bezüge, neueste zuerst, filterbar nach Setup und Bohne; am Handy als gestapelte Karten.
- Setups: Karten zum Bearbeiten, dazu Export, Import und Zurücksetzen auf Beispieldaten.
- Bohnen: Karten zum Bearbeiten mit Anzeige des Alters in Tagen.
- Alle Ansichten funktionieren am Handy, in hellem und dunklem Modus und mit der Tastatur.
- Die App lässt sich auf dem iPhone über „Teilen“ → „Zum Home-Bildschirm“ installieren, startet im Vollbild mit eigenem Icon und funktioniert offline. Gespeichert wird dabei nur die App selbst, keine Nutzerdaten.

## Nicht-Ziele
- Wir bauen ausdrücklich nicht: Login, Benutzerkonten oder Speicherung auf einem Server. Die Daten liegen nur im Browser.
- Wir bauen ausdrücklich nicht: eine Anbindung an Maschinen, Waagen oder Timer. Alle Werte werden von Hand eingetragen.
- Wir bauen ausdrücklich nicht: eine Rezeptsammlung, Community oder Bewertung von Bohnen und Röstereien.
- Wir bauen ausdrücklich nicht: Einkauf oder Bestand von Bohnen.
- Wir bauen ausdrücklich nicht: eine Geschmacksgarantie. Die Vorschläge sind Faustregeln aus der Espresso-Praxis.

## Testdaten
Alle Bezüge sind erfunden. Setup A: Dedica mit Temperaturstufen 1–3, Siebträger von Kaffeemacher mit einfachwandigem Sieb, und KitchenAid Artisan 5KCG8433E, Mahlgrad 1–70, größere Zahl = feiner, Espresso-Bereich 68–70 (eigene Erfahrung an dieser Mühle; die Herstellertabelle nennt 55–70). Setup B: Profitec GO mit PID, 88–96 °C, Mahlgrad 1–50, kleinere Zahl = feiner, ohne Espresso-Bereich.

| Nr. | Setup | Zubereitung | Bohne | Werte | Urteil | Erwartet |
|-----|-------|-------------|-------|-------|--------|----------|
| 1 | A | Espresso | Beispielbohne Brasilien (14 Tage) | 14 g → 28 g, 20 s, Mahlgrad 68, Stufe 2 | Passt nicht: sauer | Vorschlag „Feiner mahlen 68 → 69“ |
| 2 | A | Espresso | Beispielbohne Brasilien | 14 g → 28 g, 27 s, Mahlgrad 69, Stufe 2 | Passt | Nächster Bezug startet mit genau diesen Werten |
| 3 | B | Ristretto | Beispielbohne Äthiopien (30 Tage) | 18 g → 27 g, 24 s, Mahlgrad 15, 94 °C | Passt nicht: bitter | Vorschläge „Temperatur −2 °C“ und „Ausbeute 27 → 25 g“ |
| 4 | B | Americano | Beispielbohne Brasilien | 18 g → 36 g, 29 s, Mahlgrad 16, 93 °C, 120 ml bei 85 °C | Passt nicht: wässrig | Vorschläge „Wasser 120 → 100 ml“ und „Dosis 18 → 18,5 g“ |
| 5 (unvollständig) | A | Lungo | Beispielbohne Äthiopien | 14 g → 42 g, Zeit fehlt | – | Abschluss wird abgelehnt mit Hinweis auf fehlende Zeit |
| 6 (unvollständig) | B | Espresso | Testbohne Kolumbien, ohne Röstdatum | 18 g → 36 g, 36 s, Mahlgrad 14, 93 °C | offen | Status „offen“ im Verlauf; bei „Passt nicht“ Vorschlag „Gröber mahlen 14 → 15“, kein Altershinweis |

## Fertig, wenn
- Ein erster Bezug mit Setup A, Espresso, ohne vorhandene Bezüge zeigt die Faustregel-Werte 14 g, 28 g, 29 s, Mahlgrad 69, Stufe 2.
- Ein erster Bezug mit Setup B, Espresso, ohne vorhandene Bezüge zeigt 18 g, 36 g, 29 s, Mahlgrad 26, 93 °C.
- Alle sechs Testdaten-Einträge liefern das erwartete Ergebnis aus der Tabelle.
- Ein übernommener Vorschlag erscheint beim nächsten Bezug derselben Kombination als Startwert, mit Quellenhinweis.
- „Feiner mahlen“ schlägt bei „Größere Zahl = feiner“ eine größere Zahl vor, bei „Kleinere Zahl = feiner“ eine kleinere.
- Kein Vorschlag führt aus der Mahlgrad-Skala, den Temperaturstufen oder den Temperaturgrenzen heraus, und kein angezeigter Vorschlag ist wirkungslos.
- Eingaben außerhalb der Bereiche aus „Angaben“ und zu lange Namen werden abgelehnt.
- Nach dem Neuladen der Seite sind alle Daten noch da.
- Ein Export, auf einem anderen Gerät importiert, stellt alle Setups, Bohnen und Bezüge wieder her; ungültiger Text wird abgelehnt.
- Löschen und Import klappen erst nach der zweiten Bestätigung.
- Die App ist installierbar (Manifest, Icon, Service Worker) und startet ohne Netz.
- Die App ist auf 375 px Breite ohne seitliches Scrollen bedienbar und vollständig per Tastatur nutzbar, mit sichtbarem Fokus.
- Texte und Buttons haben im hellen und im dunklen Modus einen Kontrast von mindestens 4,5 : 1, alle Felder sind beschriftet (Auszug aus WCAG 2.1 AA).
