# Lernmodule

Interaktive Übungen für Englisch und Französisch, sortiert nach Fach und Klasse.

**Startseite:** `index.html` → Fach → Klasse → Modul.

## Ordnerstruktur

```
index.html                 Startseite
assets/style.css           gemeinsame Gestaltung aller Übersichtsseiten
englisch/jgs7 … jgs12/     Module Englisch, je Klasse (JGS = Jahrgangsstufe)
englisch/wpf/jgs8 … jgs10/ Wahlpflichtfach Englisch
franzoesisch/jgs7 … jgs12/ Module Französisch
```

## Neues Modul hinzufügen

1. Die HTML-Datei in den Ordner der Klasse hochladen (z. B. `englisch/jgs12/`).
2. In der `index.html` **desselben Ordners** eine Karte in der passenden Unit-Gruppe ergänzen und die Zeile kopieren:

```html
<a class="card t-vq" href="DATEINAME.html"><span class="ico" aria-hidden="true">🗺️</span><span class="txt"><strong>Vokabelquest</strong><small>Teil 2 · Titel</small></span><span class="go" aria-hidden="true">›</span></a>
```

Symbole: 🧰 Lernwerkstatt · 🗺️ Vokabelquest · 📝 Hausaufgaben · 🔤 Vokabeltrainer · 📖 Textarbeit · 📅 Selbstlernwoche · 💼 Online-Modul · 🎧 Übungen · ⏱️ Bewertung · 🎤 Präsentation · 🎒 Studientag

3. Die Modulzahl auf der Fach- bzw. WPF-Seite (`englisch/index.html`, `franzoesisch/index.html`) anpassen.
