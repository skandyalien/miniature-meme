/* ICD-11 Explorer — browse and search the WHO ICD-11 MMS tabular list. */
(function () {
  "use strict";
  const IX = window.ICD_INDEX;
  const $ = (id) => document.getElementById(id);
  const rows = IX.rows; // [key, code, title, parent, kind(h|b|c), chapter, lid]
  const K = 0, CODE = 1, TITLE = 2, PARENT = 3, KIND = 4, CH = 5, LID = 6;
  const KIND_LABEL = { h: "Chapter", b: "Block", c: "Category" };

  /* ---------- structure ---------- */
  const byKey = new Map();
  const kids = new Map();
  const roots = [];
  rows.forEach((r, i) => byKey.set(r[K], i));
  rows.forEach((r, i) => {
    let p = r[PARENT];
    if (r[KIND] === "h") { roots.push(i); return; }
    if (!p || !byKey.has(p)) p = "CH" + r[CH];
    if (!kids.has(p)) kids.set(p, []);
    kids.get(p).push(i);
  });

  // Map "first-last" code ranges (as cited in exclusions) to the block that spans them.
  const rangeMap = new Map();
  (function spans() {
    function walk(i) {
      const r = rows[i];
      let first = r[CODE] || "", last = r[CODE] || "";
      for (const c of kids.get(r[K]) || []) {
        const s = walk(c);
        if (!first && s[0]) first = s[0];
        if (s[1]) last = s[1];
      }
      if (r[KIND] !== "c" && first) {
        const k = first + "-" + last;
        if (!rangeMap.has(k)) rangeMap.set(k, r[K]);
      }
      return [first, last];
    }
    roots.forEach(walk);
  })();

  function ancestors(key) {
    const out = [];
    let i = byKey.get(key);
    while (i !== undefined) {
      const p = rows[i][PARENT] || (rows[i][KIND] !== "h" ? "CH" + rows[i][CH] : "");
      if (!p || !byKey.has(p)) break;
      out.unshift(p);
      i = byKey.get(p);
    }
    return out;
  }

  /* ---------- chapter detail loading (script tags so file:// works) ---------- */
  const details = new Map();
  const loaded = new Map();
  window.ICD_LOAD_CHAPTER = function (no, data) {
    for (const k in data) details.set(k, data[k]);
    const l = loaded.get(no);
    if (l) l.resolve();
  };
  // Single-file build: all chapter data is embedded in the page as window.ICD_PRELOAD.
  if (window.ICD_PRELOAD) {
    for (const no in window.ICD_PRELOAD) {
      const data = window.ICD_PRELOAD[no];
      for (const k in data) details.set(k, data[k]);
      loaded.set(no, { promise: Promise.resolve(), resolve() {} });
    }
  }
  function loadChapter(no) {
    if (loaded.has(no)) return loaded.get(no).promise;
    let resolve, reject;
    const promise = new Promise((a, b) => { resolve = a; reject = b; });
    loaded.set(no, { promise, resolve });
    const s = document.createElement("script");
    s.src = "data/ch-" + no + ".js";
    s.onerror = () => { loaded.delete(no); reject(new Error("Could not load chapter " + no)); };
    document.head.appendChild(s);
    return promise;
  }
  function loadAll() { return Promise.all(IX.chapters.map((c) => loadChapter(c.no))); }

  /* ---------- helpers ---------- */
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const toHash = (key) => (/^(Block|CH|U\d)/.test(key) ? key : key.replace(/\./g, "-"));
  const fromHash = (h) => (/^(Block|CH|U\d)/.test(h) ? h : h.replace(/-/g, "."));
  const codeLabel = (r) => r[CODE] || (r[KIND] === "h" ? "Ch " + r[CH] : "");
  const REF = /\(([0-9A-Z]{2,4}(?:\.[0-9A-Z]{1,4})?)(?:\s*[-‐‑–]\s*([0-9A-Z]{2,4}(?:\.[0-9A-Z]{1,4})?))?\)/g;

  function linkify(text) {
    return esc(text).replace(REF, (m, a, b) => {
      let target = b ? rangeMap.get(a + "-" + b) : null;
      if (!target && byKey.has(a)) target = a;
      if (!target) return m;
      return '(<a class="ref" href="#' + toHash(target) + '">' + a + (b ? "–" + b : "") + "</a>)";
    });
  }
  function highlight(text, tokens) {
    let h = esc(text);
    if (!tokens.length) return h;
    const rx = new RegExp("(" + tokens.map((t) => esc(t).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")", "gi");
    return h.replace(rx, "<mark>$1</mark>");
  }
  function store(key, val) { try { if (val === undefined) return JSON.parse(localStorage.getItem(key) || "null"); localStorage.setItem(key, JSON.stringify(val)); } catch (e) { return null; } }

  /* ---------- state ---------- */
  let current = null;
  let tab = "icd";
  const isDsm = () => tab === "dsm";
  const expanded = new Set();
  const rowEls = new Map();
  const list = $("list");
  const q = $("q");

  /* ---------- tree ---------- */
  function rowHtml(i, depth) {
    const r = rows[i];
    const has = kids.has(r[K]);
    const open = expanded.has(r[K]);
    return '<div class="node" data-k="' + esc(r[K]) + '"><div class="row k-' + r[KIND] + (current === r[K] ? " sel" : "") +
      '" style="--d:' + depth + '" role="treeitem" tabindex="-1" aria-expanded="' + (has ? open : "") + '">' +
      '<span class="caret' + (has ? "" : " leaf") + '">' + (open ? "▼" : "▶") + "</span>" +
      '<span class="code">' + esc(codeLabel(r)) + '</span><span class="t">' + esc(r[TITLE]) + "</span></div>" +
      (has && open ? '<div class="kids">' + kids.get(r[K]).map((c) => rowHtml(c, depth + 1)).join("") + "</div>" : "") + "</div>";
  }
  function renderTree() {
    // Psychiatry only: the sections of Chapter 06 are the top level of the list.
    const top = kids.get("CH06") || [];
    $("railTitle").textContent = "Chapter 06 · " + top.length + " sections";
    list.innerHTML = '<div role="tree">' + top.map((i) => rowHtml(i, 0)).join("") + "</div>";
    indexRows();
    const sel = current && rowEls.get(current);
    if (sel) sel.scrollIntoView({ block: "center" });
  }
  function indexRows() {
    rowEls.clear();
    list.querySelectorAll(".node").forEach((n) => rowEls.set(n.dataset.k, n.firstElementChild));
  }
  function toggle(key, force) {
    const node = rowEls.get(key) && rowEls.get(key).parentElement;
    const open = force !== undefined ? force : !expanded.has(key);
    if (open) expanded.add(key); else expanded.delete(key);
    if (!node || !kids.has(key)) return;
    const depth = Math.max(0, ancestors(key).length - 1);
    const old = node.querySelector(":scope > .kids");
    if (old) old.remove();
    const row = node.firstElementChild;
    row.querySelector(".caret").textContent = open ? "▼" : "▶";
    row.setAttribute("aria-expanded", open);
    if (open) {
      node.insertAdjacentHTML("beforeend", '<div class="kids">' + kids.get(key).map((c) => rowHtml(c, depth + 1)).join("") + "</div>");
      node.querySelectorAll(":scope > .kids .node").forEach((n) => rowEls.set(n.dataset.k, n.firstElementChild));
    }
  }
  function reveal(key) {
    if (searching()) return;
    const chain = ancestors(key);
    let needRender = false;
    for (const a of chain) if (a !== "CH06" && !expanded.has(a)) { expanded.add(a); needRender = true; }
    if (needRender || !rowEls.get(key)) renderTree();
    list.querySelectorAll(".row.sel").forEach((e) => e.classList.remove("sel"));
    const el = rowEls.get(key);
    if (el) { el.classList.add("sel"); el.scrollIntoView({ block: "nearest" }); }
  }
  list.addEventListener("click", (ev) => {
    if (isDsm()) return;
    const row = ev.target.closest(".row");
    if (!row) return;
    const key = row.parentElement.dataset.k;
    if (ev.target.classList.contains("caret") && !searching()) { toggle(key); return; }
    if (!searching() && kids.has(key) && current === key) toggle(key);
    else if (!searching() && kids.has(key)) toggle(key, true);
    go(key);
    closeDrawer();
  });

  /* ---------- search (shared engine in search.js) ---------- */
  const SR = window.SEARCH;
  let hayT = null, hayD = null;
  const searching = () => q.value.trim().length > 0;
  const detailText = (k) => { const d = details.get(k); return d ? [].concat(d.d || [], d.n || [], d.a || [], d.i || [], d.cn || []).join(" ") : ""; };
  function buildHay() {
    if (hayT) return;
    hayT = rows.map((r) => SR.prep(r[CODE] + " " + r[TITLE]));
    hayD = rows.map((r) => SR.prep(detailText(r[K])));
  }
  function snippet(i, words) {
    const txt = detailText(rows[i][K]);
    const lo = SR.norm(txt);
    let at = -1;
    for (const w of words) { at = lo.indexOf(w); if (at >= 0) break; }
    if (at < 0) return txt.slice(0, 140) + "…";
    const s0 = Math.max(0, at - 60);
    return (s0 > 0 ? "…" : "") + txt.slice(s0, at + 110) + "…";
  }
  function runSearch() {
    const raw = q.value.trim();
    if (!raw) { renderTree(); return; }
    buildHay();
    const groups = SR.parse(raw);
    const words = SR.marks(groups);
    const codeQ = raw.toLowerCase().replace(/\s+/g, "");
    const titleQ = SR.norm(raw);
    const hits = [];
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      if (r[KIND] === "h") continue;
      const code = r[CODE].toLowerCase();
      let score = -1;
      if (code && code === codeQ) score = 0;
      else if (code && codeQ.length >= 2 && code.startsWith(codeQ)) score = 1;
      else if (SR.matches(hayT[i], groups)) score = hayT[i].n.indexOf(titleQ) >= 0 ? 2 : 3;
      else if (SR.matches({ n: hayT[i].n + " " + hayD[i].n, c: hayT[i].c + hayD[i].c }, groups)) score = 5;
      if (score >= 0) hits.push([score + (r[CH] === "06" ? 0 : 0.5), i]);
    }
    // Within title matches, main categories (shorter titles) come before their many sub-codes.
    const tl = (i) => rows[i][TITLE].length;
    hits.sort((a, b) => a[0] - b[0] || (a[0] >= 2 && a[0] < 5 ? tl(a[1]) - tl(b[1]) : 0) || a[1] - b[1]);
    const LIMIT = 400;
    const shown = hits.slice(0, LIMIT);
    $("railTitle").textContent = hits.length.toLocaleString() + " result" + (hits.length === 1 ? "" : "s") + (hits.length > LIMIT ? " · first " + LIMIT : "");
    if (!hits.length) {
      list.innerHTML = '<div class="empty">Nothing matches “' + esc(raw) + '”. Try a shorter word, a code such as <b>6A7</b>, or check the DSM-5-TR tab.</div>';
      return;
    }
    list.innerHTML = '<div class="res">' + shown.map(([s0, i]) => {
      const r = rows[i];
      const parent = r[PARENT] && byKey.has(r[PARENT]) ? rows[byKey.get(r[PARENT])] : null;
      const ctx = s0 >= 5 ? highlight(snippet(i, words), words) : parent ? esc((parent[CODE] ? parent[CODE] + " · " : "") + parent[TITLE]) : "";
      return '<div class="node" data-k="' + esc(r[K]) + '"><div class="row k-' + r[KIND] + (current === r[K] ? " sel" : "") + '">' +
        '<span class="code">' + esc(codeLabel(r)) + '</span><span class="t">' + highlight(r[TITLE], words) + "</span>" +
        (ctx ? '<span class="ctx">' + ctx + "</span>" : "") + "</div></div>";
    }).join("") + "</div>";
    indexRows();
    list.scrollTop = 0;
  }
  let timer = null;
  q.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(() => (isDsm() ? window.DSM.search(q.value) : runSearch()), 120);
    if (searching()) openDrawer();
  });
  q.addEventListener("keydown", (e) => {
    if (isDsm()) {
      if (e.key === "Escape") { q.value = ""; window.DSM.search(""); }
      if (e.key === "Enter") { clearTimeout(timer); window.DSM.search(q.value); window.DSM.enter(); closeDrawer(); }
      return;
    }
    if (e.key === "Escape") { q.value = ""; runSearch(); if (current) reveal(current); }
    if (e.key === "Enter") {
      clearTimeout(timer); runSearch();
      const first = list.querySelector(".node");
      if (first) { go(first.dataset.k); closeDrawer(); }
    }
  });
  $("collapseBtn").addEventListener("click", () => {
    if (searching()) { q.value = ""; }
    if (isDsm()) { window.DSM.collapseAll(); return; }
    expanded.clear(); renderTree();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && document.activeElement !== q && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); q.focus(); q.select(); }
  });

  /* ---------- entry sheet ---------- */
  const sheet = $("sheet");
  function list_(items, cls, label) {
    if (!items || !items.length) return "";
    return '<section class="sec-' + cls + '"><h3>' + label + '</h3><ul class="items">' + items.map((t) => "<li>" + linkify(t) + "</li>").join("") + "</ul></section>";
  }
  function paras(items, cls, label) {
    if (!items || !items.length) return "";
    return '<section class="sec-' + cls + '"><h3>' + label + "</h3>" + items.map((t) => "<p>" + linkify(t) + "</p>").join("") + "</section>";
  }
  function renderEntry(key) {
    const i = byKey.get(key);
    const r = rows[i];
    const d = details.get(key) || {};
    const chain = ancestors(key);
    const crumbs = chain.map((a) => {
      const ar = rows[byKey.get(a)];
      return '<a href="#' + toHash(a) + '">' + esc((ar[CODE] ? ar[CODE] + " " : ar[KIND] === "h" ? "Ch " + ar[CH] + " " : "") + ar[TITLE]) + "</a>";
    }).join('<span class="sep">›</span>');
    const childRows = (kids.get(key) || []).map((c) => {
      const cr = rows[c];
      return '<li class="k-' + cr[KIND] + '"><a href="#' + toHash(cr[K]) + '"><span class="code">' + esc(codeLabel(cr)) + '</span><span class="t">' + esc(cr[TITLE]) + "</span></a></li>";
    }).join("");
    const lid = r[LID];
    const who = "https://icd.who.int/browse/latestrelease/mms/en#" + encodeURIComponent(lid);
    const uri = "http://id.who.int/icd/release/11/mms/" + lid;
    const hasText = d.d || d.i || d.x || d.ce || d.cn || d.n || d.a;
    sheet.innerHTML =
      '<article class="entry">' +
      (crumbs ? '<div class="crumbs">' + crumbs + "</div>" : "") +
      '<div><span class="entry-code">' + esc(codeLabel(r) || "Block") + '</span><span class="kind">' + KIND_LABEL[r[KIND]] + (/\/(other|unspecified)$/.test(lid) ? " · residual" : "") + "</span></div>" +
      "<h2>" + esc(r[TITLE]) + "</h2>" +
      '<div class="actions">' + (r[CODE] ? '<button class="btn" type="button" id="copyBtn">Copy code</button>' : "") +
      '<button class="btn" type="button" id="copyFullBtn">Copy code + title</button>' +
      '<a class="btn" href="' + esc(who) + '" target="_blank" rel="noopener">Open in WHO browser ↗</a></div>' +
      (d.d ? '<div class="desc">' + d.d.map((p) => "<p>" + linkify(p) + "</p>").join("") + "</div>" :
        (details.size || loaded.size) && loaded.has(r[CH]) ? (hasText ? "" : '<p class="nodesc">WHO gives no separate description for this entry; see its parent and the entries below.</p>') : '<p class="nodesc">Loading description…</p>') +
      paras(d.n, "n", "Note") +
      paras(d.a, "n", "Additional information") +
      list_(d.i, "i", "Inclusions") +
      list_(d.x, "x", "Exclusions") +
      list_(d.ce, "ce", "Coded elsewhere") +
      paras(d.cn, "cn", "Coding note") +
      dsmLinks(key) +
      (childRows ? '<section><h3>' + (r[KIND] === "c" ? "Subcategories" : "Contains") + " (" + kids.get(key).length + ')</h3><ul class="children">' + childRows + "</ul></section>" : "") +
      pager(key) +
      '<div class="meta"><div>ICD-11 MMS release ' + esc(IX.release) + " · Chapter " + esc(r[CH]) + "</div>" +
      "<div>URI: <code>" + esc(uri) + "</code></div></div>" +
      '<p class="foot">Text reproduced unmodified from the WHO ICD-11 MMS tabular list (© World Health Organization, CC BY-ND 3.0 IGO). Not endorsed by WHO. ' +
      "For chapter 06, the full diagnostic requirements (essential features, boundaries, course and severity specifiers) are in WHO’s separate <i>Clinical Descriptions and Diagnostic Requirements for ICD-11 Mental, Behavioural or Neurodevelopmental Disorders</i> (CDDR, 2024).</p>" +
      "</article>";
    const copy = (txt, btn) => {
      const done = () => { btn.textContent = "Copied"; setTimeout(() => (btn.textContent = btn.id === "copyBtn" ? "Copy code" : "Copy code + title"), 1200); };
      try { navigator.clipboard.writeText(txt).then(done, () => fallbackCopy(txt, done)); } catch (e) { fallbackCopy(txt, done); }
    };
    const cb = $("copyBtn"); if (cb) cb.onclick = () => copy(r[CODE], cb);
    const cf = $("copyFullBtn"); cf.onclick = () => copy((r[CODE] ? r[CODE] + " " : "") + r[TITLE], cf);
  }
  // DSM-5-TR diagnoses mapped to this entry (or, failing that, to its nearest parent).
  function dsmLinks(key) {
    const map = window.DSM && window.DSM.byIcd;
    if (!map) return "";
    let k = key, found = map.get(k), viaParent = false;
    while (!found && k) {
      const i = byKey.get(k);
      k = i === undefined ? "" : rows[i][PARENT];
      if (k && k !== "CH06") { found = map.get(k); viaParent = !!found; } else k = "";
    }
    if (!found || !found.length) return "";
    return '<section class="sec-dsm"><h3>DSM-5-TR equivalent' + (viaParent ? " (via parent category)" : "") + '</h3><ul class="children">' +
      found.map((it) => '<li><a href="#' + it.id + '"><span class="code">' + esc(window.DSM.code(it)) + '</span><span class="t">' + esc(it.n) + "</span></a></li>").join("") +
      "</ul></section>";
  }
  function pager(key) {
    const i = byKey.get(key);
    const parent = rows[i][PARENT];
    const sibs = kids.get(parent) || [];
    const at = sibs.indexOf(i);
    if (at < 0) return "";
    const lab = (j) => esc((rows[j][CODE] ? rows[j][CODE] + " " : "") + rows[j][TITLE]);
    const prev = sibs[at - 1], next = sibs[at + 1];
    if (prev === undefined && next === undefined) return "";
    return '<nav class="pager">' + (prev !== undefined ? '<a class="btn" href="#' + toHash(rows[prev][K]) + '">← ' + lab(prev) + "</a>" : "<span></span>") +
      (next !== undefined ? '<a class="btn" href="#' + toHash(rows[next][K]) + '">' + lab(next) + " →</a>" : "") + "</nav>";
  }
  function fallbackCopy(txt, done) {
    const ta = document.createElement("textarea");
    ta.value = txt; document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); done(); } catch (e) { /* user can select manually */ }
    ta.remove();
  }

  function go(key, fromHashChange) {
    if (!byKey.has(key)) return;
    current = key;
    if (!fromHashChange && location.hash !== "#" + toHash(key)) {
      try { history.pushState(null, "", "#" + toHash(key)); } catch (e) { location.hash = toHash(key); }
    }
    const r = rows[byKey.get(key)];
    document.title = (r[CODE] ? r[CODE] + " " : "") + r[TITLE] + " · ICD-11 Explorer";
    renderEntry(key);
    $("main").scrollTop = 0;
    if (searching()) {
      list.querySelectorAll(".row.sel").forEach((e) => e.classList.remove("sel"));
      const el = rowEls.get(key); if (el) el.classList.add("sel");
    } else reveal(key);
    loadChapter(r[CH]).then(() => { if (current === key) renderEntry(key); }).catch(() => {
      if (current === key) sheet.querySelector(".nodesc") && (sheet.querySelector(".nodesc").textContent = "Description file could not be loaded.");
    });
  }
  function fromLocation() {
    const h = decodeURIComponent(location.hash.slice(1));
    if (/^dsm(-|$)/.test(h) && window.DSM) {
      setTab("dsm");
      window.DSM.open(h, true);
      return;
    }
    setTab("icd");
    const key = h ? fromHash(h) : "";
    go(byKey.has(key) ? key : current || "CH06", true);
  }

  /* ---------- tabs ---------- */
  const PLACEHOLDER = {
    icd: "Search — e.g. 6A20, schizophrenia, OCD, depression, alcohol",
    dsm: "Search DSM-5-TR — e.g. F43.10, PTSD, ADHD, depression"
  };
  function setTab(t) {
    if (tab === t) return;
    tab = t;
    document.body.dataset.tab = t;
    $("tabIcd").setAttribute("aria-selected", t === "icd");
    $("tabDsm").setAttribute("aria-selected", t === "dsm");
    q.value = "";
    q.placeholder = PLACEHOLDER[t];
    $("rel").textContent = t === "dsm" ? "DSM-5-TR · ICD-10-CM codes" : "MMS " + IX.release;
    if (t === "dsm") window.DSM.renderRail();
    else renderTree();
  }
  $("tabIcd").addEventListener("click", () => {
    const target = "#" + toHash(current || "CH06");
    if (location.hash !== target) location.hash = target; else fromLocation();
  });
  $("tabDsm").addEventListener("click", () => {
    const target = "#" + (window.DSM.last() || "dsm");
    if (location.hash !== target) location.hash = target; else fromLocation();
  });

  /* ---------- theme: auto / light / dark ---------- */
  const THEMES = ["auto", "light", "dark"];
  const THEME_UI = { auto: ["", "Auto"], light: ["☀", "Light"], dark: ["☾", "Dark"] };
  function applyTheme(t) {
    if (t === "auto") delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = t;
    $("themeIcon").textContent = THEME_UI[t][0];
    $("themeLabel").textContent = THEME_UI[t][1];
    window.dispatchEvent(new Event("themechange"));
  }
  let theme = store("icd11.theme");
  if (!THEMES.includes(theme)) theme = "auto";
  applyTheme(theme);
  $("themeBtn").addEventListener("click", () => {
    theme = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];
    store("icd11.theme", theme);
    applyTheme(theme);
  });
  window.addEventListener("hashchange", fromLocation);
  window.addEventListener("popstate", fromLocation);

  /* ---------- drawer (phones) ---------- */
  const mq = window.matchMedia("(max-width: 820px)");
  function openDrawer() { if (mq.matches) { document.body.classList.add("drawer"); $("scrim").hidden = false; } }
  function closeDrawer() { document.body.classList.remove("drawer"); $("scrim").hidden = true; }
  $("menuBtn").addEventListener("click", () => (document.body.classList.contains("drawer") ? closeDrawer() : openDrawer()));
  $("scrim").addEventListener("click", closeDrawer);
  sheet.addEventListener("click", (e) => { if (e.target.closest("a[href^='#']")) closeDrawer(); });

  /* ---------- quick links ---------- */
  function findBlock(title) {
    for (let i = 0; i < rows.length; i++) if (rows[i][CH] === "06" && rows[i][TITLE] === title) return rows[i][K];
    return null;
  }
  const quick = [["CH06", "", "⌂ Overview"],
    [findBlock("Neurodevelopmental disorders"), "", "Neurodevelopmental"],
    [findBlock("Schizophrenia or other primary psychotic disorders"), "", "Psychosis"],
    [findBlock("Mood disorders"), "", "Mood"], [findBlock("Anxiety or fear-related disorders"), "", "Anxiety"],
    [findBlock("Obsessive-compulsive or related disorders"), "", "OCD"],
    [findBlock("Disorders specifically associated with stress"), "", "Stress & trauma"],
    [findBlock("Feeding or eating disorders"), "", "Eating"],
    [findBlock("Disorders due to substance use or addictive behaviours"), "", "Substance"],
    [findBlock("Personality disorders and related traits"), "", "Personality"],
    [findBlock("Neurocognitive disorders"), "", "Neurocognitive"]];
  $("chips").innerHTML = quick.filter((x) => x[0]).map(([k, b, t]) => '<button class="chip" type="button" data-k="' + esc(k) + '">' + (b ? "<b>" + b + "</b>" : "") + t + "</button>").join("");
  $("chips").addEventListener("click", (e) => {
    const c = e.target.closest(".chip"); if (!c) return;
    if (searching()) { q.value = ""; }
    if (c.dataset.k !== "CH06") expanded.add(c.dataset.k);
    go(c.dataset.k); renderTree();
  });

  window.ICDX = { rows, byKey, details, loadChapter, linkify, esc, codeLabel, toHash, closeDrawer, openDrawer, release: IX.release };

  /* ---------- boot ---------- */
  $("rel").textContent = "MMS " + IX.release;
  renderTree();
  fromLocation();
})();
