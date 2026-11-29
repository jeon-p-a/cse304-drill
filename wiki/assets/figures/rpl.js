/* 17-5 누구를 내보내나 1: OPT · FIFO · Random (17강 p.29~37).
 * 참조열 0 1 2 0 1 3 0 3 1 2 1, frame 3개 (p.32, p.34, p.36 = OSTEP 그림 22.1~22.3)
 *   OPT 6 hit = 6/11 = 54.5% (⚠️ p.32 는 54.6%). 마지막 miss 에서 0 과 3 이 동률이고 슬라이드는 3 을 내보낸다
 *   FIFO 4 hit = 36.4%. Random(p.36 의 victim 0, 1, 3) 5 hit
 * p.35 Belady: 참조열 1 2 3 4 1 2 5 1 2 3 4 5 의 FIFO fault 수(frame 1~7) = 12 12 9 10 5 5 5
 *   ⚠️ 슬라이드 그래프는 frame 5~7 에서 7 이다. LRU 는 12 12 10 8 5 5 5 (줄기만 한다)
 * p.37 Random 의 hit 수 분포(정확한 확률): 2 0.41% · 3 3.29% · 4 14.81% · 5 37.04% · 6 44.44%
 * 예측: 참조열 1 2 3 1 4 1 5 4 2 4, frame 3개. OPT 5 hit(victim 3, 1), FIFO 2 hit(4 가 들어올 때 1 을 내보낸다) */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }
  function title(s) { return L.text(16, 30, s, "fg-t fg-t-b", "start"); }
  function lines(y, arr, cls, gap) { return L.lines(20, y, arr, cls || "fg-t fg-t-sm", "start", gap || 26); }
  var LEGEND = [["pa", "hit · 메모리에 있다"], ["exc", "miss · 내보낸다"], ["hl", "지금 보는 곳 · 새로 들어온 page"], ["free", "빈 frame"]];

  // ── 교체 시뮬레이터 (tools/verify/l17.mjs 가 따로 짠 시뮬레이터와 대조한다)
  function sim(policy, refs, n, opt) {
    opt = opt || {};
    var mem = [], rows = [], hits = 0;
    refs.forEach(function (p, i) {
      var hit = mem.indexOf(p) >= 0, ev = null;
      if (hit) { hits++; if (policy === "LRU") { mem.splice(mem.indexOf(p), 1); mem.push(p); } }
      else if (mem.length < n) mem.push(p);
      else {
        if (policy === "FIFO" || policy === "LRU") ev = mem[0];
        else if (policy === "RAND") ev = opt.victims[i];
        else if (policy === "OPT") {
          var nx = function (q) { var j = refs.indexOf(q, i + 1); return j < 0 ? Infinity : j; };
          var far = Math.max.apply(null, mem.map(nx));
          var c = mem.filter(function (q) { return nx(q) === far; });
          ev = c.length > 1 && opt.tie && opt.tie[i] != null ? opt.tie[i] : c[0];
        }
        mem.splice(mem.indexOf(ev), 1); mem.push(p);
      }
      rows.push({ p: p, hit: hit, ev: ev, state: mem.slice() });
    });
    return { hits: hits, misses: refs.length - hits, rows: rows };
  }
  var REF = [0, 1, 2, 0, 1, 3, 0, 3, 1, 2, 1];
  var OPT = sim("OPT", REF, 3, { tie: { 9: 3 } }), FIFO = sim("FIFO", REF, 3), RAND = sim("RAND", REF, 3, { victims: { 5: 0, 6: 1, 8: 3 } });
  var BEL = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5];
  var BF = [1, 2, 3, 4, 5, 6, 7].map(function (n) { return sim("FIFO", BEL, n).misses; });
  var BL = [1, 2, 3, 4, 5, 6, 7].map(function (n) { return sim("LRU", BEL, n).misses; });
  var SLIDE35 = [12, 12, 9, 10, 7, 7, 7];
  // Random 의 hit 수 분포: miss 때마다 victim 을 1/3 씩 고르는 모든 경우를 센다
  var DIST = {};
  (function go(i, mem, h, pr) {
    if (i === REF.length) { DIST[h] = (DIST[h] || 0) + pr; return; }
    var p = REF[i];
    if (mem.indexOf(p) >= 0) return go(i + 1, mem, h + 1, pr);
    if (mem.length < 3) return go(i + 1, mem.concat([p]), h, pr);
    mem.forEach(function (v) { go(i + 1, mem.filter(function (x) { return x !== v; }).concat([p]), h, pr / mem.length); });
  })(0, [], 0, 1);
  function pct(h, n) { return (Math.round((h / n) * 1000) / 10).toFixed(1) + "%"; }

  // ── 세로 표 (슬라이드 p.32 · p.34 · p.36 의 형식)
  // o: upto(이 행까지 채운다), q(이 행은 miss · ? 로), hl(강조 행), note: {행: 글}
  var CX = [20, 90, 180, 250, 440];
  function table(refs, rows, o) {
    o = o || {};
    var y0 = 56, rh = 28, out = "";
    var head = ["Access", "Hit/Miss", "Evict", "Resulting Cache State"];
    head.forEach(function (h, k) { out += L.rect(CX[k], y0, CX[k + 1] - CX[k], 26, "fg-reg", 0) + L.text((CX[k] + CX[k + 1]) / 2, y0 + 18, h, "fg-t fg-t-sm fg-t-b", "middle"); });
    var upto = o.upto == null ? refs.length - 1 : o.upto;
    refs.forEach(function (p, i) {
      var y = y0 + 26 + i * rh, r = rows[i];
      for (var k = 0; k < 4; k++) out += L.rect(CX[k], y, CX[k + 1] - CX[k], rh, "fg-cell", 0);
      out += L.text(55, y + 19, String(p), "fg-t fg-t-mono", "middle");
      if (i <= upto) {
        out += L.text(135, y + 19, r.hit ? "Hit" : "Miss", "fg-t fg-t-sm fg-t-b " + (r.hit ? "fg-t-pa" : "fg-t-exc"), "middle");
        if (r.ev != null) out += L.text(215, y + 19, String(r.ev), "fg-t fg-t-mono fg-t-exc", "middle");
        out += L.text(345, y + 19, r.state.join(", "), "fg-t fg-t-mono", "middle");
      } else if (i === o.q) {
        out += L.text(135, y + 19, "Miss", "fg-t fg-t-sm fg-t-b fg-t-exc", "middle") + L.text(215, y + 19, "?", "fg-t fg-t-b", "middle") + L.text(345, y + 19, "?", "fg-t fg-t-b", "middle");
      }
      if (i === o.hl || i === o.q) out += L.rect(CX[0] + 1, y + 1, CX[4] - CX[0] - 2, rh - 2, "fg-hl", 2);
    });
    return out;
  }
  function tableEnd(n) { return 56 + 26 + n * 28; }

  // ── 가로 격자 (Belady). 칸마다 slot 의 page 를 보인다
  function slots(rows, n) {
    var s = [], out = [];
    rows.forEach(function (r) {
      var changed = -1;
      if (!r.hit) {
        if (r.ev == null) { changed = s.length; s.push(r.p); } else { changed = s.indexOf(r.ev); s[changed] = r.p; }
      }
      out.push({ s: s.slice(), changed: changed, hit: r.hit });
    });
    return out;
  }
  var GX = 70, GW = 30;
  function refHead(y) {
    var o = L.text(20, y + 15, "참조", "fg-t fg-t-sm fg-t-b", "start");
    BEL.forEach(function (p, i) { o += L.rect(GX + i * GW, y, 28, 22, "fg-cell", 3) + L.text(GX + i * GW + 14, y + 16, String(p), "fg-t fg-t-sm fg-t-mono", "middle"); });
    return o;
  }
  function grid(y, n, show) {
    var r = sim("FIFO", BEL, n), sl = slots(r.rows, n), o = L.text(20, y + 15, n + " frame", "fg-t fg-t-sm fg-t-b", "start");
    for (var k = 0; k < n; k++) {
      sl.forEach(function (c, i) {
        var x = GX + i * GW, yy = y + k * 22, v = show ? c.s[k] : undefined;
        var cls = !show ? "fg-free" : v == null ? "fg-free" : k === c.changed ? "fg-hlfill" : "fg-pa";
        o += L.rect(x, yy, 28, 20, cls, 2);
        if (v != null) o += L.text(x + 14, yy + 15, String(v), "fg-t fg-t-sm fg-t-mono", "middle");
      });
    }
    var my = y + n * 22 + 16;
    sl.forEach(function (c, i) { if (show && !c.hit) o += L.text(GX + i * GW + 14, my, "F", "fg-t fg-t-sm fg-t-b fg-t-exc", "middle"); });
    o += L.text(20, my, show ? "fault " + r.misses : "fault ?", "fg-t fg-t-sm fg-t-b " + (show ? "fg-t-exc" : ""), "start");
    return o;
  }

  // ── 본문 장면
  function sGoal() {
    var o = title("교체 정책의 목표 (p.29~30)");
    o += L.rect(20, 60, 150, 110, "fg-pa", 6) + L.text(95, 84, "물리 메모리", "fg-t fg-t-sm fg-t-b", "middle");
    [0, 1, 2].forEach(function (k) { o += L.rect(36 + k * 42, 102, 36, 44, "fg-cell", 3); });
    o += L.text(95, 164, "frame 3개 (꽉 찼다)", "fg-t fg-t-sm", "middle");
    o += L.rect(290, 60, 150, 110, "fg-disk", 6) + L.text(365, 84, "disk (swap space)", "fg-t fg-t-sm fg-t-b fg-t-disk", "middle") + L.text(365, 120, "page 가 많다", "fg-t fg-t-sm", "middle");
    o += L.poly([[176, 98], [284, 98]], "fg-line fg-line-exc", "exc") + L.text(230, 90, "victim", "fg-t fg-t-sm fg-t-b fg-t-exc", "middle");
    o += L.poly([[284, 134], [176, 134]], "fg-line fg-line-pa", "pa") + L.text(230, 154, "새 page", "fg-t fg-t-sm fg-t-b fg-t-pa", "middle");
    o += lines(214, [
      "• memory pressure: 메모리가 모자라면 OS 는 지금 쓰는",
      "  page 의 자리를 만들려고 page 를 내보낸다 (p.30)",
      "• 무엇을 내보낼지는 OS 의 replacement policy 가 정한다",
      "• 메모리를 disk 의 cache 로 본다. 목표는 cache miss",
      "  (page fault) 의 수를 최소로 하는 것이다",
      "• miss 가 줄면 p 가 줄어 EAT 가 준다 (17-3)"
    ]);
    o += L.text(20, 404, "EAT = (1 − p) × memory access + p × (page-fault time)", "fg-t fg-t-sm fg-t-mono", "start");
    return o + calc("miss 를 최소로 → EAT 를 최소로");
  }
  var BS = 36, BX0 = 30;
  function sOptIdea() {
    var o = title("OPT: 가장 늦게 쓰일 page 를 내보낸다 (p.31)");
    var cur = 5;
    o += L.text(BX0, 62, "참조열 (지금은 여섯 번째 접근, page 3)", "fg-t fg-t-sm fg-t-dim", "start");
    REF.forEach(function (p, i) {
      o += L.rect(BX0 + i * BS, 72, 32, 30, i < cur ? "fg-cell fg-off" : "fg-cell", 4) + L.text(BX0 + i * BS + 16, 92, String(p), "fg-t fg-t-mono", "middle");
    });
    o += L.rect(BX0 + cur * BS - 3, 69, 38, 36, "fg-hl", 6);
    var nx = { 0: 6, 1: 8, 2: 9 };
    [0, 1, 2].forEach(function (q, k) {
      var y = 132 + k * 34, x1 = BX0 + cur * BS + 16, x2 = BX0 + nx[q] * BS + 16, far = q === 2;
      o += L.poly([[x1, y], [x2, y]], "fg-line " + (far ? "fg-line-exc" : "fg-line-pa"), far ? "exc" : "pa");
      o += L.text(x1 - 12, y + 5, "page " + q, "fg-t fg-t-sm fg-t-b" + (far ? " fg-t-exc" : ""), "end");
      o += L.text(x2 + 22, y + 5, (nx[q] - cur) + "칸 뒤", "fg-t fg-t-sm" + (far ? " fg-t-b fg-t-exc" : ""), "start");
    });
    o += L.text(20, 252, "메모리 {0, 1, 2} 중 page 2 가 가장 늦게 쓰인다 → 2 를 내보낸다", "fg-t fg-t-sm fg-t-b", "start");
    o += lines(296, [
      "• OPT(optimal): 앞으로 가장 늦게 접근될 page 를",
      "  내보낸다. miss 가 가장 적다 (p.31, Belady 가 증명)",
      "• 하지만 미래의 참조를 미리 알 수는 없다",
      "• 그래서 실제로 쓰지 못한다. 다른 정책이 완벽에",
      "  얼마나 가까운지 재는 비교 기준으로만 쓴다"
    ]);
    return o + calc("Future is not known");
  }
  function sOpt() {
    var o = title("OPT 를 따라간다 (p.32)") + table(REF, OPT.rows);
    o += lines(tableEnd(11) + 26, [
      "• hit " + OPT.hits + "번, miss " + OPT.misses + "번. 처음 세 miss 는 compulsory miss 다",
      "• 마지막 miss 에서 0 과 3 은 둘 다 다시 쓰이지 않는다.",
      "  어느 쪽이든 같다. 슬라이드는 3 을 내보냈다",
      "• ⚠️ 6 ÷ 11 = 54.5% 다. p.32 는 54.6% 로 적었다"
    ], null, 22);
    return o + calc("hit rate = " + OPT.hits + " / 11 = " + pct(OPT.hits, 11));
  }
  function sFifoIdea() {
    var o = title("FIFO: 먼저 들어온 page 를 내보낸다 (p.33)");
    o += L.text(20, 70, "여섯 번째 접근(page 3) 직전의 queue", "fg-t fg-t-sm fg-t-dim", "start");
    [0, 1, 2].forEach(function (p, k) { o += L.rect(120 + k * 70, 84, 60, 44, k === 0 ? "fg-exc" : "fg-pa", 4) + L.text(150 + k * 70, 112, String(p), "fg-t fg-t-mono fg-t-b", "middle"); });
    o += L.text(150, 148, "먼저 들어옴", "fg-t fg-t-sm", "middle") + L.text(290, 148, "나중에 들어옴", "fg-t fg-t-sm", "middle");
    o += L.poly([[116, 106], [40, 106]], "fg-line fg-line-exc", "exc") + L.text(40, 96, "내보냄", "fg-t fg-t-sm fg-t-b fg-t-exc", "start");
    o += L.poly([[420, 106], [334, 106]], "fg-line fg-line-pa", "pa") + L.text(420, 96, "3 이 들어온다", "fg-t fg-t-sm fg-t-b fg-t-pa", "end");
    o += L.text(20, 192, "그 뒤의 queue", "fg-t fg-t-sm fg-t-dim", "start");
    [1, 2, 3].forEach(function (p, k) { o += L.rect(120 + k * 70, 202, 60, 44, k === 2 ? "fg-hlfill" : "fg-pa", 4) + L.text(150 + k * 70, 230, String(p), "fg-t fg-t-mono fg-t-b", "middle"); });
    o += lines(296, [
      "• page 가 들어온 순서대로 queue 에 넣는다. 교체할 때는",
      "  가장 먼저 들어온 page 를 내보낸다 (p.33)",
      "• 슬라이드와 OSTEP 은 먼저 들어온 쪽을 queue 의 tail",
      "  이라고 부른다",
      "• 구현은 쉽다. 하지만 page 의 중요도를 모른다.",
      "  0 은 방금 두 번 쓰였는데도 먼저 들어왔다고 나간다"
    ]);
    return o + calc("들어온 순서만 본다");
  }
  function sFifo() {
    var o = title("FIFO 를 따라간다 (p.34)") + table(REF, FIFO.rows, { hl: 6 });
    o += lines(tableEnd(11) + 30, [
      "• 3 이 들어올 때 0 을 내보냈는데, 바로 다음에 0 을 다시",
      "  쓴다 (강조한 행). 0 은 여러 번 쓰인 page 였다",
      "• hit " + FIFO.hits + "번, miss " + FIFO.misses + "번. OPT 보다 hit 가 2번 적다"
    ]);
    return o + calc("hit rate = " + FIFO.hits + " / 11 = " + pct(FIFO.hits, 11));
  }
  // Belady 그래프
  function gx(f) { return 70 + f * 48; }
  function gy(v) { return 330 - v * 16; }
  function sBeladyGraph() {
    var o = title("Belady's anomaly (p.35)");
    for (var v = 2; v <= 14; v += 2) o += L.poly([[66, gy(v)], [70, gy(v)]], "fg-line") + L.text(62, gy(v) + 4, String(v), "fg-t fg-t-sm fg-t-dim", "end");
    o += L.poly([[70, 330], [70, 90]], "fg-line", "ink") + L.poly([[70, 330], [430, 330]], "fg-line", "ink");
    o += L.text(62, 334, "0", "fg-t fg-t-sm fg-t-dim", "end");
    for (var f = 1; f <= 7; f++) o += L.text(gx(f), 348, String(f), "fg-t fg-t-sm", "middle");
    o += L.text(78, 86, "page fault 수", "fg-t fg-t-sm fg-t-b", "start") + L.text(250, 372, "page frame 수 (물리 메모리 크기)", "fg-t fg-t-sm fg-t-b", "middle");
    o += L.poly([[gx(4), gy(SLIDE35[3])], [gx(5), gy(SLIDE35[4])], [gx(6), gy(SLIDE35[5])], [gx(7), gy(SLIDE35[6])]], "fg-line fg-line-faint");
    o += L.poly(BF.map(function (m, i) { return [gx(i + 1), gy(m)]; }), "fg-line fg-line-va");
    BF.forEach(function (m, i) { o += L.circle(gx(i + 1), gy(m), 3.5, "fg-va"); });
    o += L.circle(gx(4), gy(10), 14, "fg-line fg-line-exc");
    o += L.text(gx(6), gy(7) - 10, "슬라이드 그래프: 7", "fg-t fg-t-sm fg-t-dim", "middle") + L.text(gx(6), gy(5) + 22, "이 참조열로 계산: 5", "fg-t fg-t-sm fg-t-b fg-t-va", "middle");
    o += L.text(20, 398, "FIFO, 참조열 1 2 3 4 1 2 5 1 2 3 4 5 (OSTEP 여담)", "fg-t fg-t-sm fg-t-mono", "start");
    o += lines(426, [
      "• frame 이 3 → 4 로 늘었는데 fault 는 9 → 10 으로 늘었다",
      "• ⚠️ 그래프의 frame 5~7 값(7)은 이 참조열로 계산하면 5 다"
    ]);
    return o + calc("frame 을 늘렸는데 fault 가 늘었다");
  }
  function sBelady() {
    var o = title("3 frame 과 4 frame 을 나란히 (FIFO)") + refHead(60) + grid(100, 3, true) + grid(212, 4, true);
    o += lines(356, [
      "• 노란 칸이 새로 들어온 page 다. F 는 page fault 다",
      "• 4 frame 에서는 5 가 들어올 때 1 을, 그다음 1 이 들어올 때",
      "  2 를 내보낸다. 내보낸 page 를 바로 다시 쓴다",
      "• LRU 는 frame 이 늘면 fault 가 늘지 않는다 (stack property,",
      "  17-6). FIFO 와 Random 은 그렇지 않다"
    ]);
    return o + calc("3 frame: fault 9  <  4 frame: fault 10");
  }
  function sRand() {
    var o = title("Random 을 따라간다 (p.36)") + table(REF, RAND.rows);
    o += lines(tableEnd(11) + 30, [
      "• 교체할 page 를 아무거나 고른다. 슬라이드의 한 번은",
      "  0, 1, 3 을 골랐다",
      "• hit " + RAND.hits + "번. FIFO 보다 낫고 OPT 보다 못하다. 운에 달렸다"
    ]);
    return o + calc("hit rate = " + RAND.hits + " / 11 = " + pct(RAND.hits, 11));
  }
  function hx(h) { return 70 + (h + 0.5) * 44; }
  function hy(v) { return 330 - v * 4.4; }
  function sRandPerf() {
    var o = title("Random 을 여러 번 돌리면 (p.37)");
    for (var v = 10; v <= 50; v += 10) o += L.poly([[66, hy(v)], [70, hy(v)]], "fg-line") + L.text(62, hy(v) + 4, v + "%", "fg-t fg-t-sm fg-t-dim", "end");
    o += L.poly([[70, 330], [70, 96]], "fg-line", "ink") + L.poly([[70, 330], [430, 330]], "fg-line", "ink");
    for (var h = 0; h <= 7; h++) o += L.text(hx(h), 348, String(h), "fg-t fg-t-sm", "middle");
    Object.keys(DIST).forEach(function (k) {
      var h = +k, v = DIST[k] * 100;
      o += L.rect(hx(h) - 16, hy(v), 32, 330 - hy(v), h === 6 ? "fg-hlfill" : "fg-pa", 2);
      o += L.text(hx(h), hy(v) - 6, v.toFixed(1), "fg-t fg-t-sm", "middle");
    });
    o += L.text(hx(6), hy(DIST[6] * 100) - 24, "= OPT", "fg-t fg-t-sm fg-t-b", "middle");
    o += L.text(78, 92, "비율 (%)", "fg-t fg-t-sm fg-t-b", "start") + L.text(250, 372, "hit 수 (참조 11번 중)", "fg-t fg-t-sm fg-t-b", "middle");
    o += lines(406, [
      "• 결과가 매번 다르다. 약 44% 는 OPT 와 같은 6 hit 이고,",
      "  2 hit 까지 떨어지기도 한다",
      "• 막대는 모든 경우의 확률을 계산한 값이다. 슬라이드의",
      "  10,000번 실험(Random Performance over 10,000 Trials)과 맞는다"
    ]);
    return o + calc("Sometimes, Random is as good as optimal");
  }

  F["rpl-main"] = {
    title: "같은 참조열에서 OPT · FIFO · Random 을 비교한다",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "목표", caption: "① 메모리가 꽉 차면 OS 는 page 를 내보낸다. 어느 것을 내보낼지 정하는 replacement policy 의 목표는 miss 를 최소로 하는 것이다 (p.29~30).", svg: L.svg(W, H, sGoal()) },
      { id: "2", label: "②", short: "OPT 의 원리", caption: "② OPT 는 앞으로 가장 늦게 쓰일 page 를 내보낸다. 미래를 알아야 해서 비교 기준으로만 쓴다 (p.31).", svg: L.svg(W, H, sOptIdea()) },
      { id: "3", label: "③", short: "OPT 표", caption: "③ OPT 는 hit " + OPT.hits + "번, hit rate " + pct(OPT.hits, 11) + " 다. ⚠️ 슬라이드는 54.6% 라고 적었다 (p.32).", svg: L.svg(W, H, sOpt()) },
      { id: "4", label: "④", short: "FIFO 의 원리", caption: "④ FIFO 는 먼저 들어온 page 를 내보낸다. 구현은 쉽지만 page 의 중요도를 모른다 (p.33).", svg: L.svg(W, H, sFifoIdea()) },
      { id: "5", label: "⑤", short: "FIFO 표", caption: "⑤ FIFO 는 hit " + FIFO.hits + "번, hit rate " + pct(FIFO.hits, 11) + " 다. 여러 번 쓰인 0 도 먼저 들어왔다는 까닭으로 내보낸다 (p.34).", svg: L.svg(W, H, sFifo()) },
      { id: "6", label: "⑥", short: "Belady 그래프", caption: "⑥ FIFO 는 frame 을 늘려도 fault 가 늘 수 있다. Belady's anomaly 다. ⚠️ 그래프의 frame 5~7 값은 계산과 다르다 (p.35).", svg: L.svg(W, H, sBeladyGraph()) },
      { id: "7", label: "⑦", short: "3 vs 4 frame", caption: "⑦ 같은 참조열에서 3 frame 은 fault " + BF[2] + "번, 4 frame 은 fault " + BF[3] + "번이다 (OSTEP 22.3 여담).", svg: L.svg(W, H, sBelady()) },
      { id: "8", label: "⑧", short: "Random 표", caption: "⑧ Random 은 아무 page 나 내보낸다. 슬라이드의 한 번은 hit " + RAND.hits + "번이다 (p.36).", svg: L.svg(W, H, sRand()) },
      { id: "9", label: "⑨", short: "Random 분포", caption: "⑨ Random 의 hit 수는 운에 달렸다. 약 44% 의 경우에 OPT 와 같은 6 hit 다 (p.37).", svg: L.svg(W, H, sRandPerf()) }
    ]
  };

  function core() {
    var o = title("참조열 0 1 2 0 1 3 0 3 1 2 1, frame 3개");
    var data = [["OPT", OPT.hits, "미래를 안다 (비교 기준)"], ["Random", RAND.hits, "슬라이드의 한 번 (운에 달렸다)"], ["FIFO", FIFO.hits, "들어온 순서만 본다"]];
    data.forEach(function (d, k) {
      var y = 80 + k * 90;
      o += L.text(20, y + 26, d[0], "fg-t fg-t-b", "start");
      o += L.rect(110, y, d[1] * 40, 40, k === 0 ? "fg-hlfill" : "fg-pa", 4) + L.text(110 + d[1] * 40 + 10, y + 26, "hit " + d[1] + " (" + pct(d[1], 11) + ")", "fg-t fg-t-sm fg-t-b", "start");
      o += L.text(110, y + 60, d[2], "fg-t fg-t-sm fg-t-dim", "start");
    });
    o += lines(370, ["• OPT 는 이길 수 없는 기준이다. 실제 정책은 OPT 에", "  얼마나 가까운지로 평가한다", "• FIFO 는 frame 을 늘려도 나빠질 수 있다 (Belady)"]);
    return o;
  }
  F["rpl-core"] = {
    title: "OPT · Random · FIFO 의 hit 수",
    legend: LEGEND.slice(0, 3),
    scenes: [{ id: "0", caption: "같은 참조열에서 OPT 는 6 hit, Random(슬라이드의 한 번)은 5 hit, FIFO 는 4 hit 다 (p.32, p.34, p.36).", svg: L.svg(W, H, core() + calc("OPT 6  >  Random 5  >  FIFO 4")) }]
  };

  // ── 예측: 참조열 1 2 3 1 4 1 5 4 2 4, frame 3개
  var EX = [1, 2, 3, 1, 4, 1, 5, 4, 2, 4];
  var EO = sim("OPT", EX, 3), EF = sim("FIFO", EX, 3);
  var B3 = sim("FIFO", BEL, 3).misses, B4 = sim("FIFO", BEL, 4).misses;
  function exHead(s) { return title(s) + L.text(16, 48, "참조열 1 2 3 1 4 1 5 4 2 4, frame 3개", "fg-t fg-t-sm fg-t-dim", "start"); }
  var hitsUpTo = function (r, k) { return r.rows.slice(0, k + 1).filter(function (x) { return x.hit; }).length; };
  var tx = { title: "OPT 와 FIFO 를 직접 따라간다", legend: LEGEND, scenes: [] };
  var X = [
    { id: "1", q: exHead("OPT: 4 가 들어올 때") + table(EX, EO.rows, { upto: 3, q: 4 }) + calc("내보낼 page = ?"), qc: "OPT 다. 다섯 번째 접근(4)에서 메모리는 1, 2, 3 이다. 어느 page 를 내보낼까? 뒤의 참조열을 본다.",
      a: exHead("OPT: 4 가 들어올 때") + table(EX, EO.rows, { upto: 4, hl: 4 }) + lines(tableEnd(10) + 30, ["• 1 은 바로 다음에, 2 는 아홉 번째에 쓰인다", "• 3 은 다시 쓰이지 않는다 → 가장 늦다"]) + calc("3 을 내보낸다"), ac: "3 은 다시 쓰이지 않으니 가장 늦게 쓰이는 page 다." },
    { id: "2", q: exHead("OPT: 5 가 들어올 때") + table(EX, EO.rows, { upto: 5, q: 6 }) + calc("내보낼 page = ?"), qc: "일곱 번째 접근(5)에서 메모리는 1, 2, 4 다. OPT 는 어느 page 를 내보낼까?",
      a: exHead("OPT: 5 가 들어올 때") + table(EX, EO.rows, { upto: 6, hl: 6 }) + lines(tableEnd(10) + 30, ["• 4 는 바로 다음에, 2 는 그 뒤에 쓰인다", "• 1 은 다시 쓰이지 않는다"]) + calc("1 을 내보낸다"), ac: "1 은 방금 쓰였지만 앞으로는 쓰이지 않는다. OPT 는 과거가 아니라 미래를 본다." },
    { id: "3", q: exHead("OPT: 끝까지") + table(EX, EO.rows, { upto: 6 }) + lines(tableEnd(10) + 30, ["• 지금까지 hit " + hitsUpTo(EO, 6) + "번. 남은 세 접근은?"]) + calc("OPT 의 hit 수 = ?"), qc: "남은 접근(4, 2, 4)까지 따라가면 OPT 의 hit 는 모두 몇 번일까?",
      a: exHead("OPT: 끝까지") + table(EX, EO.rows) + lines(tableEnd(10) + 30, ["• 메모리 2, 4, 5 에서 4 · 2 · 4 는 모두 hit 다"]) + calc("OPT: hit " + EO.hits), ac: "남은 세 접근이 모두 hit 라서 모두 " + EO.hits + "번이다." },
    { id: "4", q: exHead("FIFO: 4 가 들어올 때") + table(EX, EF.rows, { upto: 3, q: 4 }) + calc("내보낼 page = ?"), qc: "이번에는 FIFO 다. 다섯 번째 접근(4)에서 어느 page 를 내보낼까?",
      a: exHead("FIFO: 4 가 들어올 때") + table(EX, EF.rows, { upto: 5, hl: 5 }) + lines(tableEnd(10) + 30, ["• 1 이 가장 먼저 들어왔다. 방금 쓰였어도 나간다", "• 그래서 바로 다음 접근(1)이 miss 다 (강조한 행)"]) + calc("1 을 내보낸다"), ac: "1 이 가장 먼저 들어왔다. 네 번째 접근에서 막 쓰였지만 FIFO 는 들어온 순서만 본다. 바로 다음 접근에서 1 이 다시 miss 다." },
    { id: "5", q: exHead("FIFO: 끝까지") + table(EX, EF.rows, { upto: 4 }) + calc("FIFO 의 hit 수 = ?"), qc: "FIFO 로 끝까지 따라가면 hit 는 모두 몇 번일까?",
      a: exHead("FIFO: 끝까지") + table(EX, EF.rows) + lines(tableEnd(10) + 30, ["• OPT 는 hit " + EO.hits + "번, FIFO 는 hit " + EF.hits + "번이다"]) + calc("FIFO: hit " + EF.hits), ac: "hit 는 네 번째(1)와 여덟 번째(4)뿐이다. OPT 보다 3번 적다." },
    { id: "6", q: title("Belady: 4 frame 이면?") + refHead(60) + grid(100, 3, true) + grid(212, 4, false) + lines(356, ["• 3 frame 의 fault 는 " + B3 + "번이다", "• 4 frame 으로 늘리면 fault 는 몇 번일까?"]) + calc("4 frame 의 fault 수 = ?"), qc: "FIFO, 참조열 1 2 3 4 1 2 5 1 2 3 4 5 다. frame 을 4개로 늘리면 fault 는 몇 번일까?",
      a: sBelady(), ac: "4 frame 이면 fault " + B4 + "번이다. frame 을 늘렸는데 fault 가 늘었다. Belady's anomaly 다." }
  ];
  X.forEach(function (t) { tx.scenes.push({ id: "q" + t.id, caption: t.qc, svg: L.svg(W, H, t.q) }); tx.scenes.push({ id: "a" + t.id, caption: t.ac, svg: L.svg(W, H, t.a) }); });
  F["rpl-x"] = tx;
  P["rpl-x"] = {
    fig: "rpl-x",
    placeholder: "숫자",
    formatHint: "횟수는 숫자로 적는다.",
    steps: [
      { id: "1", answer: "page " + EO.rows[4].ev, choices: ["page 1", "page 2", "page 3"], meta: { refs: EX, i: 4 }, text: "OPT, 다섯 번째 접근(4). 메모리 1, 2, 3 중 무엇을 내보내나?",
        ok: "맞다. 3 은 다시 쓰이지 않는다.", no: "아니다. 정답은 page 3 이다. 뒤의 참조열 1 5 4 2 4 에 3 이 없다." },
      { id: "2", answer: "page " + EO.rows[6].ev, choices: ["page 1", "page 2", "page 4"], meta: { refs: EX, i: 6 }, text: "OPT, 일곱 번째 접근(5). 메모리 1, 2, 4 중 무엇을 내보내나?",
        ok: "맞다. 1 은 앞으로 쓰이지 않는다.", no: "아니다. 정답은 page 1 이다. 뒤의 참조열 4 2 4 에 1 이 없다." },
      { id: "3", answer: EO.hits, meta: { policy: "OPT" }, text: "OPT 의 hit 는 모두 몇 번인가?",
        ok: "맞다. 네 번째 · 여섯 번째와 마지막 세 접근이 hit 다.", no: "아니다. 정답은 " + EO.hits + " 이다. 마지막 세 접근(4, 2, 4)은 모두 hit 다." },
      { id: "4", answer: "page " + EF.rows[4].ev, choices: ["page 1", "page 2", "page 3"], meta: { refs: EX, i: 4 }, text: "FIFO, 다섯 번째 접근(4). 무엇을 내보내나?",
        ok: "맞다. 1 이 가장 먼저 들어왔다. 방금 쓰였어도 나간다.", no: "아니다. 정답은 page 1 이다. FIFO 는 들어온 순서만 본다. 최근에 쓰였는지는 보지 않는다." },
      { id: "5", answer: EF.hits, meta: { policy: "FIFO" }, text: "FIFO 의 hit 는 모두 몇 번인가?",
        ok: "맞다. 네 번째(1)와 여덟 번째(4)만 hit 다.", no: "아니다. 정답은 " + EF.hits + " 이다. 1 을 내보낸 직후 1 이 다시 miss 다.", hints: [[EO.hits, "OPT 의 결과다. FIFO 로 따라간다."]] },
      { id: "6", answer: B4, meta: { refs: BEL, frames: 4 }, text: "Belady 참조열을 FIFO · 4 frame 으로 돌리면 fault 는 몇 번인가?",
        ok: "맞다. 3 frame(" + B3 + "번)보다 많다. Belady's anomaly 다.", no: "아니다. 정답은 " + B4 + " 이다. 5 가 들어오면서 1 을, 이어서 2 를 내보낸 뒤 1 · 2 를 다시 쓴다.", hints: [[B3, "3 frame 의 값이다. 4 frame 은 오히려 늘어난다."], [8, "LRU 의 값이다. FIFO 로 따라간다."]] }
    ],
    summary: "OPT 는 앞으로 가장 늦게 쓰일 page 를 내보낸다(hit " + EO.hits + "번). FIFO 는 방금 쓰인 page 도 먼저 들어왔으면 내보낸다(hit " + EF.hits + "번). FIFO 는 frame 을 늘려도 fault 가 늘 수 있다(3 frame " + B3 + "번 → 4 frame " + B4 + "번)."
  };
})(typeof window !== "undefined" ? window : globalThis);
