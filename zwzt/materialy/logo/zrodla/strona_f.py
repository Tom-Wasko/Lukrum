import json, sys
d = json.load(open(sys.argv[1]))
out = sys.argv[2]
FONTY = [("Yellowtail", "obecna; szyld z lat 50."), ("Lobster", "gruba, szyldowa, bardzo popularna"),
         ("Pacifico", "okrągła, wakacyjna, bar i kawiarnia"), ("Damion", "pędzel, reklama z lat 60."),
         ("Grand Hotel", "elegancka, kino i hotel z lat 30."), ("Style Script", "reklama z lat 50. i 60."),
         ("Norican", "pędzlowa, retro, mocna"), ("Cookie", "lekka, cukierniana"),
         ("Leckerli One", "gruba, wesoła, kreskówkowa"), ("Kaushan Script", "pędzel, energiczna"),
         ("Mr Dafoe", "szybki podpis pędzlem"), ("Satisfy", "lekka, szyld z lat 50.")]
fam = "&".join("family=" + f.replace(" ", "+") for f, _ in FONTY)
karty = "".join(
    '<div class="f"><div class="L" style="font-family:\'%s\'">L</div><div class="s" style="font-family:\'%s\'">Lukrum</div><h3>%d. %s</h3><p>%s</p></div>'
    % (f, f, i + 1, f, o) for i, (f, o) in enumerate(FONTY))
szablon = open(sys.argv[3], encoding="utf-8").read()
html = (szablon.replace("@@FAM@@", fam).replace("@@KARTY@@", karty)
        .replace("@@DL@@", json.dumps(d["dlugi"])).replace("@@KR@@", json.dumps(d["krotki"])))
open(out, "w", encoding="utf-8").write(html)
print("ok")
