/* 화면 동작. file:// 로 열기 때문에 ES module 과 fetch 를 쓰지 않는다.
 * 전역: GLOSSARY(용어), FIGS(그림), PREDICT(예측 문제). */
(function () {
  "use strict";
  var G = window.GLOSSARY || {}, FIGS = window.FIGS || {}, PREDICT = window.PREDICT || {};
  var $ = function (sel, el) { return (el || document).querySelector(sel); };
  var $$ = function (sel, el) { return Array.prototype.slice.call((el || document).querySelectorAll(sel)); };
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  var store = {
    get: function (k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* 저장할 수 없는 환경이면 기록만 빠진다 */ } }
  };
  // 화면 폭: 1349px 이하면 목차가 서랍이 되고(위 띠의 ☰), 1139px 이하면 한 열이라 그림을 본문 안에 둔다(wiki.css 맨 끝 절과 같은 값)
  var mq = function (q) { return window.matchMedia ? window.matchMedia(q) : { matches: false }; };
  var DRAWER = mq("(max-width: 1349px)"), PHONE = mq("(max-width: 1139px)");

  /* ── 용어 툴팁 */
  var tip = document.createElement("div");
  tip.className = "tip"; tip.style.display = "none"; document.body.appendChild(tip);
  function showTip(el) {
    var t = G[el.getAttribute("data-term")]; if (!t) return;
    var h = '<div><span class="tt">' + esc(t.term) + "</span>" + (t.abbr ? '<span class="tk">' + esc(t.abbr) + "</span>" : "") +
      (t.ko ? '<span class="tk">' + esc(t.ko) + "</span>" : "") + "</div>";
    if (t.short) h += '<div class="td">' + esc(t.short) + "</div>";
    if (t.def) h += '<div class="tdef">“' + esc(t.def) + "”</div>";
    h += '<div class="tsrc">' + (t.src ? esc(t.src) + " · " : "") + "누르면 용어 사전에서 연다</div>";
    tip.innerHTML = h; tip.style.display = "block";
    var r = el.getBoundingClientRect(), tw = tip.offsetWidth;
    var left = Math.min(window.scrollX + r.left, window.scrollX + document.documentElement.clientWidth - tw - 12);
    tip.style.left = Math.max(8, left) + "px"; tip.style.top = (window.scrollY + r.bottom + 6) + "px";
  }
  function hideTip() { tip.style.display = "none"; }
  $$(".term").forEach(function (el) {
    el.addEventListener("mouseenter", function () { showTip(el); });
    el.addEventListener("mouseleave", hideTip);
    el.addEventListener("focus", function () { showTip(el); });
    el.addEventListener("blur", hideTip);
  });

  /* ── 용어 사전 서랍
   * 오른쪽 가장자리의 탭으로 여닫는다. 용어 · 약어 · 한국어 · 설명으로 찾고(띄어쓰기 · 대소문자 · 하이픈 무시), 강의로 거른다.
   * 본문의 점선 용어를 누르면 그 용어에서 열린다. '/' 로 열고 Esc 로 닫는다. 열림 · 검색어 · 강의는 이 브라우저에 기억한다.
   * 자료: GLOSSARY(content/glossary.yaml), GLOSSARY_META(빌드가 만든 강의 · 설명이 있는 곳 · 함께 볼 용어). */
  var Gloss = (function () {
    var META = window.GLOSSARY_META || {}, keys = Object.keys(G);
    if (!keys.length) return null;
    var REL = document.body.getAttribute("data-rel") || "";
    var LECS = ["13", "14", "15", "16", "17", "18", "19", "20", "21", "22", "23"];
    var escA = function (s) { return esc(s).replace(/"/g, "&quot;"); };
    var fold = function (s) { return String(s || "").toLowerCase().replace(/[\s\-_.·]+/g, ""); };
    var lecOf = function (k) { return (META[k] && META[k].lec) || "기타"; };
    var lecRank = function (k) { var i = LECS.indexOf(lecOf(k)); return i < 0 ? 99 : i; };
    var byName = function (a, b) { return String(a.t.term || a.k).localeCompare(String(b.t.term || b.k), "en", { sensitivity: "base" }); };
    var idx = keys.map(function (k) {
      var t = G[k];
      return { k: k, t: t, name: [k, t.term, t.abbr, t.ko].filter(Boolean).map(fold), short: fold(t.short), def: fold(t.def), src: fold(t.src) };
    });
    // 낱말마다 점수를 매겨 더한다. 이름(키 · 용어 · 약어 · 한국어)과 같으면 100, 앞부분이 같으면 70, 안에 있으면 50,
    // 설명(short)에 있으면 20, 슬라이드 원문 정의나 출처에 있으면 8. 어느 낱말이든 아무 데도 없으면 뺀다.
    function score(e, toks, whole) {
      var s = 0;
      // 검색어 전체가 이름과 같으면(예: "page fault") 맨 앞에 두고 펼친다
      if (whole && e.name.indexOf(whole) >= 0) s += 1000;
      else if (whole && e.name.some(function (n) { return n.indexOf(whole) === 0; })) s += 200;
      for (var i = 0; i < toks.length; i++) {
        var w = toks[i], best = 0;
        e.name.forEach(function (n) { best = Math.max(best, n === w ? 100 : n.indexOf(w) === 0 ? 70 : n.indexOf(w) >= 0 ? 50 : 0); });
        if (!best && e.short.indexOf(w) >= 0) best = 20;
        if (!best && (e.def.indexOf(w) >= 0 || e.src.indexOf(w) >= 0)) best = 8;
        if (!best) return 0;
        s += best;
      }
      return s;
    }
    function mark(text, raw) {
      var h = esc(text);
      raw.forEach(function (w) {
        if (w.length < 1) return;
        var re = new RegExp("(" + esc(w).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "gi");
        h = h.replace(/(<[^>]*>|&[a-z#0-9]+;)|([^<&]+)/g, function (m, tag, txt) { return tag || txt.replace(re, "<mark>$1</mark>"); });
      });
      return h;
    }

    var tab = document.createElement("button");
    tab.type = "button"; tab.className = "gl-tab"; tab.setAttribute("aria-controls", "gl-drawer"); tab.setAttribute("aria-expanded", "false");
    tab.title = "용어 사전 (/ 키로 열기 · Esc 로 닫기)";
    tab.innerHTML = '<span class="gl-tab-tx">용어 사전</span>';
    var dr = document.createElement("aside");
    dr.id = "gl-drawer"; dr.className = "gl-drawer"; dr.setAttribute("aria-label", "용어 사전");
    dr.innerHTML = '<div class="gl-head"><div class="gl-title">용어 사전 <span class="gl-count"></span></div>' +
      '<button type="button" class="gl-close" aria-label="용어 사전 닫기">닫기</button></div>' +
      '<input type="search" class="gl-q" placeholder="예: TLB · page fault · 아이노드 · 단편화" aria-label="용어 찾기" autocomplete="off" spellcheck="false">' +
      '<div class="gl-lecs" role="group" aria-label="강의로 거르기"></div>' +
      '<div class="gl-list" role="list"></div>' +
      '<div class="gl-foot">/ 키로 열기 · Esc 로 닫기 · 본문의 점선 용어를 누르면 여기서 열린다</div>';
    document.body.appendChild(dr); document.body.appendChild(tab);
    var q = $(".gl-q", dr), list = $(".gl-list", dr), count = $(".gl-count", dr), lecBox = $(".gl-lecs", dr);
    var lec = store.get("gl-lec") || "", opened = {};
    lecBox.innerHTML = ['<button type="button" data-lec="">전체</button>'].concat(LECS.map(function (L) { return '<button type="button" data-lec="' + L + '">' + L + "강</button>"; })).join("");
    function syncLecs() { $$("button", lecBox).forEach(function (b) { var on = b.getAttribute("data-lec") === lec; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); }); }

    // 칩 이름: 대문자 약어(TLB, MMU)면 약어, 아니면 용어 이름(abbr 에는 modified bit 같은 별칭도 있다)
    function chip(k) { var a = String(G[k].abbr || "").split(",")[0].trim(); return /^[A-Z][A-Z0-9\-\/]{1,7}$/.test(a) ? a : (G[k].term || k); }
    function itemHtml(e, raw, open) {
      var t = e.t, m = META[e.k] || {}, L = lecOf(e.k);
      var h = '<div class="gl-item' + (open ? " open" : "") + '" role="listitem" data-k="' + escA(e.k) + '">' +
        '<button type="button" class="gl-row" aria-expanded="' + (open ? "true" : "false") + '">' +
        '<span class="gl-term">' + mark(t.term || e.k, raw) + "</span>" +
        (t.abbr ? '<span class="gl-abbr">' + mark(t.abbr, raw) + "</span>" : "") +
        (t.ko ? '<span class="gl-ko">' + mark(t.ko, raw) + "</span>" : "") +
        (L !== "기타" ? '<span class="gl-lec">' + L + "강</span>" : "") + "</button>" +
        '<div class="gl-short">' + mark(t.short || "", raw) + "</div>";
      if (open) {
        h += '<div class="gl-more">';
        if (t.def) h += '<div class="gl-def">“' + mark(t.def, raw) + "”</div>";
        if (t.src) h += '<div class="gl-src">출처 · ' + esc(t.src) + "</div>";
        var uses = m.uses || [];
        if (uses.length) h += '<div class="gl-uses"><span class="gl-lab">설명이 있는 곳</span>' + uses.map(function (u) { return '<a href="' + escA(REL + u[0]) + '">' + esc(u[1]) + "</a>"; }).join("") + "</div>";
        var rel = (m.rel || []).filter(function (r) { return G[r]; });
        if (rel.length) h += '<div class="gl-rel"><span class="gl-lab">함께 볼 용어</span>' + rel.map(function (r) { return '<button type="button" data-go="' + escA(r) + '">' + esc(chip(r)) + "</button>"; }).join("") + "</div>";
        h += "</div>";
      }
      return h + "</div>";
    }
    var shown = [];   // 지금 목록의 항목(펼침을 다시 그릴 때 쓴다)
    function search(rawQ) {
      var toks = rawQ ? rawQ.split(/\s+/).map(fold).filter(Boolean) : [];
      return idx.filter(function (e) { return !lec || lecOf(e.k) === lec; })
        .map(function (e) { return { e: e, s: toks.length ? score(e, toks, fold(rawQ)) : 1 }; })
        .filter(function (r) { return r.s > 0; });
    }
    function render(focusKey) {
      var rawQ = q.value.trim(), shortQ = rawQ, rows = search(rawQ);
      // 찾은 것이 없으면 끝 글자를 하나씩 줄여 다시 찾는다(예: "체크포인트" → "체크포인" 이 "체크포인팅" 을 찾는다)
      while (!rows.length && shortQ.length > 2) { shortQ = shortQ.slice(0, -1).trim(); rows = search(shortQ); }
      var raw = shortQ ? shortQ.split(/\s+/) : [], toks = raw.map(fold).filter(Boolean);
      rows.sort(toks.length ? function (a, b) { return b.s - a.s || byName(a.e, b.e); } : function (a, b) { return lecRank(a.e.k) - lecRank(b.e.k) || byName(a.e, b.e); });
      count.textContent = rows.length + "개" + (shortQ !== rawQ && rows.length ? " · 줄인 검색어 '" + shortQ + "'" : "");
      shown = rows.map(function (r) { return r.e; });
      var html = "", last = null;
      rows.forEach(function (r, i) {
        var L = lecOf(r.e.k);
        if (!toks.length && L !== last) { html += '<div class="gl-group">' + (L === "기타" ? "기타" : L + "강") + "</div>"; last = L; }
        // 펼친 항목: 직접 펼친 것, 본문에서 눌러 연 것, 이름이 정확히 같은 첫 결과, 결과가 셋 이하일 때
        var open = opened[r.e.k] || r.e.k === focusKey || (toks.length && i === 0 && r.s >= 1000) || (toks.length && rows.length <= 3);
        html += itemHtml(r.e, raw, open);
      });
      list.innerHTML = html || '<div class="gl-none">찾는 용어가 없다. 영어 full term · 약어 · 한국어 번역어로 다시 찾아 본다.</div>';
      list.scrollTop = 0;
      if (focusKey) { var el = list.querySelector('[data-k="' + (window.CSS && CSS.escape ? CSS.escape(focusKey) : focusKey) + '"]'); if (el) list.scrollTop = el.offsetTop - list.offsetTop - 4; }
      store.set("gl-q", rawQ);
    }
    function isOpen() { return document.body.classList.contains("gl-on"); }
    function open(focus) { document.body.classList.add("gl-on"); tab.setAttribute("aria-expanded", "true"); store.set("gl-open", "1"); if (focus) { q.focus(); q.select(); } }
    function close() { document.body.classList.remove("gl-on"); tab.setAttribute("aria-expanded", "false"); store.set("gl-open", "0"); }
    function show(k) { lec = ""; store.set("gl-lec", ""); syncLecs(); q.value = G[k].term || k; opened = {}; opened[k] = true; open(false); render(k); }

    tab.addEventListener("click", function () { if (isOpen()) close(); else open(true); });
    $(".gl-close", dr).addEventListener("click", function () { close(); tab.focus(); });
    q.addEventListener("input", function () { opened = {}; render(); });
    lecBox.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-lec]"); if (!b) return;
      lec = b.getAttribute("data-lec"); store.set("gl-lec", lec); syncLecs(); render();
    });
    list.addEventListener("click", function (e) {
      var go = e.target.closest("button[data-go]");
      if (go) { show(go.getAttribute("data-go")); return; }
      var row = e.target.closest(".gl-row"); if (!row) return;
      var item = row.parentNode, k = item.getAttribute("data-k"), ent = shown.filter(function (x) { return x.k === k; })[0];
      if (!ent) return;
      opened[k] = !item.classList.contains("open");
      var rawQ = q.value.trim(), tmp = document.createElement("div");
      tmp.innerHTML = itemHtml(ent, rawQ ? rawQ.split(/\s+/) : [], opened[k]);
      item.parentNode.replaceChild(tmp.firstChild, item);
      var again = list.querySelector('[data-k="' + (window.CSS && CSS.escape ? CSS.escape(k) : k) + '"] .gl-row'); if (again) again.focus();
    });
    document.addEventListener("keydown", function (e) {
      var typing = e.target.closest && e.target.closest("input, textarea, select, [contenteditable]");
      if (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); open(true); }
      else if (e.key === "Escape" && isOpen()) { close(); tab.focus(); }
    });
    $$(".term").forEach(function (el) {
      el.addEventListener("click", function () { var k = el.getAttribute("data-term"); if (G[k]) { hideTip(); show(k); } });
      el.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); el.click(); } });
    });

    q.value = store.get("gl-q") || "";
    syncLecs(); render();
    if (store.get("gl-open") === "1" && !DRAWER.matches) open(false);   // 좁은 화면에서는 서랍이 본문을 다 가리므로 다시 열지 않는다
    return { show: show, open: open, close: close };
  })();

  /* ── 오른쪽 그림 패널 */
  var panel = $("#panel");
  var Panel = { fig: null, scene: null, guided: false };
  function legendHtml(fig) {
    return (fig.legend || []).map(function (l) { return '<span><i class="lg-' + l[0] + '"></i>' + esc(l[1]) + "</span>"; }).join("");
  }
  Panel.show = function (name, sceneId) {
    var fig = FIGS[name]; if (!panel || !fig || PHONE.matches) return;
    var idx = 0;
    fig.scenes.forEach(function (s, i) { if (s.id === String(sceneId)) idx = i; });
    var sc = fig.scenes[idx];
    if (Panel.fig === name && Panel.scene === sc.id) return;
    Panel.fig = name; Panel.scene = sc.id; Panel.guided = false;
    var nav = "";
    if (fig.steps) {
      nav = '<div class="pnav"><button type="button" data-pv="-1"' + (idx === 0 ? " disabled" : "") + ">◀ 이전</button>" +
        '<span class="pos">' + (idx + 1) + " / " + fig.scenes.length + "</span>" +
        '<button type="button" data-pv="1"' + (idx === fig.scenes.length - 1 ? " disabled" : "") + ">다음 ▶</button>" +
        '<span class="hint">키보드 ← →</span></div>';
    }
    panel.innerHTML = '<div class="kicker">그림' + (sc.label ? " · 단계 " + esc(sc.label) : "") + "</div>" +
      "<h3>" + esc(fig.title) + "</h3>" + '<div class="svgbox">' + sc.svg + "</div>" +
      '<p class="caption">' + esc(sc.caption) + "</p>" + nav + '<div class="legend">' + legendHtml(fig) + "</div>";
    $$(".step").forEach(function (st) {
      st.classList.toggle("on", st.getAttribute("data-panel-fig") === name && st.getAttribute("data-panel-scene") === sc.id);
    });
  };
  // 첫 단계에 닿기 전: 핵심 그림 한 장과, 그 그림이 움직일 단계 칩만 보인다
  Panel.guide = function () {
    var name = panel && panel.getAttribute("data-default-fig"), fig = FIGS[name];
    var intro = FIGS[panel && panel.getAttribute("data-intro-fig")];
    if (!fig || Panel.guided || PHONE.matches) return;
    Panel.guided = true; Panel.fig = null; Panel.scene = null;
    var chips = fig.scenes.map(function (s) {
      return '<button type="button" class="chip" data-go="' + esc(s.id) + '">' + esc(s.label || "") + " " + esc(s.short || "") + "</button>";
    }).join("");
    var head = intro
      ? '<div class="kicker">핵심 그림</div><h3>' + esc(intro.title) + '</h3><div class="svgbox">' + intro.scenes[0].svg + "</div>" +
        '<p class="caption">' + esc(intro.scenes[0].caption) + "</p>"
      : '<div class="kicker">그림</div><h3>' + esc(fig.title) + "</h3>";
    panel.innerHTML = head + '<div class="guide"><div class="gl">본문 ①~' + esc(fig.scenes[fig.scenes.length - 1].label || "") +
      " 를 읽으면 이 그림이 한 단계씩 움직인다</div><div class=\"chips\">" + chips + "</div></div>" +
      '<div class="legend">' + legendHtml(intro || fig) + "</div>";
    $$(".step.on").forEach(function (s) { s.classList.remove("on"); });
  };
  function anchorFor(name, sceneId) {
    return $$("[data-panel-fig]").filter(function (a) {
      return a.getAttribute("data-panel-fig") === name && a.getAttribute("data-panel-scene") === String(sceneId);
    })[0];
  }
  // 기준선(화면 위에서 35%)보다 조금 위(25%)에 단계의 윗변이 오도록 스크롤한다. 그래야 스크롤이 끝난 뒤에도 같은 단계가 선택된다.
  var LINE = 0.35, LAND = 0.25, lockUntil = 0;
  function goScene(name, sceneId) {
    var a = anchorFor(name, sceneId);
    if (a) {
      lockUntil = Date.now() + 900;
      window.scrollTo({ top: a.getBoundingClientRect().top + window.scrollY - window.innerHeight * LAND, behavior: "smooth" });
    }
    Panel.show(name, sceneId);
  }
  function stepBy(d) {
    var fig = FIGS[Panel.fig];
    if (!fig || !fig.steps) {
      var def = panel && panel.getAttribute("data-default-fig");
      if (FIGS[def] && d > 0) goScene(def, FIGS[def].scenes[0].id);
      return;
    }
    var i = 0; fig.scenes.forEach(function (s, k) { if (s.id === Panel.scene) i = k; });
    var j = i + d; if (j < 0 || j >= fig.scenes.length) return;
    goScene(Panel.fig, fig.scenes[j].id);
  }
  if (panel) {
    panel.addEventListener("click", function (e) {
      var b = e.target.closest("[data-pv]"); if (b) { stepBy(Number(b.getAttribute("data-pv"))); return; }
      var g = e.target.closest("[data-go]"); if (g) goScene(panel.getAttribute("data-default-fig"), g.getAttribute("data-go"));
    });
  }
  $$(".step").forEach(function (st) {
    st.addEventListener("click", function (e) {
      if (e.target.closest("a, .term")) return;
      Panel.show(st.getAttribute("data-panel-fig"), st.getAttribute("data-panel-scene"));
    });
  });

  // 화면 높이의 35% 선을 지난 마지막 기준점이 지금 읽는 자리다. 아직 첫 기준점 위라면 그림 안내를 보인다.
  var anchors = $$("[data-panel-fig]");
  var lastAuto;   // 처음에는 undefined 라서 첫 sync() 가 반드시 그림 안내나 장면을 그린다
  function sync() {
    if (!panel || Date.now() < lockUntil) return;
    var line = window.innerHeight * LINE, cur = null;
    anchors.forEach(function (a) { if (a.getBoundingClientRect().top < line) cur = a; });
    if (cur === lastAuto) return;
    lastAuto = cur;
    if (!cur) { Panel.guide(); return; }
    Panel.show(cur.getAttribute("data-panel-fig"), cur.getAttribute("data-panel-scene"));
  }
  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return; ticking = true;
    window.requestAnimationFrame(function () { ticking = false; sync(); outlineSync(); });
  });
  window.addEventListener("scrollend", function () { lockUntil = 0; sync(); });
  window.addEventListener("resize", function () { lastAuto = undefined; sync(); });

  /* ── 키보드 */
  document.addEventListener("keydown", function (e) {
    if (e.target.closest && e.target.closest("input, textarea, select, [contenteditable], #calculator, #gl-drawer")) return;
    if (e.key === "ArrowRight") { stepBy(1); e.preventDefault(); }
    else if (e.key === "ArrowLeft") { stepBy(-1); e.preventDefault(); }
    else if (e.key === "]") { var n = $("a[data-pager='next']"); if (n) location.href = n.href; }
    else if (e.key === "[") { var p = $("a[data-pager='prev']"); if (p) location.href = p.href; }
  });

  /* ── 예측하며 따라 하기 */
  function parseAddr(v) {
    // 음수 offset(14-3 의 stack)도 받는다. 유니코드 빼기(−)는 -로 바꾼다.
    var s = String(v).trim().toLowerCase().replace(/[,\s_]/g, "").replace(/−/g, "-");
    if (!s) return NaN;
    var sign = 1; if (s[0] === "-") { sign = -1; s = s.slice(1); }
    if (/^0x[0-9a-f]+$/.test(s)) return sign * parseInt(s, 16);
    // KB 는 바이트로 바꾼다. 바이트가 정수로 떨어지지 않으면(예: 32.1251KB) 주소가 아니다. 반올림하지 않는다.
    var m = s.match(/^(\d+(?:\.\d+)?)kb$/); if (m) { var b = parseFloat(m[1]) * 1024; return Number.isInteger(b) ? sign * b : NaN; }
    if (/^\d+$/.test(s)) return sign * parseInt(s, 10);
    // 소수(17-3 의 EAT 8199.8 ns 등)
    if (/^\d*\.\d+$/.test(s)) return sign * parseFloat(s);
    return NaN;
  }
  // 예측 문제 데이터 (figures/*.js 의 PREDICT[id])
  //   fig, placeholder, noneLabel(있으면 '없음' 버튼), summary
  //   steps[i]: id, text, answer(숫자 · 문자열 · 문자열 배열 · "none"), choices(있으면 버튼으로 고른다),
  //             alt(함께 맞다고 볼 숫자들), tol(숫자 답의 상대 오차),
  //             ok(맞았을 때), no(틀렸을 때), noneMsg('없음'을 잘못 눌렀을 때), hints([[흔한 오답, 덧붙일 말], ...])
  function norm(s) { return String(s).trim().toLowerCase().replace(/\s+/g, " "); }
  // 문제를 풀기 전(scene)과 판정 뒤(sceneAfter)에 오른쪽 패널에 보일 장면. 지정하지 않으면 q<id> · a<id>
  function sceneQ(st) { return st.scene || "q" + st.id; }
  function sceneA(st) { return st.sceneAfter || st.scene || "a" + st.id; }
  $$(".predict[data-predict]").forEach(function (box) {
    var data = PREDICT[box.getAttribute("data-predict")]; if (!data) return;
    var list = $("ol.ps", box), sum = $(".sum", box), done = {};
    // 이 묶음에서 마지막으로 보인 장면을 기준점에 적어 둔다. 밖으로 스크롤했다 돌아와도 같은 장면이 다시 보인다.
    // 한 열 화면에서는 패널 대신 묶음 맨 위의 그림을 바꾼다(inlineFigures 가 box._mfig 를 부른다)
    var mf = null;
    function drawM(scene) { if (mf) mf.innerHTML = figHtml(data.fig, scene, {}); }
    box._mfig = function () { mf = document.createElement("figure"); mf.className = "mfig pfig"; box.insertBefore(mf, list); drawM(box.getAttribute("data-panel-scene")); };
    function show(scene) { box.setAttribute("data-panel-scene", scene); Panel.show(data.fig, scene); drawM(scene); }
    data.steps.forEach(function (st, i) {
      var li = document.createElement("li");
      li.className = "p"; li.setAttribute("data-i", i);
      var ctl = st.choices
        ? st.choices.map(function (c) { return '<button type="button" class="pick" data-v="' + esc(c) + '">' + esc(c) + "</button>"; }).join("")
        : '<input type="text" autocomplete="off" placeholder="' + esc(data.placeholder || "답") + '">' +
          (data.noneLabel ? '<button type="button" class="none">' + esc(data.noneLabel) + "</button>" : "") +
          '<button type="button" class="go">확인</button>';
      li.innerHTML = '<div class="q">' + st.text + '</div><div class="row">' + ctl + '</div><div class="fb"></div>';
      list.appendChild(li);
    });
    function setCur() {
      var first = -1;
      $$("li.p", list).forEach(function (li, i) { li.classList.remove("cur"); if (first < 0 && !done[i]) first = i; });
      if (first >= 0) $$("li.p", list)[first].classList.add("cur");
      if (Object.keys(done).length === data.steps.length) { sum.innerHTML = esc(data.summary); sum.classList.add("show"); }
    }
    function judge(i, raw) {
      var st = data.steps[i], li = $$("li.p", list)[i], fb = $(".fb", li), ok, msg, n = NaN;
      if (raw === "none" || st.answer === "none") {
        ok = raw === "none" && st.answer === "none";
        msg = ok ? st.ok : (raw === "none" ? (st.noneMsg || st.no) : st.no);
      } else if (typeof st.answer === "number") {
        // input: "hex" 이면 0x 가 없어도 16진수로 읽는다 (예: 300320 → 0x300320)
        n = data.input === "hex" ? (/^\s*(0x)?[0-9a-f]+\s*$/i.test(raw) ? parseInt(String(raw).trim().replace(/^0x/i, ""), 16) : NaN) : parseAddr(raw);
        // alt: 함께 맞다고 볼 값(예: 반올림한 슬라이드 값), tol: 상대 오차(예: 0.01 = 1%)
        ok = n === st.answer || (st.alt || []).indexOf(n) >= 0 || (!!st.tol && !isNaN(n) && Math.abs(n - st.answer) <= st.tol * Math.abs(st.answer));
        msg = ok ? st.ok : st.no + (isNaN(n) && data.formatHint ? " " + data.formatHint : "");
      } else {
        var want = [].concat(st.answer).map(norm);
        ok = want.indexOf(norm(raw)) >= 0;
        msg = ok ? st.ok : st.no;
      }
      if (!ok) (st.hints || []).forEach(function (h) {
        if ((typeof h[0] === "number" && n === h[0]) || (typeof h[0] === "string" && norm(raw) === norm(h[0]))) msg += " " + h[1];
      });
      $$("button.pick", li).forEach(function (b) { b.classList.toggle("sel", b.getAttribute("data-v") === raw); });
      fb.className = "fb " + (ok ? "ok" : "no"); fb.textContent = msg;
      li.classList.remove("ok", "no"); li.classList.add(ok ? "ok" : "no");
      done[i] = true;
      show(sceneA(st));
      setCur();
    }
    list.addEventListener("click", function (e) {
      var li = e.target.closest("li.p"); if (!li) return;
      var i = Number(li.getAttribute("data-i"));
      var pick = e.target.closest("button.pick");
      if (pick) judge(i, pick.getAttribute("data-v"));
      else if (e.target.closest("button.go")) judge(i, $("input", li).value);
      else if (e.target.closest("button.none")) judge(i, "none");
      else if (!done[i]) show(sceneQ(data.steps[i]));
    });
    list.addEventListener("keydown", function (e) {
      if (e.key !== "Enter") return;
      var li = e.target.closest("li.p"); if (li) judge(Number(li.getAttribute("data-i")), e.target.value);
    });
    list.addEventListener("focusin", function (e) {
      var li = e.target.closest("li.p"); if (!li) return;
      var i = Number(li.getAttribute("data-i"));
      show(done[i] ? sceneA(data.steps[i]) : sceneQ(data.steps[i]));
    });
    setCur();
  });


  /* ── 계산 문제에서만 보이는 계산기. 숨김/접기는 DOM과 입력 기록을 보존한다. */
  function setupCalculator() {
    var box = $("#calculator"), engine = window.WikiCalc;
    if (!box || !engine) return;
    var body = $(".calc-body", box), toggle = $(".calc-toggle", box);
    var input = $("input", box), output = $("output", box), history = $(".calc-history", box);
    var entries = [];
    // 버튼에 초점이 있어도 그림 이동/페이지 이동 단축키가 작동하지 않는다.
    box.addEventListener("keydown", function (e) { e.stopPropagation(); });
    toggle.addEventListener("click", function () {
      body.hidden = !body.hidden;
      toggle.textContent = body.hidden ? "펼치기" : "접기";
      toggle.setAttribute("aria-expanded", String(!body.hidden));
    });
    $("form", box).addEventListener("submit", function (e) {
      e.preventDefault();
      try {
        var expr = input.value.trim(), value = engine.calculate(expr);
        output.textContent = engine.format(value);
        input.removeAttribute("aria-invalid");
        entries.unshift({ expr: expr, value: String(value) });
        entries = entries.slice(0, 4);
        history.replaceChildren();
        entries.forEach(function (entry) {
          var li = document.createElement("li"), button = document.createElement("button");
          button.type = "button";
          button.textContent = entry.expr + " = " + entry.value;
          button.title = "이 계산식 다시 입력";
          button.addEventListener("click", function () {
            input.value = entry.expr; input.focus({ preventScroll: true });
          });
          li.appendChild(button); history.appendChild(li);
        });
      } catch (error) {
        output.textContent = error.message;
        input.setAttribute("aria-invalid", "true");
      }
    });
    var visible = new Set();
    var observer = new IntersectionObserver(function (changes) {
      changes.forEach(function (entry) {
        if (entry.isIntersecting && entry.intersectionRect.width > 0 && entry.intersectionRect.height > 0) visible.add(entry.target);
        else visible.delete(entry.target);
      });
      box.hidden = visible.size === 0;
    }, { threshold: [0, 0.000001] });
    $$('.main [data-calc="1"]').forEach(function (question) { observer.observe(question); });
    // 한 열 화면에서는 본문을 가리지 않게 접힌 채로 띄운다
    if (PHONE.matches) { body.hidden = true; toggle.textContent = "펼치기"; toggle.setAttribute("aria-expanded", "false"); }
  }
  setupCalculator();

  /* ── 다 읽음 기록 */
  $$("input[data-read]").forEach(function (cb) {
    var k = "osfw:read:" + cb.getAttribute("data-read");
    cb.checked = store.get(k) === "1";
    cb.addEventListener("change", function () { store.set(k, cb.checked ? "1" : "0"); markNav(); });
  });
  function markNav() {
    $$(".nav li[data-id]").forEach(function (li) { li.classList.toggle("read", store.get("osfw:read:" + li.getAttribute("data-id")) === "1"); });
  }
  markNav();

  /* ── 목차의 현재 절 표시 */
  var heads = $$(".main h2[id]"), outlinks = $$(".nav .outline a");
  function outlineSync() {
    if (!outlinks.length) return;
    var line = window.innerHeight * 0.3, cur = null;
    heads.forEach(function (h) { if (h.getBoundingClientRect().top < line) cur = h.id; });
    outlinks.forEach(function (a) { a.classList.toggle("on", a.getAttribute("href") === "#" + cur); });
  }

  /* ── 한 열 화면: 오른쪽 패널 대신 그림을 본문 안에 둔다
   * 핵심 그림 절 → 패널이 첫 단계 전에 보이는 그림(panel_intro), 단계마다 → 그 단계의 장면, 예측 묶음 → 맨 위에서 장면이 바뀐다 */
  var mfigN = 0;
  function figHtml(name, sceneId, opts) {
    var fig = FIGS[name]; if (!fig) return "";
    var sc = fig.scenes.filter(function (x) { return x.id === String(sceneId); })[0] || fig.scenes[0];
    // 그림마다 화살촉(marker) id 가 같다. 숨은 패널의 화살촉을 가리키면 보이지 않으므로 그림마다 id 를 바꾼다
    var tag = "m" + (++mfigN) + "-";
    var svg = sc.svg.replace(/id="([^"]+)"/g, 'id="' + tag + '$1"').replace(/url\(#([^)]+)\)/g, "url(#" + tag + "$1)");
    return (opts.title ? '<div class="mt">' + esc(fig.title) + "</div>" : "") + svg + "<figcaption>" + esc(sc.caption) + "</figcaption>" +
      (opts.legend && (fig.legend || []).length ? '<div class="legend">' + legendHtml(fig) + "</div>" : "");
  }
  var inlined = false;
  function inlineFigures() {
    if (inlined || !PHONE.matches) return;
    inlined = true;
    var seen = {};
    var intro = panel && (panel.getAttribute("data-intro-fig") || panel.getAttribute("data-default-fig"));
    var h = $$(".main h2").filter(function (x) { return /^핵심 그림/.test(x.textContent.trim()); })[0];
    if (h && FIGS[intro]) {
      var f0 = document.createElement("figure"); f0.className = "mfig intro";
      f0.innerHTML = figHtml(intro, FIGS[intro].scenes[0].id, { title: true, legend: true });
      h.parentNode.insertBefore(f0, h.nextSibling);
      seen[intro] = true;
    }
    $$(".step[data-panel-fig]").forEach(function (st) {
      var name = st.getAttribute("data-panel-fig"), f = document.createElement("figure");
      f.className = "mfig";
      f.innerHTML = figHtml(name, st.getAttribute("data-panel-scene"), { legend: !seen[name] });
      seen[name] = true;
      var t = $(".st", st); st.insertBefore(f, t ? t.nextSibling : st.firstChild);
    });
    $$(".predict[data-predict]").forEach(function (box) { if (box._mfig) box._mfig(); });
  }
  inlineFigures();
  if (PHONE.addEventListener) PHONE.addEventListener("change", function () { inlineFigures(); lastAuto = undefined; sync(); });

  /* ── 목차가 숨는 화면의 위 띠: ☰ 목차 서랍 · 제목(누르면 맨 위로) · 용어 사전 */
  var mbar = $(".mbar"), navEl = $(".nav"), back = document.createElement("div");
  back.className = "mnav-back"; document.body.appendChild(back);
  function navOpen(on) {
    document.body.classList.toggle("nav-on", on);
    var b = mbar && $(".mb-nav", mbar); if (b) b.setAttribute("aria-expanded", on ? "true" : "false");
    var a = on && navEl && $("li.active", navEl);
    if (a) navEl.scrollTop = Math.max(0, a.offsetTop - navEl.clientHeight / 3);
  }
  if (mbar) {
    $(".mb-nav", mbar).addEventListener("click", function () { navOpen(!document.body.classList.contains("nav-on")); });
    $(".mb-t", mbar).addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
    var gb = $(".mb-gl", mbar);
    if (!Gloss) gb.hidden = true;
    else gb.addEventListener("click", function () { if (document.body.classList.contains("gl-on")) Gloss.close(); else Gloss.open(false); });
  }
  back.addEventListener("click", function () { navOpen(false); });
  if (navEl) navEl.addEventListener("click", function (e) { if (e.target.closest("a")) navOpen(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && document.body.classList.contains("nav-on")) navOpen(false); });

  /* ── 접어 둔 절(세부 개념 · 커버리지 표): #p41 같은 주소로 들어오면 그 자리를 펴고 보여 준다 */
  function openTarget() {
    var id = ""; try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) { return; }
    var t = id && document.getElementById(id); if (!t) return;
    var d = t.closest("details.fold");
    if (d && !d.open) { d.open = true; setTimeout(function () { t.scrollIntoView(); }, 0); }
  }
  window.addEventListener("hashchange", openTarget);
  openTarget();

  /* ── 앱(07_study-app) 안에서 열렸을 때. 앱이 iframe 이름을 cse304-wiki-tab(위키 탭) · cse304-wiki-over(문제 풀다 연 겹창)로 준다.
   * 이름은 위키 안에서 페이지를 옮겨도 남는다. 지금 페이지를 앱에 알리고, "이 주제 문제 풀기" 를 앱에 넘긴다 */
  var EMBED = window.parent !== window && /^cse304-wiki-/.test(window.name || "");
  if (EMBED) {
    document.body.classList.add("in-app", window.name === "cse304-wiki-over" ? "in-over" : "in-tab");
    try { window.parent.postMessage({ src: "cse304-wiki", action: "page", path: location.pathname, page: document.body.getAttribute("data-page") }, "*"); } catch (e) { /* 앱이 없다 */ }
  }
  $$(".practice a[data-tag], .practice a[data-unit]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      if (!EMBED) return;   // 위키만 따로 열었으면 앱 주소(#tag= · #unit=)로 간다
      e.preventDefault();
      window.parent.postMessage({ src: "cse304-wiki", action: a.hasAttribute("data-tag") ? "tag" : "unit", value: a.getAttribute("data-tag") || a.getAttribute("data-unit") }, "*");
    });
  });

  sync(); outlineSync();
})();
