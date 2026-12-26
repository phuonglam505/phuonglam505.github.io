(() => {
  "use strict";

  const SAMPLE_ITEMS = [
    { id: 1, type: "dir", name: "Thư mục #1 (Chính thức)", checked: true },
    { id: 2, type: "dir", name: "Phiên bản v1.2.3 - Đà Nẵng", checked: true },
    { id: 3, type: "file", name: "Báo cáo tài chính @2026 (Bản #1).PDF", checked: true },
    { id: 4, type: "file", name: "Báo cáo.txt", checked: true },
    { id: 5, type: "file", name: "Bao cao.txt", checked: true },
    { id: 6, type: "file", name: "Hình ảnh kỷ niệm Đắk Lắk!!.JPG", checked: true },
    { id: 7, type: "file", name: "Hợp đồng [Mới] & Phụ lục.DOCX", checked: true },
    { id: 8, type: "file", name: "README_clean.txt", checked: true }
  ];

  const RESERVED = new Set([
    "CON", "PRN", "AUX", "NUL",
    "COM1", "COM2", "COM3", "COM4", "COM5", "COM6", "COM7", "COM8", "COM9",
    "LPT1", "LPT2", "LPT3", "LPT4", "LPT5", "LPT6", "LPT7", "LPT8", "LPT9"
  ]);

  let items = SAMPLE_ITEMS.map((x) => ({ ...x }));
  let undoStack = null;
  let nextId = 100;
  let lastNotice = "";

  function stripVietnamese(str) {
    return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").normalize("NFC");
  }

  function applyCase(str, mode) {
    if (mode === "lower") return str.toLocaleLowerCase("vi-VN");
    if (mode === "upper") return str.toLocaleUpperCase("vi-VN");
    if (mode === "title") {
      return str.toLocaleLowerCase("vi-VN").replace(/(^|[\s_-])(\p{L})/gu, (_, s, c) => s + c.toLocaleUpperCase("vi-VN"));
    }
    if (mode === "sentence") {
      return str.toLocaleLowerCase("vi-VN").replace(/^(\s*)(\p{L})/u, (_, s, c) => s + c.toLocaleUpperCase("vi-VN"));
    }
    return str;
  }

  function truncateBase(base, maxLen, mode) {
    if (base.length <= maxLen) return base;
    if (mode === "hard") return base.slice(0, maxLen).replace(/[\s_-]+$/, "");
    if (mode === "middle") {
      const headLen = Math.ceil((maxLen - 1) * 0.6);
      const tailLen = Math.max(3, maxLen - headLen - 1);
      return `${base.slice(0, headLen).replace(/[\s_-]+$/, "")}_${base.slice(-tailLen).replace(/^[\s_-]+/, "")}`;
    }
    // word-aware end cut
    let cut = base.slice(0, maxLen);
    const sepIdx = Math.max(cut.lastIndexOf(" "), cut.lastIndexOf("_"), cut.lastIndexOf("-"));
    if (sepIdx > Math.floor(maxLen * 0.5)) cut = cut.slice(0, sepIdx);
    return cut.replace(/[\s_-]+$/, "");
  }

  function transformOne(item, opts) {
    let base = item.name;
    let ext = "";
    if (item.type === "file") {
      const dot = item.name.lastIndexOf(".");
      if (dot > 0) {
        base = item.name.slice(0, dot);
        ext = item.name.slice(dot);
      }
    }
    if (opts.stripVn) base = stripVietnamese(base);
    if (opts.stripSpec) {
      const sep = opts.sep;
      base = base.replace(/[^\p{L}\p{N}.]+/gu, sep || " ");
      if (item.type === "file") base = base.replace(/\./g, sep || " ");
      if (sep) {
        const esc = sep.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        base = base.replace(new RegExp(`${esc}+`, "g"), sep).replace(new RegExp(`^${esc}|${esc}$`, "g"), "");
      } else {
        base = base.replace(/\s+/g, "");
      }
    } else {
      base = base.trim().replace(/\s+/g, " ");
    }
    base = applyCase(base, opts.caseMode);
    if (opts.trunc && opts.maxLen > 0) base = truncateBase(base, opts.maxLen, opts.truncMode);
    if (!base) base = "unnamed";
    if (RESERVED.has(base.toUpperCase())) base = `${base}_file`;
    if (opts.lowerExt && ext) ext = ext.toLowerCase();
    return { base, ext, full: base + ext };
  }

  function getOpts() {
    return {
      stripVn: document.getElementById("rnStripVn").checked,
      stripSpec: document.getElementById("rnStripSpec").checked,
      lowerExt: document.getElementById("rnLowerExt").checked,
      sep: document.getElementById("rnSep").value,
      caseMode: document.getElementById("rnCase").value,
      trunc: document.getElementById("rnTrunc").checked,
      maxLen: Math.max(8, Number(document.getElementById("rnMaxLen").value) || 28),
      truncMode: document.getElementById("rnTruncMode").value,
      onlyChanged: document.getElementById("rnOnlyChanged").checked
    };
  }

  function computeRows() {
    const opts = getOpts();
    const used = new Map();
    return items.map((item) => {
      if (!item.checked) {
        used.set(`${item.type}:${item.name.toLowerCase()}`, true);
        return { item, finalName: item.name, changed: false, dup: false };
      }
      const res = transformOne(item, opts);
      let finalName = res.full;
      let dup = false;
      const key = `${item.type}:${finalName.toLowerCase()}`;
      if (used.has(key)) {
        dup = true;
        let idx = 1;
        while (used.has(`${item.type}:${(res.base + "_" + idx + res.ext).toLowerCase()}`)) idx++;
        finalName = `${res.base}_${idx}${res.ext}`;
      }
      used.set(`${item.type}:${finalName.toLowerCase()}`, true);
      return { item, finalName, changed: finalName !== item.name, dup };
    });
  }

  function esc(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function render() {
    const opts = getOpts();
    const rows = computeRows();
    const tbody = document.getElementById("rnBody");
    const visible = opts.onlyChanged ? rows.filter((r) => r.changed) : rows;
    const changeCount = rows.filter((r) => r.item.checked && r.changed).length;
    const dupCount = rows.filter((r) => r.item.checked && r.dup).length;

    tbody.innerHTML = visible.length
      ? visible.map(({ item, finalName, changed, dup }) => {
          const typeHtml = item.type === "dir"
            ? `<span class="rn-tag">Thư mục</span>`
            : `<span class="rn-tag rn-tag-file">Tệp</span>`;
          const cls = dup ? "rn-dup" : changed ? "rn-new" : "rn-same";
          const stHtml = !item.checked
            ? `<span class="rn-st-same">Bỏ qua</span>`
            : dup
              ? `<span class="rn-st-dup">Trùng tên → thêm số</span>`
              : changed
                ? `<span class="rn-st-ok">Sẵn sàng</span>`
                : `<span class="rn-st-same">Không đổi</span>`;
          return `
            <tr>
              <td><input type="checkbox" class="rn-row-chk" data-id="${item.id}" ${item.checked ? "checked" : ""} aria-label="Chọn ${esc(item.name)}" /></td>
              <td>${typeHtml}</td>
              <td class="mono">${esc(item.name)}</td>
              <td class="mono ${cls}">${esc(finalName)}</td>
              <td>${stHtml}</td>
            </tr>`;
        }).join("")
      : `<tr><td colspan="5" style="text-align:center;color:var(--muted);padding:1.2rem">Không có mục nào cần đổi tên với quy tắc hiện tại.</td></tr>`;

    tbody.querySelectorAll(".rn-row-chk").forEach((chk) => {
      chk.addEventListener("change", () => {
        const it = items.find((x) => x.id === Number(chk.dataset.id));
        if (it) { it.checked = chk.checked; render(); }
      });
    });

    const summary = `Tổng: ${items.length} mục · Sẽ đổi tên: ${changeCount}${dupCount ? ` (Chống trùng: ${dupCount})` : ""}`;
    document.getElementById("rnSummary").textContent = lastNotice ? `${lastNotice} · ${summary}` : summary;
    document.getElementById("rnApplyBtn").disabled = changeCount === 0;
    document.getElementById("rnUndoBtn").disabled = !undoStack;
    document.getElementById("rnSelectAll").checked = items.every((x) => x.checked);
  }

  ["rnStripVn", "rnStripSpec", "rnLowerExt", "rnSep", "rnCase", "rnTrunc", "rnMaxLen", "rnTruncMode", "rnOnlyChanged"].forEach((id) => {
    const el = document.getElementById(id);
    el.addEventListener("input", () => { lastNotice = ""; render(); });
    el.addEventListener("change", () => { lastNotice = ""; render(); });
  });

  document.getElementById("rnSelectAll").addEventListener("change", (e) => {
    items.forEach((x) => { x.checked = e.target.checked; });
    render();
  });

  function addCustom() {
    const inp = document.getElementById("rnCustomInput");
    const val = inp.value.trim();
    if (!val) return;
    const isFile = /\.[a-zA-Z0-9]{1,6}$/.test(val);
    items.unshift({ id: nextId++, type: isFile ? "file" : "dir", name: val, checked: true });
    inp.value = "";
    lastNotice = "";
    render();
  }
  document.getElementById("rnAddBtn").addEventListener("click", addCustom);
  document.getElementById("rnCustomInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); addCustom(); }
  });

  document.getElementById("rnResetBtn").addEventListener("click", () => {
    items = SAMPLE_ITEMS.map((x) => ({ ...x }));
    undoStack = null;
    lastNotice = "Đã khôi phục danh sách mẫu";
    render();
  });

  document.getElementById("rnApplyBtn").addEventListener("click", () => {
    const rows = computeRows();
    const changed = rows.filter((r) => r.item.checked && r.changed);
    if (!changed.length) return;
    undoStack = items.map((x) => ({ ...x }));
    rows.forEach(({ item, finalName }) => { item.name = finalName; });
    lastNotice = `✓ Đã đổi tên ${changed.length} mục (có thể bấm Hoàn tác)`;
    render();
  });

  document.getElementById("rnUndoBtn").addEventListener("click", () => {
    if (!undoStack) return;
    items = undoStack.map((x) => ({ ...x }));
    undoStack = null;
    lastNotice = "↩ Đã hoàn tác nguyên trạng tên cũ";
    render();
  });

  render();
})();
