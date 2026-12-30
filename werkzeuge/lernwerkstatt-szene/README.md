# Startszene der Lernwerkstätten

Das Pixelbild auf der Startseite wird ohne Shader (WebGL) gerechnet. Vorher stand erst ein Ersatzbild da, das nach dem Übersetzen des Shaders ausgetauscht wurde; die Wales-Karte blieb so lange leer.

- `buehne.min.js`: vollständige Bildbühne `window.PXS`, wie sie in den Lernwerkstätten steht.
- `buehne.js`: der neue Bildteil daraus in lesbarer Form. Ruhende Bildpunkte werden einmal gerechnet, danach nur noch die bewegten (Wasser, Licht, Sterne) mit 12,5 Bildern je Sekunde.
- `karte.js`: dasselbe für die Wales-Karte (`window.WM`, nur E JGS7 U2).
- `einsetzen.py`: setzt `buehne.min.js` in eine Lernwerkstatt ein, auch in eine frisch gebaute mit der älteren Shader-Bühne. Mit `--haerten <lm_haerten.py>` werden die CSP-Prüfsummen gleich neu berechnet.

Regeln für neue Szenen: kein WebGL auf der Startseite; das erste sichtbare Bild ist das endgültige; Belohnungs- und Bonusbilder erst zeichnen, wenn sie gezeigt werden.
