# Einsatzreife

Ein Prototyp ist noch kein Einsatz. Jedes Nein und jedes Unklar wird zu einem offenen Punkt mit Zuständigkeit und Termin.

| Prüffeld | Frage | Antwort (Ja / Nein / Unklar) | Offener Punkt | Zuständig bis |
|----------|-------|------------------------------|---------------|---------------|
| Datenschutz | Kommen personenbezogene Daten vor? | Nein | Die App speichert nur Kaffeewerte, Geräte und Bohnen, und das nur im Browser. Das Notizfeld ist Freitext; die Beschriftung bittet darum, keine Namen von Personen einzutragen. | – (erledigt) |
| Speicherort und Sichtbarkeit | Wer sieht Repository, Seite und Meldungen? | Ja | Code und Unterlagen liegen im öffentlichen Repository Lord12587/DediPro, die App ist über GitHub Pages öffentlich erreichbar. Beides enthält keine personenbezogenen Daten. Die eigenen Bezüge liegen nur auf dem jeweiligen Gerät; sie sieht nur, wer Zugriff darauf hat. | – (kein offener Punkt) |
| Sicherheit | Wer darf lesen, schreiben, löschen? | Ja | Kein Login, wie beschrieben. Wer das Gerät nutzt, darf alles. Löschen verlangt eine zweite Bestätigung. Ein Import ersetzt alle Daten erst nach einer zweiten Bestätigung. | – (kein offener Punkt) |
| Qualität | Sind alle Testfälle bestanden? | Ja | 28 von 28 bestanden, automatisiert mit `tests/testfaelle.js`. Offen bleibt eine vollständige Prüfung nach WCAG 2.1 AA mit Prüfwerkzeug und Screenreader. | Repository-Inhaber*in (Lord12587), Termin offen |
| Pflege | Wer kümmert sich nach dem Schulungstag? | Ja | Repository-Inhaber*in (Lord12587) pflegt die App: Änderungen über Branch und Pull Request, vor jedem Merge `node tests/testfaelle.js`. | – (geregelt) |

## Ergebnis
- Grün: Alles beantwortet, keine personenbezogenen Daten, Pflege geregelt. Mit der IT abstimmen, dann Pilot im kleinen Kreis.
- Gelb: Offene Punkte, aber klärbar. Punkte mit Zuständigen und Termin festhalten.
- Rot: Datenschutz oder Zuständigkeit ungeklärt. Prototyp bleibt Lernstand, Fall mit der IT besprechen.

Gesamtergebnis: Grün

Begründung: Alle Prüffelder sind beantwortet, es gibt keine personenbezogenen Daten, alle 28 Testfälle sind bestanden, und die Pflege ist geregelt. Offen bleibt nur eine vollständige WCAG-Prüfung; sie steht oben mit Zuständigkeit. Nach der Vorlage folgt jetzt die Abstimmung mit der IT, falls die App über den privaten Gebrauch hinaus genutzt werden soll.

Die Checkliste ersetzt keine Prüfung durch Datenschutz und IT.
