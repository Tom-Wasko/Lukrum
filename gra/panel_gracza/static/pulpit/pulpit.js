// Powłoka pulpitu (seria pulpit, krok 1; decyzje 18.11.2026): mapa na cały ekran i trzy elementy przy krawędziach.
// Krok 2: „Tydzień N” na środku u góry, szuflada „Wydarzenia”, ikona „Warstwy” (czynsze, popyt…), rząd ikon kategorii (6 grup) wzdłuż górnej krawędzi, zeszyt w prawym dolnym rogu na trzy stany (zeszyt.js), karta miejsca (karta.js).
//  - lewy górny róg: ⚙ (ustawienia z motyw.js) nad pionowym paskiem LUKRUM z ikonami: List z decyzjami, konto, Jak grać,
//    zakupy (tylko do odczytu: co zamówiono i kupiono w tym tygodniu); pod paskiem „Tydzień N” (tylko informacja);
//  - dół: portfel (plik banknotów) – najechanie pokazuje gotówkę i debet, kliknięcie otwiera okno finansów; obok niego
//    ikona radia, która wysuwa retro odbiornik (radio.js);
//  - prawa krawędź: zeszyt wujka – wystaje z brzegu z następnym krokiem, najechanie wysuwa listę, kliknięcie otwiera zeszyt.
// Stary układ (nagłówek, menu, stopka) jest do obejrzenia pod adresem ?uklad=stary i na wąskim ekranie (telefon – później).
// Kolory tylko ze zmiennych motywy/zmienne.css; wygląd: pulpit.css.
import { esc, kafelkiLiczb, nazwaUslugi, okno, otwarteOkno, toast, zamknijOkno, zl } from "../zakladki/wspolne.js";
import { ikona } from "../zakladki/ikony.js";
import { stylEkranu } from "./karty-style.js";
import ZAKLADKI from "../zakladki/index.js";
import { oznaczCel, zadanieZeszytu } from "../zakladki/wujek.js";
import { nazwaStrefy } from "../zakladki/lokale.js";
import { idzDoStrony, krokZeszytu, odswiezZeszyt, otworzZeszyt, rysujMalyZeszyt, zamknijZeszyt, zeszytOtwarty } from "./zeszyt.js";
import { dokadWroc, mozeWrocic, pokazNaMapie, wejdzDoKroku, wroc, zapamietajWidok } from "./nawigacja.js";
const ZNAK_JASNY = new URL("../logo/lukrum-znak-jasny.svg", import.meta.url).href;
const ZNAK_CIEMNY = new URL("../logo/lukrum-znak-ciemny.svg", import.meta.url).href;
import { ustawienia as dzwUstawienia, ustawMG, wczytajDane, zmien as dzwZmien } from "./dzwiek.js";
import { AKCJE_RADIA, przelaczRadio, radioOtwarte, zamknijRadio } from "./radio.js";

// klasę ustawia skrypt na początku <body> (gra.html), żeby układ nie migał
export const PULPIT = document.body.classList.contains("pulpit");

const T_WYSLIJ = "List z decyzjami", T_FINANSE = "Finanse", T_KONTO = "Konto", T_ZAKUPY = "Zakupy tygodnia";
const IKONY_PASKA = [   // klucz, ikona, napis (osobny przycisk „List z decyzjami” leży na dole paska: LIST_PASKA)
  ["konto", "osoba", "Konto"], ["jak", "ksiazka", "Jak grać"], ["koszyk", "sprzedaz", "Zakupy"],
  ["wydarzenia", "ogloszenia", "Wydarzenia"], ["mapa", "mapa", "Mapa miasta"]];   // radio: ikona obok portfela (pp-radio-ik), nie na pasku
let filtr = null;   // wybrana kategoria miejsc na mapie (filtr w prawym górnym rogu) albo null

let zamontowany = false, oknoRunda = null, ostatniC = null;
const el = (id) => document.getElementById(id);

// --- budowa elementów (raz) ------------------------------------------------------------------------------------------
function nota(x, y, obrot) {   // jeden banknot pliku: tło, obwódka, medalion i cyfry w kolorach palety (--g-*)
  return `<g transform="translate(${x} ${y}) rotate(${obrot} 75 36)">
    <rect width="150" height="72" rx="5" style="fill:color-mix(in srgb, var(--g-zielen) 30%, var(--g-biel));stroke:var(--g-czern)" stroke-width="2.5"/>
    <rect x="6" y="6" width="138" height="60" rx="3" fill="none" style="stroke:var(--g-zielen2)" stroke-width="1.5"/>
    <circle cx="75" cy="36" r="19" style="fill:color-mix(in srgb, var(--g-zielen) 18%, var(--g-biel));stroke:var(--g-zielen2)" stroke-width="2"/>
    <text x="75" y="43" text-anchor="middle" font-size="19" style="fill:var(--g-zielen2);font-family:var(--font-gruby)">100</text>
    <path d="M14 18c10-8 18 8 28 0M14 54c10-8 18 8 28 0M108 18c10-8 18 8 28 0M108 54c10-8 18 8 28 0" fill="none" style="stroke:var(--g-zielen2)" stroke-width="1.2"/></g>`;
}
const SVG_PLIK = `<svg class="pp-plik" viewBox="0 0 240 150" aria-hidden="true" focusable="false">
  ${nota(34, 30, -11)}${nota(46, 22, -4)}${nota(58, 18, 4)}${nota(72, 26, 10)}
  <rect x="104" y="14" width="46" height="120" rx="3" transform="rotate(-1 127 74)" style="fill:var(--akcent);stroke:var(--g-czern)" stroke-width="2.5"/>
  <path d="M112 44h30M112 60h30M112 76h30" style="stroke:var(--papier)" stroke-width="3" stroke-linecap="round"/></svg>`;

// Radio „Fala Koziołka” na dole ekranu: lampowy odbiornik PRL w drewnianej skrzynce (maskownica z materiału, skala UKF,
// dwie gałki), narysowany w tym samym stylu co plik banknotów; wystaje z dolnej krawędzi i wysuwa się po najechaniu
const SVG_RADIO = `<svg class="pp-radio-svg" viewBox="0 0 160 118" aria-hidden="true" focusable="false">
  <path d="M58 22L40 2M98 22l22-16" fill="none" style="stroke:var(--g-czern)" stroke-width="3" stroke-linecap="round"/>
  <rect x="6" y="20" width="148" height="96" rx="14" style="fill:var(--g-drewno);stroke:var(--g-czern)" stroke-width="2.5"/>
  <rect x="12" y="26" width="136" height="84" rx="10" fill="none" style="stroke:var(--g-drewno2)" stroke-width="2"/>
  <rect x="18" y="32" width="66" height="70" rx="6" style="fill:color-mix(in srgb, var(--g-drewno2) 55%, var(--g-biel));stroke:var(--g-czern)" stroke-width="2"/>
  <path d="M22 44h58M22 54h58M22 64h58M22 74h58M22 84h58M22 94h58" style="stroke:var(--g-drewno)" stroke-width="2.2" opacity=".55"/>
  <path d="M30 34v66M44 34v66M58 34v66M72 34v66" style="stroke:var(--g-drewno)" stroke-width="1.2" opacity=".35"/>
  <rect x="92" y="34" width="52" height="26" rx="3" style="fill:var(--g-biel);stroke:var(--g-czern)" stroke-width="2"/>
  <path d="M97 44v-5M104 44v-3M111 44v-5M118 44v-3M125 44v-5M132 44v-3M139 44v-5" style="stroke:var(--g-czern)" stroke-width="1.3"/>
  <text x="118" y="56" text-anchor="middle" font-size="8.5" style="fill:var(--g-czern);font-family:var(--font-gruby)">UKF</text>
  <path d="M121 36v22" style="stroke:var(--akcent)" stroke-width="2.4"/>
  <circle cx="104" cy="84" r="11" style="fill:var(--g-czern);stroke:var(--g-drewno2)" stroke-width="2"/>
  <circle cx="134" cy="84" r="11" style="fill:var(--g-czern);stroke:var(--g-drewno2)" stroke-width="2"/>
  <path d="M104 75v7M134 75v7" style="stroke:var(--g-biel)" stroke-width="2" stroke-linecap="round"/>
  <circle class="pp-radio-lampka" cx="119" cy="101" r="3" style="fill:var(--g-drewno2);stroke:var(--g-czern)" stroke-width="1"/></svg>`;

// „List z decyzjami” na dole paska: duży list w kopercie (z listem wystającym w rogu); po wysłaniu dostaje stempel (CSS: .pp-list.wyslana)
const LIST_PASKA = `<svg class="pp-list-svg" viewBox="0 0 64 48" aria-hidden="true" focusable="false">
  <g class="pp-list-kartka"><path d="M30 20 L40 3 L58 9 L50 26z" style="fill:var(--papier);stroke:var(--tusz)" stroke-width="2" stroke-linejoin="round"/>
    <path d="M38 9l14 4.600M36 14l14 4.600" fill="none" style="stroke:var(--tusz)" stroke-width="1.400" opacity=".55"/></g>
  <rect x="4" y="16" width="52" height="29" rx="3" style="fill:var(--papier);stroke:var(--tusz)" stroke-width="2.500"/>
  <path d="M5 18l25 17l25-17" fill="none" style="stroke:var(--tusz)" stroke-width="2.500" stroke-linejoin="round"/>
  <path d="M5 44l17-14M55 44L38 30" fill="none" style="stroke:var(--tusz)" stroke-width="1.600" opacity=".6"/>
  <rect x="42" y="22" width="9" height="11" rx="1" style="fill:var(--akcent);stroke:var(--tusz)" stroke-width="1.400"/></svg>`;

function montuj() {
  if (zamontowany) return;
  zamontowany = true;
  stosujRozmiar(odczytajRozmiar());
  const listHtml = `<button type="button" class="pp-ik pp-list" id="pp-wyslij" data-akcja="pp-wyslij" aria-label="${T_WYSLIJ}" title="${T_WYSLIJ}">${LIST_PASKA}<span>${T_WYSLIJ}</span>
    <i class="pp-znak" aria-hidden="true" hidden></i><b class="pp-list-stempel" aria-hidden="true">NADANO</b></button>`;
  const ikonyHtml = IKONY_PASKA.map(([k, ik, napis]) => k === "jak"
    ? `<a class="pp-ik" id="pp-jak" href="/jak-grac" target="_blank" rel="noopener" aria-label="${napis} (nowa karta)" title="${napis}">${ikona(ik, 22)}<span>${napis}</span></a>`
    : `<button type="button" class="pp-ik" id="pp-${k}" data-akcja="pp-${k}" aria-label="${napis}" title="${napis}"${k === "mapa" ? " hidden" : ""}>${ikona(ik, 22)}<span>${napis}</span><i class="pp-znak" aria-hidden="true" hidden></i></button>`).join("");
  const rys = document.createElement("div");
  rys.id = "pulpit";
  rys.className = "pp";
  rys.innerHTML = `<div class="pp-lewy"><div id="pp-ust" class="pp-ust"></div>
      <nav class="pp-pasek" aria-label="Pasek LUKRUM"><div class="pp-szyld" role="img" aria-label="LUKRUM"><img class="lg-na-jasnym" src="${ZNAK_JASNY}" alt=""><img class="lg-na-ciemnym" src="${ZNAK_CIEMNY}" alt=""></div>${ikonyHtml}${listHtml}</nav>
      <div class="pp-druzyna" id="pp-druzyna"></div></div>
    <button type="button" class="pp-wroc" id="pp-wroc" data-akcja="pp-wroc" hidden>← Wróć <small>(Esc)</small></button>
    <div class="pp-tydzien" id="pp-tydzien" role="status"></div>
    <nav class="pp-filtr" id="pp-filtr" aria-label="Filtr kategorii miejsc na mapie" hidden></nav>
    <aside class="pp-szuflada" id="pp-szuflada" aria-label="Wydarzenia tygodnia" hidden></aside>
    <aside class="odb" id="pp-radio-panel" aria-label="Radio „Fala Koziołka”" hidden></aside>
    <button type="button" class="pp-radio-ik" id="pp-radio" data-akcja="pp-radio" aria-label="Radio" title="Radio" aria-expanded="false" aria-controls="pp-radio-panel">${SVG_RADIO}<i class="pp-znak" aria-hidden="true" hidden></i></button>
    <button type="button" class="pp-portfel" id="pp-portfel" data-akcja="pp-portfel">${SVG_PLIK}<span class="pp-kwoty" id="pp-kwoty"></span></button>
    <button type="button" class="pp-zeszyt" id="pp-zeszyt" data-akcja="pp-zeszyt"></button>`;
  document.body.appendChild(rys);
  przeniesUstawienia();
  document.addEventListener("lukrum:wyglad", odswiezUstawienia);
  // Esc: najpierw chowa to, co wysunięte (WCAG 1.4.13), a na ekranie poza mapą – wraca do poprzedniego widoku
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (podreczneOtwarte()) { zamknijPodreczne(); return; }
    if (rys.matches(":hover") || rys.contains(document.activeElement)) {
      rys.classList.add("pp-schowane");
      if (rys.contains(document.activeElement)) document.activeElement.blur();
      return;
    }
    const lista = document.getElementById("ustawienia-lista");
    if ((lista && !lista.hidden) || document.querySelector(".zaslona, #pk, #pz.otwarty") || e.target.closest?.("input, textarea, select")) return;
    if (ostatniC && mozeWrocic(ostatniC)) { e.preventDefault(); wroc(ostatniC); }
  });
  rys.addEventListener("pointerleave", () => rys.classList.remove("pp-schowane"));
  document.addEventListener("click", (e) => {   // klik poza szufladą i kategoriami je zamyka
    if (!e.target.closest("#pp-szuflada, #pp-wydarzenia, #pp-radio-panel, #pp-radio, .ustawienia-lista")) zamknijPodreczne();
  });
}

// --- ustawienia (⚙): sekcje zamiast długiej listy. Menu ⚙ buduje motyw.js (do nagłówka), a pulpit przenosi je w lewy górny róg
// i składa od nowa: Wygląd (kolory, tryb, rozmiar pisma), Mapa (warstwy), Dźwięk (radio: radio.js), Konto, Gra.
const PALETY = [["bar", "Bar mleczny"], ["pewex", "Pewex"], ["wysoka", "Wysoki kontrast"]];
const TRYBY = [["jasny", "Jasny"], ["ciemny", "Ciemny"]];
const ROZMIARY = [["normalny", "Normalny"], ["duzy", "Duży"], ["najwiekszy", "Największy"]];
const WARSTWY = [["", "Strefy"], ["czynsze", "Czynsze"], ["popyt", "Popyt"], ["konkurencja", "Konkurencja"]];
const KLUCZ_ROZMIARU = "lukrum-rozmiar";
function odczytajRozmiar() {
  try { const r = localStorage.getItem(KLUCZ_ROZMIARU); return ROZMIARY.some(([k]) => k === r) ? r : "normalny"; } catch { return "normalny"; }
}
function stosujRozmiar(r) {
  if (r === "normalny") document.documentElement.removeAttribute("data-rozmiar"); else document.documentElement.setAttribute("data-rozmiar", r);
  try { localStorage.setItem(KLUCZ_ROZMIARU, r); } catch { /* bez zapisu */ }
}
const ustMapy = () => { try { return JSON.parse(localStorage.getItem("lukrum-mapa") || "{}"); } catch { return {}; } };
const seg = (nazwa, lista, atrybut, akcja = "pp-wyglad") => `<div class="pp-seg" role="group" aria-label="${nazwa}">${lista.map(([k, n]) =>
  `<button type="button" class="pp-opcja" data-akcja="${akcja}" data-${atrybut}="${k}" aria-pressed="false">${n}</button>`).join("")}</div>`;

function budujUstawienia(ust) {
  const lista = ust.querySelector(".ustawienia-lista");
  if (!lista || lista.dataset.pp) return;
  lista.dataset.pp = "1";
  const wez = (sel) => lista.querySelector(sel);
  const konto = [wez(".uzytkownik"), wez('a[href="/"]'), wez('a[href="/mg/"]'), wez('a[href="/admin/"]'), wez(".wyloguj")].filter(Boolean);
  const funkcje = document.getElementById("ustawienia-funkcje"), stopka = document.querySelector(".stopka");
  lista.innerHTML = `<section class="pp-us"><h3>Wygląd</h3><p class="pp-et">Kolory</p>${seg("Paleta kolorów", PALETY, "paleta")}
      <p class="pp-et">Tryb</p>${seg("Tryb jasny albo ciemny", TRYBY, "tryb")}<p class="pp-et">Rozmiar pisma</p>${seg("Rozmiar pisma", ROZMIARY, "rozmiar")}</section>
    <section class="pp-us"><h3>Mapa</h3><p class="pp-et">Warstwa mapy</p>${seg("Warstwa mapy", WARSTWY, "w", "mapa-warstwa")}
      <button type="button" class="pp-opcja pp-opinie" data-akcja="mapa-opinie" aria-pressed="false">★ Oceny klientów przy lokalach</button></section>
    <section class="pp-us" id="pp-sek-dzwiek"><h3>Dźwięk</h3>
      <p class="pp-nota pp-dz-mg" id="pp-dz-mg" role="status" hidden>Dźwięk wyciszony przez prowadzącego.</p>
      ${["krotkie|Krótkie dźwięki (dzwonek, kasa, stempel)", "tlo|Odgłosy miejsc (gwar, ulica, biuro)"].map((x) => { const [k, n] = x.split("|");
        return `<div class="pp-dz-rzad"><button type="button" class="pp-opcja" data-dz-wl="${k}" aria-pressed="false">${n}</button>
        <label class="pp-dz-glos">Głośność <input type="range" min="0" max="100" step="5" data-dz-glos="${k}" aria-label="Głośność: ${n.split(" (")[0]}"><output></output></label></div>`; }).join("")}
      <button type="button" class="pp-opcja" data-dz-wszystko aria-pressed="false">Wycisz wszystko</button>
      <button type="button" class="pp-opcja" data-akcja="pp-radio-ust">Radio „Fala Koziołka”: otwórz odbiornik</button>
      <p class="pp-nota">Muzyka z epoki, „Lalka” Prusa i szum eteru. Tylko dla nastroju, bez wpływu na grę. <a href="/nagrania-w-radiu" target="_blank" rel="noopener">Nagrania w radiu</a></p></section>
    <section class="pp-us" id="pp-sek-konto"><h3>Konto</h3></section>
    <section class="pp-us" id="pp-sek-gra" hidden><h3>Gra</h3></section>
    <section class="pp-us"><h3>O grze</h3><p class="pp-nota"><a href="/zrodla" target="_blank" rel="noopener">Nawiązania i źródła (nowa karta)</a></p></section>
    ${stopka ? `<p class="pp-nota pp-o-grze">${esc(stopka.textContent.trim())}</p>` : ""}`;
  budujDzwiek(lista);
  const sk = lista.querySelector("#pp-sek-konto");
  for (const n of konto) sk.appendChild(n);
  if (!konto.length) sk.hidden = true;
  if (funkcje) { const g = lista.querySelector("#pp-sek-gra"); g.hidden = false; g.appendChild(funkcje); }
  odswiezUstawienia();
}
// ⚙ → Dźwięk: włączniki i suwaki krótkich dźwięków i odgłosów tła, „wycisz wszystko” (stan w localStorage: dzwiek.js)
function budujDzwiek(lista) {
  lista.querySelectorAll("[data-dz-wl]").forEach((b) => b.addEventListener("click", () => {
    const k = b.dataset.dzWl, u = dzwUstawienia();
    dzwZmien({ [k === "krotkie" ? "krotkieWl" : "tloWl"]: !u[k === "krotkie" ? "krotkieWl" : "tloWl"] }).then(odswiezDzwiek);
  }));
  lista.querySelectorAll("[data-dz-glos]").forEach((r) => r.addEventListener("input", () => {
    dzwZmien({ [r.dataset.dzGlos]: Number(r.value) }).then(odswiezDzwiek);
  }));
  lista.querySelector("[data-dz-wszystko]")?.addEventListener("click", () => dzwZmien({ wszystko: !dzwUstawienia().wszystko }).then(odswiezDzwiek));
  wczytajDane().then(odswiezDzwiek);
}
function odswiezDzwiek() {
  const lista = document.getElementById("ustawienia-lista");
  if (!lista?.dataset.pp) return;
  const u = dzwUstawienia(), ustaw = (b, tak) => { b.setAttribute("aria-pressed", String(tak)); b.classList.toggle("aktywny", tak); };
  lista.querySelectorAll("[data-dz-wl]").forEach((b) => ustaw(b, u[b.dataset.dzWl === "krotkie" ? "krotkieWl" : "tloWl"]));
  lista.querySelectorAll("[data-dz-glos]").forEach((r) => {
    const k = r.dataset.dzGlos;
    if (document.activeElement !== r) r.value = u[k];
    r.nextElementSibling.textContent = `${u[k]}%`;
    r.disabled = u.mg;
  });
  const w = lista.querySelector("[data-dz-wszystko]");
  if (w) { ustaw(w, u.wszystko); w.disabled = u.mg; }
  lista.querySelectorAll("[data-dz-wl]").forEach((b) => { b.disabled = u.mg; });
  const m = lista.querySelector("#pp-dz-mg");
  if (m) m.hidden = !u.mg;
}
function przeniesUstawienia() {
  const cel = el("pp-ust");
  const przenies = () => {
    const ust = document.querySelector(".naglowek .ustawienia") || cel.querySelector(".ustawienia");
    if (!ust) return false;
    if (!cel.contains(ust)) cel.appendChild(ust);
    budujUstawienia(ust);
    return true;
  };
  if (!przenies()) document.addEventListener("DOMContentLoaded", () => setTimeout(przenies));
}
function odswiezUstawienia() {
  const lista = document.getElementById("ustawienia-lista");
  if (!lista?.dataset.pp) return;
  const w = window.lukrum?.wyglad?.odczytaj() || { paleta: "bar", tryb: "jasny" }, m = ustMapy(), r = odczytajRozmiar();
  const ustaw = (b, tak) => { b.setAttribute("aria-pressed", String(tak)); b.classList.toggle("aktywny", tak); };
  lista.querySelectorAll("[data-paleta]").forEach((b) => ustaw(b, b.dataset.paleta === w.paleta));
  lista.querySelectorAll("[data-tryb]").forEach((b) => ustaw(b, b.dataset.tryb === w.tryb));
  lista.querySelectorAll("[data-rozmiar]").forEach((b) => ustaw(b, b.dataset.rozmiar === r));
  lista.querySelectorAll("[data-akcja='mapa-warstwa']").forEach((b) => ustaw(b, b.dataset.w === (m.warstwa || "")));
  const o = lista.querySelector(".pp-opinie");
  if (o) ustaw(o, m.opinie !== false);
}

// --- okna ------------------------------------------------------------------------------------------------------------
function htmlFinansow(c) {
  const v = c.v, st = v.stan || {}, d = v.dashboard || {};
  const debet = st.debet_wlaczony ? st.debet || 0 : 0;
  let html = kafelkiLiczb([{ etykieta: "Gotówka", wartosc: zl(st.gotowka ?? d.saldo), ton: (st.gotowka ?? d.saldo) < 0 ? "minus" : "" },
    { etykieta: "Debet", wartosc: debet > 0 ? `! ${zl(debet)}` : zl(0), ton: debet > 0 ? "minus" : "" },
    d.lokaty > 0 && { etykieta: "Lokaty", wartosc: zl(d.lokaty) },
    d.zadluzenie - debet > 0.005 && { etykieta: "Kredyty do spłaty", wartosc: zl(d.zadluzenie - debet), ton: "minus" }]);
  let raport = "";
  try { if (v.wyniki && c.dostepna("raport")) raport = ZAKLADKI.raport.wyniki(c); } catch (e) { console.error(e); }
  html += raport || `<p class="podpowiedz">Pełny raport finansowy pojawi się po pierwszym przeliczonym tygodniu.</p>`;
  return html;
}
const przyciskiFinansow = (c) => ["bank", "kpir", "raport"].filter((k) => c.dostepna(k) && !c.zakryta(k))
  .map((k) => `<a class="btn jasny" href="#${k}" data-zakladka-k="${k}">${esc(c.tytulZakladki(k))}</a>`).join("");

function htmlKonta() {
  const u = document.querySelector(".ustawienia-lista .uzytkownik"), wyl = document.querySelector(".ustawienia-lista .wyloguj");
  const mg = document.querySelector('.ustawienia-lista a[href="/mg/"]');
  return `<p>${u ? `Zalogowano jako <b>${esc(u.textContent.trim())}</b>.` : "Gra lokalna – bez logowania."}</p>
    <p class="pp-konto-linki"><a class="btn jasny" href="/">Moje gry</a>${mg ? ` <a class="btn jasny" href="/mg/">Panel mistrza gry</a>` : ""}</p>
    ${wyl ? `<div class="pp-konto-wyloguj">${wyl.outerHTML}</div>` : ""}`;
}

/** Ta sama koperta z listem co po kliknięciu ikony w pasku (poczta we wnętrzu otwiera ją tędy, nie starym oknem „wyslij”). */
export function otworzListZDecyzjami(c) {
  if (c.v.gra.zakonczona) return toast("Gra zakończona – nie ma już decyzji do wysłania.");
  pokaz("wyslij", c);
}

// wszystkie okna pulpitu rysują się tą samą drogą – przy odświeżeniu widoku otwarte okno aktualizuje się w miejscu
function pokaz(rodzaj, c) {
  const v = c.v;
  if (rodzaj === "wyslij") {
    oknoRunda = v.gra.runda;
    okno(T_WYSLIJ, htmlKoperty(c), { srednie: true, klasa: "pp-okno-koperta", styl: 0 });
  } else if (rodzaj === "finanse") {
    okno(T_FINANSE, htmlFinansow(c), { srednie: true, przyciski: przyciskiFinansow(c), styl: stylEkranu("raport"), okruszek: "Lublin › Kasa" });
    try { if (v.wyniki && c.dostepna("raport")) ZAKLADKI.raport.po?.(c); } catch (e) { console.error(e); }
  } else if (rodzaj === "zakupy") okno(T_ZAKUPY, htmlZakupow(c), { male: true, klasa: "pp-okno-paragon", styl: 0 });
  else if (rodzaj === "konto") okno(T_KONTO, htmlKonta(), { male: true, styl: stylEkranu("ustawienia"), okruszek: "Lublin › Ustawienia" });
}


// --- zakupy tygodnia (tylko do odczytu): to, co jest w decyzjach bieżącego tygodnia -------------------------------------
const DNI = ["poniedziałek", "wtorek", "środa", "czwartek", "piątek", "sobota", "niedziela"];
const gw = (q) => (q ? ` ${"★".repeat(+q)}` : "");
function zakupyTygodnia(c) {
  const d = c.d || {}, zas = c.kat?.zasoby || {};
  const skladniki = (d.zamowienia || []).map((x) => `${esc(x.dostawca)}: ${esc(x.zasob)}${gw(x.jakosc)}, ${x.ilosc} × ${esc(zas[x.zasob]?.typ_opakowania || "opakowanie")}`
    + `, dostawa: ${DNI[+x.dzien || 0]}`);
  const sprzet = (d.sprzet_kup || []).map((x) => `${esc(x.nazwa)}${gw(x.jakosc)} (${esc(x.typ)})`);
  const reszta = [...(d.wyposazenie_kup || []), ...(d.udogodnienia_kup || [])].map((x) => esc(typeof x === "string" ? x : x.nazwa || ""))
    .concat((d.dekor_kup || []).map(([g, st]) => `wystrój: ${esc(g)} – ${esc(st)}`));
  const uslugi = (d.kampanie || []).map((k) => `reklama: ${esc(k.agencja)}, ${esc(k.kanal)}${k.emisje ? ` (${k.emisje} emisji)` : ""}`)
    .concat((d.szkolenia || []).map((x) => `szkolenie: ${esc(x.szkolenie)} (${esc(x.firma)})`))
    .concat((d.leasing_wez || []).map((x) => `leasing: ${esc(x.nazwa)} (${esc(x.bank)})`));
  return [["Składniki z dostaw", skladniki], ["Sprzęt", sprzet], ["Wyposażenie i wystrój", reszta], ["Usługi", uslugi]];
}
const liczbaZakupow = (c) => zakupyTygodnia(c).reduce((s, [, l]) => s + l.length, 0);
// Paragon: długa wstęga papieru – nagłówek firmy, pozycje tygodnia (z decyzji), kwoty z widoku (v.koszty_decyzji), suma i ząbkowany dół.
function htmlZakupow(c) {
  const v = c.v, grupy = zakupyTygodnia(c).filter(([, l]) => l.length);
  const koszty = (v.koszty_decyzji || []).filter((p) => p.pozostale);
  const suma = koszty.reduce((s, p) => s + p.pozostale, 0);
  const naglowek = `<header class="pp-par-gora"><b class="pp-par-szyld">LUKRUM</b><span>PARAGON – ZAKUPY TYGODNIA</span><span>${esc(v.dashboard?.nazwa || "")}</span>
    <span>${esc(v.miesiac || `Tydzień ${v.runda}`)}</span></header>`;
  const pozycje = grupy.length
    ? grupy.map(([n, l]) => `<section class="pp-par-grupa"><h3>${n} <span class="licznik">${l.length}</span></h3><ul>${l.map((x) => `<li>${x}</li>`).join("")}</ul></section>`).join("")
    : `<p class="pp-par-pusty">Nie ma nowych zamówień ani zakupów w decyzjach tego tygodnia.</p>
       <p class="pp-par-nota">Składniki zamawia się w Hurtowniach, sprzęt i wyposażenie w Parku handlowym, a usługi w biurowcu, akademii i banku.</p>`;
  const rozliczenie = koszty.length ? `<section class="pp-par-grupa"><h3>Rozliczenie z widoku gry</h3><ul class="pp-par-kwoty">${koszty.map((p) =>
    `<li><span>${esc(p.opis)}</span><b>${zl(p.pozostale)}</b></li>`).join("")}</ul></section>` : "";
  return `<div class="pp-paragon" role="document">${naglowek}${pozycje}${rozliczenie}
    <div class="pp-par-suma"><span>SUMA DO ZAPŁATY</span><b>${zl(suma)}</b></div>
    <p class="pp-par-nota">Tylko podgląd: niczego tu nie zamawia się. Zmiany robi się w budynkach na mapie. Dziękujemy – prosimy o paragon!</p>
    <div class="pp-par-zab" aria-hidden="true"></div></div>`;
}

// --- „List z decyzjami” jako koperta: adres, podsumowanie decyzji tygodnia, przycisk Wyślij (z zakładki „wyslij”) i stempel NADANO ----
let bylyWyslane = false;
// Blankiet: rubryki decyzji z kwotami (z v.koszty_decyzji, po prefiksie opisu pozycji) i znakami ✓ (jest) ○ (pusto) ! (do poprawy, z odnośnikiem „popraw”).
const RUBRYKI = [   // nazwa, klucze decyzji, prefiksy opisów kosztów, czy zawsze pokazywać (○ gdy pusto)
  ["Zamówienia składników", ["zamowienia"], ["Zakup zasobu", "Koszt dostawy", "Przewóz"], true],
  ["Ceny dań w menu", ["sprzedaz"], [], true],
  ["Sprzęt, wyposażenie i wystrój", ["sprzet_kup", "wyposazenie_kup", "udogodnienia_kup", "dekor_kup"], ["Koszt zakupu", "Uruchomienie stanowiska"], true],
  ["Zatrudnienia", ["zatrudnij"], ["Koszt zatrudnienia"], true],
  ["Zwolnienia", ["zwolnij"], [], false],
  ["Reklamy", ["kampanie"], ["Kampania reklamowa", "Materiały promocyjne"], true],
  ["Szkolenia", ["szkolenia"], ["Szkolenie w firmie"], true],
  ["Kredyty i lokaty", ["kredyty_wez", "lokaty_zaloz"], [], false]];
const DOKAD_POPRAW = { finanse_bank: "bank", finanse_biuro: "biuro", hr_zatrudnienie: "zatrudnienie", inwestycje_sprzet: "sprzet" };
const cel = (c, z) => { const k = DOKAD_POPRAW[z] || z; return k && c.dostepna(k) && !c.wylaczona(k) ? k : null; };
const liczba = (x) => (Array.isArray(x) ? x.length : x && typeof x === "object" ? Object.keys(x).length : 0);
const wydatek = (p) => (p.bez_gotowki ? 0 : (p.towary || 0) + (p.wynagrodzenia || 0) + (p.pozostale || 0));
function podsumowanieDecyzji(c) {
  const d = c.d || {}, v = c.v, pozycje = v.koszty_decyzji || [];
  const razem = pozycje.reduce((s, p) => s + wydatek(p), 0);
  let przypisane = 0;
  const rubryki = RUBRYKI.map(([nz, klucze, prefiksy, zawsze]) => {
    const ile = klucze.reduce((s, k) => s + liczba(d[k]), 0);
    const kwota = pozycje.filter((p) => prefiksy.some((x) => String(p.opis).startsWith(x))).reduce((s, p) => s + wydatek(p), 0);
    przypisane += kwota;
    return { nz, ile, kwota, zawsze };
  }).filter((r) => r.ile > 0 || r.kwota || r.zawsze);
  const reszta = Math.round((razem - przypisane) * 100) / 100;
  if (Math.abs(reszta) >= 0.005) rubryki.push({ nz: "Pozostałe wydatki (czynsz, składki, opłaty)", ile: 1, kwota: reszta });
  const czerw = (v.lista_bledow || []).filter((b) => b.poziom === "czerwony"), uwagi = (v.lista_bledow || []).filter((b) => b.poziom === "zolty" || b.poziom === "pomaranczowy").length;
  const wiersz = (znak, opis, kwota, popraw = "") => `<li class="pp-rub ${znak === "!" ? "zle" : znak === "○" ? "pusto" : "ok"}"><span class="pp-rub-znak" aria-hidden="true">${znak}</span>
    <span class="pp-rub-nazwa">${opis}</span><span class="pp-rub-kwota">${kwota}</span>${popraw}</li>`;
  const bledy = czerw.map((b) => { const k = cel(c, b.zakladka);
    return wiersz("!", `${esc(b.tekst)}`, "", k ? `<a href="#" class="pp-rub-popraw" data-akcja="pp-kop-popraw" data-z="${esc(k)}">popraw ➜</a>` : ""); });
  const wiersze = rubryki.map((r) => wiersz(r.ile || r.kwota ? "✓" : "○", `${r.nz}${r.ile > 1 && r.nz !== "Pozostałe wydatki (czynsz, składki, opłaty)" ? ` (${r.ile})` : ""}`, r.kwota ? zl(r.kwota) : "–"));
  const konto = v.stan?.gotowka;
  return `<section class="pp-kop-lista" aria-label="Podsumowanie decyzji"><h3>Blankiet: decyzje tygodnia ${v.runda}</h3>
    <ul class="pp-rubryki">${bledy.join("")}${wiersze.join("")}</ul>
    <p class="pp-kop-razem"><b>Razem wydatki</b><b>${zl(razem)}</b></p>
    ${typeof konto === "number" ? `<p class="pp-kop-konto"><span>Na koncie po wydatkach</span><span>${zl(konto)}</span></p>` : ""}
    <p class="pp-kop-uwagi">${czerw.length ? `<span class="pp-kop-znak">! ${czerw.length} poważnych uwag: popraw je przed nadaniem</span>` : `<span>✓ Brak poważnych uwag</span>`}${uwagi ? ` · <span>▼ ${uwagi} drobnych</span>` : ""}</p></section>`;
}
function htmlKoperty(c) {
  const v = c.v, swiezo = !!v.wyslane && !bylyWyslane;
  bylyWyslane = !!v.wyslane;
  return `<div class="pp-koperta${v.wyslane ? " wyslana" : ""}"><div class="pp-kop-klapa" aria-hidden="true"></div>
    <div class="pp-kop-list"><p class="pp-kop-adres"><small>Od:</small> ${esc(v.dashboard?.nazwa || "Drużyna")}<br><small>Do:</small> Mistrz gry · tydzień ${v.runda}</p>
    ${v.wyslane ? `<div class="pp-stempel${swiezo ? " swiezy" : ""}" role="img" aria-label="Stempel: nadano"><b>✓ NADANO</b><small>tydzień ${v.runda}</small></div>` : ""}
    ${podsumowanieDecyzji(c)}</div><div class="pp-kop-wyslij">${ZAKLADKI.wyslij.decyzje(c)}</div></div>`;
}

// --- wydarzenia tygodnia (szuflada na pasku): wszystko, co dzieje się w tym tygodniu, z widoku gry ----------------------
// Parki: v.zdarzenia (aktywne, oczekujące, trwające skutki). Miasto: v.kalendarz_miasta.biezacy.wydarzenia (nazwa, rodzaj, dni, opis,
// mnożniki puli klientów w strefach, dania). Widok nie podaje konkretnego budynku wydarzeń miejskich – tylko strefy (dzielnice).
const dataKrotka = (iso) => { const [, m, d] = String(iso).split("-"); return `${+d}.${m}`; };
const kiedy = (dni) => (!dni?.length ? "" : dni.length === 1 ? dataKrotka(dni[0]) : `${dataKrotka(dni[0])}–${dataKrotka(dni[dni.length - 1])}`);
const procent = (m) => `${m > 1 ? "▲ +" : "▼ −"}${Math.round(Math.abs(m - 1) * 100)}%`;
// kartka na tablicy: pinezka u góry i znak kierunku skutku (▲ korzystny, ▼ niekorzystny, ▲▼ mieszany – nigdy samym kolorem)
const mnozniki = (w) => [...Object.values(w.strefy || {}), ...Object.values(w.dania || {})].filter((m) => typeof m === "number" && m !== 1);
const kierunek = (w) => { const m = mnozniki(w), g = m.some((x) => x > 1), d = m.some((x) => x < 1); return g && d ? "▲▼" : g ? "▲" : d ? "▼" : "•"; };
const kierunekOpis = (w) => ({ "▲": "korzystne dla popytu", "▼": "niekorzystne dla popytu", "▲▼": "skutki mieszane", "•": "bez wpływu na popyt" })[kierunek(w)];
const pinezka = (znak, opis) => `<span class="pp-pin" aria-hidden="true"></span><span class="pp-ogl-znak" title="${opis}" role="img" aria-label="${opis}">${znak}</span>`;
function wydarzenia(c) {
  const v = c.v, Z = v.zdarzenia, K = v.kalendarz_miasta, budynek = (id) => c.kat?.mapa?.budynki?.find((b) => b.id === id);
  // jeden wpis na park (okno parku pokazuje wszystkie sprawy tego parku), żeby licznik, lista i okno się zgadzały
  const wParkach = new Map();
  for (const s of (Z && v.runda >= Z.od_rundy ? Z.aktywne : []).filter((x) => x.park)) wParkach.set(s.park, [...(wParkach.get(s.park) || []), s]);
  const parki = [...wParkach].map(([id, sprawy]) => `<li class="pp-ogl pp-ogl-park">${pinezka("!", "wymaga reakcji")}<b>${sprawy.map((s) => esc(s.tytul)).join(" · ")}</b>
    <small>Park: ${esc(budynek(id)?.nazwa || id)} · ${sprawy.length === 1 ? "1 sprawa" : `${sprawy.length} ${sprawy.length < 5 ? "sprawy" : "spraw"}`} w tym tygodniu</small>
    <span class="pp-sz-akcje"><button type="button" class="pp-lnk" data-akcja="pp-pokaz" data-b="${esc(id)}">⌖ Pokaż na mapie</button>
    <button type="button" class="pp-lnk" data-akcja="zd-park" data-id="${esc(id)}">Otwórz i zareaguj</button></span></li>`);
  // sprawy w lokalu (wypadki, bank żywności…): przy kilku lokalach z nazwą lokalu, którego dotyczą
  const wLokalach = (Z && v.runda >= Z.od_rundy ? Z.aktywne : []).filter((x) => !x.park).map((s) => `<li class="pp-ogl pp-ogl-lokal">${pinezka("!", "wymaga reakcji")}<b>${esc(s.tytul)}</b>
    <small>${s.wypadek ? "Wypadek" : "Sprawa"} w lokalu${s.lokal_nazwa ? `: ${esc(s.lokal_nazwa)}` : ""}</small>
    <span class="pp-sz-akcje"><button type="button" class="pp-lnk" data-akcja="pp-zdarzenia">Otwórz i zareaguj</button></span></li>`);
  const dalej = (Z?.oczekujace || []).map((o) => `<li class="pp-ogl pp-sz-szare">${pinezka("…", "ciąg dalszy")}<b>${esc(o.tytul)}</b> <small>ciąg dalszy w tygodniu ${o.runda}${o.park ? `, park: ${esc(budynek(o.park)?.nazwa || o.park)}` : ""}</small></li>`);
  const trwa = (Z?.efekty || []).map((e) => `<li class="pp-ogl pp-sz-szare">${pinezka("…", "trwa")}<b>${esc(e.opis)}</b> <small>jeszcze trwa, do tygodnia ${e.do_rundy}</small></li>`);
  const strefy = (w) => Object.entries(w.strefy || {}).filter(([k]) => k !== "wszystkie").map(([k, m]) => {
    const d = c.kat?.mapa?.strefy?.[k]?.dzielnice?.[0];
    return `<button type="button" class="pp-lnk" data-akcja="pp-dzielnica" data-d="${esc(d || "")}" ${d ? "" : "disabled"} title="Pokaż na mapie: ${esc(nazwaStrefy(c.kat, k))}">⌖ ${esc(nazwaStrefy(c.kat, k))} ${procent(m)}</button>`;
  }).join("");
  const miasto = (K?.biezacy?.wydarzenia || []).map((w) => {
    const wsz = w.strefy?.wszystkie, dania = Object.entries(w.dania || {}).filter(([, m]) => m !== 1).slice(0, 3).map(([u, m]) => `${esc(nazwaUslugi(c.kat, u))} ${procent(m)}`).join(", ");
    return `<li class="pp-ogl">${pinezka(kierunek(w), kierunekOpis(w))}<b>${esc(w.nazwa)}</b> <small>${esc(K.rodzaje?.[w.rodzaj] || w.rodzaj || "")} · ${kiedy(w.dni)}</small>
      ${w.opis ? `<span>${esc(w.opis)}</span>` : ""}
      <span class="pp-sz-skutek">Klienci: ${wsz ? `cała reszta miasta ${procent(wsz)}` : ""}${strefy(w) || (wsz ? "" : "bez zmian")}${dania ? `<br>Popyt na dania: ${dania}` : ""}</span></li>`;
  });
  const lista = (l, pusto) => (l.length ? `<ul class="pp-sz-lista">${l.join("")}</ul>` : `<p class="podpowiedz">${pusto}</p>`);
  const kal = c.jestZakladka("kalendarz") && !c.wylaczona("kalendarz") && !c.ukryta("kalendarz")
    ? `<p><button type="button" class="pp-lnk" data-akcja="pp-kalendarz">Kalendarz miejski: cały miesiąc →</button></p>` : "";
  const html = `<div class="pp-sz-gora"><h2>Tablica ogłoszeń · wydarzenia tygodnia</h2><button type="button" class="pp-sz-x" data-akcja="pp-wydarzenia" aria-label="Zamknij wydarzenia">✕</button></div>
    <div class="pp-sz-kolumny"><section><h3>W parkach</h3>${lista(parki, "W tym tygodniu w parkach spokojnie.")}${dalej.length || trwa.length ? `<ul class="pp-sz-lista">${dalej.concat(trwa).join("")}</ul>` : ""}</section>
    ${wLokalach.length ? `<section><h3>W lokalach</h3><ul class="pp-sz-lista">${wLokalach.join("")}</ul></section>` : ""}
    <section><h3>W mieście</h3>${lista(miasto, "W tym tygodniu nic szczególnego.")}${kal}</section></div>`;
  return { html, n: parki.length + miasto.length };
}
function odswiezSzuflade(c) {
  const sz = el("pp-szuflada"), w = wydarzenia(c);
  if (!sz.hidden) { const przew = sz.scrollTop; sz.innerHTML = w.html; sz.scrollTop = przew; } else sz.innerHTML = w.html;
  znak("pp-wydarzenia", w.n ? String(w.n) : "", "");
  const b = el("pp-wydarzenia");
  b.setAttribute("aria-expanded", String(!sz.hidden));
  b.title = w.n ? `Wydarzenia tygodnia: ${w.n}` : "Wydarzenia tygodnia";
  b.setAttribute("aria-label", b.title);
}
const podreczneOtwarte = () => !el("pp-szuflada").hidden || radioOtwarte();
function zamknijPodreczne() {
  const sz = el("pp-szuflada");
  if (sz) sz.hidden = true;
  zamknijRadio();
  el("pp-wydarzenia")?.setAttribute("aria-expanded", "false");
}

// --- filtr kategorii miejsc (rząd ikon wzdłuż górnej krawędzi): 5 grup rodzajów + „Kebab” i „Wydarzenia”; podświetla pasujące znaki, resztę przygasza ---
// JEDNO miejsce, które mówi, do której grupy należy rodzaj żetonu (`rodzaj` z dane/mapa/*.yaml → klasa lm-r-<rodzaj>). Rodzaj spoza listy
// (ulica, kolej, punkt orientacyjny…) nie należy do żadnej grupy (przy włączonym filtrze jest przygaszony). „Kebab” = lokale kebab na mapie
// (własny z ★ i cudze), „Wydarzenia” = miejsca z wydarzeniami tygodnia (parki ze zdarzeniami z widoku gry), bez rodzajów: pasują po id / klasie.
const GRUPY = [   // [klucz, nazwa, ikona, rodzaje]
  ["jedzenie", "Jedzenie i zaopatrzenie", "dostawcy", ["dostawca", "sklep"]],
  ["finanse", "Finanse", "bank", ["bank", "lichwiarz", "gielda", "ubezpieczenia", "szkody"]],
  ["urzedy", "Urzędy i prawo", "urzad", ["urzad", "poczta", "biuro"]],
  ["ludzie", "Praca i ludzie", "rynek_pracy", ["praca", "pracownik", "szkola", "uczelnia", "klienci", "detektyw"]],
  ["reklama", "Reklama i media", "marketing", ["reklama", "media", "druk", "radio_billboard", "internet"]],
  ["kebab", "Kebab", "kebab", []],
  ["wydarzenia", "Wydarzenia", "kalendarz", []]];
const GRUPA_DOMYSLNA = null;
const RODZAJ_NA_GRUPE = Object.fromEntries(GRUPY.flatMap(([k, , , r]) => r.map((x) => [x, k])));
export const grupaRodzaju = (rodzaj) => RODZAJ_NA_GRUPE[rodzaj] || GRUPA_DOMYSLNA;
// rożen z mięsem (jak żeton lokalu na mapie), kreskami jak ikony interfejsu 24 × 24
const IKONY_FILTRA = { kebab: '<path d="M12 2.500v19"/><path d="M7 7h10l-1.800 10H8.800z"/><path d="M8 11h8M8.500 14h7"/><path d="M8 21.500h8"/>' };
const ikonaFiltra = (nazwa) => (IKONY_FILTRA[nazwa]
  ? `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IKONY_FILTRA[nazwa]}</g></svg>` : ikona(nazwa, 22));
// id miejsc z wydarzeniami w tym tygodniu: parki, w których trwa zdarzenie (widok gry: zdarzenia.aktywne)
const miejscaWydarzen = (v) => new Set((v.zdarzenia && v.runda >= v.zdarzenia.od_rundy ? v.zdarzenia.aktywne : []).map((s) => s.park).filter(Boolean));
function kategorieZnaku(zn, zespoly, wydarzenia) {
  const k = new Set();
  for (const cls of zn.classList) { const m = /^lm-r-(.+)$/.exec(cls); if (m && grupaRodzaju(m[1])) k.add(grupaRodzaju(m[1])); }
  if (zn.classList.contains("lm-zespol")) for (const r of zespoly[zn.dataset.id] || []) if (grupaRodzaju(r)) k.add(grupaRodzaju(r));
  if (zn.classList.contains("lm-lokal")) k.add("kebab");
  if (wydarzenia.has(zn.dataset.id)) k.add("wydarzenia");
  return k;
}
function odswiezFiltr(c) {
  const nav = el("pp-filtr"), znaki = [...document.querySelectorAll("#lmapa .lmapa-nakladka > .lm-znak")];
  nav.hidden = c.zakladka !== "mapa" || !znaki.length;
  if (nav.hidden) return;
  const zespoly = {}, wydarzenia = miejscaWydarzen(c.v);
  for (const b of c.kat?.mapa?.budynki || []) if (b.zespol) (zespoly[b.zespol] ||= []).push(b.rodzaj);
  const dostepne = new Set();
  const dane = znaki.map((zn) => { const k = kategorieZnaku(zn, zespoly, wydarzenia); k.forEach((x) => dostepne.add(x)); return [zn, k]; });
  if (filtr && !dostepne.has(filtr)) filtr = null;
  // „Wydarzenia” bez miejsc w tym tygodniu zostaje w rzędzie, ale jest wyszarzone z podpowiedzią
  nav.innerHTML = GRUPY.filter(([k]) => dostepne.has(k) || k === "wydarzenia").map(([k, nazwa, ik]) => {
    const brak = !dostepne.has(k), akt = filtr === k;
    const opis = brak ? `${nazwa}: w tym tygodniu brak wydarzeń w miejscach na mapie` : `${nazwa}${akt ? " – kliknij, żeby wyłączyć filtr" : ""}`;
    return `<button type="button" class="pp-f${akt ? " aktywny" : ""}${brak ? " szare" : ""}" data-akcja="pp-filtr" data-k="${k}"${brak ? ' aria-disabled="true"' : ""}
    aria-pressed="${filtr === k}" aria-label="${nazwa}${akt ? " (włączony)" : brak ? " (brak wydarzeń w tym tygodniu)" : ""}" title="${opis}">${ikonaFiltra(ik)}</button>`;
  }).join("");
  for (const [zn, k] of dane) {
    zn.classList.toggle("pp-pasuje", !!filtr && k.has(filtr));
    zn.classList.toggle("pp-przygaszony", !!filtr && !k.has(filtr));
  }
}

export const AKCJE_PULPITU = {
  ...AKCJE_RADIA,
  "pp-radio": () => { if (!radioOtwarte()) zamknijPodreczne(); return przelaczRadio(); },
  "pp-radio-ust": () => {   // z ustawień (⚙): menu się zamyka, odbiornik otwiera
    const l = el("ustawienia-lista");
    if (l) { l.hidden = true; document.querySelector(".pp-ust .ustawienia-przycisk")?.setAttribute("aria-expanded", "false"); }
    zamknijPodreczne();
    return przelaczRadio();
  },
  "pp-wyslij": (e, c) => otworzListZDecyzjami(c),
  "pp-kop-popraw": (e, c) => { e.preventDefault?.(); zamknijOkno(); c.idz(e.dataset.z, "decyzje"); },
  "pp-konto": (e, c) => pokaz("konto", c),
  "pp-koszyk": (e, c) => pokaz("zakupy", c),
  "pp-mapa": (e, c) => { zamknijOkno(); c.idz("mapa"); },
  "pp-wroc": (e, c) => wroc(c),
  "pp-portfel": (e, c) => pokaz("finanse", c),
  "pp-zeszyt": (e, c) => { zamknijPodreczne(); otworzZeszyt(c, 0); },
  "pp-zeszyt-zamknij": () => zamknijZeszyt(),
  "pp-zeszyt-strona": (e, c) => (e.dataset.n != null ? idzDoStrony(c, +e.dataset.n) : krokZeszytu(c, +(e.dataset.d || 0))),
  // klik w nazwę miejsca (zeszyt, wydarzenia): zeszyt i szuflada się chowają, mapa przelatuje do budynku i go pulsuje
  "pp-pokaz": (e, c) => { zamknijZeszyt(false); zamknijPodreczne(); filtr = null; pokazNaMapie(c, e.dataset.b.split(",")); },
  "pp-dzielnica": (e, c) => { zamknijPodreczne(); if (e.dataset.d) pokazNaMapie(c, null, { dzielnica: e.dataset.d }); },
  // krok z listy wujka: od razu do właściwego wnętrza albo ekranu
  "pp-wejdz": (e, c) => {
    zamknijZeszyt(false);
    if (zadanieZeszytu(c.v, e.dataset.k)?.punkt === "wyslij") return AKCJE_PULPITU["pp-wyslij"](e, c);
    wejdzDoKroku(c, e.dataset.k);
  },
  "pp-kalendarz": (e, c) => { zamknijPodreczne(); c.idz("kalendarz"); },
  "pp-zdarzenia": (e, c) => { zamknijPodreczne(); c.idz("sprawy"); },
  "pp-wydarzenia": (e, c) => {
    const sz = el("pp-szuflada"), otwieramy = sz.hidden;
    zamknijPodreczne();
    if (!otwieramy) return;
    odswiezSzuflade(c);
    sz.hidden = false;
    el("pp-wydarzenia").setAttribute("aria-expanded", "true");
  },
  "pp-filtr": (e, c) => { if (e.getAttribute("aria-disabled") === "true") return; filtr = filtr === e.dataset.k ? null : e.dataset.k; odswiezFiltr(c); el("pp-filtr").querySelector(`[data-k="${filtr || e.dataset.k}"]`)?.focus({ preventScroll: true }); },
  "pp-wyglad": (e) => {
    const d = e.dataset;
    if (d.rozmiar) stosujRozmiar(d.rozmiar);
    else window.lukrum?.wyglad?.ustaw(d.paleta ? { paleta: d.paleta } : { tryb: d.tryb });
    odswiezUstawienia();
  },
};

// --- odświeżanie po każdym przerysowaniu widoku (app.js: rysuj) -----------------------------------------------------
function znak(id, tekst, stan) {
  const i = el(id)?.querySelector(".pp-znak");
  if (!i) return;
  i.textContent = tekst;
  i.hidden = !tekst;
  if (stan) i.dataset.stan = stan; else delete i.dataset.stan;
}

function odswiezPasek(c) {
  const v = c.v, bledy = (v.lista_bledow || []).filter((b) => b.poziom === "czerwony").length;
  const w = el("pp-wyslij");
  const sent = !!v.wyslane, zak = v.gra.zakonczona;
  w.setAttribute("aria-disabled", zak ? "true" : "false");
  w.classList.toggle("pp-wyszarzona", zak);
  w.classList.toggle("wyslana", sent);
  w.title = zak ? "Gra zakończona" : sent ? "Decyzje wysłane – kliknij, żeby wrócić do poprawiania" : "List z decyzjami tygodnia";
  w.setAttribute("aria-label", w.title);
  znak("pp-wyslij", sent ? "✓" : bledy && v.edycja ? "!" : "", sent ? "ok" : "uwaga");
  const n = liczbaZakupow(c), k = el("pp-koszyk");
  k.title = n ? `Zakupy tygodnia: ${n} pozycji (tylko podgląd)` : "Zakupy tygodnia: na razie nic (tylko podgląd)";
  k.setAttribute("aria-label", k.title);
  znak("pp-koszyk", n ? String(n) : "", "");
  el("pp-mapa").hidden = c.zakladka === "mapa";
  const wr = el("pp-wroc");
  wr.hidden = !mozeWrocic(c);
  wr.setAttribute("aria-label", `Wróć: ${dokadWroc()} (Esc)`);
  wr.title = `Wróć: ${dokadWroc()} (Esc)`;
}

function odswiezTydzien(c) {
  const v = c.v, st = document.getElementById("status-gry");
  // „Tydzień N” na środku u góry – tylko informacja; nazwa drużyny i stan gry z dawnego nagłówka (wstrzymanie, „Czekamy na…”,
  // termin; bez nazwy gry, składu i salda) zostają przy pasku po lewej
  const chipy = st ? [...st.children].slice(1).filter((x) => !x.querySelector("svg")).map((x) => `<span class="pp-chip">${x.innerHTML}</span>`).join("") : "";
  ustawMG(v.gra?.dzwiek_wyciszony);   // mistrz gry wyciszył klasę
  odswiezDzwiek();
  el("pp-tydzien").innerHTML = `<b title="Tydzień ${v.runda} z ${v.gra.liczba_rund}">Tydzień ${v.runda}${v.runda < v.gra.runda ? " · podgląd" : ""}</b>`;
  // nazwa gry (np. „testowa”) i firma: na mapie leżą nad przyciskiem Legenda (pulpit.css), poza mapą – pod paskiem
  const gra = v.gra?.nazwa || "", firma = v.dashboard?.nazwa || "";
  el("pp-druzyna").innerHTML = `${gra ? `<small class="pp-gra-n"><i>Gra</i> ${esc(gra)}</small>` : ""}${firma ? `<span class="pp-chip pp-firma">Firma: ${esc(firma)}</span>` : ""}${chipy}`;
  el("pp-druzyna").hidden = !(gra || firma || chipy);
  document.documentElement.style.setProperty("--pp-gra-h", `${el("pp-druzyna").hidden ? 0 : Math.ceil(el("pp-druzyna").getBoundingClientRect().height) + 8}px`);
}

function odswiezPortfel(c) {
  const v = c.v, st = v.stan || {}, d = v.dashboard || {};
  const gotowka = st.gotowka ?? d.saldo, debet = st.debet_wlaczony ? st.debet || 0 : 0;
  const w = el("pp-portfel");
  const opis = `Portfel: gotówka ${zl(gotowka)}, ${debet > 0 ? `debet ${zl(debet)}` : "bez debetu"}. Otwórz finanse`;
  w.setAttribute("aria-label", opis);
  w.classList.toggle("pp-debet", debet > 0);
  el("pp-kwoty").innerHTML = `<span class="pp-kw"><small>Gotówka</small><b>${gotowka < 0 ? "▼ " : ""}${zl(gotowka)}</b></span>
    <span class="pp-kw ${debet > 0 ? "zle" : ""}"><small>Debet</small><b>${debet > 0 ? "! " + zl(debet) : "brak"}</b></span>`;
}

export function odswiezPulpit(c) {
  if (!PULPIT) return;
  montuj();
  ostatniC = c;
  if (window.lukrum) window.lukrum.widok = () => ostatniC?.v;   // widok gry dla scen (poczta), podróż 02/drobne
  zapamietajWidok(c);
  document.body.classList.toggle("na-mapie", c.zakladka === "mapa");
  document.body.classList.toggle("we-wnetrzu-pp", c.zakladka === "miejsce");
  odswiezPasek(c);
  odswiezTydzien(c);
  odswiezPortfel(c);
  rysujMalyZeszyt(c, el("pp-zeszyt"));
  odswiezSzuflade(c);
  odswiezFiltr(c);
  odswiezUstawienia();
  try { oznaczCel(c.v); } catch (e) { console.error(e); }   // obwódka „teraz” na budynku następnego kroku także na mapie
  // otwarte okna pulpitu aktualizują się w miejscu; okno wysyłania znika, gdy tydzień się przeliczył
  if (otwarteOkno(T_WYSLIJ)) { if (oknoRunda !== c.v.gra.runda) zamknijOkno(); else pokaz("wyslij", c); }
  if (otwarteOkno(T_FINANSE)) pokaz("finanse", c);
  if (zeszytOtwarty()) odswiezZeszyt(c);
  if (otwarteOkno(T_ZAKUPY)) pokaz("zakupy", c);
}
