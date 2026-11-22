/* DSM-5-TR tab: chapter list on the left, diagnosis sheet on the right with ICD-10-CM codes,
   ICD-11 comparison notes and the matching WHO ICD-11 text pulled from the ICD-11 data. */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const X = () => window.ICDX;

  /* ---------- flatten data, give each diagnosis a stable link id ---------- */
  const chapters = window.DSM_DATA || [];
  const items = [];
  const byId = new Map();
  chapters.forEach((ch, ci) => {
    ch.items.forEach((it) => {
      let id = "dsm-" + it.n.toLowerCase().replace(/\(icd-11[^)]*\)\s*/g, "icd11-").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      if (byId.has(id)) id += "-" + (ci + 1);
      const rec = Object.assign({ id, ci, ch: ch.ch }, it);
      const SR = window.SEARCH;
      rec.hName = SR.prep(it.n);
      rec.hCode = SR.prep(it.c.map((c) => c[1]).join(" "));
      rec.hIcd = SR.prep("");
      rec.hAll = SR.prep(it.n + " " + it.c.map((c) => c.join(" ")).join(" ") + " " + (it.v || "") + " " + ch.ch);
      items.push(rec);
      byId.set(id, rec);
    });
  });

  const openCh = new Set();
  let currentId = null;
  let query = "";
  const list = () => $("list");

  const primaryCode = (it) => {
    const c = it.c.find((x) => x[1] && x[1] !== "-");
    return c ? c[1].split(" ")[0] : "—";
  };
  function highlight(text, tokens) {
    let h = esc(text);
    if (!tokens.length) return h;
    const rx = new RegExp("(" + tokens.map((t) => esc(t).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")", "gi");
    return h.replace(rx, "<mark>$1</mark>");
  }

  /* ---------- left rail ---------- */
  function itemRow(it, depth, tokens, ctx) {
    return '<div class="node" data-dsm="' + it.id + '"><div class="row k-c' + (it.id === currentId ? " sel" : "") +
      '" style="--d:' + depth + '">' + (ctx ? "" : '<span class="caret leaf">▶</span>') + '<span class="code">' + esc(primaryCode(it)) +
      '</span><span class="t">' + highlight(it.n, tokens || []) + "</span>" + (ctx ? '<span class="ctx">' + esc(ctx) + "</span>" : "") + "</div></div>";
  }
  function renderRail() {
    const L = list();
    if (!L) return;
    const SR = window.SEARCH;
    const groups = query ? SR.parse(query) : [];
    const tokens = SR.marks(groups);
    if (groups.length) {
      addIcdTitles();
      const codeQ = query.toLowerCase().replace(/\s+/g, "");
      const scored = [];
      for (const it of items) {
        let sc = -1;
        if (it.c.some((c) => c[1].toLowerCase().split(/[\s/]+/).some((x) => x && x.startsWith(codeQ)))) sc = 0;
        else if (SR.matches(it.hName, groups)) sc = 1;
        else if (SR.matches(it.hIcd, groups)) sc = 2;
        else if (SR.matches(it.hAll, groups)) sc = 3;
        if (sc >= 0) scored.push([sc, it]);
      }
      scored.sort((a, b) => a[0] - b[0]);
      const hits = scored.map((x) => x[1]);
      $("railTitle").textContent = hits.length + " result" + (hits.length === 1 ? "" : "s");
      L.innerHTML = hits.length
        ? '<div class="res">' + hits.map((it) => itemRow(it, 0, tokens, it.ch)).join("") + "</div>"
        : '<div class="empty">No DSM-5-TR diagnosis matches “' + esc(query) + '”. Try a shorter word or a code such as <b>F32</b>.</div>';
      return;
    }
    $("railTitle").textContent = "DSM-5-TR · " + chapters.length + " chapters";
    L.innerHTML = '<div role="tree">' + chapters.map((ch, ci) => {
      const open = openCh.has(ci);
      return '<div class="node" data-dsmch="' + ci + '"><div class="row k-h" style="--d:0"><span class="caret">' + (open ? "▼" : "▶") +
        '</span><span class="code">' + (ci + 1) + '</span><span class="t">' + esc(ch.ch) + "</span></div>" +
        (open ? '<div class="kids">' + items.filter((it) => it.ci === ci).map((it) => itemRow(it, 1)).join("") + "</div>" : "") + "</div>";
    }).join("") + "</div>";
    const sel = L.querySelector(".row.sel");
    if (sel) sel.scrollIntoView({ block: "nearest" });
  }
  document.addEventListener("click", (ev) => {
    if (document.body.dataset.tab !== "dsm") return;
    const row = ev.target.closest("#list .row");
    if (!row) return;
    const node = row.parentElement;
    if (node.dataset.dsmch !== undefined) {
      const ci = +node.dataset.dsmch;
      if (openCh.has(ci)) openCh.delete(ci); else openCh.add(ci);
      renderRail();
      return;
    }
    if (node.dataset.dsm) { navigate(node.dataset.dsm); X().closeDrawer(); }
  });

  // Also search the titles of the linked ICD-11 entries (e.g. "bodily distress" finds somatic symptom disorder).
  let icdAdded = false;
  function addIcdTitles() {
    if (icdAdded || !X()) return;
    icdAdded = true;
    const x = X();
    for (const it of items) {
      it.hIcd = window.SEARCH.prep(it.icd.map((k) => { const i = x.byKey.get(k); return i === undefined ? "" : x.rows[i][2]; }).join(" "));
    }
  }
  // ICD-11 key -> DSM items, for the "DSM-5-TR equivalent" links on ICD-11 pages.
  const byIcd = new Map();
  for (const it of items) for (const k of it.icd) { if (!byIcd.has(k)) byIcd.set(k, []); byIcd.get(k).push(it); }

  function navigate(id) {
    if (location.hash !== "#" + id) location.hash = id;
    else open(id, true);
  }

  /* ---------- sheet ---------- */
  function icdCard(key) {
    const x = X();
    const i = x.byKey.get(key);
    if (i === undefined) return "";
    const r = x.rows[i];
    const d = x.details.get(key);
    const loading = !d && !x.details.size;
    const desc = d && d.d ? d.d.map((p) => "<p>" + x.linkify(p) + "</p>").join("") :
      (loading ? '<p class="nodesc">Loading WHO text…</p>' : '<p class="nodesc">WHO gives no separate description for this entry; open it to see the entries under it.</p>');
    const ex = d && d.x && d.x.length ? '<div class="mini"><h4>ICD-11 exclusions</h4><ul>' + d.x.map((t) => "<li>" + x.linkify(t) + "</li>").join("") + "</ul></div>" : "";
    const inc = d && d.i && d.i.length ? '<div class="mini"><h4>ICD-11 inclusions</h4><ul>' + d.i.map((t) => "<li>" + x.linkify(t) + "</li>").join("") + "</ul></div>" : "";
    return '<div class="icd-card"><div class="icd-card-head"><span class="entry-code">' + esc(x.codeLabel(r) || "Block") + "</span><b>" + esc(r[2]) +
      '</b><a class="btn" href="#' + x.toHash(key) + '">Open in ICD-11 tab →</a></div>' + desc + inc + ex + "</div>";
  }
  function renderHome() {
    const sheet = $("sheet");
    sheet.innerHTML = '<article class="entry"><div class="crumbs"><span>DSM-5-TR</span></div>' +
      '<div><span class="entry-code">DSM-5-TR</span><span class="kind">Text revision, 2022</span></div>' +
      "<h2>DSM-5-TR diagnoses</h2>" +
      '<div class="desc"><p>Every DSM-5-TR diagnostic chapter with its ICD-10-CM codes. Each diagnosis links to the closest ICD-11 category and shows WHO’s ICD-11 text beside it, with notes on where the two systems differ. Pick a chapter below or from the list on the left, or search by name or code.</p></div>' +
      '<section><h3>Chapters (' + chapters.length + ')</h3><ul class="children">' + chapters.map((ch, ci) => {
        const first = items.find((it) => it.ci === ci);
        return '<li><a href="#' + first.id + '"><span class="code">' + (ci + 1) + '</span><span class="t">' + esc(ch.ch) +
          ' <small class="count">' + items.filter((it) => it.ci === ci).length + "</small></span></a></li>";
      }).join("") + "</ul></section>" + footer() + "</article>";
  }
  function footer() {
    return '<p class="foot">DSM-5-TR diagnostic criteria and text are © American Psychiatric Association and are not reproduced here; use the DSM-5-TR manual for the criteria themselves. ' +
      "Diagnosis names and chapter order follow DSM-5-TR (2022). Codes are the ICD-10-CM codes listed in DSM-5-TR; some have since been refined in yearly ICD-10-CM updates (for example severity codes for eating disorders and dementia), so confirm against the current code set before official use. " +
      "Comparison notes are a study summary written for this app, and ICD-11 links show the closest category, not an official crosswalk.</p>";
  }
  function renderItem(it) {
    const x = X();
    const sheet = $("sheet");
    const codes = it.c.map(([label, code]) => "<tr><td>" + esc(label || it.n) + '</td><td class="code">' + esc(code) + "</td></tr>").join("");
    const siblings = items.filter((o) => o.ci === it.ci);
    const idx = siblings.indexOf(it);
    const prev = siblings[idx - 1], next = siblings[idx + 1];
    sheet.innerHTML = '<article class="entry">' +
      '<div class="crumbs"><a href="#dsm">DSM-5-TR</a><span class="sep">›</span><span>' + esc(it.ch) + "</span></div>" +
      '<div><span class="entry-code">' + esc(primaryCode(it)) + '</span><span class="kind">DSM-5-TR · Chapter ' + (it.ci + 1) + "</span></div>" +
      "<h2>" + esc(it.n) + "</h2>" +
      '<div class="actions"><button class="btn" type="button" id="dsmCopy">Copy code + name</button></div>' +
      '<section><h3>ICD-10-CM codes listed in DSM-5-TR</h3><div class="table-wrap"><table class="codes"><thead><tr><th>Diagnosis / specifier</th><th>Code</th></tr></thead><tbody>' + codes + "</tbody></table></div></section>" +
      (it.v ? '<section class="sec-v"><h3>DSM-5-TR vs ICD-11</h3><p>' + esc(it.v) + "</p></section>" : "") +
      (it.icd.length ? '<section><h3>ICD-11 equivalent (' + it.icd.length + ")</h3>" + it.icd.map(icdCard).join("") + "</section>" :
        '<section><h3>ICD-11 equivalent</h3><p class="nodesc">No direct ICD-11 mental-disorder category.</p></section>') +
      '<nav class="pager">' + (prev ? '<a class="btn" href="#' + prev.id + '">← ' + esc(prev.n) + "</a>" : "<span></span>") +
      (next ? '<a class="btn" href="#' + next.id + '">' + esc(next.n) + " →</a>" : "") + "</nav>" +
      footer() + "</article>";
    $("dsmCopy").onclick = (e) => {
      const btn = e.currentTarget, txt = primaryCode(it) + " " + it.n;
      const done = () => { btn.textContent = "Copied"; setTimeout(() => (btn.textContent = "Copy code + name"), 1200); };
      try { navigator.clipboard.writeText(txt).then(done, () => {}); } catch (err) { /* ignore */ }
    };
    // Load the WHO text for the linked ICD-11 chapters, then redraw once it arrives.
    const chs = [...new Set(it.icd.map((k) => x.byKey.get(k)).filter((i) => i !== undefined).map((i) => x.rows[i][5]))];
    Promise.all(chs.map((c) => x.loadChapter(c))).then(() => { if (currentId === it.id) renderItemOnce(it); }).catch(() => {});
  }
  let redrawn = null;
  function renderItemOnce(it) {
    if (redrawn === it.id) return;
    redrawn = it.id;
    renderItem(it);
  }

  function open(id, fromHash) {
    if (!fromHash && location.hash !== "#" + id) { location.hash = id; return; }
    const it = byId.get(id);
    currentId = it ? it.id : null;
    redrawn = null;
    if (it) {
      openCh.add(it.ci);
      try { localStorage.setItem("icd11.dsmLast", it.id); } catch (e) { /* storage blocked */ }
      document.title = it.n + " · DSM-5-TR · ICD-11 Explorer";
      renderItem(it);
    } else {
      document.title = "DSM-5-TR · ICD-11 Explorer";
      renderHome();
    }
    $("main").scrollTop = 0;
    if (!query) renderRail();
    else list().querySelectorAll(".row").forEach((r) => r.classList.toggle("sel", r.parentElement.dataset.dsm === currentId));
  }

  window.DSM = {
    renderRail,
    open,
    search(v) { query = (v || "").trim(); renderRail(); },
    enter() { const n = list().querySelector("[data-dsm]"); if (n) navigate(n.dataset.dsm); },
    collapseAll() { query = ""; openCh.clear(); renderRail(); },
    last() { try { return localStorage.getItem("icd11.dsmLast"); } catch (e) { return null; } },
    count: items.length,
    byIcd,
    code: (it) => primaryCode(it)
  };
})();
