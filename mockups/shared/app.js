(function () {
  const ICONS = {
    "chart": "<path d=\"M4 20V4M4 20h16\"/><path d=\"M8 16v-5M12 16V8M16 16v-3\"/>",
    "library": "<path d=\"M12 6c-2.5-2-6-2.5-9-2v15c3-.5 6.5 0 9 2 2.5-2 6-2.5 9-2V4c-3-.5-6.5 0-9 2ZM12 6v15\"/><path d=\"M6 8h3M6 12h3M15 8h3M15 12h3\"/>",
    "decks": "<rect x=\"3\" y=\"7\" width=\"14\" height=\"13\" rx=\"1.5\"/><path d=\"M7 4h12.5A1.5 1.5 0 0 1 21 5.5V16\"/><path d=\"M7 12h6M7 15.5h4\"/>",
    "practice": "<path d=\"M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z\"/><path d=\"m13.5 6.5 4 4\"/>",
    "sparkles": "<path d=\"m12 3 1.4 4.6L18 9l-4.6 1.4L12 15l-1.4-4.6L6 9l4.6-1.4L12 3Z\"/><path d=\"m19 15 .7 2.3L22 18l-2.3.7L19 21l-.7-2.3L16 18l2.3-.7L19 15ZM5 15l.5 1.5L7 17l-1.5.5L5 19l-.5-1.5L3 17l1.5-.5L5 15Z\"/>",
    "notebook": "<rect x=\"5\" y=\"3\" width=\"15\" height=\"18\" rx=\"1.5\"/><path d=\"M5 7H3M5 12H3M5 17H3M10 8h6M10 12h6\"/>",
    "user": "<circle cx=\"12\" cy=\"8\" r=\"4\"/><path d=\"M4 21c1.5-4 4.4-6 8-6s6.5 2 8 6\"/>",
    "today": "<rect x=\"3\" y=\"5\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"M7 3v4M17 3v4M3 10h18m-13 5 3 3 5-5\"/>",
    "search": "<circle cx=\"11\" cy=\"11\" r=\"7\"/><path d=\"m20 20-4-4\"/>",
    "plus": "<path d=\"M12 5v14M5 12h14\"/>",
    "upload": "<path d=\"M12 16V4M7 9l5-5 5 5\"/><path d=\"M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3\"/>",
    "download": "<path d=\"M12 4v12M7 11l5 5 5-5\"/><path d=\"M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3\"/>",
    "copy": "<rect x=\"8\" y=\"8\" width=\"12\" height=\"12\" rx=\"1.5\"/><path d=\"M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8\"/>",
    "heart": "<path d=\"M20.8 4.8a5.5 5.5 0 0 0-7.8 0L12 5.9l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.4a5.5 5.5 0 0 0 0-7.8Z\"/>",
    "star": "<path d=\"m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9L12 3.5Z\"/>",
    "trash": "<path d=\"M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3\"/>",
    "edit": "<path d=\"M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z\"/>",
    "check": "<path d=\"m5 12.5 4.5 4.5L19 7.5\"/>",
    "x": "<path d=\"M6 6l12 12M18 6 6 18\"/>",
    "alert": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7.5v5.5M12 16.5v.01\"/>",
    "info": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 11v5.5M12 7.5v.01\"/>",
    "eye": "<path d=\"M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>",
    "eye-off": "<path d=\"M3 3l18 18M10.6 5.1A9.6 9.6 0 0 1 12 5c6 0 9.5 7 9.5 7a15.7 15.7 0 0 1-3 3.8M6.6 6.6A15.4 15.4 0 0 0 2.5 12S6 19 12 19a9 9 0 0 0 4.2-1\"/><path d=\"M9.9 9.9a3 3 0 0 0 4.2 4.2\"/>",
    "globe": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z\"/>",
    "lock": "<rect x=\"5\" y=\"10\" width=\"14\" height=\"10\" rx=\"1.5\"/><path d=\"M8 10V7a4 4 0 0 1 8 0v3\"/>",
    "volume": "<path d=\"M4 9.5h3.5L12 5.5v13l-4.5-4H4v-5Z\"/><path d=\"M15.5 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11\"/>",
    "volume-off": "<path d=\"M4 9.5h3.5L12 5.5v13l-4.5-4H4v-5Z\"/><path d=\"m16 9.5 5 5M21 9.5l-5 5\"/>",
    "mic": "<rect x=\"8\" y=\"3\" width=\"8\" height=\"13\" rx=\"4\"/><path d=\"M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8\"/>",
    "image": "<rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"1.5\"/><circle cx=\"9\" cy=\"10\" r=\"2\"/><path d=\"m21 16-5-5-9 9\"/>",
    "chevron-left": "<path d=\"m15 5-7 7 7 7\"/>",
    "chevron-right": "<path d=\"m9 5 7 7-7 7\"/>",
    "chevron-down": "<path d=\"m5 9 7 7 7-7\"/>",
    "arrow-left": "<path d=\"M19 12H5M11 6l-6 6 6 6\"/>",
    "logout": "<path d=\"M15 4h3.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H15\"/><path d=\"M10 8l-4 4 4 4M6 12h10\"/>",
    "settings": "<circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z\"/>",
    "bell": "<path d=\"M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15L6 16Z\"/><path d=\"M10 20.5a2 2 0 0 0 4 0\"/>",
    "mail": "<rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"1.5\"/><path d=\"m3.5 6 8.5 7 8.5-7\"/>",
    "clock": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v5l3 2\"/>",
    "calendar": "<rect x=\"3\" y=\"5\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"M7 3v4M17 3v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01\"/>",
    "shield": "<path d=\"M12 3 4.5 6v5.5c0 4.6 3.2 8.2 7.5 9.5 4.3-1.3 7.5-4.9 7.5-9.5V6L12 3Z\"/><path d=\"m9 12 2 2 4-4\"/>",
    "tag": "<path d=\"M3 12V4.5A1.5 1.5 0 0 1 4.5 3H12l9 9-9 9-9-9Z\"/><circle cx=\"8\" cy=\"8\" r=\"1.5\"/>",
    "folder": "<path d=\"M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2.5h8.5A1.5 1.5 0 0 1 21 9v9.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5v-12Z\"/>",
    "refresh": "<path d=\"M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4\"/>",
    "file": "<path d=\"M6 3h8l5 5v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z\"/><path d=\"M14 3v5h5M9 13h6M9 17h6\"/>",
    "link": "<path d=\"M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1\"/><path d=\"M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1\"/>",
    "filter": "<path d=\"M3 6h4M11 6h10M3 12h10M17 12h4M3 18h4M11 18h10\"/><circle cx=\"9\" cy=\"6\" r=\"2\"/><circle cx=\"15\" cy=\"12\" r=\"2\"/><circle cx=\"9\" cy=\"18\" r=\"2\"/>",
    "target": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><circle cx=\"12\" cy=\"12\" r=\"5\"/><circle cx=\"12\" cy=\"12\" r=\"1\"/>",
    "menu": "<path d=\"M4 12h16M4 6h16M4 18h16\"/>",
    "play": "<path d=\"M8 5v14l11-7-11-7Z\"/>",
    "pause": "<path d=\"M8 5v14M16 5v14\"/>",
    "flame": "<path d=\"M12 21c-3.9 0-6.5-2.6-6.5-6.2 0-3.2 2.2-5.3 3.6-7.4.3 1.6 1.2 2.7 2.3 3.1C11.1 7.1 12.4 4.6 15 3c-.3 2.8 1.2 4.6 2.4 6.3.9 1.3 1.6 2.9 1.6 4.8C19 18.3 16 21 12 21Z\"/>",
    "wifi": "<path d=\"M2.5 8.5a14 14 0 0 1 19 0M5.5 12a9.5 9.5 0 0 1 13 0M8.5 15.5a5 5 0 0 1 7 0M12 19h.01\"/>",
    "keyboard": "<rect x=\"2.5\" y=\"6\" width=\"19\" height=\"12\" rx=\"2\"/><path d=\"M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10\"/>"
  };

  const GOAL = { GIAO_TIEP: "Giao tiếp", TOEIC: "TOEIC" };
  const LEVEL = { MOI_BAT_DAU: "Mới bắt đầu", CO_BAN: "Cơ bản", TRUNG_CAP: "Trung cấp", NANG_CAO: "Nâng cao" };
  const LEVEL_N = { MOI_BAT_DAU: 1, CO_BAN: 2, TRUNG_CAP: 3, NANG_CAO: 4 };

  const body = document.body;
  const root = body.dataset.root || "..";
  const url = (p) => root + "/" + p;
  const icon = (name, cls) => '<svg class="icon ' + (cls || "") + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || "") + "</svg>";
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const params = () => Object.fromEntries(new URLSearchParams(location.search));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  const pageKey = location.pathname.split("/").slice(-2).join("/");
  const forced = () => { try { return sessionStorage.getItem("vl-force:" + pageKey) || "ready"; } catch (e) { return "ready"; } };

  async function api(method, path, data, opts) {
    await wait(260 + Math.random() * 360);
    const headers = (opts && opts.headers) || {};
    const writing=!['GET','HEAD','OPTIONS'].includes(method);
    const emit=state=>window.dispatchEvent(new CustomEvent('vocab:mascot',{detail:{state}}));
    if(writing)emit('start');
    try{const res=await window.VLDemo.handle(method,path,data,headers);if(writing)emit(data?.danhGia==='QUEN'?'error':'success');return res.body;}catch(error){if(writing)emit('error');throw error;}finally{if(writing)emit('end');}
  }

  function me() { try { const s = window.VLDemo.session.get(); if (!s) return null; return window.VLDemo.db.users.find((u) => u.id === s.userId) || null; } catch (e) { return null; } }
  async function put(uploadUrl, file) {
    return window.VLDemo.put(uploadUrl, file);
  }
  async function uploadFile(file, loai) {
    const allowed = loai === "ANH" ? ["image/jpeg", "image/png", "image/webp"] : ["audio/mpeg", "audio/wav", "audio/vnd.wave", "audio/flac", "audio/x-flac"];
    const limit = (loai === "ANH" ? 2 : 5) * 1024 * 1024;
    if (!allowed.includes(file.type) || !file.size || file.size > limit) {
      throw new Error(loai === "ANH" ? "Chọn ảnh JPG, PNG hoặc WEBP, tối đa 2 MB." : "Chọn âm thanh MP3, WAV hoặc FLAC, tối đa 5 MB và 300 giây.");
    }
    const digest = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
    const checksum = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
    const intent = await api("POST", "/files/upload-requests", { loai, mimeType: file.type, kichThuoc: file.size, checksum });
    await put(intent.uploadUrl, file);
    return api("POST", "/files/" + intent.fileId + "/complete");
  }
  function onboardingDone(u) { const l = window.VLDemo.db.learning[u.id]; return !!(l && l.onboardingDone); }

  function fmtDate(iso) {
    const d = new Date(iso);
    const diff = Math.floor((Date.now() - d.getTime()) / 86400000);
    if (diff <= 0) return "hôm nay";
    if (diff === 1) return "hôm qua";
    if (diff < 7) return diff + " ngày trước";
    return d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });
  }

  function levelHtml(level) {
    const n = LEVEL_N[level] || 0;
    let dots = "";
    for (let i = 1; i <= 4; i++) dots += '<span class="bubble' + (i <= n ? " is-filled" : "") + '"></span>';
    return '<span class="level" title="Trình độ tự đánh giá"><span class="bubble-row" aria-hidden="true">' + dots + "</span>" + esc(LEVEL[level] || "Chưa đặt") + "</span>";
  }
  function initials(name) {
    const parts = String(name || "?").trim().split(/\s+/);
    return (parts.length > 1 ? parts[parts.length - 1][0] : parts[0][0] || "?").toUpperCase();
  }
  function avatarHtml(u, cls) {
    return '<span class="avatar ' + (cls || "") + '">' + (u.anhDaiDienUrl ? '<img src="' + esc(u.anhDaiDienUrl) + '" alt="">' : esc(initials(u.tenHienThi))) + "</span>";
  }

  /* ---------- Toast ---------- */
  let toastRegion;
  function toast(message, type) {
    if(type==='success'||type==='error')window.VocabMascot?.react(type);
    if (!toastRegion) {
      toastRegion = document.createElement("div");
      toastRegion.className = "toast-region";
      toastRegion.setAttribute("role", "status");
      toastRegion.setAttribute("aria-live", "polite");
      body.appendChild(toastRegion);
    }
    const el = document.createElement("div");
    el.className = "toast" + (type === "error" ? " toast-error" : "");
    el.innerHTML = icon(type === "error" ? "alert" : "check") + "<span>" + esc(message) + "</span>";
    toastRegion.appendChild(el);
    setTimeout(() => el.remove(), 3600);
  }

  /* ---------- Pagination: API page is zero-based, labels are one-based ---------- */
  function pagination(page, totalPages) {
    if (totalPages <= 1) return "";
    const arrow = (target, label, path, disabled) => '<button type="button" data-page="' + target + '" aria-label="' + label + '"' + (disabled ? ' disabled' : '') + '>' + '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="' + path + '"/></svg></button>';
    const left = Math.max(0, page - 1), right = Math.min(totalPages - 1, page + 1);
    const numbers = [];
    if (left > 0) { numbers.push(0); if (left > 1) numbers.push(null); }
    for (let i = left; i <= right; i++) numbers.push(i);
    if (right < totalPages - 1) { if (right < totalPages - 2) numbers.push(null); numbers.push(totalPages - 1); }
    return arrow(Math.max(0, page - 1), 'Trang trước', 'm15 18-6-6 6-6', page <= 0) + numbers.map(i => i === null ? '<span class="gap" aria-hidden="true">…</span>' : '<button type="button" data-page="' + i + '" aria-label="Trang ' + (i + 1) + '"' + (i === page ? ' aria-current="page"' : '') + ((i === 0 || i === totalPages - 1) && Math.abs(i - page) > 1 ? ' class="pagination__btn--boundary"' : '') + '>' + (i + 1) + '</button>').join('') + arrow(Math.min(totalPages - 1, page + 1), 'Trang sau', 'm9 6 6 6-6 6', page >= totalPages - 1) + '<small class="pagination__info">Trang ' + (page + 1) + '/' + totalPages + '</small>';
  }

  /* ---------- Busy buttons ---------- */
  async function busy(btn, fn) {
    if (!btn || btn.getAttribute("aria-busy") === "true") return;
    btn.setAttribute("aria-busy", "true");
    btn.disabled = true;
    try { return await fn(); } finally { btn.removeAttribute("aria-busy"); if (!btn.dataset.countdown) btn.disabled = false; }
  }

  /* ---------- Form errors ---------- */
  function clearErrors(form) {
    form.querySelectorAll(".field[data-invalid]").forEach((f) => {
      f.removeAttribute("data-invalid");
      const input = f.querySelector("input, select, textarea");
      if (input) input.removeAttribute("aria-invalid");
    });
    const top = form.querySelector("[data-form-error]");
    if (top) { top.hidden = true; top.innerHTML = ""; }
  }
  function setFieldError(form, name, message) {
    const input = form.querySelector('[name="' + name + '"]');
    const field = (input && input.closest(".field")) || form.querySelector('[data-field="' + name + '"]');
    if (!field) return false;
    field.setAttribute("data-invalid", "");
    let err = field.querySelector(".field-error");
    if (!err) { err = document.createElement("p"); err.className = "field-error"; field.appendChild(err); }
    if (!err.id) err.id = (input && input.id ? input.id : name) + "-error";
    err.innerHTML = icon("alert", "icon-sm") + "<span>" + esc(message) + "</span>";
    if (input) {
      input.setAttribute("aria-invalid", "true");
      const d = (input.getAttribute("aria-describedby") || "").split(" ").filter(Boolean);
      if (!d.includes(err.id)) d.push(err.id);
      input.setAttribute("aria-describedby", d.join(" "));
    }
    return true;
  }
  function showErrors(form, err) {
    clearErrors(form);
    let first = null;
    (err.fieldErrors || []).forEach((f) => { if (setFieldError(form, f.field, f.message) && !first) first = form.querySelector('[name="' + f.field + '"]'); });
    const shownInline = (err.fieldErrors || []).length && first;
    if (!shownInline) {
      const top = form.querySelector("[data-form-error]");
      if (top) {
        top.hidden = false;
        top.className = "notice notice-danger";
        top.innerHTML = icon("alert") + '<div><p class="notice-title">' + esc(err.message || "Có lỗi xảy ra") + '</p><p class="request-id">Mã yêu cầu: ' + esc(err.requestId || "—") + "</p></div>";
        top.focus && top.setAttribute("tabindex", "-1");
        top.focus && top.focus();
      } else toast(err.message || "Có lỗi xảy ra", "error");
    }
    if (first) first.focus();
  }

  /* ---------- Password helpers, countdown ---------- */
  function bindPassword(input, rulesEl) {
    const toggle = input.parentElement.querySelector("[data-toggle-password]");
    if (toggle) toggle.addEventListener("click", () => {
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      toggle.setAttribute("aria-label", show ? "Ẩn mật khẩu" : "Hiện mật khẩu");
      toggle.setAttribute("aria-pressed", String(show));
      toggle.innerHTML = icon(show ? "eye-off" : "eye");
    });
    if (!rulesEl) return;
    const rules = { len: (v) => v.length >= 8 && v.length <= 72, letter: (v) => /[A-Za-z]/.test(v), digit: (v) => /\d/.test(v) };
    const update = () => rulesEl.querySelectorAll("[data-rule]").forEach((li) => li.toggleAttribute("data-ok", rules[li.dataset.rule](input.value)));
    input.addEventListener("input", update);
    update();
  }
  function countdown(btn, seconds, label) {
    if (btn.dataset.countdown) return;
    const original = btn.innerHTML;
    btn.disabled = true;
    btn.dataset.countdown = "1";
    let left = seconds;
    const tick = () => {
      if (left <= 0) { btn.disabled = false; btn.innerHTML = original; delete btn.dataset.countdown; return; }
      btn.textContent = (label || "Thử lại sau") + " " + left + " giây";
      left -= 1;
      setTimeout(tick, 1000);
    };
    tick();
  }

  /* ---------- Region loader ---------- */
  async function load(region, opts) {
    const state = forced();
    region.setAttribute("data-view", "loading");
    region.setAttribute("aria-busy", "true");
    try {
      if (state === "loading") return;
      if (state === "error") { await wait(500); throw new window.VLDemo.ApiError(503, "DEPENDENCY_DOWN", "Không tải được dữ liệu. Kiểm tra kết nối rồi thử lại."); }
      const data = await opts.fetch();
      const empty = state === "empty" || (opts.isEmpty ? opts.isEmpty(data) : false);
      if (empty) { if (opts.empty) opts.empty(data); region.setAttribute("data-view", "empty"); }
      else { opts.render(data); region.setAttribute("data-view", "ready"); }
      return data;
    } catch (err) {
      if (err && err.status === 401) { location.href = url("dot1/dang-nhap.html?next=" + encodeURIComponent(pageKey + location.search)); return; }
      const box = region.querySelector('[data-when~="error"]');
      if (box) {
        box.innerHTML = '<div class="error-state" role="alert">' + icon("alert", "icon-lg") + "<h2>" + esc(opts.errorTitle || "Chưa tải được dữ liệu") + "</h2><p>" + esc(err.message || "Có lỗi xảy ra") + '</p><div class="row"><button type="button" class="btn btn-secondary" data-retry>' + icon("refresh") + 'Thử lại</button></div><p class="request-id">Mã yêu cầu: ' + esc(err.requestId || "—") + "</p></div>";
        box.querySelector("[data-retry]").addEventListener("click", () => { try { sessionStorage.removeItem("vl-force:" + pageKey); } catch (e) {} syncMockBar(); load(region, opts); });
      }
      region.setAttribute("data-view", "error");
    } finally {
      region.removeAttribute("aria-busy");
    }
  }

  /* ---------- Confirm dialog ---------- */
  function confirmDialog({ title, message, confirmText, danger }) {
    return new Promise((resolve) => {
      const d = document.createElement("dialog");
      d.className = "dialog";
      d.setAttribute("aria-labelledby", "cd-title");
      d.innerHTML = '<form method="dialog" class="dialog-body"><div class="dialog-head"><h2 id="cd-title">' + esc(title) + '</h2></div><p>' + esc(message) + '</p><div class="dialog-actions"><button value="cancel" class="btn btn-quiet">Hủy</button><button value="ok" class="btn ' + (danger ? "btn-danger-solid" : "btn-primary") + '">' + esc(confirmText || "Xác nhận") + "</button></div></form>";
      body.appendChild(d);
      let settled = false;
      const finish = (v) => { if (settled) return; settled = true; if (d.open) d.close(); d.remove(); resolve(v); };
      d.querySelectorAll("button[value]").forEach((b) => b.addEventListener("click", (e) => { e.preventDefault(); finish(b.value === "ok"); }));
      d.addEventListener("close", () => finish(d.returnValue === "ok"));
      d.showModal();
    });
  }

  function reasonDialog({ title, message, confirmText, danger, submit }) {
    return new Promise((resolve) => {
      const d = document.createElement("dialog");
      d.className = "dialog";
      d.setAttribute("aria-labelledby", "rd-title");
      d.innerHTML = '<form class="dialog-body" novalidate><div class="dialog-head"><h2 id="rd-title">' + esc(title) + "</h2></div>" + (message ? "<p>" + esc(message) + "</p>" : "") +
        '<div class="field" data-field="lyDo"><label class="field-label" for="rd-reason">Lý do<span class="optional">10 đến 500 ký tự, ghi vào nhật ký</span></label><textarea class="textarea" id="rd-reason" name="lyDo" rows="3" maxlength="600"></textarea><p class="field-counter" aria-live="polite">0/500</p><p class="field-error"></p></div>' +
        '<div data-form-error hidden></div><div class="dialog-actions"><button type="button" class="btn btn-quiet" data-close>Hủy</button><button type="submit" class="btn ' + (danger ? "btn-danger-solid" : "btn-primary") + '">' + esc(confirmText || "Xác nhận") + "</button></div></form>";
      body.appendChild(d);
      const f = d.querySelector("form");
      const ta = f.lyDo;
      const counter = f.querySelector(".field-counter");
      let settled = false;
      const finish = (v) => { if (settled) return; settled = true; if (d.open) d.close(); d.remove(); resolve(v); };
      ta.addEventListener("input", () => { const n = ta.value.trim().length; counter.textContent = n + "/500"; counter.toggleAttribute("data-over", n > 500); });
      d.querySelector("[data-close]").addEventListener("click", () => finish(null));
      d.addEventListener("close", () => finish(null));
      f.addEventListener("submit", (e) => {
        e.preventDefault();
        clearErrors(f);
        const v = ta.value.trim();
        if (v.length < 10 || v.length > 500) { setFieldError(f, "lyDo", "Nhập lý do từ 10 đến 500 ký tự"); ta.focus(); return; }
        busy(f.querySelector('[type="submit"]'), async () => {
          try { const out = await submit(v); finish(out || true); }
          catch (err) { showErrors(f, err); }
        });
      });
      d.showModal();
      ta.focus();
    });
  }

  /* ---------- Shell ---------- */
  const HOME = "dot2/hom-nay.html";
  const NAV = [
    { group: "Học tập", items: [
      { key: "today", label: "Hôm nay", icon: "today", href: HOME },
      { key: "decks", label: "Bộ của tôi", icon: "decks", href: "dot1/bo-the.html" },
      { key: "library", label: "Thư viện", icon: "library", href: "dot1/thu-vien.html" },
      { key: "practice", label: "Luyện tập", icon: "practice", href: "dot2/luyen-tap.html" },
      { key: "notebook", label: "Sổ tay", icon: "notebook", href: "dot2/so-tay.html" },
      { key: "stats", label: "Thống kê", icon: "chart", href: "dot2/thong-ke.html" }
    ] },
    { group: "Công cụ học", items: [
      { key: "ai-xuong-the", label: "Xưởng thẻ AI", icon: "decks", href: "dot3/ai-xuong-the.html" },
      { key: "ai-viet-cau", label: "Viết câu", icon: "practice", href: "dot3/ai-viet-cau.html" },
      { key: "phat-am", label: "Phát âm", icon: "volume", href: "dot3/phat-am.html" },
      { key: "ai-lich-su", label: "Lịch sử AI", icon: "file", href: "dot3/ai-lich-su.html" },
      { key: "phat-am-lich-su", label: "Lịch sử phát âm", icon: "clock", href: "dot3/phat-am-lich-su.html" }
    ] },
    { group: "Tiến bộ", items: [
      { key: "goi-y", label: "Gợi ý ôn tập", icon: "target", href: "dot3/goi-y.html" },
      { key: "ban-do-lam-chu", label: "Bản đồ làm chủ", icon: "chart", href: "dot3/ban-do-lam-chu.html" },
      { key: "tong-ket-tuan", label: "Tổng kết tuần", icon: "today", href: "dot3/tong-ket-tuan.html" },
      { key: "thanh-tich", label: "Thành tích", icon: "shield", href: "dot3/thanh-tich.html" }
    ] },
    { group: "Tài khoản", items: [
      { key: "support-tickets", label: "Phiếu hỗ trợ", icon: "mail", href: "dot3/phieu-ho-tro.html" },
      { key: "thong-bao", label: "Thông báo của tôi", icon: "bell", href: "dot3/thong-bao.html" },
      { key: "ca-nhan-du-lieu", label: "Dữ liệu & xóa tài khoản", icon: "user", href: "dot3/ca-nhan-du-lieu.html" },
      { key: "profile", label: "Hồ sơ", icon: "user", href: "dot1/ca-nhan.html" },
      { key: "learning", label: "Thiết lập học", icon: "target", href: "dot1/ca-nhan-hoc-tap.html" },
      { key: "security", label: "Bảo mật", icon: "shield", href: "dot1/ca-nhan-bao-mat.html" },
      { key: "notify", label: "Thông báo & nhắc học", icon: "bell", href: "dot1/ca-nhan-thong-bao.html" }
    ] },
    { group: "Quản trị", admin: true, items: [
      { key: "quan-tri-tong-quan", label: "Tổng quan", icon: "chart", href: "dot3/quan-tri-tong-quan.html" },
      { key: "quan-tri-bao-cao", label: "Báo cáo nội dung", icon: "alert", href: "dot3/quan-tri-bao-cao.html" },
      { key: "quan-tri-dich-vu", label: "Dịch vụ", icon: "settings", href: "dot3/quan-tri-dich-vu.html" },
      { key: "admin-support", label: "Tiếp nhận hỗ trợ", icon: "mail", href: "dot3/tiep-nhan-ho-tro.html" },
      { key: "admin-payments", label: "Quản lý thanh toán", icon: "file", href: "dot3/quan-ly-thanh-toan.html" },
      { key: "admin-revenue", label: "Thống kê doanh thu", icon: "chart", href: "dot3/quan-ly-thong-ke.html" },
      { key: "quan-tri-thong-bao", label: "Thông báo hệ thống", icon: "bell", href: "dot3/quan-tri-thong-bao.html" },
      { key: "quan-tri-tac-vu", label: "Tác vụ nền", icon: "clock", href: "dot3/quan-tri-tac-vu.html" },
      { key: "quan-tri-dong-luc", label: "Huy hiệu & thử thách", icon: "shield", href: "dot3/quan-tri-dong-luc.html" },
      { key: "admin-users", label: "Tài khoản & vai trò", icon: "user", href: "dot2/quan-tri-tai-khoan.html" },
      { key: "admin-topics", label: "Chủ đề & nhãn", icon: "folder", href: "dot1/quan-tri-chu-de.html" },
      { key: "admin-decks", label: "Bộ và thẻ mẫu", icon: "decks", href: "dot2/quan-tri-bo-mau.html" },
      { key: "admin-audit", label: "Nhật ký quản trị", icon: "file", href: "dot2/quan-tri-nhat-ky.html" }
    ] }
  ];
  const BOTTOM = [
    { key: "today", label: "Học", icon: "today", href: HOME, also: ["decks", "deck-new", "study", "stats", "ai-xuong-the", "goi-y", "ban-do-lam-chu", "tong-ket-tuan", "thanh-tich"] },
    { key: "library", label: "Thư viện", icon: "library", href: "dot1/thu-vien.html" },
    { key: "practice", label: "Luyện tập", icon: "practice", href: "dot2/luyen-tap.html", also: ["ai-viet-cau", "phat-am", "ai-lich-su", "phat-am-lich-su", "ai-giai-thich"] },
    { key: "notebook", label: "Sổ tay", icon: "notebook", href: "dot2/so-tay.html" },
    { key: "me", label: "Tôi", icon: "user", href: "dot1/ca-nhan.html", also: ["support-tickets", "profile", "learning", "security", "notify", "thong-bao", "ca-nhan-du-lieu", "bao-cao-noi-dung", "admin-topics", "admin-users", "admin-decks", "admin-audit"] }
  ];

  function renderAppShell(u) {
    const nav = body.dataset.nav;
    const header = document.querySelector(".app-header");
    if (header) {
      header.innerHTML =
        '<a class="brand" href="' + url(HOME) + '"><img class="brand-mark" src="' + url("shared/assets/mascot-mark.svg") + '" alt="" width="28" height="28"><span>Vocab<span class="brand-accent">Learning</span></span></a>' +
        '<div class="header-actions">' + '<a class="user-chip" href="' + url("dot1/ca-nhan.html") + '" aria-label="Hồ sơ của ' + esc(u.tenHienThi) + '">' + avatarHtml(u) + '<span class="user-name">' + esc(u.tenHienThi) + "</span></a>" +
        '<button type="button" class="btn btn-quiet btn-icon" data-logout aria-label="Đăng xuất" title="Đăng xuất">' + icon("logout") + "</button></div>";
    }
    const side = document.querySelector(".sidebar");
    if (side) {
      side.setAttribute("aria-label", "Điều hướng chính");
      side.innerHTML = '<div id="sidebar-links" class="sidebar-links">' + NAV.filter((g) => (!g.admin || u.vaiTro.includes('ADMIN')) && (!body.dataset.nav?.startsWith('quan-tri-') && !body.dataset.nav?.startsWith('admin-') || g.admin)).map((g) =>
        '<div class="nav-group"><p class="nav-group-title">' + esc(g.group) + '</p>' + g.items.map(it => '<a class="nav-link" href="' + url(it.href) + '" aria-label="' + esc(it.label) + '" title="' + esc(it.label) + '"' + (it.key === nav ? ' aria-current="page"' : '') + '>' + icon(it.icon) + '<span class="nav-label">' + esc(it.label) + '</span></a>').join('') + '</div>').join('') + '</div>';
    }
    const bottom = document.querySelector(".bottom-nav");
    if (bottom) {
      bottom.setAttribute("aria-label", "Điều hướng chính");
      const items = (nav?.startsWith("quan-tri-") || nav?.startsWith("admin-")) ? [
        {key:"quan-tri-tong-quan",label:"Tổng quan",icon:"chart",href:"dot3/quan-tri-tong-quan.html"},
        {key:"quan-tri-bao-cao",label:"Báo cáo",icon:"alert",href:"dot3/quan-tri-bao-cao.html"},
        {key:"quan-tri-dich-vu",label:"Dịch vụ",icon:"settings",href:"dot3/quan-tri-dich-vu.html"},
        {key:"quan-tri-tac-vu",label:"Tác vụ",icon:"clock",href:"dot3/quan-tri-tac-vu.html"},
        {key:"today",label:"Học tập",icon:"today",href:HOME}
      ] : BOTTOM;
      bottom.innerHTML = items.map((it) => {
        const cur = it.key === nav || (it.also || []).includes(nav);
        return '<a href="' + url(it.href) + '"' + (cur ? ' aria-current="page"' : "") + '><span class="nav-bubble">' + icon(it.icon) + "</span>" + esc(it.label) + "</a>";
      }).join("");
    }
  }

  function renderPublicShell() {
    const app = document.querySelector(".app");
    if (!app) return;
    const header = app.querySelector(".app-header");
    const nav = body.dataset.nav;
    const site = document.createElement("header");
    site.className = "site-header";
    site.innerHTML = publicHeaderInner(nav);
    if (header) header.replaceWith(site);
    app.querySelectorAll(".sidebar, .bottom-nav").forEach((n) => n.remove());
    body.classList.add("no-bottom-nav");
    const main = app.querySelector(".app-main");
    if (main) main.style.paddingBottom = "var(--sp-7)";
  }
  function publicHeaderInner(nav) {
    const link = (key, href, label) => '<a href="' + url(href) + '"' + (key === nav ? ' aria-current="page"' : "") + ">" + label + "</a>";
    return '<div class="site-header-inner"><a class="brand" href="' + url("gd0/trang-chu.html") + '"><img class="brand-mark" src="' + url("shared/assets/mascot-mark.svg") + '" alt="" width="28" height="28"><span>Vocab<span class="brand-accent">Learning</span></span></a>' +
      '<nav class="site-nav" aria-label="Trang công khai">' + link("library", "dot1/thu-vien.html", "Thư viện") + link("guide", "gd0/huong-dan.html", "Cách học") + link("policy", "gd0/chinh-sach.html", "Chính sách") + "</nav>" +
      '<div class="header-actions">' + '<a class="btn btn-quiet" href="' + url("dot1/dang-nhap.html") + '">Đăng nhập</a><a class="btn btn-primary" href="' + url("dot1/dang-ky.html") + '">Tạo tài khoản</a></div></div>';
  }

  /* ---------- Mock bar ---------- */
  function syncMockBar() {
    const bar = document.querySelector(".mock-bar");
    if (!bar) return;
    const s = forced();
    bar.querySelectorAll("[data-force]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.force === s)));
    const label = bar.querySelector("[data-mock-label]");
    if (label) label.textContent = { ready: "Có dữ liệu", loading: "Đang tải", empty: "Trống", error: "Lỗi" }[s];
  }
  function mountMockBar() {
    const hasRegions = document.querySelector("[data-view]");
    const d = document.createElement("details");
    d.className = "mock-bar";
    d.innerHTML = '<summary>Mockup: <span data-mock-label></span></summary><div class="mock-options">' +
      (hasRegions ? '<button type="button" data-force="ready">Có dữ liệu</button><button type="button" data-force="loading">Đang tải</button><button type="button" data-force="empty">Trống</button><button type="button" data-force="error">Lỗi</button>' : "") +
      '<button type="button" data-reset>Đặt lại dữ liệu mẫu</button><a class="btn btn-sm" style="color:#d6d8e0" href="' + url("index.html") + '">Danh sách mockup</a></div>';
    body.appendChild(d);
    d.querySelectorAll("[data-force]").forEach((b) => b.addEventListener("click", () => {
      try { sessionStorage.setItem("vl-force:" + pageKey, b.dataset.force); } catch (e) {}
      location.reload();
    }));
    d.querySelector("[data-reset]").addEventListener("click", () => { window.VLDemo.reset(); location.reload(); });
    syncMockBar();
    if (!hasRegions) { const l = d.querySelector("[data-mock-label]"); if (l) l.textContent = "dữ liệu mẫu"; }
  }

  function mockAction(label, fn) {
    const box = document.querySelector(".mock-bar .mock-options");
    if (!box) return null;
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    b.addEventListener("click", () => fn(b));
    box.insertBefore(b, box.querySelector("[data-reset]"));
    return b;
  }

  /* ---------- Image slots ---------- */
  function mountImageSlots() {
    document.querySelectorAll(".img-slot[data-src]").forEach((slot) => {
      const img = new Image();
      img.alt = slot.dataset.alt || "";
      img.onload = () => slot.appendChild(img);
      img.src = slot.dataset.src;
    });
  }

  /* ---------- Auth brand panel ---------- */
  function fillAuthAside() {
    const aside = document.querySelector(".auth-aside:empty");
    if (!aside) return;
    const opts = [["A", "lời mời"], ["B", "biên lai, giấy biên nhận"], ["C", "công thức nấu ăn"], ["D", "người nhận"]];
    aside.innerHTML =
      '<a class="brand" href="' + url("gd0/trang-chu.html") + '"><img class="brand-mark" src="' + url("shared/assets/mascot-mark.svg") + '" alt="" width="28" height="28"><span>Vocab<span class="brand-accent">Learning</span></span></a>' +
      '<figure class="aside-sheet" aria-label="Ví dụ một câu hỏi từ vựng">' +
      '<div class="aside-q"><span class="aside-no">Câu 14</span><span class="aside-dir">Anh → Việt</span></div>' +
      '<p class="aside-word" lang="en">receipt</p><p class="aside-ipa" lang="en">/rɪˈsiːt/ <em>n.</em></p>' +
      '<ol class="aside-options" role="list">' + opts.map((o) => '<li><span class="bubble' + (o[0] === "B" ? " aside-pick" : "") + '">' + o[0] + "</span>" + esc(o[1]) + "</li>").join("") + "</ol>" +
      '<figcaption>Mỗi từ có hai chiều học, mỗi chiều một lịch ôn riêng.</figcaption></figure>' +
      '<ul class="aside-facts" role="list"><li>Bộ mẫu Giao tiếp và TOEIC để bắt đầu ngay</li><li>Ôn đúng lúc bằng lịch lặp lại ngắt quãng</li><li>Tự tạo bộ thẻ, sao chép từ thư viện</li></ul>';
    const pick = aside.querySelector(".aside-pick");
    setTimeout(() => pick && pick.classList.add("is-filled"), 700);
  }

  /* ---------- Boot ---------- */
  function boot() {
    const skip = document.createElement("a");
    skip.className = "skip-link";
    skip.href = "#main";
    skip.textContent = "Bỏ qua điều hướng";
    body.prepend(skip);

    const as = params().as;
    if (as) {
      const acc = window.VLDemo.db.users.find((x) => x.email.split("@")[0] === as);
      if (acc) window.VLDemo.session.set({ userId: acc.id });
    }
    const auth = body.dataset.auth;
    const u = me();
    if (auth === "required" && !u) {
      location.replace(url("dot1/dang-nhap.html?next=" + encodeURIComponent(pageKey + location.search)));
      return false;
    }
    if (auth === "guest" && u && body.dataset.guestRedirect !== "off") {
      location.replace(url(onboardingDone(u) ? HOME : "dot1/bat-dau.html"));
      return false;
    }
    if (u && auth === "required" && body.dataset.onboarding !== "skip" && body.dataset.role !== "ADMIN" && !onboardingDone(u)) {
      location.replace(url("dot1/bat-dau.html"));
      return false;
    }
    if (body.dataset.role === "ADMIN" && u && !u.vaiTro.includes("ADMIN")) {
      const main = document.querySelector("#main");
      if (main) main.innerHTML = '<div class="page sheet"><div class="error-state" role="alert">' + icon("lock", "icon-lg") + '<h1>Bạn không có quyền vào trang này</h1><p>Trang quản trị chỉ dành cho tài khoản quản trị viên.</p><a class="btn btn-secondary" href="' + url("dot1/bo-the.html") + '">Về Bộ của tôi</a></div></div>';
    }
    if (document.querySelector(".app")) { if (u) renderAppShell(u); else renderPublicShell(); }
    const siteHeader = document.querySelector("header.site-header:empty");
    if (siteHeader) siteHeader.innerHTML = u
      ? '<div class="site-header-inner"><a class="brand" href="' + url("gd0/trang-chu.html") + '"><img class="brand-mark" src="' + url("shared/assets/mascot-mark.svg") + '" alt="" width="28" height="28"><span>Vocab<span class="brand-accent">Learning</span></span></a><nav class="site-nav" aria-label="Trang công khai"><a href="' + url("dot1/thu-vien.html") + '">Thư viện</a><a href="' + url("gd0/huong-dan.html") + '"' + (body.dataset.nav === "guide" ? ' aria-current="page"' : "") + '>Cách học</a><a href="' + url("gd0/chinh-sach.html") + '"' + (body.dataset.nav === "policy" ? ' aria-current="page"' : "") + '>Chính sách</a></nav><div class="header-actions">' + '<a class="btn btn-primary" href="' + url("dot1/bo-the.html") + '">Vào học</a></div></div>'
      : publicHeaderInner(body.dataset.nav);

    document.addEventListener("click", async (e) => {
      const lo = e.target.closest("[data-logout]");
      if (!lo) return;
      await busy(lo, () => api("POST", "/auth/logout"));
      location.href = url("dot1/dang-nhap.html?loggedOut=1");
    });
    fillAuthAside();
    mountMockBar();
    mountImageSlots();
    return true;
  }

  const DIR = { EN_VI: "Anh → Việt", VI_EN: "Việt → Anh" };
  const RATING = { QUEN: "Quên", KHO: "Khó", NHO: "Nhớ", DE: "Dễ" };
  const SRS_STATE = { MOI: "Mới", DANG_HOC: "Đang học", ON_TAP: "Ôn tập", HOC_LAI: "Học lại", TAM_NGUNG: "Tạm ngưng" };
  const PRACTICE = { CHON_NGHIA: "Chọn nghĩa", CHON_TU: "Chọn từ", GHEP_TU: "Ghép từ với nghĩa", DIEN_CHO_TRONG: "Điền chỗ trống", NHAP_TU_THEO_NGHIA: "Nhập từ theo nghĩa", NGHE_VIET: "Nghe và viết", PHAN_BIET_CAP: "Phân biệt cặp dễ nhầm", TONG_HOP: "Kiểm tra tổng hợp" };
  const ERROR_GROUP = { NGHIA: "Nghĩa", CHINH_TA: "Chính tả", NGHE: "Nghe", NGU_CANH: "Dùng từ trong câu", CAP_NHAM: "Cặp dễ nhầm", PHAT_AM: "Phát âm" };
  const SKILL = { NHAN_NGHIA: "Nhận nghĩa", VIET: "Viết đúng chính tả", NGHE: "Nghe và viết", NGU_CANH: "Dùng từ trong câu", CAP_NHAM: "Phân biệt cặp dễ nhầm" };
  function tz() { const u = me(); return (u && u.muiGio) || "Asia/Ho_Chi_Minh"; }
  function eventId() { try { return crypto.randomUUID(); } catch (e) { return "evt-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); } }
  function fmtDateTime(iso) { return new Date(iso).toLocaleString("vi-VN", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit", year: "numeric", timeZone: tz() }); }
  function fmtTime(iso) { return new Date(iso).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", timeZone: tz() }); }
  function fmtDay(ymd, weekday) { return new Date(ymd + "T12:00:00Z").toLocaleDateString("vi-VN", Object.assign({ day: "2-digit", month: "2-digit", timeZone: "UTC" }, weekday ? { weekday: "long" } : {})); }
  function fmtDuration(sec) { const m = Math.floor(sec / 60); const s = Math.round(sec % 60); return m ? m + " phút" + (s ? " " + s + " giây" : "") : s + " giây"; }

  function cardImage(cardId) {
    const card=VLDemo.db.cards.find(item=>item.id===String(cardId));
    const file=VLDemo.db.files[card?.anhId];
    const src=file?.url || card?.imageUrl;
    return src ? '<div data-card-image data-image-url="'+esc(src)+'"><button type="button" class="btn btn-media btn-sm" data-show-image>'+icon('image')+'Xem ảnh</button></div>' : '';
  }
  function syncCardImages() {
    let automatic=true;
    try { automatic=localStorage.getItem('vocab:show-card-images')!=='false'; } catch(e) {}
    document.querySelectorAll('[data-image-preference]').forEach(input=>{
      input.checked=automatic;
      input.onchange=()=>{try{localStorage.setItem('vocab:show-card-images',String(input.checked));}catch(e){}syncCardImages();};
    });
    document.querySelectorAll('[data-card-image]').forEach(container=>{
      const button=container.querySelector('[data-show-image]');
      const show=()=>{
        button.hidden=true;
        container.style.flexBasis='100%';
        let image=container.querySelector('img');
        if(!image){image=document.createElement('img');image.className='card-inline-image';image.alt='Ảnh minh họa từ vựng';image.loading='lazy';image.width=320;image.height=240;image.src=container.dataset.imageUrl;container.appendChild(image);}
        image.hidden=false;
      };
      button.onclick=show;
      if(automatic)show();
      else {button.hidden=false;container.style.flexBasis='';const image=container.querySelector('img');if(image)image.hidden=true;}
    });
  }
  function speak(text) {
    window.VocabSpeech.speak(text, (state, error) => { if (error) toast(error, 'error'); });
  }
  window.VL = { pagination, cardImage, syncCardImages, speak, url, icon, esc, params, api, uploadFile, me, toast, busy, showErrors, clearErrors, setFieldError, load, confirm: confirmDialog, reasonDialog, bindPassword, countdown, fmtDate, fmtDateTime, fmtTime, fmtDay, fmtDuration, eventId, mockAction, levelHtml, avatarHtml, GOAL, LEVEL, DIR, RATING, SRS_STATE, PRACTICE, ERROR_GROUP, SKILL, HOME, ready: false };
  window.VL.ready = boot();
  Promise.resolve(window.VL.ready).then(() => window.VocabTheme?.mount());
})();
