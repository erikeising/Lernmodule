#!/usr/bin/env python3
"""Setzt die Bildbühne ohne Shader (buehne.min.js) in Lernwerkstätten ein.

  python3 einsetzen.py [--haerten <pfad/zu/lm_haerten.py>] <lernwerkstatt.html> …

Ersetzt nur das Skript window.PXS; Szene, Aufgaben, Codes und PDF-Teil bleiben, wie sie sind.
Die Wales-Karte (E JGS7 U2) hat eine eigene Bühne (window.WM) und wird übersprungen.
Danach müssen die CSP-Prüfsummen neu berechnet werden (lm_haerten.py), sonst sperrt der Browser das Skript.
"""
import os, re, subprocess, sys
HIER = os.path.dirname(os.path.abspath(__file__))
NEU = open(os.path.join(HIER, 'buehne.min.js'), encoding='utf-8').read().split('*/\n', 1)[1].strip()
ENDE = re.compile(r',rows:\(\)=>\w+\}\}\(\);')

def setze(h):
    i = h.find('window.PXS=function(){')
    m = ENDE.search(h, i) if i >= 0 else None
    if not m: return None
    h = h[:i] + NEU + h[m.end():]
    return h.replace('Farben/Licht/Wasser im Shader (WebGL), ohne WebGL als Standbild.', 'Farben, Licht und Wasser ohne Shader gerechnet.')

if __name__ == '__main__':
    a = sys.argv[1:]; lm = None
    if a[:1] == ['--haerten']: lm = a[1]; a = a[2:]
    if not a: sys.exit(__doc__)
    neu = []
    for f in a:
        alt = open(f, encoding='utf-8', newline='').read(); h = setze(alt)
        if h is None: print('keine Bildbühne window.PXS gefunden:', f); continue
        if h == alt: print('unverändert:', f); continue
        open(f, 'w', encoding='utf-8', newline='').write(h); neu.append(f); print('eingesetzt:', f)
    if neu and lm: sys.exit(subprocess.run([sys.executable, lm] + neu).returncode)
    if neu: print('Jetzt lm_haerten.py über diese Dateien laufen lassen.')
