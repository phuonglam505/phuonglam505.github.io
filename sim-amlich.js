(() => {
  "use strict";

  const PI = Math.PI;
  const TZ = 7;
  const CAN = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];
  const CHI = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
  const WEEKDAYS = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
  const HOUR_RANGES = [
    "Tý (23-1h)", "Sửu (1-3h)", "Dần (3-5h)", "Mão (5-7h)",
    "Thìn (7-9h)", "Tỵ (9-11h)", "Ngọ (11-13h)", "Mùi (13-15h)",
    "Thân (15-17h)", "Dậu (17-19h)", "Tuất (19-21h)", "Hợi (21-23h)"
  ];
  const LUCKY_BY_CHI = [
    [0, 1, 3, 6, 8, 9], [2, 3, 5, 8, 10, 11], [0, 1, 4, 5, 7, 10],
    [0, 2, 3, 6, 7, 9], [2, 4, 5, 8, 9, 11], [1, 4, 6, 7, 10, 11]
  ];
  const INT = (d) => Math.floor(d);
  const pad2 = (n) => String(n).padStart(2, "0");

  function jdFromDate(dd, mm, yy) {
    const a = INT((14 - mm) / 12), y = yy + 4800 - a, m = mm + 12 * a - 3;
    let jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - INT(y / 100) + INT(y / 400) - 32045;
    if (jd < 2299161) jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - 32083;
    return jd;
  }
  function jdToDate(jd) {
    let a, b, c;
    if (jd > 2299160) { a = jd + 32044; b = INT((4 * a + 3) / 146097); c = a - INT((b * 146097) / 4); }
    else { b = 0; c = jd + 32082; }
    const d = INT((4 * c + 3) / 1461), e = c - INT((1461 * d) / 4), m = INT((5 * e + 2) / 153);
    return { day: e - INT((153 * m + 2) / 5) + 1, month: m + 3 - 12 * INT(m / 10), year: b * 100 + d - 4800 + INT(m / 10) };
  }
  function newMoon(k) {
    const T = k / 1236.85, T2 = T * T, T3 = T2 * T, dr = PI / 180;
    let Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
    Jd1 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
    const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
    const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
    const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
    let C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
    C1 -= 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr) + 0.0004 * Math.sin(dr * 3 * Mpr);
    C1 += 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr)) - 0.0074 * Math.sin(dr * (M - Mpr));
    C1 += 0.0004 * Math.sin(dr * (2 * F + M)) - 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr));
    C1 += 0.001 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
    const dt = T < -11 ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3 : -0.000278 + 0.000265 * T + 0.000262 * T2;
    return Jd1 + C1 - dt;
  }
  const getNewMoonDay = (k, tz) => INT(newMoon(k) + 0.5 + tz / 24);
  function sunLon(jdn) {
    const T = (jdn - 2451545.0) / 36525, T2 = T * T, dr = PI / 180;
    const M = 357.5291 + 35999.0503 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
    const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
    let DL = (1.9146 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M) + (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.00029 * Math.sin(dr * 3 * M);
    let L = (L0 + DL) * dr;
    L -= PI * 2 * INT(L / (PI * 2));
    return L;
  }
  const getSunLon = (d, tz) => INT((sunLon(d - 0.5 - tz / 24) / PI) * 6);
  function getM11(yy, tz) {
    const k = INT((jdFromDate(31, 12, yy) - 2415021) / 29.530588853);
    let nm = getNewMoonDay(k, tz);
    if (getSunLon(nm, tz) >= 9) nm = getNewMoonDay(k - 1, tz);
    return nm;
  }
  function getLeapOff(a11, tz) {
    const k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5);
    let last = 0, i = 1, arc = getSunLon(getNewMoonDay(k + i, tz), tz);
    do { last = arc; i++; arc = getSunLon(getNewMoonDay(k + i, tz), tz); } while (arc !== last && i < 14);
    return i - 1;
  }
  function solarToLunar(dd, mm, yy, tz = TZ) {
    const jd = jdFromDate(dd, mm, yy);
    const k = INT((jd - 2415021.076998695) / 29.530588853);
    let ms = getNewMoonDay(k + 1, tz);
    if (ms > jd) ms = getNewMoonDay(k, tz);
    let a11 = getM11(yy, tz), b11 = a11, ly;
    if (a11 >= ms) { ly = yy; a11 = getM11(yy - 1, tz); } else { ly = yy + 1; b11 = getM11(yy + 1, tz); }
    const ld = jd - ms + 1, diff = INT((ms - a11) / 29);
    let leap = false, lm = diff + 11;
    if (b11 - a11 > 365) { const lo = getLeapOff(a11, tz); if (diff >= lo) { lm = diff + 10; if (diff === lo) leap = true; } }
    if (lm > 12) lm -= 12;
    if (lm >= 11 && diff < 4) ly -= 1;
    return { day: ld, month: lm, year: ly, leap, jd };
  }
  function lunarToSolar(ld, lm, ly, leap = false, tz = TZ) {
    let a11, b11;
    if (lm < 11) { a11 = getM11(ly - 1, tz); b11 = getM11(ly, tz); } else { a11 = getM11(ly, tz); b11 = getM11(ly + 1, tz); }
    const k = INT(0.5 + (a11 - 2415021.076998695) / 29.530588853);
    let off = lm - 11; if (off < 0) off += 12;
    if (b11 - a11 > 365) {
      const lo = getLeapOff(a11, tz);
      let lMon = lo - 2; if (lMon < 0) lMon += 12;
      if (leap && lm !== lMon) return null;
      if (leap || off >= lo) off += 1;
    } else if (leap) return null;
    const ms = getNewMoonDay(k + off, tz), nextMs = getNewMoonDay(k + off + 1, tz);
    if (ld < 1 || ld > nextMs - ms) return null;
    const jd = ms + ld - 1;
    return { ...jdToDate(jd), jd };
  }
  const yearCC = (y) => `${CAN[(y + 6) % 10]} ${CHI[(y + 8) % 12]}`;
  const monthCC = (m, y) => `${CAN[(y * 12 + m + 3) % 10]} ${CHI[(m + 1) % 12]}`;
  const dayCC = (jd) => ({ text: `${CAN[(jd + 9) % 10]} ${CHI[(jd + 1) % 12]}`, chiIdx: (jd + 1) % 12 });
  const luckyText = (chiIdx) => LUCKY_BY_CHI[chiIdx % 6].map((i) => HOUR_RANGES[i]).join(", ");

  // 1. Populate Live Simulated Widget
  const widget = document.getElementById("alWidget");
  const now = new Date();
  const lNow = solarToLunar(now.getDate(), now.getMonth() + 1, now.getFullYear());
  const dCC = dayCC(lNow.jd);

  document.getElementById("alWSolDay").textContent = pad2(now.getDate());
  document.getElementById("alWSolSub").textContent = `Thg ${now.getMonth() + 1} · ${now.getFullYear()}`;
  document.getElementById("alWLunDay").textContent = pad2(lNow.day);
  document.getElementById("alWLunSub").textContent = `Thg ${lNow.month}${lNow.leap ? "N" : ""} ${yearCC(lNow.year)}`;
  document.getElementById("alWCanChi").textContent = `Ngày ${dCC.text} · Tháng ${monthCC(lNow.month, lNow.year)}`;
  document.getElementById("alWLucky").textContent = `Giờ tốt: ${luckyText(dCC.chiIdx)}`;

  function tickWidgetClock() {
    const t = new Date();
    document.getElementById("alWClock").textContent = `${pad2(t.getHours())}:${pad2(t.getMinutes())}`;
    const hDeg = ((t.getHours() % 12) + t.getMinutes() / 60) * 30;
    const mDeg = t.getMinutes() * 6;
    document.getElementById("alHandH").style.transform = `rotate(${hDeg}deg)`;
    document.getElementById("alHandM").style.transform = `rotate(${mDeg}deg)`;
  }
  tickWidgetClock();
  setInterval(tickWidgetClock, 15000);

  let state = { shape: "vertical", theme: "lacquer", mode: "full", size: "md" };

  function applyWidgetState() {
    widget.className = `al-widget theme-${state.theme} size-${state.size}` +
      (state.shape !== "vertical" ? ` shape-${state.shape}` : "");

    const isCircle = state.shape === "circle";
    document.getElementById("alWAuspicious").hidden = isCircle || (state.mode !== "full" && state.mode !== "auspicious");
    document.getElementById("alWWeather").hidden = isCircle || (state.mode !== "full" && state.mode !== "weather");
    document.getElementById("alWReminder").hidden = state.mode === "compact";
  }

  function bindPillGroup(containerId, key) {
    const box = document.getElementById(containerId);
    box.querySelectorAll(".opt-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        box.querySelectorAll(".opt-pill").forEach((b) => b.classList.toggle("active", b === btn));
        state[key] = btn.dataset.val;
        applyWidgetState();
      });
    });
  }
  bindPillGroup("alShapeBtns", "shape");
  bindPillGroup("alThemeBtns", "theme");
  bindPillGroup("alModeBtns", "mode");
  bindPillGroup("alSizeBtns", "size");
  applyWidgetState();

  // 2. Festive Canvas Simulator
  const canvas = document.getElementById("alFestiveCanvas");
  const ctx = canvas.getContext("2d");
  let festive = "none", parts = [], sparks = [], cw = 0, ch = 0, tick = 0, raf = null;

  function resizeC() {
    const r = canvas.parentElement.getBoundingClientRect();
    cw = r.width; ch = r.height;
    canvas.width = Math.floor(cw); canvas.height = Math.floor(ch);
  }
  function makeP(randY) {
    if (festive === "midautumn") return { x: Math.random() * cw, y: randY ? Math.random() * ch : ch + 18, r: 7 + Math.random() * 6, vy: -(0.4 + Math.random() * 0.5), vx: (Math.random() - 0.5) * 0.3, ph: Math.random() * 6 };
    if (festive === "christmas") return { x: Math.random() * cw, y: randY ? Math.random() * ch : -8, r: 1.5 + Math.random() * 3, vy: 0.5 + Math.random() * 0.9, vx: (Math.random() - 0.5) * 0.4 };
    return { x: Math.random() * cw, y: randY ? Math.random() * ch : -10, r: 3 + Math.random() * 3, vy: 0.55 + Math.random() * 0.7, vx: (Math.random() - 0.5) * 0.6, col: festive === "tet" ? (Math.random() > 0.45 ? "#facc15" : "#fb7185") : "#fde047" };
  }
  function burst() {
    const cx = cw * (0.2 + Math.random() * 0.6), cy = ch * (0.15 + Math.random() * 0.4);
    const cols = festive === "tet" ? ["#fde047", "#fb7185", "#f97316"] : ["#ef4444", "#facc15", "#38bdf8"];
    const col = cols[Math.floor(Math.random() * cols.length)];
    for (let i = 0; i < 20; i++) {
      const a = (PI * 2 * i) / 20, s = 1 + Math.random() * 2.2;
      sparks.push({ x: cx, y: cy, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, col });
    }
  }
  function loop() {
    if (festive === "none") { ctx.clearRect(0, 0, cw, ch); raf = null; return; }
    ctx.clearRect(0, 0, cw, ch);
    tick++;
    if ((festive === "tet" || festive === "national") && tick % 48 === 0) burst();
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i]; s.x += s.vx; s.y += s.vy; s.vy += 0.03; s.life -= 0.02;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      ctx.globalAlpha = s.life * 0.8; ctx.fillStyle = s.col; ctx.beginPath(); ctx.arc(s.x, s.y, 2.2, 0, PI * 2); ctx.fill();
    }
    parts.forEach((p, idx) => {
      p.x += p.vx; p.y += p.vy;
      if (festive === "midautumn") {
        p.x += Math.sin(tick * 0.025 + p.ph) * 0.25;
        ctx.globalAlpha = 0.65; ctx.fillStyle = "#f59e0b"; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r, p.r * 1.25, 0, 0, PI * 2); ctx.fill();
        if (p.y < -20) parts[idx] = makeP(false);
      } else if (festive === "christmas") {
        ctx.globalAlpha = 0.75; ctx.fillStyle = "#f8fafc"; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, PI * 2); ctx.fill();
        if (p.y > ch + 10) parts[idx] = makeP(false);
      } else {
        ctx.globalAlpha = 0.65; ctx.fillStyle = p.col; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r, p.r * 0.55, tick * 0.02, 0, PI * 2); ctx.fill();
        if (p.y > ch + 12) parts[idx] = makeP(false);
      }
    });
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(loop);
  }
  document.getElementById("alFestiveBtns").querySelectorAll(".opt-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById("alFestiveBtns").querySelectorAll(".opt-pill").forEach((b) => b.classList.toggle("active", b === btn));
      festive = btn.dataset.val;
      resizeC();
      parts = []; sparks = [];
      if (festive !== "none") {
        for (let i = 0; i < (festive === "midautumn" ? 14 : 28); i++) parts.push(makeP(true));
        if (festive === "tet" || festive === "national") burst();
        if (!raf) raf = requestAnimationFrame(loop);
      } else {
        ctx.clearRect(0, 0, cw, ch);
      }
    });
  });
  window.addEventListener("resize", resizeC);
  resizeC();

  // 3. Bidirectional Converter
  const solIn = document.getElementById("alConvSolarIn");
  const s2lOut = document.getElementById("alConvS2LOut");
  const l2sOut = document.getElementById("alConvL2SOut");

  function setTodaySol() {
    solIn.value = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
  }
  function runS2L() {
    if (!solIn.value) return;
    const [yy, mm, dd] = solIn.value.split("-").map(Number);
    const l = solarToLunar(dd, mm, yy);
    const dc = dayCC(l.jd);
    const wd = WEEKDAYS[new Date(yy, mm - 1, dd).getDay()];
    s2lOut.innerHTML = `<strong>Ngày ${l.day}/${l.month}${l.leap ? " (Nhuận)" : ""} năm ${yearCC(l.year)} (${l.year})</strong>` +
      `${wd} · Ngày ${dc.text}, Tháng ${monthCC(l.month, l.year)}<br/>Giờ tốt: ${luckyText(dc.chiIdx)}`;
  }
  function runL2S() {
    const d = Number(document.getElementById("alLD").value);
    const m = Number(document.getElementById("alLM").value);
    const y = Number(document.getElementById("alLY").value);
    const leap = document.getElementById("alLLeap").checked;
    const s = lunarToSolar(d, m, y, leap);
    if (!s) {
      l2sOut.innerHTML = `<strong>Không tồn tại ngày Âm lịch này</strong>Kiểm tra lại tháng nhuận hoặc số ngày (1–29/30).`;
      return;
    }
    const dc = dayCC(s.jd);
    const wd = WEEKDAYS[new Date(s.year, s.month - 1, s.day).getDay()];
    l2sOut.innerHTML = `<strong>${wd}, ${pad2(s.day)}/${pad2(s.month)}/${s.year} (Dương lịch)</strong>` +
      `Ngày ${dc.text} · Tháng ${monthCC(m, y)} · Năm ${yearCC(y)}`;
  }
  setTodaySol();
  runS2L();
  runL2S();
  solIn.addEventListener("input", runS2L);
  document.getElementById("alConvTodayBtn").addEventListener("click", () => { setTodaySol(); runS2L(); });
  ["alLD", "alLM", "alLY", "alLLeap"].forEach((id) => document.getElementById(id).addEventListener("input", runL2S));
})();
