# JSON Studio

## Changelog

### Version 1.5

- Auswahl aus der Baumansicht kann direkt als neue Eingabe übernommen werden; die Baumansicht wird mit dem Teilbaum neu aufgebaut.
- Neue Werteansicht für skalare Felder in Arrays mit mindestens zwei Elementen. Werte lassen sich zeilenweise anzeigen, kopieren und als TXT herunterladen.
- Klickbare Zeilenindizes ab 0 führen aus der Werteansicht zum passenden Eintrag in der Baumansicht zurück.

### Version 1.4

- Arbeitsbereiche nutzen jetzt die verfügbare Bildschirmhöhe vollständig.
- Oberfläche für kompaktere Nutzung überarbeitet.

### Version 1.3

- Automatische Korrektur fehlender eckiger Klammern und Erkennung mehrzeiliger JSON-Arrays ohne äußere Klammern.

### Version 1.2

- Baumansicht mit dynamischen Analysen: eindeutige Werte und Häufigkeiten für Felder in Arrays, Zahlensummen und Gruppensummen nach anderen Feldern sowie Typübersichten für Objekte und Arrays.

### Version 1.1

- JSON-Eingaben mit unnötig escapten Anführungszeichen (z. B. `\{"name\":\"Wert\"}`) werden nach einem fehlgeschlagenen normalen Parse automatisch geprüft, korrigiert und wie reguläres JSON verwendet.

### Version 1.0

- Finale Version mit JSON/JSONL-Viewer, Formatierung, Suche, Diff und Generator mit Schema-Import und -Export.

JSON Studio ist ein browserlokaler Viewer zum Prüfen, Formatieren und Erkunden von JSON und JSONL. Die Anwendung benötigt kein Backend und sendet weder Eingaben noch Dateien an einen Server. Die Quelldateien sind in HTML, CSS und JavaScript aufgeteilt; der Build bündelt sie zu einer einzigen HTML-Datei.

## Funktionen

- JSON direkt eingeben oder JSON-/JSONL-Dateien per Auswahl und Drag-and-drop laden.
- JSON oder JSONL anhand des Inhalts automatisch erkennen. Die Format-Chips bleiben manuell auswählbar.
- JSON formatieren, minifizieren und validieren; bei bestimmten Syntaxfehlern werden optionale Reparaturen angeboten.
- Hierarchische Baumansicht mit Suche, Trefferliste, jq-Pfad, Nachfahren-Zählern, Ein-/Ausklappen, Kopieren und Teilbaum-Export.
- Auswahlabhängige Analysen in der Baumansicht mit eindeutigen Werten, Häufigkeiten, Summen, Gruppensummen und Datentyp-Übersichten.
- JSON-Diff mit strukturellem und zeilenweisem Vergleich; JSONL wird zeilenweise nach Position gegenübergestellt.
- JSON-Generator mit verschachtelten Objekten und Arrays, typisierten Feldern sowie manuellen, ID- und Listen-Vorbelegungen. Schema-Grundgerüste lassen sich als JSON exportieren und in späteren Sessions importieren.
- Der Generator zählt numerische IDs pro wiederholtem Array-Element fortlaufend hoch. Noch nicht ausgefüllte Zahlenfelder werden als `null` ausgegeben; ungültige Eingaben werden markiert.
- Größere Schrift und breitere Arbeitsfläche über den Ansichtsschalter im Kopfbereich.
- Dateien über 5 MB werden erst nach Rückfrage vollständig eingelesen. Parsing und Suche verwenden nach Möglichkeit einen Web Worker; bei blockierten Workern gibt es einen lokalen Fallback.

### Erkennung von JSON und JSONL

Die App versucht zuerst, den gesamten Inhalt als JSON zu lesen. Wenn das fehlschlägt und mehrere nichtleere Zeilen als eigenständige JSON-Werte gelesen werden können, wird JSONL gewählt. Eine einzelne gültige JSON-Zeile ist strukturell nicht von einem JSON-Dokument mit einem Wert zu unterscheiden; sie wird daher als JSON erkannt. Bei Dateien mit mehrdeutigem oder fehlerhaftem Inhalt dient die Dateiendung als Hinweis. Die Chips können jederzeit manuell übersteuert werden; bei einer späteren Eingabeänderung erkennt die App das Format erneut.

## Projektstruktur

```text
src/index.html    HTML-Oberfläche
src/styles.css    Gestaltung und responsive Ansichten
src/app.js        Interaktionen, Formatwahl, Dateiladen und Baumansicht
src/worker.js     Hintergrund-Parsing, Formaterkennung, Suche und Struktur-Diff
scripts/build.js  Bündelt Quellen zu einer Offline-HTML-Datei
dist/             Fertig gebaute, lokal ausführbare Version
```

Es werden keine externen Bibliotheken benötigt. Worker-Code wird als Blob im Browser gestartet. Das ermöglicht die Nutzung ohne Server; falls der Browser die Worker-Erstellung für eine lokal geöffnete Datei einschränkt, werden Parsing und Suche im Hauptthread ausgeführt.

## Neue Version bauen

Voraussetzung ist eine aktuelle Node.js-Version. Im Projektverzeichnis ausführen:

```sh
npm run build
```

Das Skript erzeugt beziehungsweise aktualisiert `dist/json-viewer.html`. Diese Datei kann direkt im Browser geöffnet und offline verwendet werden. Es gibt keinen Installations- oder Server-Schritt.

### GitHub Pages veröffentlichen

Der Workflow `.github/workflows/deploy-pages.yml` baut die App und veröffentlicht sie auf GitHub Pages bei jedem Push auf `main`. Er kann außerdem im GitHub-Reiter „Actions“ manuell gestartet werden. Einmalig unter **Settings → Pages** als Build- und Deployment-Quelle **GitHub Actions** auswählen. Der Build wird als `index.html` veröffentlicht; die Versionsnummer wird dadurch nicht geändert.

### Generator-Schema sichern

Im Reiter „Generator“ kann die Struktur über „Schema exportieren“ als `json-studio-schema.json` gespeichert werden. „Schema importieren“ lädt dieses Grundgerüst in einer späteren Sitzung wieder. Das versionierte Format enthält Datentypen, Feldnamen, Array-Größen und Vorbelegungen, aber keine ausgefüllten Nutzdaten. Aktuell wird Formatversion 1 unterstützt.

## Unterhaltungskontext

- Ziel: eine moderne, vollständig lokale JSON-/JSONL-Web-App mit Eingabe, Datei-Upload, Fehlerdiagnose, optionalen Syntaxreparaturen und interaktiver Baumansicht.
- JSONL wird zeilenweise behandelt; jede gültige Zeile ist ein eigener Datensatz und erhält in der Baumansicht eine eigene Wurzel. Fehlerhafte Zeilen werden separat gemeldet.
- Dateien bis 5 MB sollen ohne Nachfrage verarbeitet werden. Bei größeren Dateien fragt die App vor dem vollständigen Einlesen nach. Web Worker sind erlaubt; Service Worker sollen vermieden werden.
- Die fertige Verteilung soll eine einzelne HTML-Datei ohne Backend sein, obwohl die Quellen zur Wartbarkeit getrennt liegen.
- Wegen eines früheren Build-Bugs muss `scripts/build.js` bei `String.replace` eine Callback-Funktion für den HTML-Ersatz verwenden. Ein JavaScript-Text mit `$'` darf nicht als Replacement-String übergeben werden: JavaScripts Replace-Syntax interpretiert `$'` als den Text nach dem Match und kann so HTML in den Scriptblock einsetzen.
- Der Worker-Start muss abgefangen sein, da Browser ihn für `file://` blockieren können. In diesem Fall arbeitet die App mit dem lokalen Fallback weiter.
- Die JSON/JSONL-Chips sollen sichtbar bleiben. Eine spätere Anforderung ergänzt automatische Erkennung, einen Schalter für größere Schrift und breitere Ansicht und diese Projektdokumentation.
- Die später ergänzten Reiter „Diff“ und „Generator“ bleiben von der regulären Eingabe und Baumansicht getrennt. Beim ersten Öffnen des Diff-Reiters wird vorhandene Eingabe links als Basis übernommen.
- Der strukturelle Diff ignoriert Objekt-Schlüsselreihenfolge und vergleicht Arraypositionen; der Textmodus vergleicht Zeilen. JSONL-Seiten werden als geordnete Datensatzlisten verglichen.
- Der Generator startet mit einer Objektwurzel und unterstützt Objekt-/Arrayverschachtelung plus String, Zahl, Boolean und Null. IDs starten standardmäßig bei 1 und zählen pro Array-Wiederholung hoch; Wertelisten sind nicht zyklisch und geben die anfängliche Anzahl wiederholter Werte vor.
- Generator-Schemas werden als `json-studio-schema` Version 1 gespeichert. Nicht ausgefüllte Zahlenfelder werden als `null` ausgegeben; ungültige, nichtleere Zahlenwerte werden markiert. Importierte Schemas sind auf 100 Ebenen und 10.000 Knoten begrenzt.

## Mögliche nächste Verbesserungen

Mögliche nächste Ausbaustufen sind eine persistente lokale Verlaufsliste und ein direkter JSON-Pfad-Kopierer im `.profil.rollen[0]`-Format.
