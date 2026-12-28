(() => {
  "use strict";

  // ------------------------------------------------------------------------
  // 0. Light / Dark Theme Toggle (persisted across all pages)
  // ------------------------------------------------------------------------
  const rootEl = document.documentElement;
  const themeBtn = document.getElementById("themeToggle");
  const themeIcon = document.getElementById("themeIcon");

  function setTheme(theme) {
    rootEl.setAttribute("data-theme", theme);
    const icon = theme === "light" ? "🌙" : "☀️";
    const tip = theme === "light" ? "Chuyển sang giao diện Tối" : "Chuyển sang giao diện Sáng";
    if (themeIcon) themeIcon.textContent = icon;
    document.querySelectorAll(".theme-icon-sync").forEach((el) => { el.textContent = icon; });
    [themeBtn, document.getElementById("pwaThemeToggle")].forEach((b) => {
      if (b) b.title = tip;
    });
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute("content", theme === "light" ? "#f1f4f9" : "#090c12");
    try { localStorage.setItem("pl-theme-v2", theme); } catch {}
  }

  let initialTheme = "light";
  try {
    const saved = localStorage.getItem("pl-theme-v2");
    if (saved === "light" || saved === "dark") initialTheme = saved;
  } catch {}
  setTheme(initialTheme);

  const toggleTheme = () => {
    const next = rootEl.getAttribute("data-theme") === "light" ? "dark" : "light";
    setTheme(next);
  };
  if (themeBtn) themeBtn.addEventListener("click", toggleTheme);
  const pwaThemeBtn = document.getElementById("pwaThemeToggle");
  if (pwaThemeBtn) pwaThemeBtn.addEventListener("click", toggleTheme);

  // ------------------------------------------------------------------------
  // 1. Mobile Menu & Software Dropdown (shared across all 6 pages)
  // ------------------------------------------------------------------------
  const menuToggle = document.getElementById("menuToggle");
  const mobileMenu = document.getElementById("mobileMenu");
  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", () => {
      const open = !mobileMenu.hidden;
      mobileMenu.hidden = open;
      menuToggle.setAttribute("aria-expanded", String(!open));
    });
    mobileMenu.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        mobileMenu.hidden = true;
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  const navDrop = document.getElementById("navSoftwareDrop");
  if (navDrop) {
    const dropBtn = navDrop.querySelector(".nav-drop-btn");
    const setDropOpen = (open) => {
      navDrop.classList.toggle("is-open", open);
      if (dropBtn) dropBtn.setAttribute("aria-expanded", String(open));
    };
    if (dropBtn) {
      dropBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        setDropOpen(!navDrop.classList.contains("is-open"));
      });
    }
    document.addEventListener("click", (e) => {
      if (navDrop.classList.contains("is-open") && !navDrop.contains(e.target)) {
        setDropOpen(false);
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && navDrop.classList.contains("is-open")) {
        setDropOpen(false);
      }
    });
  }

  const lunarCard = document.getElementById("lich-am");
  function pulseLunarCard() {
    if (!lunarCard) return;
    lunarCard.classList.remove("cal-pulse");
    void lunarCard.offsetWidth;
    lunarCard.classList.add("cal-pulse");
    setTimeout(() => lunarCard.classList.remove("cal-pulse"), 1300);
  }
  if (lunarCard) {
    document.querySelectorAll("[data-lunar-jump]").forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        lunarCard.scrollIntoView({ behavior: "smooth", block: "center" });
        pulseLunarCard();
      });
    });
    if (window.location.hash === "#lich-am") {
      setTimeout(pulseLunarCard, 250);
    }
  }

  // ------------------------------------------------------------------------
  // 2. Copy Buttons (used on detail pages like am-lich.html)
  // ------------------------------------------------------------------------
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const el = document.getElementById(btn.dataset.copy);
      if (!el) return;
      try {
        await navigator.clipboard.writeText(el.textContent.trim());
        btn.textContent = "Đã sao chép ✓";
        setTimeout(() => { btn.textContent = "Sao chép"; }, 1600);
      } catch {
        btn.textContent = "Ctrl + C";
      }
    });
  });

  // ------------------------------------------------------------------------
  // 3. Lightbox & Studio Preview Switchers (detail pages)
  // ------------------------------------------------------------------------
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCap = document.getElementById("lightboxCap");

  function openLightbox(src, cap) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = cap || "";
    if (lightboxCap) lightboxCap.textContent = cap || "";
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
  }

  if (lightbox) {
    const closeBtn = document.getElementById("lightboxClose");
    if (closeBtn) closeBtn.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLightbox(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !lightbox.hidden) closeLightbox(); });
  }

  // Generic studio gallery switcher (reads data-src / data-cap from tab buttons)
  const studioImg = document.getElementById("studioImg");
  const studioZoom = document.getElementById("studioZoom");
  if (studioImg) {
    let curSrc = studioImg.getAttribute("src");
    let curCap = studioImg.getAttribute("alt") || "";

    document.querySelectorAll(".tab-pill[data-src]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextSrc = btn.dataset.src;
        const nextCap = btn.dataset.cap || btn.textContent.trim();
        if (!nextSrc || nextSrc === curSrc) return;
        curSrc = nextSrc;
        curCap = nextCap;
        document.querySelectorAll(".tab-pill[data-src]").forEach((b) => {
          const active = b === btn;
          b.classList.toggle("active", active);
          b.setAttribute("aria-selected", String(active));
        });
        studioImg.classList.add("switching");
        setTimeout(() => {
          studioImg.src = curSrc;
          studioImg.alt = curCap;
          studioImg.classList.remove("switching");
        }, 120);
      });
    });

    studioImg.addEventListener("click", () => openLightbox(curSrc, curCap));
    if (studioZoom) studioZoom.addEventListener("click", () => openLightbox(curSrc, curCap));
  }

  // Click-to-zoom Lightbox for all full visual feature showcase images & wallpaper tiles
  document.querySelectorAll("[data-zoom-src]").forEach((el) => {
    el.addEventListener("click", () => {
      openLightbox(el.dataset.zoomSrc, el.dataset.zoomCap || el.getAttribute("alt") || "");
    });
  });

  // ------------------------------------------------------------------------
  // 4. Mini Rename Tester (vn-file-renamer.html)
  // ------------------------------------------------------------------------
  const simInput = document.getElementById("simInput");
  if (simInput) {
    const updateMiniSim = () => {
      const raw = simInput.value.trim();
      const stripVn = document.getElementById("simVn").checked;
      const stripSpec = document.getElementById("simSpec").checked;
      const toLower = document.getElementById("simLower").checked;
      const outEl = document.getElementById("simOutput");
      if (!raw) { outEl.textContent = "—"; return; }
      let base = raw;
      let ext = "";
      const dot = raw.lastIndexOf(".");
      if (dot > 0 && raw.length - dot <= 7) {
        base = raw.slice(0, dot);
        ext = raw.slice(dot).toLowerCase();
      }
      if (stripVn) {
        base = base.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").normalize("NFC");
      }
      if (stripSpec) {
        base = base.replace(/[^\p{L}\p{N}]+/gu, "_").replace(/^_+|_+$/g, "");
      }
      if (toLower) base = base.toLocaleLowerCase("vi-VN");
      outEl.textContent = (base || "unnamed") + ext;
    };
    ["simInput", "simVn", "simSpec", "simLower"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener("input", updateMiniSim);
        el.addEventListener("change", updateMiniSim);
      }
    });
    updateMiniSim();
  }

  // ------------------------------------------------------------------------
  // 5. Vietnamese Astronomical Lunar Calendar Widget (index.html only)
  // ------------------------------------------------------------------------
  if (!document.getElementById("calClock")) return;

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
  const LUCKY_HOURS_BY_CHI = [
    [0, 1, 3, 6, 8, 9],
    [2, 3, 5, 8, 10, 11],
    [0, 1, 4, 5, 7, 10],
    [0, 2, 3, 6, 7, 9],
    [2, 4, 5, 8, 9, 11],
    [1, 4, 6, 7, 10, 11]
  ];

  const INT = (d) => Math.floor(d);
  const pad2 = (n) => String(n).padStart(2, "0");

  function jdFromDate(dd, mm, yy) {
    const a = INT((14 - mm) / 12);
    const y = yy + 4800 - a;
    const m = mm + 12 * a - 3;
    let jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - INT(y / 100) + INT(y / 400) - 32045;
    if (jd < 2299161) {
      jd = dd + INT((153 * m + 2) / 5) + 365 * y + INT(y / 4) - 32083;
    }
    return jd;
  }

  function jdToDate(jd) {
    let a, b, c;
    if (jd > 2299160) {
      a = jd + 32044;
      b = INT((4 * a + 3) / 146097);
      c = a - INT((b * 146097) / 4);
    } else {
      b = 0;
      c = jd + 32082;
    }
    const d = INT((4 * c + 3) / 1461);
    const e = c - INT((1461 * d) / 4);
    const m = INT((5 * e + 2) / 153);
    const day = e - INT((153 * m + 2) / 5) + 1;
    const month = m + 3 - 12 * INT(m / 10);
    const year = b * 100 + d - 4800 + INT(m / 10);
    return { day, month, year };
  }

  function newMoon(k) {
    const T = k / 1236.85;
    const T2 = T * T;
    const T3 = T2 * T;
    const dr = PI / 180;
    let Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
    Jd1 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
    const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
    const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
    const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
    let C1 = (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
    C1 -= 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(dr * 2 * Mpr);
    C1 -= 0.0004 * Math.sin(dr * 3 * Mpr);
    C1 += 0.0104 * Math.sin(dr * 2 * F) - 0.0051 * Math.sin(dr * (M + Mpr));
    C1 -= 0.0074 * Math.sin(dr * (M - Mpr)) + 0.0004 * Math.sin(dr * (2 * F + M));
    C1 -= 0.0004 * Math.sin(dr * (2 * F - M)) - 0.0006 * Math.sin(dr * (2 * F + Mpr));
    C1 += 0.001 * Math.sin(dr * (2 * F - Mpr)) + 0.0005 * Math.sin(dr * (2 * Mpr + M));
    const deltat = T < -11
      ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3
      : -0.000278 + 0.000265 * T + 0.000262 * T2;
    return Jd1 + C1 - deltat;
  }

  const getNewMoonDay = (k, tz) => INT(newMoon(k) + 0.5 + tz / 24);

  function sunLongitude(jdn) {
    const T = (jdn - 2451545.0) / 36525;
    const T2 = T * T;
    const dr = PI / 180;
    const M = 357.5291 + 35999.0503 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
    const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
    let DL = (1.9146 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M);
    DL += (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) + 0.00029 * Math.sin(dr * 3 * M);
    let L = (L0 + DL) * dr;
    L -= PI * 2 * INT(L / (PI * 2));
    return L;
  }

  const getSunLongitude = (dayNumber, tz) => INT((sunLongitude(dayNumber - 0.5 - tz / 24) / PI) * 6);

  function getLunarMonth11(yy, tz) {
    const off = jdFromDate(31, 12, yy) - 2415021;
    const k = INT(off / 29.530588853);
    let nm = getNewMoonDay(k, tz);
    if (getSunLongitude(nm, tz) >= 9) nm = getNewMoonDay(k - 1, tz);
    return nm;
  }

  function getLeapMonthOffset(a11, tz) {
    const k = INT((a11 - 2415021.076998695) / 29.530588853 + 0.5);
    let last = 0;
    let i = 1;
    let arc = getSunLongitude(getNewMoonDay(k + i, tz), tz);
    do {
      last = arc;
      i++;
      arc = getSunLongitude(getNewMoonDay(k + i, tz), tz);
    } while (arc !== last && i < 14);
    return i - 1;
  }

  function solarToLunar(dd, mm, yy, tz = TZ) {
    const dayNumber = jdFromDate(dd, mm, yy);
    const k = INT((dayNumber - 2415021.076998695) / 29.530588853);
    let monthStart = getNewMoonDay(k + 1, tz);
    if (monthStart > dayNumber) monthStart = getNewMoonDay(k, tz);
    let a11 = getLunarMonth11(yy, tz);
    let b11 = a11;
    let lunarYear;
    if (a11 >= monthStart) {
      lunarYear = yy;
      a11 = getLunarMonth11(yy - 1, tz);
    } else {
      lunarYear = yy + 1;
      b11 = getLunarMonth11(yy + 1, tz);
    }
    const lunarDay = dayNumber - monthStart + 1;
    const diff = INT((monthStart - a11) / 29);
    let lunarLeap = false;
    let lunarMonth = diff + 11;
    if (b11 - a11 > 365) {
      const leapDiff = getLeapMonthOffset(a11, tz);
      if (diff >= leapDiff) {
        lunarMonth = diff + 10;
        if (diff === leapDiff) lunarLeap = true;
      }
    }
    if (lunarMonth > 12) lunarMonth -= 12;
    if (lunarMonth >= 11 && diff < 4) lunarYear -= 1;
    return { day: lunarDay, month: lunarMonth, year: lunarYear, leap: lunarLeap, jd: dayNumber };
  }

  function lunarToSolar(lunarDay, lunarMonth, lunarYear, lunarLeap = false, tz = TZ) {
    let a11, b11;
    if (lunarMonth < 11) {
      a11 = getLunarMonth11(lunarYear - 1, tz);
      b11 = getLunarMonth11(lunarYear, tz);
    } else {
      a11 = getLunarMonth11(lunarYear, tz);
      b11 = getLunarMonth11(lunarYear + 1, tz);
    }
    const k = INT(0.5 + (a11 - 2415021.076998695) / 29.530588853);
    let off = lunarMonth - 11;
    if (off < 0) off += 12;
    if (b11 - a11 > 365) {
      const leapOff = getLeapMonthOffset(a11, tz);
      let leapMonth = leapOff - 2;
      if (leapMonth < 0) leapMonth += 12;
      if (lunarLeap && lunarMonth !== leapMonth) return null;
      if (lunarLeap || off >= leapOff) off += 1;
    } else if (lunarLeap) {
      return null;
    }
    const monthStart = getNewMoonDay(k + off, tz);
    const jd = monthStart + lunarDay - 1;
    return { ...jdToDate(jd), jd };
  }

  const getYearCanChi = (y) => `${CAN[(y + 6) % 10]} ${CHI[(y + 8) % 12]}`;
  const getMonthCanChi = (m, y) => `${CAN[(y * 12 + m + 3) % 10]} ${CHI[(m + 1) % 12]}`;
  const getDayCanChi = (jd) => ({ text: `${CAN[(jd + 9) % 10]} ${CHI[(jd + 1) % 12]}`, chiIdx: (jd + 1) % 12 });
  const getLuckyHours = (chiIdx) => LUCKY_HOURS_BY_CHI[chiIdx % 6].map((i) => HOUR_RANGES[i]).join(", ");

  function getHoliday(sd, sm, ld, lm, leap) {
    const out = [];
    if (!leap) {
      if (lm === 1 && ld === 1) out.push("Mùng 1 Tết Nguyên Đán");
      else if (lm === 1 && ld === 2) out.push("Mùng 2 Tết Nguyên Đán");
      else if (lm === 1 && ld === 3) out.push("Mùng 3 Tết Nguyên Đán");
      else if (lm === 1 && ld === 15) out.push("Rằm tháng Giêng");
      else if (lm === 3 && ld === 10) out.push("Giỗ Tổ Hùng Vương");
      else if (lm === 4 && ld === 15) out.push("Lễ Phật Đản");
      else if (lm === 5 && ld === 5) out.push("Tết Đoan Ngọ");
      else if (lm === 7 && ld === 15) out.push("Lễ Vu Lan (Rằm tháng 7)");
      else if (lm === 8 && ld === 15) out.push("Tết Trung Thu");
      else if (lm === 12 && ld === 23) out.push("Ông Công Ông Táo");
    }
    if (sm === 1 && sd === 1) out.push("Tết Dương lịch");
    if (sm === 4 && sd === 30) out.push("Ngày Giải phóng miền Nam 30/4");
    if (sm === 5 && sd === 1) out.push("Quốc tế Lao động 1/5");
    if (sm === 7 && sd === 27) out.push("Ngày Thương binh – Liệt sĩ 27/7");
    if (sm === 9 && sd === 2) out.push("Quốc khánh 2/9");
    if (sm === 11 && sd === 20) out.push("Ngày Nhà giáo Việt Nam 20/11");
    if (sm === 12 && sd === 25) out.push("Lễ Giáng Sinh");
    return out.join(" · ");
  }

  const todayDate = new Date();
  const todayObj = { d: todayDate.getDate(), m: todayDate.getMonth() + 1, y: todayDate.getFullYear() };
  let selected = { ...todayObj };
  let viewYear = todayObj.y;
  let viewMonth = todayObj.m;
  const isSameDay = (a, b) => a.d === b.d && a.m === b.m && a.y === b.y;

  function renderDayDetail(target) {
    selected = { ...target };
    const lunar = solarToLunar(target.d, target.m, target.y);
    const dayCC = getDayCanChi(lunar.jd);
    const monthCC = getMonthCanChi(lunar.month, lunar.year);
    const yearCC = getYearCanChi(lunar.year);
    const wd = WEEKDAYS[new Date(target.y, target.m - 1, target.d).getDay()];
    const isToday = isSameDay(target, todayObj);

    document.getElementById("selWeekday").textContent = isToday
      ? `${wd} · Hôm nay`
      : `${wd}, ${pad2(target.d)}/${pad2(target.m)}/${target.y}`;
    document.getElementById("btnBackToday").hidden = isToday;
    document.getElementById("selSolarDay").textContent = pad2(target.d);
    document.getElementById("selSolarMY").textContent = `Tháng ${target.m} năm ${target.y}`;
    document.getElementById("selLunarDay").textContent = pad2(lunar.day);
    document.getElementById("selLunarMY").textContent =
      `Tháng ${lunar.month}${lunar.leap ? " (Nhuận)" : ""} năm ${yearCC}`;
    document.getElementById("selCanChi").textContent = `Ngày ${dayCC.text} · Tháng ${monthCC}`;
    document.getElementById("selLucky").textContent = getLuckyHours(dayCC.chiIdx);

    const hol = getHoliday(target.d, target.m, lunar.day, lunar.month, lunar.leap);
    const holEl = document.getElementById("selHoliday");
    if (hol) { holEl.hidden = false; holEl.textContent = `★ ${hol}`; }
    else { holEl.hidden = true; }

    const tLunar = solarToLunar(todayObj.d, todayObj.m, todayObj.y);
    let tetYear = tLunar.year;
    let tetSolar = lunarToSolar(1, 1, tetYear, false);
    if (!tetSolar || tetSolar.jd < tLunar.jd) {
      tetYear = tLunar.year + 1;
      tetSolar = lunarToSolar(1, 1, tetYear, false);
    }
    if (tetSolar) {
      const diffTet = tetSolar.jd - tLunar.jd;
      document.getElementById("cdTetLabel").textContent = `Tết ${getYearCanChi(tetYear)}`;
      document.getElementById("cdTetVal").textContent = diffTet === 0 ? "Hôm nay!" : `Còn ${diffTet} ngày`;
      document.getElementById("cdTetDate").textContent = `${pad2(tetSolar.day)}/${pad2(tetSolar.month)}/${tetSolar.year}`;
    }

    for (let i = 0; i <= 35; i++) {
      const s = jdToDate(tLunar.jd + i);
      const l = solarToLunar(s.day, s.month, s.year);
      if (l.day === 15) {
        document.getElementById("cdRamVal").textContent = i === 0 ? "Hôm nay!" : `Còn ${i} ngày`;
        document.getElementById("cdRamDate").textContent = `15/${l.month}${l.leap ? "N" : ""} ÂL · ${pad2(s.day)}/${pad2(s.month)}`;
        break;
      }
    }

    renderWeekStrip(target);
    if (isSplitMode) {
      viewYear = target.y;
      viewMonth = target.m;
      renderMonthGrid();
    }
  }

  const isSplitMode = document.body.dataset.calMode === "split";
  const selMonthPick = document.getElementById("selMonthPick");
  const selYearPick = document.getElementById("selYearPick");
  if (selYearPick) {
    const yFrag = document.createDocumentFragment();
    for (let y = 1900; y <= 2100; y++) {
      const opt = document.createElement("option");
      opt.value = String(y);
      opt.textContent = String(y);
      yFrag.appendChild(opt);
    }
    selYearPick.appendChild(yFrag);
  }

  // ------------------------------------------------------------------------
  // 5b. Interactive 7-day Week Strip (T2 - CN)
  // ------------------------------------------------------------------------
  const DOW_SHORT = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

  function getMondayOf(target) {
    const dt = new Date(target.y, target.m - 1, target.d);
    const offset = (dt.getDay() + 6) % 7; // Mon=0 .. Sun=6
    return new Date(target.y, target.m - 1, target.d - offset);
  }

  function renderWeekStrip(anchor) {
    const strip = document.getElementById("weekStrip");
    const labelEl = document.getElementById("weekLabel");
    if (!strip) return;

    const mon = getMondayOf(anchor);
    const sun = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + 6);
    if (labelEl) {
      labelEl.textContent = `Lịch tuần · ${pad2(mon.getDate())}/${pad2(mon.getMonth() + 1)} – ${pad2(sun.getDate())}/${pad2(sun.getMonth() + 1)}`;
    }

    const frag = document.createDocumentFragment();
    for (let i = 0; i < 7; i++) {
      const cellDate = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + i);
      const d = cellDate.getDate();
      const m = cellDate.getMonth() + 1;
      const y = cellDate.getFullYear();
      const lunar = solarToLunar(d, m, y);
      const lunarLabel = lunar.day === 1 ? `1/${lunar.month}${lunar.leap ? "N" : ""}` : String(lunar.day);

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = [
        "week-cell",
        i === 6 ? "is-sun" : "",
        lunar.day === 1 || lunar.day === 15 ? "is-special" : "",
        isSameDay({ d, m, y }, todayObj) ? "is-today" : "",
        isSameDay({ d, m, y }, selected) ? "is-selected" : ""
      ].filter(Boolean).join(" ");
      btn.setAttribute("aria-label", `${WEEKDAYS[cellDate.getDay()]} ${pad2(d)}/${pad2(m)}/${y} (${lunar.day}/${lunar.month} Âm lịch)`);

      btn.innerHTML = `<span class="w-dow">${DOW_SHORT[i]}</span><span class="w-sol">${pad2(d)}</span><span class="w-lun">${lunarLabel}</span>`;
      btn.addEventListener("click", () => {
        viewYear = y;
        viewMonth = m;
        renderDayDetail({ d, m, y });
      });
      frag.appendChild(btn);
    }

    strip.innerHTML = "";
    strip.appendChild(frag);
  }

  function shiftDay(deltaDays) {
    const dt = new Date(selected.y, selected.m - 1, selected.d + deltaDays);
    const nextTarget = { d: dt.getDate(), m: dt.getMonth() + 1, y: dt.getFullYear() };
    viewYear = nextTarget.y;
    viewMonth = nextTarget.m;
    renderDayDetail(nextTarget);
  }

  function shiftWeek(deltaDays) {
    const dt = new Date(selected.y, selected.m - 1, selected.d + deltaDays);
    const nextTarget = { d: dt.getDate(), m: dt.getMonth() + 1, y: dt.getFullYear() };
    const monNext = getMondayOf(nextTarget);
    const monToday = getMondayOf(todayObj);
    const chosen = monNext.getTime() === monToday.getTime() ? todayObj : nextTarget;
    viewYear = chosen.y;
    viewMonth = chosen.m;
    renderDayDetail(chosen);
  }

  const btnPrevDay = document.getElementById("btnPrevDay");
  const btnNextDay = document.getElementById("btnNextDay");
  if (btnPrevDay) btnPrevDay.addEventListener("click", () => shiftDay(-1));
  if (btnNextDay) btnNextDay.addEventListener("click", () => shiftDay(1));

  const btnPrevWeek = document.getElementById("btnPrevWeek");
  const btnNextWeek = document.getElementById("btnNextWeek");
  if (btnPrevWeek) btnPrevWeek.addEventListener("click", () => shiftWeek(-7));
  if (btnNextWeek) btnNextWeek.addEventListener("click", () => shiftWeek(7));

  function renderMonthGrid() {
    const heading = document.getElementById("monthHeading");
    if (heading) heading.textContent = `Tháng ${viewMonth} / ${viewYear}`;
    if (selMonthPick) selMonthPick.value = String(viewMonth);
    if (selYearPick) selYearPick.value = String(viewYear);

    const first = new Date(viewYear, viewMonth - 1, 1);
    const startOffset = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(viewYear, viewMonth, 0).getDate();
    const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

    const grid = document.getElementById("monthGrid");
    if (!grid) return;
    const frag = document.createDocumentFragment();

    for (let idx = 0; idx < totalCells; idx++) {
      const cellDate = new Date(viewYear, viewMonth - 1, 1 - startOffset + idx);
      const d = cellDate.getDate();
      const m = cellDate.getMonth() + 1;
      const y = cellDate.getFullYear();
      const lunar = solarToLunar(d, m, y);
      const lunarLabel = lunar.day === 1 ? `1/${lunar.month}${lunar.leap ? "N" : ""}` : String(lunar.day);
      const hol = getHoliday(d, m, lunar.day, lunar.month, lunar.leap);

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = [
        "day-cell",
        m !== viewMonth ? "is-other" : "",
        cellDate.getDay() === 0 ? "is-sun" : "",
        lunar.day === 1 || lunar.day === 15 ? "is-special" : "",
        hol ? "is-holiday" : "",
        isSameDay({ d, m, y }, todayObj) ? "is-today" : "",
        isSameDay({ d, m, y }, selected) ? "is-selected" : ""
      ].filter(Boolean).join(" ");
      if (hol) btn.title = hol;

      btn.innerHTML = `<span class="d-sol">${d}</span><span class="d-lun">${lunarLabel}</span>`;
      btn.addEventListener("click", () => {
        renderDayDetail({ d, m, y });
        if (!isSplitMode) switchCalTab("today");
      });
      frag.appendChild(btn);
    }
    grid.innerHTML = "";
    grid.appendChild(frag);
  }

  function switchCalTab(tab) {
    if (isSplitMode) return;
    document.querySelectorAll(".seg-btn").forEach((b) => {
      const active = b.dataset.caltab === tab;
      b.classList.toggle("active", active);
      b.setAttribute("aria-selected", String(active));
    });
    document.getElementById("paneToday").hidden = tab !== "today";
    document.getElementById("paneMonth").hidden = tab !== "month";
    if (tab === "month") renderMonthGrid();
  }

  if (selMonthPick) {
    selMonthPick.addEventListener("change", () => {
      viewMonth = Number(selMonthPick.value) || viewMonth;
      renderMonthGrid();
    });
  }
  if (selYearPick) {
    selYearPick.addEventListener("change", () => {
      viewYear = Number(selYearPick.value) || viewYear;
      renderMonthGrid();
    });
  }

  document.querySelectorAll(".seg-btn").forEach((b) => {
    b.addEventListener("click", () => switchCalTab(b.dataset.caltab));
  });
  document.getElementById("btnBackToday").addEventListener("click", () => {
    viewYear = todayObj.y; viewMonth = todayObj.m; renderDayDetail(todayObj);
  });
  document.getElementById("btnPrevMonth").addEventListener("click", () => {
    viewMonth--; if (viewMonth < 1) { viewMonth = 12; viewYear--; } renderMonthGrid();
  });
  document.getElementById("btnNextMonth").addEventListener("click", () => {
    viewMonth++; if (viewMonth > 12) { viewMonth = 1; viewYear++; } renderMonthGrid();
  });
  document.getElementById("btnMonthToday").addEventListener("click", () => {
    viewYear = todayObj.y; viewMonth = todayObj.m; renderDayDetail(todayObj); renderMonthGrid();
  });

  function updateClock() {
    const now = new Date();
    document.getElementById("calClock").textContent =
      `${pad2(now.getHours())}:${pad2(now.getMinutes())}:${pad2(now.getSeconds())}`;
  }

  renderDayDetail(todayObj);
  updateClock();
  setInterval(updateClock, 1000);

  // ------------------------------------------------------------------------
  // 5c. Two-Way Lunar Date Lookup Modal (Solar <-> Lunar)
  // ------------------------------------------------------------------------
  const lookupModal = document.getElementById("lookupModal");
  const btnOpenLookup = document.getElementById("btnOpenLookup");
  if (lookupModal && btnOpenLookup) {
    const lkClose = document.getElementById("lookupClose");
    const lkForm = document.getElementById("lookupForm");
    const lkDay = document.getElementById("lkDay");
    const lkMonth = document.getElementById("lkMonth");
    const lkYear = document.getElementById("lkYear");
    const lkLeapWrap = document.getElementById("lkLeapWrap");
    const lkLeap = document.getElementById("lkLeap");
    const lkLeapHint = document.getElementById("lkLeapHint");
    const lkError = document.getElementById("lkError");
    const lkResult = document.getElementById("lkResult");
    const btnLkToday = document.getElementById("btnLkToday");
    const btnLkJump = document.getElementById("btnLkJump");

    let lkMode = "s2l"; // "s2l" = Solar -> Lunar, "l2s" = Lunar -> Solar
    let lkMatchedSolar = null;

    function getLeapMonthOfLunarYear(ly) {
      for (let m = 1; m <= 12; m++) {
        const s = lunarToSolar(1, m, ly, true);
        if (s) {
          const chk = solarToLunar(s.day, s.month, s.year);
          if (chk.leap && chk.month === m && chk.year === ly) return m;
        }
      }
      return 0;
    }

    function updateLeapHint() {
      if (lkMode !== "l2s") return;
      const ly = parseInt(lkYear.value, 10);
      if (Number.isNaN(ly) || ly < 1900 || ly > 2100) {
        lkLeapHint.textContent = "";
        return;
      }
      const lm = getLeapMonthOfLunarYear(ly);
      lkLeapHint.textContent = lm > 0
        ? `(Năm ${ly} nhuận tháng ${lm})`
        : `(Năm ${ly} không nhuận)`;
    }

    function fillInputsFromSelected() {
      if (lkMode === "s2l") {
        lkDay.max = "31";
        lkDay.value = String(selected.d);
        lkMonth.value = String(selected.m);
        lkYear.value = String(selected.y);
      } else {
        const l = solarToLunar(selected.d, selected.m, selected.y);
        lkDay.max = "30";
        lkDay.value = String(l.day);
        lkMonth.value = String(l.month);
        lkYear.value = String(l.year);
        lkLeap.checked = Boolean(l.leap);
        updateLeapHint();
      }
    }

    function showLkError(msg) {
      lkMatchedSolar = null;
      lkResult.hidden = true;
      lkError.textContent = msg;
      lkError.hidden = false;
    }

    function renderLkResult(sd, sm, sy, lunar) {
      lkMatchedSolar = { d: sd, m: sm, y: sy };
      const dayCC = getDayCanChi(lunar.jd);
      const monthCC = getMonthCanChi(lunar.month, lunar.year);
      const yearCC = getYearCanChi(lunar.year);
      const wd = WEEKDAYS[new Date(sy, sm - 1, sd).getDay()];
      const hol = getHoliday(sd, sm, lunar.day, lunar.month, lunar.leap);

      document.getElementById("lkOutSolar").textContent = `${pad2(sd)}/${pad2(sm)}/${sy}`;
      document.getElementById("lkOutWeekday").textContent = wd;
      document.getElementById("lkOutLunar").textContent = `${pad2(lunar.day)}/${pad2(lunar.month)}${lunar.leap ? " (Nhuận)" : ""}`;
      document.getElementById("lkOutYear").textContent = `Năm ${yearCC} (${lunar.year})`;
      document.getElementById("lkOutCanChi").textContent = `Ngày ${dayCC.text} · Tháng ${monthCC}`;
      document.getElementById("lkOutLucky").textContent = getLuckyHours(dayCC.chiIdx);

      const holRow = document.getElementById("lkOutHolRow");
      if (hol) {
        holRow.hidden = false;
        document.getElementById("lkOutHol").textContent = hol;
      } else {
        holRow.hidden = true;
      }

      lkError.hidden = true;
      lkResult.hidden = false;
    }

    function runLookup() {
      const d = parseInt(lkDay.value, 10);
      const m = parseInt(lkMonth.value, 10);
      const y = parseInt(lkYear.value, 10);
      if (Number.isNaN(d) || Number.isNaN(m) || Number.isNaN(y) || y < 1900 || y > 2100) {
        showLkError("Vui lòng nhập ngày hợp lệ trong khoảng năm 1900 – 2100.");
        return;
      }

      if (lkMode === "s2l") {
        const maxD = new Date(y, m, 0).getDate();
        if (d < 1 || d > maxD) {
          showLkError(`Tháng ${m}/${y} Dương lịch chỉ có tối đa ${maxD} ngày.`);
          return;
        }
        const lunar = solarToLunar(d, m, y);
        renderLkResult(d, m, y, lunar);
      } else {
        updateLeapHint();
        if (d < 1 || d > 30) {
          showLkError("Ngày Âm lịch phải nằm trong khoảng từ 1 đến 30.");
          return;
        }
        const leap = Boolean(lkLeap.checked);
        const s = lunarToSolar(d, m, y, leap);
        if (!s) {
          const leapM = getLeapMonthOfLunarYear(y);
          const extra = leapM > 0 ? ` (năm ${y} chỉ nhuận tháng ${leapM})` : ` (năm ${y} không có tháng nhuận)`;
          showLkError(`Không có tháng ${m} nhuận Âm lịch trong năm ${y}${extra}.`);
          return;
        }
        const chk = solarToLunar(s.day, s.month, s.year);
        if (chk.day !== d || chk.month !== m || chk.year !== y || chk.leap !== leap) {
          showLkError(`Tháng ${m}${leap ? " nhuận" : ""} Âm lịch năm ${y} là tháng thiếu (chỉ có 29 ngày).`);
          return;
        }
        renderLkResult(s.day, s.month, s.year, chk);
      }
    }

    function setLkMode(mode) {
      lkMode = mode;
      lookupModal.querySelectorAll("[data-lktab]").forEach((b) => {
        const active = b.dataset.lktab === mode;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      lkLeapWrap.hidden = mode !== "l2s";
      fillInputsFromSelected();
      runLookup();
    }

    function openLookup() {
      lookupModal.hidden = false;
      document.body.style.overflow = "hidden";
      fillInputsFromSelected();
      runLookup();
      lkDay.focus();
    }

    function closeLookup() {
      lookupModal.hidden = true;
      document.body.style.overflow = "";
    }

    btnOpenLookup.addEventListener("click", openLookup);
    if (lkClose) lkClose.addEventListener("click", closeLookup);
    lookupModal.addEventListener("click", (e) => { if (e.target === lookupModal) closeLookup(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !lookupModal.hidden) closeLookup(); });

    lookupModal.querySelectorAll("[data-lktab]").forEach((b) => {
      b.addEventListener("click", () => setLkMode(b.dataset.lktab));
    });

    lkForm.addEventListener("submit", (e) => { e.preventDefault(); runLookup(); });
    [lkDay, lkMonth, lkYear, lkLeap].forEach((el) => {
      el.addEventListener("change", runLookup);
    });
    lkYear.addEventListener("input", updateLeapHint);

    if (btnLkToday) {
      btnLkToday.addEventListener("click", () => {
        if (lkMode === "s2l") {
          lkDay.value = String(todayObj.d);
          lkMonth.value = String(todayObj.m);
          lkYear.value = String(todayObj.y);
        } else {
          const l = solarToLunar(todayObj.d, todayObj.m, todayObj.y);
          lkDay.value = String(l.day);
          lkMonth.value = String(l.month);
          lkYear.value = String(l.year);
          lkLeap.checked = Boolean(l.leap);
        }
        runLookup();
      });
    }

    if (btnLkJump) {
      btnLkJump.addEventListener("click", () => {
        if (!lkMatchedSolar) return;
        viewYear = lkMatchedSolar.y;
        viewMonth = lkMatchedSolar.m;
        renderDayDetail(lkMatchedSolar);
        if (!isSplitMode) switchCalTab("today");
        closeLookup();
      });
    }
  }

  // ------------------------------------------------------------------------
  // 5d. PWA WebApp Install Button & Standalone Desktop Mode (am-lich-online)
  // ------------------------------------------------------------------------
  const btnInstallPwa = document.getElementById("btnInstallPwa");
  if (btnInstallPwa) {
    const isStandalone =
      (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
      window.navigator.standalone === true ||
      new URLSearchParams(window.location.search).get("source") === "pwa";

    if (isStandalone) {
      rootEl.classList.add("is-pwa-standalone");
      btnInstallPwa.hidden = true;
    }

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("./sw-amlich.js").catch(() => {});
    }

    let deferredPrompt = null;
    const pwaHelpModal = document.getElementById("pwaHelpModal");
    const pwaHelpClose = document.getElementById("pwaHelpClose");
    const pwaHelpOk = document.getElementById("pwaHelpOk");

    function openPwaHelp() {
      if (!pwaHelpModal) return;
      pwaHelpModal.hidden = false;
      document.body.style.overflow = "hidden";
    }
    function closePwaHelp() {
      if (!pwaHelpModal) return;
      pwaHelpModal.hidden = true;
      document.body.style.overflow = "";
    }

    if (pwaHelpClose) pwaHelpClose.addEventListener("click", closePwaHelp);
    if (pwaHelpOk) pwaHelpOk.addEventListener("click", closePwaHelp);
    if (pwaHelpModal) {
      pwaHelpModal.addEventListener("click", (e) => { if (e.target === pwaHelpModal) closePwaHelp(); });
      document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !pwaHelpModal.hidden) closePwaHelp(); });
    }

    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      deferredPrompt = e;
      btnInstallPwa.hidden = false;
      btnInstallPwa.textContent = "📲 Cài WebApp";
    });

    window.addEventListener("appinstalled", () => {
      deferredPrompt = null;
      btnInstallPwa.hidden = true;
    });

    btnInstallPwa.addEventListener("click", async () => {
      if (deferredPrompt) {
        deferredPrompt.prompt();
        try {
          const choice = await deferredPrompt.userChoice;
          if (choice && choice.outcome === "accepted") {
            btnInstallPwa.hidden = true;
          }
        } catch {}
        deferredPrompt = null;
      } else {
        openPwaHelp();
      }
    });
  }

  // ------------------------------------------------------------------------
  // 5e. Gentle Rotating Software Showcase below Online Calendar
  // ------------------------------------------------------------------------
  const softPromo = document.getElementById("softPromo");
  if (softPromo) {
    const PROMO_DISMISS_KEY = "pl-promo-hidden-v1";
    let dismissed = false;
    try { dismissed = sessionStorage.getItem(PROMO_DISMISS_KEY) === "1"; } catch {}

    if (dismissed) {
      softPromo.hidden = true;
    } else {
      const APPS = [
        {
          name: "Âm Lịch Việt Nam",
          ver: "v2.6.0",
          tag: "Windows & Ubuntu",
          desc: "Đặt lịch bloc Âm – Dương trực tiếp trên màn hình Desktop với 7 hình dáng, 15 khung viền Việt Nam, 441+ câu ca dao, thời tiết 5 ngày và nhắc việc lịch Âm.",
          href: "am-lich.html",
          img: "assets/logo-amlich.png"
        },
        {
          name: "Excel Doctor",
          ver: "v5.0.0",
          tag: "Windows · 100% Offline",
          desc: "Chẩn đoán nguyên nhân làm file Excel (.xlsx/.xlsm) bị nặng, tối ưu giảm dung lượng đa luồng an toàn không ghi đè file gốc, kèm 6 tiện ích xử lý 1-click.",
          href: "excel-doctor.html",
          img: "assets/logo-excel.png"
        },
        {
          name: "Tiện ích Word & Excel",
          ver: "v202701.01",
          tag: "Microsoft Office & WPS",
          desc: "Bộ Add-in tiếng Việt trên thanh Ribbon kèm 15 hàm UDF: đọc số thành chữ, đổi mã TCVN3/VNI, tạo VietQR, tỷ giá Vietcombank, tra MST và tách CCCD.",
          href: "tien-ich-office.html",
          img: "assets/logo-office.png"
        },
        {
          name: "VN File Renamer",
          ver: "v1.0.0",
          tag: "Siêu nhẹ ~420 KB",
          desc: "Đổi tên tệp và thư mục hàng loạt chuẩn tiếng Việt (không cần .NET): bỏ dấu NFC/NFD, xóa kí tự đặc biệt, chỉnh hoa/thường và hoàn tác an toàn.",
          href: "vn-file-renamer.html",
          img: "assets/logo-renamer.png"
        },
        {
          name: "NetCanvas",
          ver: "v1.0.10",
          tag: "Windows 64-bit",
          desc: "Vẽ sơ đồ mạng và mặt bằng văn phòng trực quan, kiểm tra trạng thái thiết bị bằng ping trực tiếp, chia sẻ xem trong mạng LAN và xuất PNG/PDF.",
          href: "netcanvas.html",
          svg: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="5" rx="1"/><rect x="2" y="17" width="6" height="5" rx="1"/><rect x="16" y="17" width="6" height="5" rx="1"/><path d="M12 7v5m0 0H5v5m7-5h7v5"/></svg>'
        }
      ];

      const stage = document.getElementById("promoStage");
      const counterEl = document.getElementById("promoCounter");
      const dotsEl = document.getElementById("promoDots");
      const iconWrap = document.getElementById("promoIconWrap");
      const titleEl = document.getElementById("promoTitle");
      const verEl = document.getElementById("promoVer");
      const tagEl = document.getElementById("promoTag");
      const descEl = document.getElementById("promoDesc");
      const linkEl = document.getElementById("promoLink");
      const prevBtn = document.getElementById("promoPrev");
      const nextBtn = document.getElementById("promoNext");
      const dismissBtn = document.getElementById("promoDismiss");

      let promoIdx = 0;
      let promoPaused = false;
      let promoTimer = null;
      const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      // Build soft indicator dots
      dotsEl.innerHTML = "";
      APPS.forEach((app, i) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "promo-dot" + (i === 0 ? " active" : "");
        dot.setAttribute("aria-label", `Xem ${app.name}`);
        dot.addEventListener("click", () => showPromo(i, true));
        dotsEl.appendChild(dot);
      });

      function applyPromoContent(app, idx) {
        counterEl.textContent = `${idx + 1}/${APPS.length}`;
        titleEl.textContent = app.name;
        titleEl.href = app.href;
        verEl.textContent = app.ver;
        tagEl.textContent = app.tag;
        descEl.textContent = app.desc;
        linkEl.href = app.href;

        if (rootEl.classList.contains("is-pwa-standalone")) {
          titleEl.target = "_blank";
          titleEl.rel = "noopener";
          linkEl.target = "_blank";
          linkEl.rel = "noopener";
        }

        if (app.svg) {
          iconWrap.classList.add("is-svg");
          iconWrap.innerHTML = app.svg;
        } else {
          iconWrap.classList.remove("is-svg");
          iconWrap.innerHTML = `<img src="${app.img}" alt="" width="40" height="40" />`;
        }

        dotsEl.querySelectorAll(".promo-dot").forEach((d, i) => {
          d.classList.toggle("active", i === idx);
        });
      }

      function showPromo(nextIndex, animate = true) {
        promoIdx = (nextIndex + APPS.length) % APPS.length;
        const app = APPS[promoIdx];
        if (!animate || reducedMotion) {
          applyPromoContent(app, promoIdx);
          return;
        }
        stage.classList.add("is-fading");
        setTimeout(() => {
          applyPromoContent(app, promoIdx);
          stage.classList.remove("is-fading");
        }, 190);
      }

      function startAutoRotate() {
        if (reducedMotion || promoTimer) return;
        promoTimer = setInterval(() => {
          if (!promoPaused && !document.hidden) showPromo(promoIdx + 1, true);
        }, 7500);
      }

      function resetAutoRotate() {
        if (promoTimer) { clearInterval(promoTimer); promoTimer = null; }
        startAutoRotate();
      }

      if (prevBtn) prevBtn.addEventListener("click", () => { showPromo(promoIdx - 1, true); resetAutoRotate(); });
      if (nextBtn) nextBtn.addEventListener("click", () => { showPromo(promoIdx + 1, true); resetAutoRotate(); });

      softPromo.addEventListener("mouseenter", () => { promoPaused = true; });
      softPromo.addEventListener("mouseleave", () => { promoPaused = false; });
      softPromo.addEventListener("focusin", () => { promoPaused = true; });
      softPromo.addEventListener("focusout", () => { promoPaused = false; });

      if (dismissBtn) {
        dismissBtn.addEventListener("click", () => {
          softPromo.hidden = true;
          if (promoTimer) { clearInterval(promoTimer); promoTimer = null; }
          try { sessionStorage.setItem(PROMO_DISMISS_KEY, "1"); } catch {}
        });
      }

      applyPromoContent(APPS[0], 0);
      startAutoRotate();
    }
  }

  // ------------------------------------------------------------------------
  // 6. Live Today's Weather Widget (Open-Meteo, no API key required)
  // ------------------------------------------------------------------------
  const wxSelect = document.getElementById("wxCitySelect");
  const wxLocateBtn = document.getElementById("wxLocateBtn");
  if (wxSelect) {
    const CITIES = {
      hcm: { name: "TP. Hồ Chí Minh", lat: 10.8231, lon: 106.6297 },
      hanoi: { name: "Hà Nội", lat: 21.0285, lon: 105.8542 },
      danang: { name: "Đà Nẵng", lat: 16.0544, lon: 108.2022 },
      haiphong: { name: "Hải Phòng", lat: 20.8449, lon: 106.6881 },
      cantho: { name: "Cần Thơ", lat: 10.0452, lon: 105.7469 },
      hue: { name: "Huế", lat: 16.4637, lon: 107.5909 },
      nhatrang: { name: "Nha Trang", lat: 12.2388, lon: 109.1967 },
      dalat: { name: "Đà Lạt", lat: 11.9404, lon: 108.4583 },
      vungtau: { name: "Vũng Tàu", lat: 10.3460, lon: 107.0843 },
      quynhon: { name: "Quy Nhơn", lat: 13.7830, lon: 109.2197 },
      buonmathuot: { name: "Buôn Ma Thuột", lat: 12.6667, lon: 108.0500 },
      halong: { name: "Hạ Long", lat: 20.9599, lon: 107.0425 },
      vinh: { name: "Vinh", lat: 18.6796, lon: 105.6813 },
      phuquoc: { name: "Phú Quốc", lat: 10.2899, lon: 103.9840 }
    };

    const WX_LOC_KEY = "pl-weather-loc-v2";
    const WX_CACHE_TTL = 15 * 60 * 1000;

    async function fetchJson(url, timeoutMs = 6500) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const res = await fetch(url, { signal: controller.signal });
        clearTimeout(timer);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return await res.json();
      } catch (err) {
        clearTimeout(timer);
        throw err;
      }
    }

    function cleanPlaceName(raw) {
      if (!raw || typeof raw !== "string") return "";
      return raw
        .trim()
        .replace(/^Thành phố\s+/i, "TP. ")
        .replace(/^Tỉnh\s+/i, "");
    }

    async function reverseGeocodeVi(lat, lon, fallback = "Vị trí của bạn") {
      try {
        const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&localityLanguage=vi`;
        const d = await fetchJson(url, 5000);
        const picked = cleanPlaceName(d.city || d.principalSubdivision || d.locality || "");
        if (picked) return picked;
      } catch {}
      return cleanPlaceName(fallback) || "Vị trí của bạn";
    }

    async function detectLocationByIp() {
      // Provider 1: ipwho.is
      try {
        const d = await fetchJson("https://ipwho.is/", 5000);
        if (d && d.success !== false && typeof d.latitude === "number" && typeof d.longitude === "number") {
          const lat = Number(d.latitude.toFixed(4));
          const lon = Number(d.longitude.toFixed(4));
          const name = await reverseGeocodeVi(lat, lon, d.city || d.region || "Vị trí của bạn");
          return { id: "auto", name, lat, lon, source: "ip" };
        }
      } catch {}
      // Provider 2: geojs.io
      try {
        const d = await fetchJson("https://get.geojs.io/v1/ip/geo.json", 5000);
        const lat = Number(parseFloat(d && d.latitude).toFixed(4));
        const lon = Number(parseFloat(d && d.longitude).toFixed(4));
        if (!Number.isNaN(lat) && !Number.isNaN(lon)) {
          const name = await reverseGeocodeVi(lat, lon, (d && (d.city || d.region)) || "Vị trí của bạn");
          return { id: "auto", name, lat, lon, source: "ip" };
        }
      } catch {}
      return null;
    }

    function describeWmo(code, isDay) {
      const sun = isDay ? "☀️" : "🌙";
      const partSun = isDay ? "🌤️" : "☁️";
      if (code === 0) return { icon: sun, text: isDay ? "Trời quang nắng đẹp" : "Trời quang mây tạnh" };
      if (code === 1) return { icon: partSun, text: "Ít mây" };
      if (code === 2) return { icon: "⛅", text: "Có mây rải rác" };
      if (code === 3) return { icon: "☁️", text: "Nhiều mây" };
      if (code === 45 || code === 48) return { icon: "🌫️", text: "Có sương mù" };
      if (code >= 51 && code <= 57) return { icon: "🌦️", text: "Mưa phùn nhẹ" };
      if (code === 61 || code === 80) return { icon: "🌦️", text: "Mưa rào nhẹ" };
      if (code === 63 || code === 81) return { icon: "🌧️", text: "Có mưa vừa" };
      if (code === 65 || code === 82) return { icon: "🌧️", text: "Mưa to" };
      if (code >= 66 && code <= 67) return { icon: "🌧️", text: "Mưa lạnh" };
      if (code >= 71 && code <= 77) return { icon: "❄️", text: "Mưa tuyết" };
      if (code >= 95) return { icon: "⛈️", text: "Mưa dông" };
      return { icon: "⛅", text: "Thời tiết ổn định" };
    }

    function ensureAutoOption(label) {
      let opt = wxSelect.querySelector('option[value="auto"]');
      if (!opt) {
        opt = document.createElement("option");
        opt.value = "auto";
        wxSelect.insertBefore(opt, wxSelect.firstChild);
      }
      opt.textContent = `📍 ${label || "Vị trí của bạn"}`;
      return opt;
    }

    function loadSavedLoc() {
      try {
        const raw = localStorage.getItem(WX_LOC_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed.lat === "number" && typeof parsed.lon === "number") {
            return parsed;
          }
        }
      } catch {}
      return null;
    }

    function saveLoc(loc) {
      try { localStorage.setItem(WX_LOC_KEY, JSON.stringify(loc)); } catch {}
    }

    let currentLoc = loadSavedLoc();
    let autoLocSaved = currentLoc && currentLoc.id === "auto" ? currentLoc : null;

    if (currentLoc) {
      if (currentLoc.id === "auto") {
        ensureAutoOption(currentLoc.name);
        wxSelect.value = "auto";
      } else if (CITIES[currentLoc.id]) {
        wxSelect.value = currentLoc.id;
      } else {
        currentLoc = { id: "hcm", ...CITIES.hcm };
        wxSelect.value = "hcm";
      }
    }

    function renderWeatherData(data) {
      const cur = data.current || {};
      const daily = data.daily || {};
      const info = describeWmo(cur.weather_code, cur.is_day !== 0);

      document.getElementById("wxIcon").textContent = info.icon;
      document.getElementById("wxTemp").textContent = `${Math.round(cur.temperature_2m)}°C`;
      document.getElementById("wxDesc").textContent = info.text;

      const tMin = Array.isArray(daily.temperature_2m_min) ? Math.round(daily.temperature_2m_min[0]) : "--";
      const tMax = Array.isArray(daily.temperature_2m_max) ? Math.round(daily.temperature_2m_max[0]) : "--";
      document.getElementById("wxRange").textContent = `${tMin}° / ${tMax}°`;

      const feels = typeof cur.apparent_temperature === "number" ? Math.round(cur.apparent_temperature) : "--";
      const hum = typeof cur.relative_humidity_2m === "number" ? Math.round(cur.relative_humidity_2m) : "--";
      const wind = typeof cur.wind_speed_10m === "number" ? Math.round(cur.wind_speed_10m) : "--";
      const rain = Array.isArray(daily.precipitation_probability_max) && daily.precipitation_probability_max[0] != null
        ? Math.round(daily.precipitation_probability_max[0])
        : 0;

      document.getElementById("wxMetrics").innerHTML =
        `<span>Cảm giác ${feels}°C</span>` +
        `<span>Ẩm ${hum}%</span>` +
        `<span>Gió ${wind} km/h</span>` +
        `<span>Mưa ${rain}%</span>`;
    }

    async function fetchWeather(loc, force = false) {
      const cacheKey = `pl-wx-${loc.lat.toFixed(2)}-${loc.lon.toFixed(2)}`;
      if (!force) {
        try {
          const cached = sessionStorage.getItem(cacheKey);
          if (cached) {
            const parsed = JSON.parse(cached);
            if (parsed && Date.now() - parsed.ts < WX_CACHE_TTL) {
              renderWeatherData(parsed.data);
              return;
            }
          }
        } catch {}
      }

      document.getElementById("wxDesc").textContent = "Đang cập nhật...";
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(loc.lat)}&longitude=${encodeURIComponent(loc.lon)}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,is_day&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FBangkok&forecast_days=1`;

      try {
        const data = await fetchJson(url, 8000);
        renderWeatherData(data);
        try { sessionStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), data })); } catch {}
      } catch {
        document.getElementById("wxIcon").textContent = "☁️";
        document.getElementById("wxTemp").textContent = "--°C";
        document.getElementById("wxDesc").textContent = "Không tải được thời tiết";
        document.getElementById("wxMetrics").innerHTML =
          `<span>Kiểm tra kết nối mạng</span> <button type="button" class="wx-retry" id="wxRetryBtn">Thử lại</button>`;
        const retry = document.getElementById("wxRetryBtn");
        if (retry) retry.addEventListener("click", () => fetchWeather(currentLoc, true));
      }
    }

    async function applyAutoLocation(loc) {
      currentLoc = loc;
      autoLocSaved = loc;
      ensureAutoOption(loc.name);
      wxSelect.value = "auto";
      saveLoc(loc);
      await fetchWeather(loc, true);
    }

    async function locateUser() {
      if (wxLocateBtn) wxLocateBtn.disabled = true;
      document.getElementById("wxDesc").textContent = "Đang định vị...";

      const tryBrowserGps = () =>
        new Promise((resolve, reject) => {
          if (!navigator.geolocation) { reject(new Error("no-gps")); return; }
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: false,
            timeout: 5500,
            maximumAge: 300000
          });
        });

      try {
        const pos = await tryBrowserGps();
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lon = Number(pos.coords.longitude.toFixed(4));
        const name = await reverseGeocodeVi(lat, lon, "Vị trí của bạn");
        await applyAutoLocation({ id: "auto", name, lat, lon, source: "gps" });
      } catch {
        // Automatic fallback to IP geolocation (works even when Windows/browser blocks GPS)
        const ipLoc = await detectLocationByIp();
        if (ipLoc) {
          await applyAutoLocation(ipLoc);
        } else {
          if (!currentLoc) currentLoc = { id: "hcm", ...CITIES.hcm };
          document.getElementById("wxDesc").textContent = "Không lấy được vị trí";
          setTimeout(() => fetchWeather(currentLoc), 1600);
        }
      } finally {
        if (wxLocateBtn) wxLocateBtn.disabled = false;
      }
    }

    wxSelect.addEventListener("change", () => {
      const id = wxSelect.value;
      if (id === "auto" && autoLocSaved) {
        currentLoc = autoLocSaved;
        saveLoc(currentLoc);
        fetchWeather(currentLoc);
        return;
      }
      const city = CITIES[id];
      if (!city) return;
      currentLoc = { id, ...city };
      saveLoc(currentLoc);
      fetchWeather(currentLoc);
    });

    if (wxLocateBtn) {
      wxLocateBtn.addEventListener("click", locateUser);
    }

    // Initial load: use saved choice, or auto-detect via IP on first visit
    if (currentLoc) {
      fetchWeather(currentLoc);
    } else {
      (async () => {
        document.getElementById("wxDesc").textContent = "Đang định vị...";
        const ipLoc = await detectLocationByIp();
        if (ipLoc) {
          await applyAutoLocation(ipLoc);
        } else {
          currentLoc = { id: "hcm", ...CITIES.hcm };
          wxSelect.value = "hcm";
          fetchWeather(currentLoc);
        }
      })();
    }
  }
})();
