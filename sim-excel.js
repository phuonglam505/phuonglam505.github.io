(() => {
  "use strict";

  const SAMPLES = {
    finance: {
      name: "BaoCao_TaiChinh_2026.xlsx",
      sizeMB: 7.30,
      shapes: "175 / 150",
      ghost: "12,500 / 401 xf",
      mediaMB: 6.79,
      xmlMB: 0.34,
      oleMB: 0.13,
      stylesMB: 0.04,
      time: "0.23s",
      sheets: ["TongHop", "DoanhThu_Q1_Q4", "ChiPhi_Hidden (veryHidden)", "BangKe_ChiTiet"]
    },
    hr: {
      name: "BangLuong_10Nam.xlsm",
      sizeMB: 14.80,
      shapes: "512 / 480",
      ghost: "180,000 / 2,840 xf",
      mediaMB: 2.10,
      xmlMB: 9.60,
      oleMB: 1.90,
      stylesMB: 1.20,
      time: "0.31s",
      sheets: ["Luong_2026", "LichSu_2017_2025", "ThamSo_BHXH (hidden)", "CongThuc_Thue"]
    },
    bid: {
      name: "HoSo_DuThau_4K.xlsx",
      sizeMB: 26.40,
      shapes: "64 / 42",
      ghost: "8,400 / 215 xf",
      mediaMB: 24.90,
      xmlMB: 0.32,
      oleMB: 1.10,
      stylesMB: 0.08,
      time: "0.42s",
      sheets: ["Bia_DuThau", "BangGia_ThietBi", "HinhAnh_MinhHoa", "PhuLuc_HopDong"]
    }
  };

  const PRESETS = {
    safe: { img: false, phantom: true, ghost: true, ole: false, strip: false },
    balanced: { img: true, phantom: true, ghost: true, ole: false, strip: false },
    max: { img: true, phantom: true, ghost: true, ole: true, strip: false },
    data: { img: false, phantom: true, ghost: true, ole: true, strip: true }
  };

  let curSample = "finance";
  let curUtil = "split";

  const optImg = document.getElementById("exOptImg");
  const optPhantom = document.getElementById("exOptPhantom");
  const optGhost = document.getElementById("exOptGhost");
  const optOle = document.getElementById("exOptOle");
  const optStrip = document.getElementById("exOptStripMedia");

  function renderDiagnosis() {
    const s = SAMPLES[curSample];
    document.getElementById("exSize").textContent = `${s.sizeMB.toFixed(2)} MB`;
    document.getElementById("exShapes").textContent = s.shapes;
    document.getElementById("exGhost").textContent = s.ghost;

    const rows = [
      { label: "Hình ảnh (xl/media)", val: s.mediaMB, cls: s.mediaMB / s.sizeMB > 0.5 ? "danger" : "warn" },
      { label: "Dữ liệu Sheet & Ghost cells (XML)", val: s.xmlMB, cls: s.xmlMB / s.sizeMB > 0.3 ? "danger" : "" },
      { label: "File nhúng ẩn (OLE Embeddings)", val: s.oleMB, cls: s.oleMB > 0.5 ? "warn" : "" },
      { label: "Bảng định dạng & Printer (styles.xml)", val: s.stylesMB, cls: s.stylesMB > 0.5 ? "warn" : "" }
    ];

    document.getElementById("exBars").innerHTML = rows.map((r) => {
      const pct = Math.max(2, Math.round((r.val / s.sizeMB) * 100));
      return `
        <div class="ex-bar-item">
          <div class="ex-bar-label"><span>${r.label}</span><span>${r.val.toFixed(2)} MB (${pct}%)</span></div>
          <div class="ex-bar-track"><div class="ex-bar-fill ${r.cls}" style="width:${pct}%"></div></div>
        </div>`;
    }).join("");

    renderUtilityPreview();
  }

  function applyPreset(key) {
    const p = PRESETS[key];
    if (!p) return;
    document.querySelectorAll("#exPresetBtns .opt-pill").forEach((b) => b.classList.toggle("active", b.dataset.preset === key));
    optImg.checked = p.img;
    optPhantom.checked = p.phantom;
    optGhost.checked = p.ghost;
    optOle.checked = p.ole;
    optStrip.checked = p.strip;
    runOptimize(false);
  }

  function computeResult() {
    const s = SAMPLES[curSample];
    let media = s.mediaMB;
    let xml = s.xmlMB;
    let ole = s.oleMB;
    let styles = s.stylesMB;
    const logs = [];

    if (optStrip.checked) {
      logs.push(`• Gỡ toàn bộ xl/media & Drawings (-${media.toFixed(2)} MB), giữ 100% số liệu & công thức`);
      media = 0.01;
    } else if (optImg.checked) {
      const afterM = Math.max(0.18, media * 0.13);
      logs.push(`• Nén ảnh đa luồng Rayon: ${media.toFixed(2)} MB → ${afterM.toFixed(2)} MB (bảo toàn Alpha PNG)`);
      media = afterM;
    }
    if (optPhantom.checked) {
      logs.push(`• Xóa Phantom Objects ẩn (0×0) & Form Controls thừa`);
      xml *= 0.92;
    }
    if (optGhost.checked) {
      const afterX = Math.max(0.08, xml * 0.14);
      const afterS = Math.max(0.01, styles * 0.12);
      logs.push(`• Cắt Ghost cells (${s.ghost.split("/")[0].trim()}), dọn styles.xml & Defined Names #REF!`);
      xml = afterX;
      styles = afterS;
    }
    if (optOle.checked) {
      logs.push(`• Gỡ OLE Embeddings & CustomXML (-${ole.toFixed(2)} MB)`);
      ole = 0;
    }

    const finalMB = Math.max(0.12, media + xml + ole + styles);
    const savedPct = Math.max(0, ((s.sizeMB - finalMB) / s.sizeMB) * 100);
    const baseName = s.name.replace(/(\.xlsx|\.xlsm)$/i, "");
    const ext = s.name.match(/(\.xlsx|\.xlsm)$/i)[1];
    return { finalMB, savedPct, outFile: `${baseName}_fixed${ext}`, logs, time: s.time, origMB: s.sizeMB };
  }

  function runOptimize(animate = true) {
    const res = computeResult();
    const prog = document.getElementById("exProgBar");
    const outFile = document.getElementById("exOutFile");
    const savedEl = document.getElementById("exSavedPct");
    const logEl = document.getElementById("exLog");

    if (animate) {
      prog.style.width = "18%";
      outFile.textContent = "Đang đọc OOXML vào RAM & nén đa luồng...";
      savedEl.textContent = "...";
      setTimeout(() => { prog.style.width = "74%"; }, 110);
      setTimeout(() => {
        prog.style.width = "100%";
        outFile.textContent = `✓ Đã xuất: ${res.outFile} (${res.origMB.toFixed(2)} MB → ${res.finalMB.toFixed(2)} MB · ${res.time})`;
        savedEl.textContent = `-${res.savedPct.toFixed(1)}%`;
        logEl.innerHTML = res.logs.length
          ? res.logs.join("<br/>")
          : "• Chưa chọn hạng mục tối ưu nào — file gốc giữ nguyên 100%.";
      }, 280);
    } else {
      prog.style.width = "100%";
      outFile.textContent = `Dự kiến: ${res.outFile} (${res.origMB.toFixed(2)} MB → ${res.finalMB.toFixed(2)} MB)`;
      savedEl.textContent = `-${res.savedPct.toFixed(1)}%`;
      logEl.innerHTML = res.logs.length
        ? res.logs.join("<br/>")
        : "• Chưa chọn hạng mục tối ưu nào.";
    }
  }

  function renderUtilityPreview() {
    const s = SAMPLES[curSample];
    const stem = s.name.replace(/\.(xlsx|xlsm)$/i, "");
    const out = document.getElementById("exUtilOut");
    const map = {
      split: `📁 ${stem}_sheets/\n   ├── 01_${s.sheets[0]}.xlsx\n   ├── 02_${s.sheets[1]}.xlsx\n   ├── 03_${s.sheets[2].split(" ")[0]}.xlsx\n   └── 04_${s.sheets[3]}.xlsx  (giữ nguyên 100% styles, biểu đồ & công thức)`,
      media: `📁 ${stem}_media/\n   ├── media/image1.png, image2.jpg, ... (${s.mediaMB.toFixed(2)} MB)\n   └── embeddings/oleObject1.pdf (${s.oleMB.toFixed(2)} MB)`,
      unhide: `✓ Đã gỡ thuộc tính hidden & veryHidden cho mọi trang tính:\n   → Xuất file mới: ${stem}_unhidden.xlsx (hiện lại cả "${s.sheets[2]}")`,
      values: `✓ Đã gỡ thẻ công thức <f> và externalLinks, giữ nguyên 100% giá trị tính toán <v>:\n   → Xuất file mới: ${stem}_values.xlsx (mở tức thì không phải tính lại)`,
      links: `✓ Đã xóa toàn bộ <hyperlinks> & .rels thừa trên ${s.sheets.length} sheet (giữ nguyên chữ trong ô):\n   → Xuất file mới: ${stem}_no_links.xlsx`,
      merge: `✓ Đã hợp nhất toàn bộ trang tính từ nhiều Workbook (tự đồng bộ sharedStrings & định dạng ngày):\n   → Xuất file mới: ${stem}_merged.xlsx`
    };
    out.textContent = map[curUtil] || "";
    out.style.whiteSpace = "pre-wrap";
  }

  document.querySelectorAll("#exSampleBtns .opt-pill").forEach((b) => {
    b.addEventListener("click", () => {
      document.querySelectorAll("#exSampleBtns .opt-pill").forEach((x) => x.classList.toggle("active", x === b));
      curSample = b.dataset.sample;
      renderDiagnosis();
      runOptimize(false);
    });
  });

  document.querySelectorAll("#exPresetBtns .opt-pill").forEach((b) => {
    b.addEventListener("click", () => applyPreset(b.dataset.preset));
  });

  [optImg, optPhantom, optGhost, optOle, optStrip].forEach((el) => {
    el.addEventListener("change", () => runOptimize(false));
  });

  document.getElementById("exRunBtn").addEventListener("click", () => runOptimize(true));

  document.querySelectorAll("#exUtilBtns .opt-pill").forEach((b) => {
    b.addEventListener("click", () => {
      document.querySelectorAll("#exUtilBtns .opt-pill").forEach((x) => x.classList.toggle("active", x === b));
      curUtil = b.dataset.util;
      renderUtilityPreview();
    });
  });

  renderDiagnosis();
  runOptimize(false);
})();
