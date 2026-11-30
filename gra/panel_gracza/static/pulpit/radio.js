// Radio „Fala Koziołka” (seria radio, decyzje 19.11 i 23.11.2026): ikona obok portfela wysuwa retro odbiornik, tylko dla nastroju (bez wpływu na grę).
// Stacje, nagrania i teksty prowadzącego są w dane/radio.yaml (adres /radio.json), pliki MP3 w static/radio/<stacja>/.
//  - stacje z muzyką grają nagrania w losowej kolejności, co kilka utworów odzywa się prowadzący (synteza mowy przeglądarki, pl-PL;
//    bez polskiego głosu tekst pojawia się tylko na skali); słuchowisko („Lalka”) idzie po kolei i pamięta miejsce;
//  - strojenie jest płynne po skali MHz (st.fala): im bliżej fali stacji, tym głośniejsza stacja i cichszy szum eteru (Web Audio);
//    między stacjami słychać sam szum (pasmo: dane/radio.yaml → strojenie); stacji „szum” nie ma;
//  - nic nie gra samo: radio włącza dopiero kliknięcie (zasady przeglądarek), stan (stacja, głośność, głos) zostaje w localStorage;
//  - na odbiorniku: dwa pokrętła (przeciąganie myszą lub palcem po okręgu, kółko myszy, strzałki), klik w nazwę stacji, włącznik;
//  - gdy radio gra, odgłosy miejsc cichną (lukrum.dzwiek.przycisz, dzwiek.js).
// Kolory tylko ze zmiennych (pulpit.css: .odb); stan nie samym kolorem (▶ ■ ♪ ▼).
import { esc } from "../zakladki/wspolne.js";

const KLUCZ = "lukrum-radio";
const el = (id) => document.getElementById(id);
let dane = null, ladowanie = null, audio = null, ctx = null, szumGlos = null, grana = null, start = null;
let gra = false, kolejka = [], pozycja = -1, odUtworu = 0, mowa = null, mowaCzas = null, mowaPotem = null;
const st = wczytaj();
const przyciszTlo = (tak) => { try { window.lukrum?.dzwiek?.przycisz?.(tak); } catch { /* bez odgłosów miejsc */ } };
try { window.speechSynthesis?.getVoices(); } catch { /* głosy wczytują się w tle, pierwsza lista bywa pusta */ }

function wczytaj() {
  const dom = { fala: null, glosnosc: 60, glos: true, sluchowisko: {} };
  try { return { ...dom, ...JSON.parse(localStorage.getItem(KLUCZ) || "{}") }; } catch { return dom; }
}
function zapisz() { try { localStorage.setItem(KLUCZ, JSON.stringify(st)); } catch { /* bez zapisu */ } }

async function pobierz() {
  if (dane) return dane;
  ladowanie ||= fetch("/radio.json").then((r) => { if (!r.ok) throw new Error("Radio nie odpowiada."); return r.json(); });
  dane = await ladowanie;
  dane.stacje.forEach((s) => { s.mhz = +String(s.fala).replace(",", "."); });
  if (!(st.fala >= zakres().min && st.fala <= zakres().max)) {   // pierwszy raz albo stary zapis (stacja po id; „szum” → najbliższa stacja)
    const stara = dane.stacje.find((s) => s.id === st.stacja);
    st.fala = stara ? stara.mhz : najblizsza(STARA_FALA_SZUM).s.mhz;
  }
  delete st.stacja;
  return dane;
}
const STARA_FALA_SZUM = 73.4;   // dawna stacja „Między stacjami” (usunięta): zapis na niej przechodzi na najbliższą stację
const pasmo = () => ({ czysto: 0.3, przenikanie: 1, margines: 1, ...(dane?.strojenie || {}) });
const zakres = () => {   // skala: od najniższej do najwyższej fali stacji, z marginesem
  const m = dane.stacje.map((s) => s.mhz), p = pasmo();
  return { min: Math.min(...m) - p.margines, max: Math.max(...m) + p.margines };
};
function najblizsza(f) {   // najbliższa stacja i odległość w MHz
  let s = null, d = Infinity;
  for (const x of dane.stacje) if (Math.abs(x.mhz - f) < d) { s = x; d = Math.abs(x.mhz - f); }
  return { s, d };
}
function odbior(f = st.fala) {   // co słychać na tej fali: stacja w zasięgu (albo null), jej siła 0–1 i poziom szumu 0–1
  const { s, d } = najblizsza(f), p = pasmo();
  if (d >= p.przenikanie) return { s: null, sila: 0, szum: 1 };
  const t = Math.max(0, (d - p.czysto) / (p.przenikanie - p.czysto));
  return { s, sila: 1 - t, szum: t * t * (3 - 2 * t) };   // płynnie: czysto → coraz więcej szumu → sam szum
}
const fmt = (f) => f.toFixed(1).replace(".", ",");
const stacja = () => dane?.stacje.find((s) => s.id === grana);
const losuj = (lista) => lista[Math.floor(Math.random() * lista.length)];
const wstaw = (wzor, n) => wzor.replace(/\{(\w+)\}/g, (_, k) => (n && n[k] != null ? String(n[k]) : ""));

// --- szum eteru (Web Audio): biały szum przez filtr pasmowy, z delikatnym trzaskiem; gałka głośności steruje wszystkim -----
function kontekst() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  const bufor = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = bufor.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() < 0.0004 ? 3 : 0.5);
  const zrodlo = ctx.createBufferSource();
  zrodlo.buffer = bufor;
  zrodlo.loop = true;
  const filtr = ctx.createBiquadFilter();
  filtr.type = "bandpass";
  filtr.frequency.value = 1400;
  filtr.Q.value = 0.6;
  szumGlos = ctx.createGain();
  szumGlos.gain.value = 0;
  zrodlo.connect(filtr).connect(szumGlos).connect(ctx.destination);
  zrodlo.start();
  return ctx;
}
function szum(poziom, czas = 0.15) {   // poziom 0–1 względem gałki
  const c = kontekst();
  if (!c || !szumGlos) return;
  if (c.state === "suspended") c.resume();
  const g = poziom * (st.glosnosc / 100) * 0.35;
  szumGlos.gain.cancelScheduledValues(c.currentTime);
  szumGlos.gain.setTargetAtTime(g, c.currentTime, czas);
}
function trzask() {   // krótki szum przy włączeniu radia
  szum(1, 0.02);
  setTimeout(ustawEter, 650);
}
function ustawEter() {   // głośność stacji i szumu wynikają z tego, jak blisko fali stacji stoi gałka strojenia
  const o = odbior();
  if (audio) audio.volume = Math.max(0, Math.min(1, (st.glosnosc / 100) * o.sila));
  szum(gra ? o.szum : 0, 0.08);
}

// --- odtwarzanie -------------------------------------------------------------------------------------------------------
function odtwarzacz() {
  if (audio) return audio;
  audio = new Audio();
  audio.preload = "none";
  audio.addEventListener("ended", () => nastepny(true));
  audio.addEventListener("error", () => { if (gra) { pokazNapis("Trzaski na linii – przełączam na następne nagranie."); setTimeout(() => nastepny(false), 1500); } });
  audio.addEventListener("timeupdate", () => {
    const s = stacja();
    if (s?.rodzaj === "sluchowisko" && gra && Math.floor(audio.currentTime) % 5 === 0) {
      st.sluchowisko[s.id] = { nr: pozycja, t: Math.floor(audio.currentTime) };
      zapisz();
    }
  });
  return audio;
}
function ulozKolejke(s) {
  const n = s.nagrania.map((_, i) => i);
  if (s.rodzaj === "muzyka") for (let i = n.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [n[i], n[j]] = [n[j], n[i]]; }
  kolejka = n;
  pozycja = -1;
}
function graj(nr, od = 0) {
  const s = stacja();
  if (!s) return;
  const a = odtwarzacz(), n = s.nagrania[nr];
  a.src = n.url;
  a.volume = (st.glosnosc / 100) * odbior().sila;
  if (od) a.addEventListener("loadedmetadata", () => { try { a.currentTime = od; } catch { /* bez przewijania */ } }, { once: true });
  a.play().catch((blad) => {   // przeglądarka nie pozwoliła zagrać (albo brak pliku): radio się wyłącza i mówi o tym na ekranie
    if (blad?.name === "AbortError") return;   // przerwane przez zmianę stacji albo wyłączenie, nie błąd
    gra = false;
    przyciszTlo(false);
    odswiez();
    pokazNapis("Nie udało się zagrać. Kliknij „Włącz” jeszcze raz.");
  });
  odswiez();
}
function nastepny(poKoncu) {
  const s = stacja();
  if (!gra || !s) return;
  if (s.rodzaj === "sluchowisko") {
    const nr = pozycja < 0 ? 0 : (pozycja + 1) % s.nagrania.length;
    pozycja = nr;
    st.sluchowisko[s.id] = { nr, t: 0 };
    zapisz();
    return graj(nr);
  }
  if (pozycja + 1 >= kolejka.length) ulozKolejke(s);
  pozycja += 1;
  const nr = kolejka[pozycja], n = s.nagrania[nr], p = dane.prowadzacy;
  odUtworu += 1;
  if (poKoncu && odUtworu >= (p.co_ile || 2)) {
    odUtworu = 0;
    const tekst = `${wstaw(losuj(p.wtracenia), {})} ${wstaw(losuj(p.zapowiedzi), n)}`;
    return powiedz(tekst, () => graj(nr));
  }
  graj(nr);
}

// --- prowadzący: synteza mowy (pl-PL), a bez polskiego głosu – sam napis na skali ------------------------------------
function glosPolski() {
  const g = window.speechSynthesis?.getVoices?.() || [];
  return g.find((x) => /^pl(-|_|$)/i.test(x.lang)) || null;
}
function powiedz(tekst, potem) {
  pokazNapis(tekst);
  const glos = st.glos && glosPolski();
  clearTimeout(mowaCzas);
  mowaPotem = potem;
  if (!glos) { mowaCzas = setTimeout(() => { mowaPotem = null; if (gra) potem(); }, 2500); return; }
  const u = new SpeechSynthesisUtterance(tekst);
  u.voice = glos;
  u.lang = glos.lang;
  u.rate = 1.02;
  u.pitch = 0.9;
  u.volume = Math.min(1, (st.glosnosc / 100 + 0.15) * odbior().sila);
  const koniec = () => { if (mowa !== u) return; mowa = null; mowaPotem = null; clearTimeout(mowaCzas); if (gra) potem(); };
  u.onend = koniec;
  u.onerror = koniec;
  mowa = u;
  mowaCzas = setTimeout(koniec, 30000);   // gdyby przeglądarka nie zgłosiła końca mowy
  window.speechSynthesis.speak(u);
}
function ucisz() {
  mowa = null;
  mowaPotem = null;
  clearTimeout(mowaCzas);
  try { window.speechSynthesis?.cancel(); } catch { /* brak syntezy */ }
}
function pokazNapis(t) { const n = el("pp-radio-napis"); if (n) { n.textContent = t; n.hidden = !t; } }

function graStacje(s) {   // zaczyna program stacji, na którą wpadła gałka strojenia
  odUtworu = 0;
  if (s.rodzaj === "sluchowisko") {
    const m = st.sluchowisko[s.id];
    pozycja = m && s.nagrania[m.nr] ? m.nr : 0;
    pokazNapis("");
    return graj(pozycja, m?.t || 0);
  }
  if (!kolejka.length || pozycja < 0) ulozKolejke(s);
  const powitanie = wstaw(losuj(dane.prowadzacy.powitania), { stacja: s.nazwa, fala: s.fala });
  pozycja += 1;
  const nr = kolejka[pozycja];
  powiedz(`${powitanie} ${wstaw(losuj(dane.prowadzacy.zapowiedzi), s.nagrania[nr])}`, () => graj(nr));
  odswiez();
}
function zatrzymajStacje() {
  clearTimeout(start);
  ucisz();
  audio?.pause();
  kolejka = [];
  pozycja = -1;
  pokazNapis("");
}
function dostroj() {   // po każdej zmianie fali: wpadnięcie w zasięg stacji ją włącza (po chwili), wyjście wycisza
  const w = odbior().s;
  if (gra && (w?.id || null) !== grana) {
    zatrzymajStacje();
    grana = w?.id || null;
    if (w) start = setTimeout(() => { if (gra && grana === w.id) graStacje(w); }, 350);   // przy szybkim kręceniu nie startuje po drodze
  }
  ustawEter();
  odswiez();
}
function wlacz() {
  gra = true;
  grana = null;
  przyciszTlo(true);
  trzask();
  dostroj();
}
function wylacz() {
  gra = false;
  grana = null;
  przyciszTlo(false);
  zatrzymajStacje();
  szum(0);
  odswiez();
}

// --- odbiornik (wysuwa się spod dolnej krawędzi; rysunek w pulpit.css: .odb) -----------------------------------------------
const KAT = 270;   // obrót gałki od minimum do maksimum (stopnie)
const kat = (ulamek) => Math.round(-KAT / 2 + KAT * ulamek);
const ulamekFali = (f = st.fala) => { const z = zakres(); return (f - z.min) / (z.max - z.min); };
function htmlPanelu() {
  const d = dane;
  const skala = d.stacje.map((s) => `<button type="button" class="odb-st" data-akcja="radio-stacja" data-s="${esc(s.id)}" aria-pressed="false"
    style="--f:${ulamekFali(s.mhz).toFixed(4)}" title="${esc(s.opis)}"><b>${esc(s.fala)}</b><span>${esc(s.nazwa)}</span></button>`).join("");
  return `<div class="odb-antena" aria-hidden="true"><i></i><i></i></div>
    <div class="odb-szyld"><div><h2>${esc(d.nadawca.nazwa)}</h2><p>${esc(d.nadawca.opis)}</p></div>
      <button type="button" class="odb-schowaj" data-akcja="pp-radio" aria-label="Schowaj radio (muzyka gra dalej)">▾ Schowaj</button></div>
    <div class="odb-skala" id="pp-radio-skala" role="group" aria-label="Skala stacji (UKF, MHz): klik w nazwę stacji przestraja na nią">${skala}<i class="odb-wskazowka" aria-hidden="true"></i></div>
    <div class="odb-pulpit">
      <div class="odb-g"><div class="odb-galka odb-strojenie" id="pp-radio-stroj" role="slider" tabindex="0" aria-label="Strojenie (MHz)"><i></i></div><span>Strojenie</span></div>
      <div class="odb-ekran" aria-live="polite"><p class="odb-teraz" id="pp-radio-teraz"></p><p class="odb-napis" id="pp-radio-napis" hidden></p></div>
      <div class="odb-g"><div class="odb-galka odb-glosnosc" id="pp-radio-galka" role="slider" tabindex="0" aria-label="Głośność radia"><i></i></div><span>Głośność</span></div>
      <button type="button" class="odb-wl" id="pp-radio-wl" data-akcja="radio-wl" aria-pressed="false"></button></div>
    <div class="odb-dol"><button type="button" class="odb-link" id="pp-radio-glos" data-akcja="radio-glos" aria-pressed="${st.glos}"></button>
      <a class="odb-link" href="/nagrania-w-radiu" target="_blank" rel="noopener">Nagrania: autorzy i licencje</a></div>`;
}
function odswiez() {
  const p = el("pp-radio-panel");
  const b = el("pp-radio");
  const o = dane ? odbior() : { s: null, sila: 0, szum: 1 };
  if (b) {
    const z = b.querySelector(".pp-znak");
    if (z) { z.textContent = "♪"; z.hidden = !gra; }
    b.classList.toggle("gra", gra);
    b.title = gra && o.s ? `Radio: ${o.s.nazwa} (${o.s.fala} MHz) gra` : gra ? "Radio gra (szum między stacjami)" : "Radio";
    b.setAttribute("aria-label", b.title);
  }
  if (!p || !dane || !p.dataset.zbudowany) return;
  const { s: bliska, d } = najblizsza(st.fala);
  p.querySelectorAll(".odb-st").forEach((x) => {
    const t = x.dataset.s === bliska.id && d <= pasmo().czysto;
    x.setAttribute("aria-pressed", String(t));
    x.classList.toggle("aktywny", t);
  });
  p.style.setProperty("--f", ulamekFali().toFixed(4));
  const stroj = el("pp-radio-stroj"), gl = el("pp-radio-galka"), z = zakres();
  stroj.style.setProperty("--kat", `${kat(ulamekFali())}deg`);
  gl.style.setProperty("--kat", `${kat(st.glosnosc / 100)}deg`);
  stroj.setAttribute("aria-valuemin", z.min.toFixed(1));
  stroj.setAttribute("aria-valuemax", z.max.toFixed(1));
  stroj.setAttribute("aria-valuenow", st.fala.toFixed(1));
  stroj.setAttribute("aria-valuetext", `${fmt(st.fala)} MHz, ${o.s ? (o.sila > 0.99 ? o.s.nazwa : `blisko: ${o.s.nazwa}`) : "szum między stacjami"}`);
  gl.setAttribute("aria-valuemin", "0");
  gl.setAttribute("aria-valuemax", "100");
  gl.setAttribute("aria-valuenow", String(Math.round(st.glosnosc)));
  gl.setAttribute("aria-valuetext", `${Math.round(st.glosnosc)} procent`);
  p.classList.toggle("gra", gra);
  const wl = el("pp-radio-wl");
  wl.textContent = gra ? "■ Wyłącz" : "▶ Włącz";
  wl.setAttribute("aria-pressed", String(gra));
  wl.classList.toggle("aktywny", gra);
  const s = stacja();
  const nagr = gra && s && pozycja >= 0 ? s.nagrania[s.rodzaj === "muzyka" ? kolejka[pozycja] : pozycja] : null;
  const mhz = `${fmt(st.fala)} MHz`;
  el("pp-radio-teraz").innerHTML = !gra ? `<small>Wyłączone</small> ${mhz}${o.s ? ` · ${esc(o.s.nazwa)}` : ""}`
    : nagr ? `<small>Na antenie ♪ · ${mhz}</small> <b>${esc(nagr.tytul)}</b> – ${esc(nagr.wykonawca)}${nagr.rok ? ` (${esc(String(nagr.rok))})` : ""}`
      : o.s ? `<small>Na antenie ♪ · ${mhz}</small> ${esc(o.s.nazwa)}: ${esc(o.s.opis)}`
        : `<small>Szum eteru ♪ · ${mhz}</small> Nic nie nadaje. Kręć gałką strojenia.`;
  const g = el("pp-radio-glos");
  g.textContent = `Głos prowadzącego: ${st.glos ? "włączony" : "wyłączony"}`;
  g.setAttribute("aria-pressed", String(st.glos));
}
function zmienGlosnosc(v) {
  st.glosnosc = Math.max(0, Math.min(100, v));
  zapisz();
  ustawEter();
  odswiez();
}
function zmienFale(f) {
  const z = zakres();
  st.fala = Math.max(z.min, Math.min(z.max, f));
  zapisz();
  dostroj();
}

// pokrętło: przeciąganie po okręgu (mysz, palec), kółko myszy, strzałki; wartość i obrót gałki biorą się z tego samego stanu
function pokretlo(w, { min, max, get, ustaw, krok }) {
  let ost = null;
  const katKursora = (e) => { const r = w.getBoundingClientRect(); return (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI; };
  const zmien = (v) => ustaw(Math.round(Math.max(min(), Math.min(max(), v)) * 1000) / 1000);
  w.addEventListener("pointerdown", (e) => {
    if (e.button > 0) return;
    ost = katKursora(e);
    try { w.setPointerCapture?.(e.pointerId); } catch { /* bez przechwycenia */ }
    w.classList.add("kreci");
    w.focus?.({ preventScroll: true });
    e.preventDefault();
  });
  w.addEventListener("pointermove", (e) => {
    if (ost == null) return;
    const a = katKursora(e);
    let d = a - ost;
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    ost = a;
    zmien(get() + (d / KAT) * (max() - min()));
  });
  const koniec = () => { ost = null; w.classList.remove("kreci"); };
  w.addEventListener("pointerup", koniec);
  w.addEventListener("pointercancel", koniec);
  w.addEventListener("wheel", (e) => { e.preventDefault(); zmien(Math.round(get() / krok) * krok + (e.deltaY < 0 ? 1 : -1) * krok); }, { passive: false });
  w.addEventListener("keydown", (e) => {
    const mnoznik = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 5, PageDown: -5 }[e.key];
    if (mnoznik) zmien(Math.round(get() / krok) * krok + mnoznik * krok);
    else if (e.key === "Home") zmien(min());
    else if (e.key === "End") zmien(max());
    else return;
    e.preventDefault();
    e.stopPropagation();
  });
}

export const radioOtwarte = () => !!el("pp-radio-panel") && !el("pp-radio-panel").hidden;
export function zamknijRadio() {
  const p = el("pp-radio-panel");
  if (p) p.hidden = true;
  el("pp-radio")?.setAttribute("aria-expanded", "false");
}
export async function przelaczRadio() {
  const p = el("pp-radio-panel");
  if (!p.hidden) return zamknijRadio();
  await pobierz();
  if (!p.dataset.zbudowany) {
    p.innerHTML = htmlPanelu();
    p.dataset.zbudowany = "1";
    pokretlo(el("pp-radio-stroj"), { min: () => zakres().min, max: () => zakres().max, get: () => st.fala, ustaw: zmienFale, krok: 0.1 });
    pokretlo(el("pp-radio-galka"), { min: () => 0, max: () => 100, get: () => st.glosnosc, ustaw: zmienGlosnosc, krok: 5 });
    p.addEventListener("keydown", (e) => {   // strzałki na skali: poprzednia i następna stacja
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!d || !e.target.closest?.(".odb-skala")) return;
      e.preventDefault();
      AKCJE_RADIA["radio-strojenie"]({ dataset: { d: String(d) } }).then(() => p.querySelector(".odb-st.aktywny")?.focus?.({ preventScroll: true }));
    });
  }
  p.hidden = false;
  el("pp-radio")?.setAttribute("aria-expanded", "true");
  odswiez();
  el("pp-radio-wl").focus({ preventScroll: true });
}

export const AKCJE_RADIA = {
  "pp-radio": () => przelaczRadio(),
  "radio-wl": async () => { await pobierz(); if (gra) wylacz(); else wlacz(); },
  "radio-stacja": async (e) => {   // klik w nazwę stacji na skali: przestraja prosto na nią i włącza radio (jak klawisz w starym odbiorniku)
    await pobierz();
    const s = dane.stacje.find((x) => x.id === e.dataset.s);
    if (!s) return;
    st.fala = s.mhz;
    zapisz();
    if (gra) dostroj(); else wlacz();
  },
  "radio-strojenie": async (e) => {   // poprzednia (d = -1) albo następna (d = 1) stacja względem fali gałki, z zawinięciem
    await pobierz();
    const lista = [...dane.stacje].sort((a, b) => a.mhz - b.mhz), n = lista.length;
    const i = lista.findIndex((x) => Math.abs(x.mhz - st.fala) < 0.05);
    const d = +e.dataset.d || 1;
    const cel = i >= 0 ? lista[(i + d + n) % n]
      : (d > 0 ? lista.find((x) => x.mhz > st.fala) || lista[0] : [...lista].reverse().find((x) => x.mhz < st.fala) || lista[n - 1]);
    st.fala = cel.mhz;
    zapisz();
    if (gra) dostroj(); else wlacz();
  },
  "radio-glos": () => {   // wyłączenie głosu w trakcie zapowiedzi: od razu następne nagranie
    st.glos = !st.glos;
    zapisz();
    const potem = mowaPotem;
    if (!st.glos && potem) { ucisz(); if (gra) potem(); }
    odswiez();
  },
};
