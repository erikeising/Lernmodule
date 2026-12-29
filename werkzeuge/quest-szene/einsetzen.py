#!/usr/bin/env python3
"""Setzt die Zeichenfunktion der Startszene in alle Vokabel-Quests ein.

Aufruf (im Ordner des Repos):  python3 werkzeuge/quest-szene/einsetzen.py
rz.js: 33 Quests mit Lichterkette; cz.js: Career Quest (E JGS9 U4) mit Turm.
Danach die CSP-Prüfsummen neu rechnen (lm_haerten.py aus dem Skill mfs-html-lernmodule-selfcheck),
sonst startet die Quest nicht.
"""
import glob, os
O = os.path.dirname(os.path.abspath(__file__))
T = {n: open(os.path.join(O, n), encoding='utf-8').read() for n in ('rz.js', 'cz.js')}
ENDE = '/* Ende Pixelszene */\n'
for f in sorted(glob.glob('**/*okabel*uest*.html', recursive=True)):
    h = open(f, encoding='utf-8', newline='').read()
    for n, a in (('rz.js', '/* Pixelszene ohne Shader'), ('cz.js', '/* Turmszene ohne Shader')):
        i = h.find(a)
        if i < 0: continue
        j = h.index(ENDE, i) + len(ENDE)
        neu = h[:i] + T[n] + h[j:]
        if neu != h:
            open(f, 'w', encoding='utf-8', newline='').write(neu); print('ersetzt:', f)
