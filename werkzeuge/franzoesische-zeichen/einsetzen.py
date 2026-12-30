#!/usr/bin/env python3
"""oe statt œ und c statt ç als richtig werten (Französisch).

  python3 einsetzen.py <datei.html> [...]          danach lm_haerten.py ausführen (CSP-Prüfsummen)

Erkennt Vokabel-Quest, Lernwerkstatt, Devoirs-Modul und Selbstlernmodul. Mehrfaches Ausführen ändert nichts.
Bricht ab, wenn ein erwartetes Muster fehlt, statt eine halbe Änderung zu schreiben."""
import re, sys, pathlib

HIER = pathlib.Path(__file__).resolve().parent
FOLD = '.replace(/œ/g,"oe").replace(/ç/g,"c")'
HINWEIS = "C'est juste. On l'écrit ainsi : "
LEHR = " Ausnahme für Französisch: „oe“ statt „œ“ und „c“ statt „ç“ zählen überall als richtig, mit Hinweis auf die Schreibung."

def eins(s, muster, ersatz, name):
    s, n = re.subn(muster, ersatz, s)
    if n != 1: raise SystemExit(f"  ABBRUCH: Muster „{name}“ {n}-mal gefunden, erwartet 1")
    return s

NORM = r'(\.replace\(/\[\.!\?(?:¡¿)?;:,…\]/g," "\)[ \t]*(?://[^\n]*)?\s*\.replace\(/\\s\+/g," "\)\.trim\(\))(?:\.replace\(/œ/g,"oe"\)\.replace\(/ç/g,"c"\))?(;?\s*\})'

def quest(s):
    lig = ('function OEC(v,L){const f=x=>x.replace(/œ/g,"oe").replace(/ç/g,"c"),W=x=>String(null==x?"":x).normalize("NFC").split(/[^A-Za-zÀ-ÿœŒ]+/).filter(Boolean),H={},o=[];'
           '[].concat(L).forEach(a=>W(a).forEach(w=>{/[œç]/i.test(w)&&(H[f(w.toLowerCase())]=w)}));'
           'W(v).forEach(w=>{w=w.toLowerCase(),!/[œç]/.test(w)&&H[w]&&o.indexOf(H[w])<0&&o.push(H[w])});'
           'return o.length?"' + HINWEIS + '"+o.join(", "):""}')
    s = eins(s, NORM, lambda m: m[1] + FOLD + m[2] + lig, "norm")
    # Karte tippen (Übung, Boss, Probetest, Arcade): Hinweis zur Wertung „richtig“
    s = eins(s, r'(if\(\w+\((\w+),(\w+\((\w+)\))\)\|\|\4\.disp&&\w+\(\2,\[\4\.disp\]\)\)return\{r:"ok")\}',
             lambda m: f'{m[1]},note:OEC({m[2]},{m[3]})}}', "checkZS")
    # Lücken in der Übung
    s = eins(s, r'(,(\w+)=\w+\((\w+)\.value,(\w+)\);"ok"===\2\|\|"typo"===\2\?.{0,220}?"typo"===\2\?(\w+)\(T\.typo\)\+" <b>"\+\5\(\4\.bl\)\+"</b>":)""',
             lambda m: f'{m[1]}{m[5]}(OEC({m[3]}.value,[{m[4]}.bl].concat({m[4]}.bla||[])))', "Lücke")
    # Lücken und Wendungen in Boss und Probetest
    m = re.search(r'function \w+\((\w+),(\w+),(\w+),(\w+)\)\{const \w+=\w+\.score,(\w+)="phrase"===\1', s)
    if not m: raise SystemExit("  ABBRUCH: Testwertung nicht gefunden")
    antwort, loesung = m[3], m[5]
    esc = re.search(r'msg:(\w+)\(T\.typo\)', s)[1]
    s = eins(s, r'(T\.accentNoLoss:t>0\?.{0,80}?:t>=1\?)""(:T\.answerColon)', lambda m: f'{m[1]}{esc}(OEC({antwort},[{loesung}])){m[2]}', "Test")
    # Texterkennung (Denkaufgaben)
    s = eins(s, r'(function W\(e\)\{return e\.normalize\("NFD"\)\.replace\(/\[\\u0300-\\u036f\]/g,""\))\}', lambda m: m[1] + '.replace(/œ/g,"oe")}', "Texterkennung")
    return eins(s, r'(In den Übungen bleiben Akzente streng \(gelbe Rückmeldung, zweiter Versuch\)\.)', lambda m: m[1] + LEHR, "Lehrkraftbereich")

def werkstatt(s):
    s = eins(s, NORM, lambda m: m[1] + FOLD + m[2], "norm")
    s = eins(s, "cela=ça", "cela=ca", "cela")
    s = eins(s, r'(In Verständnisfragen zählen auch Alltagssynonyme\.)', lambda m: m[1] + LEHR + " Streng bleiben Aufgaben, die genau dieses Zeichen üben (Vorlage ohne Cedille).", "Lehrkraftbereich")
    s, _ = re.subn(r'return""!==(\w+)&&norm\(\1\)!==norm\((\w)\.s\)', r'return""!==\1&&(norm(\1)!==norm(\2.s)||/[œç]/i.test(\1)&&!/[œç]/i.test(\2.s))', s)
    # Selbstkontrolle beim Schreiben (Suchmuster mit „sœur“)
    s = re.sub(r'(\.normalize\("NFC"\)\.toLowerCase\(\)\.replace\(/\[’‘´`\]/g,"\'"\))', lambda m: m[1] + '.replace(/oeu/g,"œu")', s)
    i = s.index("</script>", s.index("/*AB5*/")) + len("</script>")
    return s[:i] + "\n<script>" + (HIER / "zusatz-lernwerkstatt.js").read_text().strip() + "</script>" + s[i:]

def devoirs(s):   # Akzente zählen dort ohnehin nicht, nur œ fehlte
    return eins(s, r'(function norm\(e\)\{return.{0,260}?\.normalize\("NFD"\)\.replace\(/\[[^\]]*\]/g,""\))', lambda m: m[1] + '.replace(/œ/g,"oe")', "norm")

def selbstlern(s):
    s = eins(s, NORM, lambda m: m[1] + FOLD + m[2], "norm")
    return s

for f in sys.argv[1:]:
    p = pathlib.Path(f); s = p.read_bytes().decode("utf-8")
    fertig = "function OEC(" in s or "/*OEC*/" in s or (FOLD in s and not re.search(r"/\*AB5\*/|accentNoLoss", s)) or ('.replace(/œ/g,"oe")' in s and "Devoirs" in p.name)
    if fertig: print("schon eingesetzt:", p.name); continue
    if "/*AB5*/" in s: art, neu = "Lernwerkstatt", werkstatt
    elif "accentNoLoss" in s: art, neu = "Quest", quest
    elif re.search(NORM, s): art, neu = "Selbstlernmodul", selbstlern
    elif "function norm(e)" in s: art, neu = "Devoirs", devoirs
    else: print("keine getippten Antworten:", p.name); continue
    print(art + ":", p.name); p.write_bytes(neu(s).encode("utf-8"))
