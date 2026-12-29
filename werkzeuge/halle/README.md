# Kulisse der Startseite backen
Zeichnet die Szene (Shaderfassung `szene.js`) für vier Jahreszeiten und acht Lichtstimmungen und legt die Bildpunkte in `assets/halle/` ab.

1. `node backen.cjs` (braucht Playwright) schreibt PNG nach `bilder/`
2. `python3 packen.py` (braucht Pillow, NumPy) schreibt die WebP-Dateien

Nur nötig, wenn sich Gebäude, Bäume oder Farben ändern. Figuren, Himmel, Wetter und Lupen stehen in `assets/glashalle.js`.
