# Startszene der Vokabel-Quests

Die Szene neben dem Lernbereich wird ohne Shader gerechnet: Ein Shader musste bei jedem ersten Aufruf übersetzt werden, bis dahin blieb die Fläche leer.

- `rz.js`: Szene mit Lichterkette (33 Quests). Die Kulisse (320 x 144) steht vorberechnet als `ARC_PX.lauf` in der Quest.
- `cz.js`: Turm der Career Quest (E JGS9 U4).
- `kulisse.cjs`: erzeugt `lauf` aus den Zeichnungen `ARC_PX.far` und `ARC_PX.mid` (nur nötig, wenn diese geändert werden).
- `einsetzen.py`: setzt `rz.js` und `cz.js` nach einer Änderung in alle Quests ein. Danach `lm_haerten.py` laufen lassen.

Reihenfolge beim Laden: Szene zeichnen, ein Bild abwarten (`NACH`), erst dann die Quest starten. Objektbilder werden erst bei Bedarf gerechnet.
