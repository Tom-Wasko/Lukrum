// Scena wnętrza „bank” (wdrożenie z makiet: archiwum/fable-17.11/fable-wnetrza). Układ i opis: projekt.md, sceny/bank.md.
// TYTUL: Wnętrze banku (wzór dla 5 banków, parametr ?b=) | Banki i giełda
// KOLEJNOSC: 11
// SYMBOLE: wnetrze-rozen-2
// Sala operacyjna: tablica z literkami (oprocentowanie), okienko KASA (konto, terminal, debet), okienko KREDYTY (doradca),
// skarbiec (lokaty) i jeden rekwizyt banku. Liczby: dane/mapa/banki.yaml (przez swiat/cennik.js), nie z makiet.
import { bank, bankFirmy, proc, tygodnie, zl } from "../cennik.js";

export default function (R) {
  // Wygląd, tablica (jakie wiersze) i doradca – z makiety; liczby – z dane/mapa/banki.yaml przez cennik.js (oferta()).
  // Wiersz tablicy: [napis, co] – co: start | inwestycyjny | obrotowy (kredyt), lok1 | lok4 | lok13, konto, abonament,
  // prowizja, debet, leasing, wplata.
  const B = {
    kmicic: { nazwa: "Kmicic", znak: "K", marka: "var(--akcent)", tk: "var(--papier)", ksztalt: "wstega", lamp: "color-mix(in srgb, var(--akcent) 30%, var(--g-sciana2))",
      tab: [["KREDYT NA START", "start"], ["LOKATA 1 TYDZ.", "lok1"], ["LOKATA 4 TYG.", "lok4"], ["LOKATA 13 TYG.", "lok13"], ["KONTO / MIES.", "konto"]],
      doradca: "Kredyt? Od ręki. O historię firmy nie pytam, ale tanio nie będzie." },
    wokulski: { nazwa: "Wokulski i S-ka", znak: "W", marka: "var(--g-tablica)", ksztalt: "prostokat", lamp: "var(--g-drewno2)",
      tab: [["KREDYT INWESTYCYJNY", "inwestycyjny"], ["KREDYT OBROTOWY", "obrotowy"], ["LOKATA 4 TYG.", "lok4"], ["LOKATA 13 TYG.", "lok13"], ["KONTO / MIES.", "konto"]],
      doradca: "Duży interes wymaga dużego kapitału. Proszę pokazać, co dają Państwo w zastaw." },
    ziemia: { nazwa: "Ziemia Obiecana", znak: "Z", marka: "var(--g-drewno)", ksztalt: "luk", lamp: "color-mix(in srgb, var(--g-mieso) 40%, var(--g-sciana2))",
      tab: [["LEASING SPRZĘTU", "leasing"], ["WPŁATA WŁASNA", "wplata"], ["KREDYT OBROTOWY", "obrotowy"], ["LOKATA 13 TYG.", "lok13"], ["KONTO / MIES.", "konto"]],
      doradca: "Nie mają Państwo nic? To razem mamy akurat tyle, żeby wziąć rożen w leasing." },
    rzecki: { nazwa: "Oszczędności Rzeckiego", znak: "R", marka: "var(--akcent-2)", tk: "var(--papier)", ksztalt: "owal", lamp: "color-mix(in srgb, var(--akcent-2) 28%, var(--g-sciana2))",
      tab: [["LOKATA 1 TYDZ.", "lok1"], ["LOKATA 4 TYG.", "lok4"], ["LOKATA 13 TYG.", "lok13"], ["KREDYT OBROTOWY", "obrotowy"], ["KONTO / MIES.", "konto"]],
      doradca: "Grosz do grosza. Co tydzień odłożone to co tydzień policzone." },
    soplicowo: { nazwa: "Soplicowo", znak: "S", marka: "var(--g-zielen2)", ksztalt: "prostokat", lamp: "color-mix(in srgb, var(--g-zielen) 40%, var(--g-sciana2))",
      tab: [["KONTO / MIES.", "konto"], ["TERMINAL / MIES.", "abonament"], ["PROWIZJA OD KART", "prowizja"], ["DEBET DO", "debet"], ["KREDYT OBROTOWY", "obrotowy"]],
      doradca: "Gość w dom, konto bez opłat. A zabraknie grosza? Zastaw się, a postaw się – tylko każdy tydzień na minusie kosztuje." },
  };
  const id = B[R.q.get("b")] ? R.q.get("b") : "kmicic", b = B[id];
  const KREDYT = { start: "Kredyt na start (bez historii firmy)", inwestycyjny: "Kredyt inwestycyjny pod zastaw lokalu albo sprzętu",
    obrotowy: "Kredyt obrotowy (firma z historią)" };
  // oferta banku z danych gry: wiersze tablicy, okienka i teczki; liczona przy każdym rysowaniu (R.gra z wnetrze.js)
  const oferta = () => {
    const o = bank(R, b.nazwa), konto = bankFirmy(R), moje = konto === b.nazwa;
    const wartosc = (co) => {
      if (!o) return "–";
      if (co.startsWith("lok")) return proc(o.lokata(Number(co.slice(3))));
      const k = o.kredyt(co);
      if (k) return proc(k.oprocentowanie);
      return { konto: o.konto, abonament: o.abonament, prowizja: o.prowizja, debet: o.debet, leasing: o.leasing?.procent, wplata: o.leasing?.wplataProc }[co] ?? "–";
    };
    return {
      o, moje, konto,
      tab: b.tab.map(([napis, co]) => [napis, wartosc(co).toUpperCase()]),
      kredyty: (o?.kredyty || []).map((k) => [KREDYT[k.produkt] || k.nazwa, k.procent,
        `prowizja ${proc(k.prowizja, 0, 1)}, do ${zl(k.maks_kwota)}, spłata do ${tygodnie(k.maks_rund)}${k.zastaw ? `, zastaw liczony po ${proc(k.zastaw, 0)} wartości` : ""}`]),
      lok: [1, 4, 13].map((n) => (o ? proc(o.lokata(n)) : "–")),
    };
  };
  const rekwizyt = () => id === "kmicic" ? R.plakat(990, 420, 150, 150, ["KREDYT", "w 5 minut", "bez pytań"]) + `<path class="k bez" d="M1000 570l-14 36M1130 570l14 36" stroke-width="4"/>` + `<path class="k" d="M60 30q130-26 250 4l-4 8q-120-26-244-4z" fill="var(--g-metal)"/><path class="k" d="M52 26l14 14-6 6-14-14z" fill="var(--uwaga)"/>`
    : id === "wokulski" ? `<circle class="k3" cx="1060" cy="470" r="46" fill="var(--g-szklo)"/><path class="k1" d="M1030 450q20-16 40 0t26 8M1024 484q30 12 60-4" fill="none" stroke="var(--g-zielen2)" stroke-width="5"/><path class="k bez" d="M1060 416v-10M1060 516v40M1030 600l30-44 30 44" stroke-width="4"/><path class="k bez" d="M1012 470a48 48 0 0 0 96 0" stroke-width="3"/>` + R.waga(600, 330)
    : id === "ziemia" ? `<rect class="k" x="960" y="560" width="200" height="30" fill="var(--g-metal2)"/>` + R.u("wnetrze-rozen-2", 1004, 410, 0.78) + R.kartka(1096, 470, 76, 44, ["W LEASINGU", `od ${bank(R, b.nazwa)?.leasing?.wplataProc ?? "–"} wpłaty`], 6, 11)
    : id === "rzecki" ? `<path class="k" d="M1010 600v-70h70v70" fill="none" stroke-width="4"/><path class="k" d="M1026 540v-90M1046 536v-70M1064 540v-84" stroke-width="4"/><path class="k" d="M1016 452q10-14 20 0M1054 458q10-14 20 0" fill="none" stroke-width="4"/>`
      + `<ellipse class="k" cx="610" cy="314" rx="26" ry="17" fill="var(--g-skora)"/><circle cx="628" cy="308" r="2.5" fill="var(--g-czern)"/><path class="k" d="M604 297h12" stroke-width="3"/><path class="k" d="M596 328v6M622 328v6"/>`
    : `<rect class="k" x="990" y="520" width="150" height="12" fill="var(--g-drewno)"/><path class="k" d="M1004 532v70M1126 532v70" stroke-width="5"/><path class="k" d="M1040 520v-22h-10q-6-40 34-44q40 4 34 44h-10v22z" fill="var(--uwaga)"/><rect class="k" x="1052" y="436" width="24" height="18" fill="var(--uwaga)"/><path class="k" d="M1098 500h14v8"/>`
      + `<path class="k bez" d="M70 36q60 50 120 0" stroke-width="8" stroke="var(--g-drewno)"/><path class="k" d="M186 30l22 4-12 16z" fill="var(--uwaga)"/>`;
  return {
    id: "bank", tytul: `Bank „${b.nazwa}”`, adres: "Pierzeja bankowa, Krakowskie Przedmieście", wroc: "Pierzeja", wrocDo: "pierzeja_bankowa.html",
    opis: `Sala operacyjna banku ${b.nazwa}: tablica oprocentowania, okienko kasy, okienko kredytów, skarbiec.`,
    warianty: [["b=kmicic", "Kmicic (kredyt na start)"], ["b=wokulski", "Wokulski i S-ka (kredyt inwestycyjny)"], ["b=ziemia", "Ziemia Obiecana (leasing, Twoje konto)"], ["b=rzecki", "Oszczędności Rzeckiego (lokaty)"], ["b=soplicowo", "Soplicowo (tanie konto, debet)"]],
    rysuj: (R) => {
      // tło i podłoga: każdy bank ma inną salę (inny układ, nie tylko kolor)
      const tla = {
        kmicic: () => R.sciana() + R.lamperia(250, 400, b.lamp, true) + R.podloga("lastryko", 400) + R.kula(250, 20, 18) + R.kula(960, 20, 18),
        wokulski: () => R.sciana("var(--g-sciana2)") + R.boazeria(230, 400) + R.podloga("parkiet", 400) + R.kula(250, 20, 18) + R.kula(960, 20, 18) + R.kasetony(0, 60, 0, 1220, 110),
        ziemia: () => R.sciana("var(--g-biel)") + R.podloga("plytki", 400) + R.swietlowka(200, 14, 300) + R.swietlowka(720, 14, 300),
        rzecki: () => R.sciana() + R.lamperia(210, 400, b.lamp, true) + R.podloga("lastryko", 400) + R.kaloryfer(20, 330, 6) + R.kula(250, 20, 18) + R.kula(960, 20, 18),
        soplicowo: () => R.sciana("var(--g-sciana2)") + R.podloga("wykladzina", 400) + R.swietlowka(200, 14, 300) + R.swietlowka(720, 14, 300),
      };
      let s = tla[id]();
      s += R.literki(40, 56, 300, 178, "OPROCENTOWANIE", oferta().tab, 15) + R.zegar(388, 96, 30, 10, 12);
      s += R.szyld(660, 44, 400, 62, b.nazwa, { tlo: b.marka, tekst: b.tk, ksztalt: b.ksztalt, znak: b.znak });
      // skarbiec
      s += `<rect class="k3" x="940" y="130" width="240" height="270" fill="var(--g-sciana2)"/>` + R.sejf(960, 150, 200, 250) + R.tabliczka(1060, 96, 150, "Skarbiec", "lokaty");
      // obsługa za ladą, szyby, lada
      s += R.osobaZa("obsluga-kasjerka", 500, 334, 452, 1.05) + R.osobaZa("sprzedawca", 780, 334, 452, 1.05);
      s += R.szyba(410, 170, 180, 160) + R.szyba(690, 170, 180, 160) + `<rect class="k" x="590" y="170" width="100" height="160" fill="var(--g-sciana2)"/>` + R.kartka(606, 196, 68, 50, ["PRZERWA", "10:00–10:15"], -3, 11);
      s += R.tabliczka(500, 132, 150, "Kasa") + R.tabliczka(780, 132, 150, "Kredyty");
      s += R.lada(390, 330, 500, 150, { front: "var(--g-drewno2)" }) + R.stemple(430, 330) + R.papiery(820, 330, 4);
      // pierwszy plan: osobny dla każdego banku
      const dolBanku = {
        kmicic: () => `<rect class="k" x="70" y="470" width="190" height="12" fill="var(--g-drewno)"/><path class="k" d="M86 482v120M244 482v120" stroke-width="5"/>` + R.papiery(90, 470, 5) + R.t(165, 505, "DRUKI", 13, { op: .7 }) + R.krzeslaRzad(300, 600, 3, 70, "var(--akcent)") + R.wycieraczka(560, 590, 130),
        wokulski: () => R.biegacz(300, 560, 600, 30, "var(--strata)") + R.fikus(120, 604, 1.2) + R.fikus(1110, 604, 1.2) + R.krzeslaRzad(190, 600, 2, 80, "var(--g-skora)") + R.doniczka(1000, 604, 1.2),
        ziemia: () => R.doniczka(90, 604, 1.3) + R.pojemnik(1130, 604, 1.1) + R.krzeslaRzad(220, 600, 4, 78, "var(--g-metal2)") + R.wycieraczka(620, 592, 150),
        rzecki: () => R.wieszak(80, 604) + R.krzeslaRzad(160, 600, 2, 70, "var(--g-drewno)") + R.plakatPRL(330, 440, 90, 120, "GROSZ DO GROSZA", "var(--akcent-2)") + R.doniczka(520, 604, 1.0) + R.doniczka(660, 604, 1.0) + R.wycieraczka(820, 590, 120),
        soplicowo: () => R.kosz(60, 570) + R.lawka(120, 590, 200) + R.paprotka(380, 600, 1.2) + R.wycieraczka(600, 590, 140) + R.plakatPRL(60, 440, 100, 110, "KONTO BEZ OPŁAT", "var(--g-zielen2)"),
      };
      s += dolBanku[id]();
      return s + rekwizyt();
    },
    punkty: () => { const f = oferta(), o = f.o; return [
      { x: 404, y: 124, w: 192, h: 220, et: "Konto i debet", teczka: { tytul: `Konto firmowe w banku „${b.nazwa}”`, okruszek: "okienko Kasa", zakladki: ["Konto", "Terminal", "Debet"], wstep: f.moje ? "Tu jest konto Twojej firmy." : f.konto ? `Konto Twojej firmy jest w banku „${f.konto}”. Możesz je przenieść tutaj.` : "Firma nie ma jeszcze konta firmowego. Można je założyć tutaj.",
        pola: [["Opłata za konto", `${o?.konto ?? "–"} miesięcznie`], ["Terminal płatniczy", o?.terminal ?? "–", "abonament miesięczny + prowizja od płatności kartą"], ["Zgoda na debet", "nie ▾", `limit ${o?.debet ?? "–"}; za tydzień na minusie: ${o?.debetKoszt ?? "–"} rocznie. Bez zgody: ${o?.bezZgody ?? "–"}.`], [f.moje ? "Bank konta" : "Przenieś konto do tego banku", f.moje ? "ten ✓" : "Przenieś"]], decyzje: ["bank", "debet"], ekran: "bank" } },
      { x: 684, y: 124, w: 192, h: 220, et: "Kredyty", stan: f.moje ? "!" : "", opisStanu: "rata w tym tygodniu", teczka: { tytul: "Kredyty", okruszek: "okienko Kredyty", zakladki: o?.leasing ? ["Weź kredyt", "Twoje kredyty", "Leasing"] : ["Weź kredyt", "Twoje kredyty"], wstep: f.moje ? "" : "<b class=\"uwaga\">! Kredyt weźmiesz tylko w banku, w którym masz konto.</b> Najpierw przenieś konto (okienko Kasa).",
        pola: f.kredyty.concat([["Kwota", "wpisz ▾"], ["Spłata", "wybierz ▾", "rata co tydzień: liczy gra"]]), decyzje: ["kredyty_wez", "kredyty_splac"].concat(o?.leasing ? ["leasing_wez"] : []), ekran: "bank" } },
      { x: 950, y: 144, w: 220, h: 262, et: "Lokaty", gdzie: "gora", teczka: { tytul: "Lokaty", okruszek: "skarbiec", wstep: "Wolna gotówka może pracować. Zerwanie lokaty przed terminem oznacza utratę odsetek.", pola: [["Lokata na 1 tydzień", f.lok[0]], ["Lokata na 4 tygodnie", f.lok[1]], ["Lokata na 13 tygodni", f.lok[2]], ["Kwota nowej lokaty", "wpisz ▾"]], decyzje: ["lokaty_zaloz", "lokaty_zerwij"], ekran: "bank" } },
      { x: 34, y: 50, w: 312, h: 190, et: "Porównaj banki", gdzie: "dol", wejscie: "pierzeja_bankowa.html" },
    ].concat(o?.leasing ? [{ x: 960, y: 414, w: 220, h: 190, et: "Leasing sprzętu", gdzie: "wewn", teczka: { tytul: "Leasing sprzętu", okruszek: "stoisko leasingu", wstep: `Sprzęt kuchenny w ratach. Raty idą w koszty, a po ostatniej wykup za ${o.leasing.wykupProc} ceny.`, pola: [["Wpłata własna", o.leasing.wplataProc], ["Oprocentowanie", o.leasing.procent], ["Okres", o.leasing.okres], ["Sprzęt", "wybierz ▾", "wybór z katalogu Parku handlowego"]], decyzje: ["leasing_wez"], ekran: "bank" } }] : []); },
    osoby: [{ x: 780, stopy: 452, s: 1.05, h: 140, imie: "Doradca", tekst: b.doradca, powitanie: true, strona: "prawo" }],
    plakietki: [{ x: 20, y: 548, html: "Konto firmy: okienko <b>Kasa</b>." }],
  };
}
