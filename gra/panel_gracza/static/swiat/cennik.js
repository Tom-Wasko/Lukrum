// Ceny i oferty na rysunkach wnętrz z danych gry (podróż 05/wnetrza): zamiast liczb przepisanych z makiet sceny czytają
// /api/katalogi (c.kat) i widok drużyny (c.v), które wnetrze.js podaje w R.gra.kat i R.gra.v przed rysowaniem i liczeniem
// punktów. Bez danych (np. scena wczytana, zanim przyszły katalogi) funkcje zwracają „–”, a nie liczby z makiet.
const FMT = new Map();
const fmt = (min, max) => {
  const k = `${min}-${max}`;
  if (!FMT.has(k)) FMT.set(k, new Intl.NumberFormat("pl-PL", { minimumFractionDigits: min, maximumFractionDigits: max, useGrouping: false }));
  return FMT.get(k);
};
/** Liczba z polskim przecinkiem i twardą spacją co trzy cyfry: 3100 → „3 100”, 18.39 → „18,39”. */
export const liczba = (x, min = 0, max = 0) => {
  if (x == null || Number.isNaN(Number(x))) return "–";
  const [c, u] = fmt(min, max).format(x).split(",");
  return c.replace(/\B(?=(\d{3})+(?!\d))/g, " ") + (u ? `,${u}` : "");
};

/** Kwota w złotych bez groszy: „8 000 zł”, „35 zł”. */
export const zl = (x) => (x == null ? "–" : `${liczba(x)} zł`);
/** Kwota w złotych z groszami, gdy są: „5,50 zł”, „690 zł”. */
export const zlGr = (x) => (x == null ? "–" : `${liczba(x, Number.isInteger(x) ? 0 : 2, 2)} zł`);
/** Ułamek jako procent: 0.149 → „14,9%”, 0.0079 → „0,79%”, 0.15 → „15,0%” (min/max – miejsca po przecinku). */
export const proc = (x, min = 1, max = 2) => (x == null ? "–" : `${fmt(min, max).format(x * 100)}%`);
/** Liczba tygodni słownie: „1 tydzień”, „4 tygodnie”, „13 tygodni”. */
export const tygodnie = (n) => `${n} ${n === 1 ? "tydzień" : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? "tygodnie" : "tygodni"}`;
const wartosc = (x) => (x && typeof x === "object" && "wartosc" in x ? x.wartosc : x);

/** Katalogi gry (albo pusty obiekt). */
export const katalogi = (R) => R.gra?.kat || {};
/** Widok drużyny (albo pusty obiekt). */
export const widok = (R) => R.gra?.v || {};

// ---- banki (dane/mapa/banki.yaml) ----

/** Bank z `dane/mapa/banki.yaml` po nazwie, z gotowymi napisami do tablic i okienek; null, gdy brak danych. */
export function bank(R, nazwa) {
  const d = katalogi(R).mapa?.banki, b = d?.banki?.find((x) => x.nazwa === nazwa);
  if (!b) return null;
  const kredyt = (produkt) => { const k = (b.kredyty || []).find((x) => x.produkt === produkt); return k ? { ...k, procent: proc(k.oprocentowanie) } : null; };
  const lokata = (n) => b.lokaty?.[n] ?? b.lokaty?.[String(n)];
  return {
    nazwa: b.nazwa, kredyt, lokata,
    konto: zl(b.konto),
    terminal: `${zl(b.terminal?.abonament)} + ${proc(b.terminal?.prowizja)}`,
    prowizja: proc(b.terminal?.prowizja),
    abonament: zl(b.terminal?.abonament),
    debet: zl(b.debet?.limit),
    debetKoszt: `${zl(b.debet?.oplata)} + ${proc(b.debet?.oprocentowanie, 0, 1)}`,
    bezZgody: `opłata ${zl(d.oplata_debet_bez_zgody)} i ${proc(d.stopa_karna, 0, 1)}`,
    lokaty: Object.keys(b.lokaty || {}).map(Number).sort((a, c) => a - c).map((n) => [n, proc(lokata(n))]),
    najlepszaLokata: Object.values(b.lokaty || {}).reduce((m, x) => Math.max(m, x), 0),
    kredyty: (b.kredyty || []).map((k) => ({ ...k, procent: proc(k.oprocentowanie) })),
    leasing: b.leasing ? { ...b.leasing, procent: proc(b.leasing.oprocentowanie), wplataProc: proc(b.leasing.wplata, 0, 1),
      wykupProc: proc(b.leasing.wykup, 0, 1), okres: [b.leasing.rund.slice(0, -1).join(", "), tygodnie(b.leasing.rund.at(-1))].filter(Boolean).join(" albo ") } : null,
  };
}

/** Bank konta firmowego drużyny (stan gry) albo null. */
export const bankFirmy = (R) => widok(R).stan?.bank || null;

// ---- biura rachunkowe (dane/mapa/biura.yaml) ----

/** Biuro po id (z napisami do cennika, kadr i ryzyka) albo null. */
export function biuro(R, id) {
  const b = katalogi(R).mapa?.biura?.biura?.find((x) => x.id === id);
  if (!b) return null;
  const pak = (p) => b.pakiety?.[p];
  const doplaty = ["S", "M", "L"].map((p) => pak(p)?.doplata).filter((x) => x != null);
  const cennik = ["S", "M", "L"].map((p) => [`${p} · ${b.bez_limitu ? "BEZ LIMITU" : `${pak(p)?.dokumenty} DOK.`}`, zl(pak(p)?.cena).toUpperCase()]);
  cennik.push(b.bez_limitu ? ["DOPŁATY", "ŻADNYCH"] : b.zamkniete_w_swieta ? ["W ŚWIĘTA", "ZAMKNIĘTE"]
    : b.zmiana_pakietu_po ? ["ZMIANA PAKIETU", `${b.zmiana_pakietu_po} TYG.`] : ["DOPŁATA ZA DOK.", `OD ${liczba(Math.min(...doplaty), 2, 2)}`]);
  const k = b.kadry || {};
  const pomylki = b.ryzyko_bledu ? `pomyłka w ${Math.round(b.ryzyko_bledu * 100)} tygodniach na 100` : "nie myli się";
  return {
    id: b.id, nazwa: b.nazwa, cennik, oc: !!b.oc,
    kadry: `${k.w_cenie ? `do ${k.w_cenie} osób w cenie, potem ` : ""}${zlGr(k.etat)} za etat`,
    ryzyko: `${pomylki}; ${b.oc ? "ubezpieczenie OC" : "bez OC, mandat płaci firma"}`,
    pomylki, pakiet: (p) => ({ cena: zl(pak(p)?.cena), dokumenty: pak(p)?.dokumenty, doplata: zlGr(pak(p)?.doplata) }),
    wiersz: b.bez_limitu ? "bez limitu dokumentów, żadnych dopłat" : `${b.zamkniete_w_swieta ? "w tygodniu ze świętem zamknięte, " : ""}${b.zmiana_pakietu_po ? `zmiana pakietu trwa ${tygodnie(b.zmiana_pakietu_po)}, ` : ""}dopłata ${zlGr(Math.min(...doplaty))} za dokument ponad limit`,
    pod: `pakiet S ${zl(pak("S")?.cena)}${b.oc ? " · OC" : ""}`,
    mandat: zl(katalogi(R).mapa?.biura?.kara_bledu_biura),
    dokumenty: pak(pakietDomyslny(R))?.dokumenty,
  };
}
const pakietDomyslny = (R) => katalogi(R).mapa?.biura?.pakiet_domyslny || "M";
/** Id biura firmy (stan gry) albo null. */
export const biuroFirmy = (R) => widok(R).stan?.biuro || null;
/** Czy `id` to biuro firmy. */
export const mojeBiuro = (R, id) => { const m = biuroFirmy(R); return !!id && !!m && (m === id || m === biuro(R, id)?.nazwa); };

// ---- pożyczka u Harpagona (dane/mapa/harpagon.yaml) ----

/** Warunki pożyczki od ręki, gotowe napisy; null, gdy brak danych. */
export function harpagon(R) {
  const h = katalogi(R).mapa?.harpagon;
  if (!h) return null;
  return {
    min: zl(h.min_kwota), maks: zl(h.maks_kwota), zakres: `od ${zl(h.min_kwota)} do ${zl(h.maks_kwota)}`,
    procent: proc(h.oprocentowanie_rundy, 0, 1), karne: proc(h.odsetki_karne_rundy, 0, 1), termin: tygodnie(h.termin_rund),
    // dług po terminie od kwoty k: odsetki co tydzień od całego długu (składane)
    oddac: (k) => zl(Math.round(k * (1 + h.oprocentowanie_rundy) ** h.termin_rund)),
  };
}

// ---- oferty z katalog.yaml (udogodnienia, wyposażenie) i dekor ----

/** Pozycja katalogu (rodzaj: udogodnienia | wyposazenie) po początku nazwy; null, gdy brak. */
export function pozycja(R, rodzaj, poczatek) {
  const p = katalogi(R).oferty?.[rodzaj]?.pozycje?.find((x) => x.nazwa.toLowerCase().startsWith(poczatek.toLowerCase()));
  return p ? { nazwa: p.nazwa, cena: p.cena, utrzymanie: p.utrzymanie, napis: zl(p.cena), liczba: liczba(p.cena) } : null;
}
/** Wiersz teczki dla pozycji katalogu: [nazwa, cena, „utrzymanie … miesięcznie”]; bez danych „–”. */
export function pole(R, rodzaj, poczatek) {
  const p = pozycja(R, rodzaj, poczatek);
  if (!p) return [poczatek, "–"];
  return p.utrzymanie > 0 ? [p.nazwa, p.napis, `utrzymanie ${zl(p.utrzymanie)} miesięcznie`] : [p.nazwa, p.napis];
}
/** Napis na cenówkę: „OGRÓDEK 6 000” (skrót z makiety + cena z katalogu); bez danych sam skrót z „–”. */
export const cenowkaPozycji = (R, rodzaj, poczatek, skrot) => `${skrot} ${pozycja(R, rodzaj, poczatek)?.liczba ?? "–"}`;
/** Cena grupy dekoru (sciany | szyld | dodatki | meble) albo null. */
export const dekorGrupa = (R, grupa) => {
  const g = katalogi(R).mapa?.dekor?.grupy?.[grupa];
  return g ? { nazwa: g.nazwa, cena: wartosc(g.cena), napis: zl(wartosc(g.cena)) } : null;
};

// ---- dostawcy (ceny i gazetka rundy z widoku drużyny: v.ceny_dostawcow, v.gazetki) ----

/** Oferta rundy; w rundzie 1 (bez zakupów) cennik startowy z v.cennik_startowy. */
const oferta = (R) => {
  const v = widok(R), s = v.cennik_startowy;
  return s ? { ceny: s.ceny, gazetki: s.gazetki, info: s.info } : { ceny: v.ceny_dostawcow, gazetki: v.gazetki, info: v.dostawcy_info };
};
/** Cena opakowania składnika u dostawcy (jakość 1–3) albo null (dostawca bez oferty). */
export const cenaDostawcy = (R, dostawca, zasob, jakosc = 2) => oferta(R).ceny?.[dostawca]?.[zasob]?.[jakosc] ?? null;
/** Cena z groszami do napisu na cenówce („42,32”) albo „–”. */
export const cenaNapis = (x) => (x == null ? "–" : liczba(x, 2, 2));
/** Najniższa cena (wszystkie jakości) wśród składników u dostawcy albo null. */
export function najnizszaCena(R, dostawca, zasoby) {
  const w = zasoby.flatMap((z) => Object.values(oferta(R).ceny?.[dostawca]?.[z] || {}));
  return w.length ? Math.min(...w) : null;
}
/** Gazetka dostawcy: [[składnik, rabat 0–1], …] od największego rabatu. */
export const gazetkaDostawcy = (R, dostawca) => Object.entries(oferta(R).gazetki?.[dostawca] || {}).sort((a, b) => b[1] - a[1]);
/** Rabat jako napis z minusem: 0.25 → „−25%”; bez rabatu „–”. */
export const rabatNapis = (r) => (r == null ? "–" : `−${Math.round(r * 100)}%`);

// ---- ubezpieczenia (widok drużyny: v.ubezpieczenia, z dane/zdarzenia/losowe.yaml) ----

/** Polisa (lokal | sprzet | oc) z oferty ubezpieczyciela: pokrycie, franszyza, składka za tydzień; null, gdy brak oferty. */
export function polisa(R, rodzaj) {
  const p = widok(R).ubezpieczenia?.oferta?.find((x) => x.rodzaj === rodzaj);
  return p ? { nazwa: p.nazwa, pokrycie: proc(p.pokrycie, 0, 0), franszyza: zl(p.franszyza), skladka: zlGr(p.skladka),
    opis: `składka ${zlGr(p.skladka)} za tydzień · pokrywa ${proc(p.pokrycie, 0, 0)} ponad ${zl(p.franszyza)}` } : null;
}
/** Polisy firmy: { posiadane: [[rodzaj, od rundy]…], wyplaty: napis } albo null. */
export function polisyFirmy(R) {
  const u = widok(R).ubezpieczenia;
  return u ? { posiadane: Object.entries(u.posiadane || {}), wyplaty: zlGr(u.odszkodowania_razem) } : null;
}

// ---- podatki firmy (widok drużyny: v.podatki, rozliczenie z silnika) ----

/** Stan rozliczeń podatkowych firmy jako napisy (nadwyżka VAT, zapłacone, dochód) albo null. */
export function podatkiFirmy(R) {
  const s = widok(R).podatki?.stan;
  return s ? { nadwyzkaVat: zlGr(s.vat_nadwyzka), zaplacone: zlGr(s.zaplacone), dochod: zlGr(s.dochod), zaliczki: zlGr(s.zaliczki) } : null;
}

// ---- sprzęt (kat.sprzet z dane/sprzet.yaml: ceny i utrzymanie wg jakości 1–3) ----

/** Ceny sprzętu dla ★ / ★★ / ★★★ jako „a / b / c zł”; „–”, gdy brak danych. */
export function cenySprzetu(R, nazwa) {
  const c = katalogi(R).sprzet?.[nazwa]?.ceny;
  return c ? `${[1, 2, 3].map((q) => liczba(c[q])).join(" / ")} zł` : "–";
}
/** Miesięczny koszt utrzymania (serwis) sprzętu dla danej jakości albo „–”. */
export function serwisSprzetu(R, nazwa, q) {
  const u = katalogi(R).sprzet?.[nazwa]?.utrzymanie?.[q];
  return u == null ? "–" : zl(u);
}
/** Cena sprzętu (liczba) dla jakości 1–3 albo null. */
export const cenaSprzetu = (R, nazwa, q) => katalogi(R).sprzet?.[nazwa]?.ceny?.[q] ?? null;
/** Gotówka firmy z widoku drużyny (napis) albo „–”. */
export const gotowkaFirmy = (R) => zlGr(widok(R).dashboard?.saldo);
/** Serwis dla ★ / ★★ / ★★★ jako „a / b / c zł”. */
export function serwisySprzetu(R, nazwa) {
  const u = katalogi(R).sprzet?.[nazwa]?.utrzymanie;
  return u ? `${[1, 2, 3].map((q) => liczba(u[q])).join(" / ")} zł` : "–";
}

// ---- zasady dostawców (v.dostawcy_info z dane/dostawcy.yaml) ----

/** Zasady dowozu dostawcy: koszt dowozu, próg darmowego, minimalne zamówienie (napisy; „–”, gdy brak danych). */
export function zasadyDostawcy(R, dostawca) {
  const i = oferta(R).info?.[dostawca];
  if (!i) return { dowoz: "–", darmowa: "–", minimum: "–" };
  return { dowoz: i.koszt_dostawy ? zl(i.koszt_dostawy) : "bez opłaty", darmowa: i.darmowa_od ? zl(i.darmowa_od) : "–",
    minimum: i.minimalne_zamowienie ? zl(i.minimalne_zamowienie) : "–" };
}

// ---- sanepid i podatki (kat.sanepid, kat.podatki z danych urzędu i podatków) ----

/** Poziomy higieny: [{ id, nazwa, koszt (napis za lokal za tydzień), mandat (dodatek do mandatu albo null), odbior }]. */
export const poziomyHigieny = (R) => (katalogi(R).sanepid?.poziomy || []).map((p) => ({ id: p.id, nazwa: p.nazwa,
  krotko: zlGr(p.koszt_rundy || 0), koszt: p.koszt_rundy ? `${zlGr(p.koszt_rundy)} za lokal na tydzień` : "bez kosztu", mandat: p.mandat ? zl(p.mandat) : null, odbior: p.odbior }));
/** Widełki mandatu sanepidu („300–3 000 zł”) albo „–”. */
export function widelkiMandatu(R) {
  const s = katalogi(R).sanepid;
  return s?.mandat_min != null && s.mandat_max != null ? `${liczba(s.mandat_min)}–${zl(s.mandat_max)}` : "–";
}
const stawka = (x) => (x == null ? "–" : proc(x, 0, 1));
/** Stawka domyślna i wyjątki zgrupowane po stawce: „8% (napój: 23%)”. */
function stawkiZWyjatkami(domyslna, inne, nazwy) {
  if (domyslna == null) return "–";
  const grupy = {};
  for (const [k, x] of Object.entries(inne || {})) if (x !== domyslna) (grupy[x] ||= []).push(nazwy(k));
  const reszta = Object.entries(grupy).map(([x, kto]) => `${kto.join(", ")}: ${stawka(+x)}`);
  return reszta.length ? `${stawka(domyslna)} (${reszta.join("; ")})` : stawka(domyslna);
}
/** Stawki podatków jako napisy: VAT sprzedaży i zakupu składników, PIT liniowy, zdrowotna („–”, gdy brak danych). */
export function stawkiPodatkow(R) {
  const p = katalogi(R).podatki;
  return {
    vatSprzedazy: stawkiZWyjatkami(p?.vat_sprzedazy, p?.vat_uslug, (u) => (katalogi(R).uslugi?.[u]?.nazwa || u).toLowerCase()),
    vatZakupow: stawkiZWyjatkami(p?.vat_zasobow, p?.vat_zasobow_inne, (z) => z.toLowerCase()),
    pit: stawka(p?.pit_liniowy), zdrowotna: stawka(p?.zdrowotna),
  };
}

// ---- bazar: handel między drużynami (v.handel, silnik/rynek/handel.py) ----

/** Cudze ogłoszenia z bieżącą ceną (prowadząca oferta albo wywoławcza) i stanem licytacji. */
export function ogloszeniaBazaru(R) {
  return (widok(R).handel?.ogloszenia || []).filter((o) => !o.moje).map((o) => {
    const przebita = o.moja_oferta != null && !o.ja_prowadze;
    return { kto: o.od_nazwa, co: o.co, cena: o.cena != null ? zlGr(o.cena) : `od ${zlGr(o.cena_min)}`, przebita,
      stan: przebita ? "! oferta przebita" : o.ja_prowadze ? "▲ prowadzicie" : o.prowadzi_nazwa ? `prowadzi ${o.prowadzi_nazwa}` : "bez ofert" };
  });
}
/** Zasady bazaru z widoku (limity z dane/zdarzenia/handel.yaml) jako napisy; „–”, gdy gra nie ma handlu. */
export function zasadyBazaru(R) {
  const h = widok(R).handel, l = h?.limity;
  const p = (x) => (x == null ? "–" : proc(x, 0, 1));
  return { rusza: h && !h.otwarty ? h.od_rundy : null, ogloszen: l ? String(l.maks_ogloszen) : "–",
    wywolawcza: l ? `${p(l.cena_min)}–${p(l.cena_maks)} wartości` : "–", skok: l ? p(l.krok_przebicia) : "–" };
}
/** Ostatnie transakcje drużyny (v.handel.historia), najnowsze pierwsze. */
export const transakcjeBazaru = (R) => (widok(R).handel?.historia || []).slice(0, 4).map((t) => ({ tydzien: t.runda, co: t.co,
  opis: `${t.strona === "zakup" ? "kupno" : "sprzedaż"} za ${zlGr(t.cena)}` }));

// ---- redakcja: ranking i wyniki tygodnia (v.ranking, v.karta_skumulowana, v.wyniki, v.historia) ----

/** Tabela ligowa po ostatnim przeliczonym tygodniu: do `ile` miejsc, drużyna gracza zawsze w tabeli. */
export function liga(R, ile = 5) {
  const v = widok(R), rundy = v.ranking?.rundy || [], ost = rundy[rundy.length - 1];
  const teraz = v.ranking?.miejsca?.[ost] || {}, przed = v.ranking?.miejsca?.[rundy[rundy.length - 2]] || {};
  const wszystkie = Object.keys(teraz).sort((a, b) => teraz[a] - teraz[b]).map((f) => ({
    miejsce: teraz[f], nazwa: v.marki?.[f]?.nazwa || f, wasza: f === v.firma,
    punkty: v.karta_skumulowana?.[f] ? `${liczba(v.karta_skumulowana[f].punkty)} pkt` : "–",
    znak: przed[f] == null ? "" : teraz[f] < przed[f] ? "▲" : teraz[f] > przed[f] ? "▼" : "=" }));
  const gora = wszystkie.slice(0, ile), moja = wszystkie.find((w) => w.wasza);
  if (moja && !gora.includes(moja)) gora[gora.length - 1] = moja;
  return gora;
}
/** Świeży numer gazety: liczby ostatniego tygodnia. Wynik ukryty (samodzielna księgowość) albo brak danych → „–”. */
export function gazeta(R) {
  const v = widok(R), w = v.wyniki, h = v.historia || [];
  const sprzedaz = Object.values(w?.sprzedaz || {});
  const dochod = w?.kpir?.dochod_netto, przed = h.find((x) => x.runda === v.runda - 2)?.dochod_netto;
  return { tydzien: w ? v.runda - 1 : null,
    klienci: sprzedaz.length ? liczba(sprzedaz.reduce((a, x) => a + (x.sprzedaz || 0), 0)) : "–",
    przychod: zl(w?.kpir?.przychody), dochod: zl(dochod),
    znak: dochod == null || przed == null ? "" : dochod > przed ? "▲" : dochod < przed ? "▼" : "=",
    punkty: w?.karta ? liczba(w.karta.punkty) : "–",
    dzialy: Object.values(w?.karta?.dzialy || {}).map((d) => ({ nazwa: d.nazwa, punkty: d.punkty })) };
}
