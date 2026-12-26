(() => {
  "use strict";

  // ------------------------------------------------------------------------
  // 1. Vietnamese Astronomical Lunar Calendar Engine (UTC+7)
  // ------------------------------------------------------------------------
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

  // ------------------------------------------------------------------------
  // 2. Render Lunar Calendar Widget (Today + Month)
  // ------------------------------------------------------------------------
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
    if (hol) {
      holEl.hidden = false;
      holEl.textContent = `★ ${hol}`;
    } else {
      holEl.hidden = true;
    }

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
  }

  function renderMonthGrid() {
    document.getElementById("monthHeading").textContent = `Tháng ${viewMonth} / ${viewYear}`;
    const first = new Date(viewYear, viewMonth - 1, 1);
    const startOffset = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(viewYear, viewMonth, 0).getDate();
    const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

    const grid = document.getElementById("monthGrid");
    const frag = document.createDocumentFragment();

    for (let idx = 0; idx < totalCells; idx++) {
      const cellDate = new Date(viewYear, viewMonth - 1, 1 - startOffset + idx);
      const d = cellDate.getDate();
      const m = cellDate.getMonth() + 1;
      const y = cellDate.getFullYear();
      const lunar = solarToLunar(d, m, y);
      const lunarLabel = lunar.day === 1 ? `1/${lunar.month}${lunar.leap ? "N" : ""}` : String(lunar.day);

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = [
        "day-cell",
        m !== viewMonth ? "is-other" : "",
        cellDate.getDay() === 0 ? "is-sun" : "",
        lunar.day === 1 || lunar.day === 15 ? "is-special" : "",
        isSameDay({ d, m, y }, todayObj) ? "is-today" : "",
        isSameDay({ d, m, y }, selected) ? "is-selected" : ""
      ].filter(Boolean).join(" ");

      btn.innerHTML = `<span class="d-sol">${d}</span><span class="d-lun">${lunarLabel}</span>`;
      btn.addEventListener("click", () => {
        renderDayDetail({ d, m, y });
        switchCalTab("today");
      });
      frag.appendChild(btn);
    }

    grid.innerHTML = "";
    grid.appendChild(frag);
  }

  function switchCalTab(tab) {
    document.querySelectorAll(".seg-btn").forEach((b) => {
      const active = b.dataset.caltab === tab;
      b.classList.toggle("active", active);
      b.setAttribute("aria-selected", String(active));
    });
    document.getElementById("paneToday").hidden = tab !== "today";
    document.getElementById("paneMonth").hidden = tab !== "month";
    if (tab === "month") renderMonthGrid();
  }

  document.querySelectorAll(".seg-btn").forEach((b) => {
    b.addEventListener("click", () => switchCalTab(b.dataset.caltab));
  });
  document.getElementById("btnBackToday").addEventListener("click", () => {
    viewYear = todayObj.y;
    viewMonth = todayObj.m;
    renderDayDetail(todayObj);
  });
  document.getElementById("btnPrevMonth").addEventListener("click", () => {
    viewMonth--;
    if (viewMonth < 1) { viewMonth = 12; viewYear--; }
    renderMonthGrid();
  });
  document.getElementById("btnNextMonth").addEventListener("click", () => {
    viewMonth++;
    if (viewMonth > 12) { viewMonth = 1; viewYear++; }
    renderMonthGrid();
  });
  document.getElementById("btnMonthToday").addEventListener("click", () => {
    viewYear = todayObj.y;
    viewMonth = todayObj.m;
    renderDayDetail(todayObj);
    renderMonthGrid();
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
  // 3. Full-Width Uncropped Studio Preview Switchers & Lightbox
  // ------------------------------------------------------------------------
  const AMLICH_VIEWS = {
    full: { img: "assets/thumb-amlich.png", cap: "Âm Lịch Việt Nam — Lịch Bloc Đầy Đủ (lịch tháng mở rộng, thời tiết 5 ngày & nhắc việc)" },
    circle: { img: "assets/amlich-banner-circle.png", cap: "Âm Lịch Việt Nam — Hình Tròn Sơn Mài & Đồng Hồ Kim La Mã" },
    wide: { img: "assets/amlich-banner-wide.png", cap: "Âm Lịch Việt Nam — Bố Cục Ngang 2 Cột & 30 Ảnh Nền Di Sản" },
    octagon: { img: "assets/amlich-banner-octagon.png", cap: "Âm Lịch Việt Nam — Hình Bát Giác Chế Độ Hoàng Đạo (Mệnh ngày, Giờ tốt, Tuổi xung)" }
  };
  let curAmLich = "full";
  const amlichImg = document.getElementById("amlichImg");

  document.querySelectorAll("[data-amlich]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const k = btn.dataset.amlich;
      if (!AMLICH_VIEWS[k] || k === curAmLich) return;
      curAmLich = k;
      document.querySelectorAll("[data-amlich]").forEach((b) => b.classList.toggle("active", b.dataset.amlich === k));
      amlichImg.classList.add("switching");
      setTimeout(() => {
        amlichImg.src = AMLICH_VIEWS[k].img;
        amlichImg.alt = AMLICH_VIEWS[k].cap;
        amlichImg.classList.remove("switching");
      }, 120);
    });
  });

  const EXCEL_VIEWS = {
    dash: { img: "assets/thumb-excel.png", cap: "Excel Doctor v5.0 (Rust + Slint) — Chẩn đoán cấu trúc OOXML & Tối ưu file Excel bị nặng" },
    util: { img: "assets/excel-utilities.png", cap: "Excel Doctor v5.0 — Bộ 6 Tiện ích Excel 1-click toàn diện" },
    wpf: { img: "assets/excel-wpf.png", cap: "Excel Doctor v4.0 (.NET WPF) — Hỗ trợ Windows 7 / 8 / 10 / 11" }
  };
  let curExcel = "dash";
  const excelImg = document.getElementById("excelImg");

  document.querySelectorAll("[data-excel]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const k = btn.dataset.excel;
      if (!EXCEL_VIEWS[k] || k === curExcel) return;
      curExcel = k;
      document.querySelectorAll("[data-excel]").forEach((b) => b.classList.toggle("active", b.dataset.excel === k));
      excelImg.classList.add("switching");
      setTimeout(() => {
        excelImg.src = EXCEL_VIEWS[k].img;
        excelImg.alt = EXCEL_VIEWS[k].cap;
        excelImg.classList.remove("switching");
      }, 120);
    });
  });

  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCap = document.getElementById("lightboxCap");

  function openLightbox(src, cap) {
    lightboxImg.src = src;
    lightboxImg.alt = cap;
    lightboxCap.textContent = cap;
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = "";
  }

  document.getElementById("amlichZoom").addEventListener("click", () => openLightbox(AMLICH_VIEWS[curAmLich].img, AMLICH_VIEWS[curAmLich].cap));
  amlichImg.addEventListener("click", () => openLightbox(AMLICH_VIEWS[curAmLich].img, AMLICH_VIEWS[curAmLich].cap));
  document.getElementById("excelZoom").addEventListener("click", () => openLightbox(EXCEL_VIEWS[curExcel].img, EXCEL_VIEWS[curExcel].cap));
  excelImg.addEventListener("click", () => openLightbox(EXCEL_VIEWS[curExcel].img, EXCEL_VIEWS[curExcel].cap));
  document.getElementById("renamerZoom").addEventListener("click", () => openLightbox("assets/thumb-renamer.png", "VN File Renamer v1.0.0 — Xem trước trực tiếp & Hoàn tác 1 chạm"));
  document.getElementById("renamerImg").addEventListener("click", () => openLightbox("assets/thumb-renamer.png", "VN File Renamer v1.0.0 — Xem trước trực tiếp & Hoàn tác 1 chạm"));

  document.getElementById("lightboxClose").addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !lightbox.hidden) closeLightbox(); });

  // ------------------------------------------------------------------------
  // 4. Compact VN File Renamer Live Tester
  // ------------------------------------------------------------------------
  function updateMiniSim() {
    const raw = document.getElementById("simInput").value.trim();
    const stripVn = document.getElementById("simVn").checked;
    const stripSpec = document.getElementById("simSpec").checked;
    const toLower = document.getElementById("simLower").checked;

    if (!raw) {
      document.getElementById("simOutput").textContent = "—";
      return;
    }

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
    document.getElementById("simOutput").textContent = (base || "unnamed") + ext;
  }

  ["simInput", "simVn", "simSpec", "simLower"].forEach((id) => {
    document.getElementById(id).addEventListener("input", updateMiniSim);
    document.getElementById(id).addEventListener("change", updateMiniSim);
  });
  updateMiniSim();

  // ------------------------------------------------------------------------
  // 5. Copy Ubuntu Command & Mobile Menu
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

  const menuToggle = document.getElementById("menuToggle");
  const mobileMenu = document.getElementById("mobileMenu");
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
})();
