/* 17-6 누구를 내보내나 2: LRU 와 workload (17강 p.38~45).
 * p.38 recency → LRU, frequency → LFU
 * p.39 참조열 0 1 2 0 1 3 0 3 1 2 1, frame 3개. LRU 6 hit (victim 2, 0). 상태는 LRU → MRU 순서다
 * p.40~42 workload 곡선은 OSTEP 22.6 과 같은 조건으로 직접 시뮬레이션한 값이다(100 page · 10,000번 접근,
 *   looping 은 50 page). 생성기는 mulberry32(seed 1), Random 정책은 seed 7. tools/verify/l17.mjs 가 다시 계산해 대조한다
 * p.44 counter: 참조 때 clock 을 counter 에 복사, 교체 때 가장 작은 counter 를 찾는다(검색이 필요하다)
 * p.45 stack: 참조열 4 7 0 7 1 0 1 2 1 2 7 1 2. a 시점 2 1 0 7 4, b 시점 7 2 1 0 4 (위 → 아래)
 * 예측: 참조열 1 2 3 1 4 1 5 4 2 4 의 LRU 는 victim 2, 3 이고 4 hit */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }
  function title(s) { return L.text(16, 30, s, "fg-t fg-t-b", "start"); }
  function lines(y, arr, cls, gap) { return L.lines(20, y, arr, cls || "fg-t fg-t-sm", "start", gap || 26); }
  var LEGEND = [["pa", "hit · 메모리에 있다"], ["exc", "miss · 내보낸다"], ["hl", "지금 보는 곳 · 바뀐 값"], ["va", "LRU 곡선"]];

  function sim(refs, n) {
    var mem = [], rows = [], hits = 0;
    refs.forEach(function (p) {
      var hit = mem.indexOf(p) >= 0, ev = null;
      if (hit) { hits++; mem.splice(mem.indexOf(p), 1); mem.push(p); }
      else { if (mem.length >= n) ev = mem.shift(); mem.push(p); }
      rows.push({ p: p, hit: hit, ev: ev, state: mem.slice() });
    });
    return { hits: hits, misses: refs.length - hits, rows: rows };
  }
  var REF = [0, 1, 2, 0, 1, 3, 0, 3, 1, 2, 1], LRU = sim(REF, 3);
  var SREF = [4, 7, 0, 7, 1, 0, 1, 2, 1, 2, 7, 1, 2];
  function stackAt(k) { var st = []; SREF.slice(0, k + 1).forEach(function (p) { st = st.filter(function (x) { return x !== p; }); st.unshift(p); }); return st; }
  // workload 곡선: 가로 WS(cache 크기), 값은 hit rate(%)
  var WS = [1, 5, 10, 15, 20, 25, 30, 35, 40, 45, 49, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100];
  var WL = {"8020":{"OPT":[3.3,40.2,60.1,72.2,80,84.6,87.3,89.4,91,92.2,93.1,93.4,94.3,95.1,95.9,96.5,97.1,97.6,98.1,98.5,98.8,99],"LRU":[3.3,16,31.2,45.4,57.6,68.2,75.8,80.7,83.7,85.6,86.7,86.9,88.2,89.4,90.6,91.8,93,94.2,95.3,96.7,98,99],"FIFO":[3.3,15.9,30.4,42.4,51.9,59.7,66.1,70.9,74.5,77.7,80.2,80.7,83.2,85.4,87.2,89.4,91.3,93,94.6,96.1,97.5,99],"RAND":[3.3,16,30.5,41.8,52.2,59.9,65.9,70.8,74.7,77.6,80.1,80.5,83.4,84.8,87.9,89.2,91.3,93.1,94.5,96.5,97.5,99]},"noloc":{"OPT":[1.1,22.5,35.3,44.5,52,58.2,63.5,68.1,72.3,75.8,78.4,79,82,84.7,87.2,89.5,91.6,93.5,95.2,96.7,98,99],"LRU":[1.1,5.2,10.4,15.3,20.5,25.2,30.2,35.2,40.5,45.6,49.8,50.8,56.2,61.3,66.1,70.7,75.1,79.9,84.7,89.5,94.1,99],"FIFO":[1.1,5.2,10.5,15.1,20.4,25.2,30.1,35.1,40.4,46,49.6,50.9,55.9,60.9,65.7,70.5,75.2,80.1,84.6,89.5,94.4,99],"RAND":[1.1,5.1,10.2,14.5,20.7,24.8,31.2,35.6,40.3,45.4,49,50.2,54.7,60.2,65,70.8,75,79.3,84.2,89.6,94.3,99]},"loop":{"OPT":[0,8.2,18.3,28.5,38.6,48.8,58.9,69.1,79.2,89.4,97.5,99.5,99.5,99.5,99.5,99.5,99.5,99.5,99.5,99.5,99.5,99.5],"LRU":[0,0,0,0,0,0,0,0,0,0,0,99.5,99.5,99.5,99.5,99.5,99.5,99.5,99.5,99.5,99.5,99.5],"FIFO":[0,0,0,0,0,0,0,0,0,0,0,99.5,99.5,99.5,99.5,99.5,99.5,99.5,99.5,99.5,99.5,99.5],"RAND":[0,0,0.5,3.8,10.3,19.7,31.5,45.9,61.8,80.4,95.7,99.5,99.5,99.5,99.5,99.5,99.5,99.5,99.5,99.5,99.5,99.5]}};

  // ── 세로 표 (p.39 형식, 상태는 LRU → MRU)
  var CX = [20, 90, 180, 250, 440];
  function table(refs, rows, o) {
    o = o || {};
    var y0 = 56, rh = 28, out = "";
    ["Access", "Hit/Miss", "Evict", "Cache State (LRU → MRU)"].forEach(function (h, k) { out += L.rect(CX[k], y0, CX[k + 1] - CX[k], 26, "fg-reg", 0) + L.text((CX[k] + CX[k + 1]) / 2, y0 + 18, h, "fg-t fg-t-sm fg-t-b", "middle"); });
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

  // ── workload 그래프
  var SER = [["OPT", "fg-line fg-line-exc"], ["LRU", "fg-line fg-line-va"], ["FIFO", "fg-line fg-line-disk"], ["RAND", "fg-line fg-line-pa"]];
  function cx(s) { return 60 + s * 3.6; }
  function cy(v) { return 330 - v * 2.4; }
  function chart(kind, hide) {
    var o = "";
    SER.forEach(function (s, k) { var x = 70 + k * 90; o += L.poly([[x, 56], [x + 22, 56]], s[1]) + L.text(x + 28, 61, s[0], "fg-t fg-t-sm fg-t-b", "start"); });
    o += L.poly([[60, 330], [60, 80]], "fg-line", "ink") + L.poly([[60, 330], [432, 330]], "fg-line", "ink");
    [20, 40, 60, 80, 100].forEach(function (v) { o += L.poly([[56, cy(v)], [60, cy(v)]], "fg-line") + L.text(52, cy(v) + 4, v + "%", "fg-t fg-t-sm fg-t-dim", "end"); });
    [20, 40, 60, 80, 100].forEach(function (s) { o += L.poly([[cx(s), 330], [cx(s), 334]], "fg-line") + L.text(cx(s), 348, String(s), "fg-t fg-t-sm fg-t-dim", "middle"); });
    o += L.text(68, 84, "hit rate", "fg-t fg-t-sm fg-t-b", "start") + L.text(240, 370, "cache 크기 (frame 수)", "fg-t fg-t-sm fg-t-b", "middle");
    SER.slice().reverse().forEach(function (s) { if (hide && hide.indexOf(s[0]) >= 0) return; o += L.poly(WS.map(function (n, i) { return [cx(n), cy(WL[kind][s[0]][i])]; }), s[1]); });
    return o;
  }

  // ── 본문 장면
  function sHistory() {
    var o = title("과거로 미래를 예측한다 (p.38)");
    var card = function (y, head, mean, algo, cls) {
      return L.rect(20, y, 420, 118, cls, 6) + L.text(36, y + 26, head, "fg-t fg-t-b", "start") + L.lines(36, y + 52, mean, "fg-t fg-t-sm", "start", 20) + L.text(424, y + 26, algo, "fg-t fg-t-sm fg-t-b", "end");
    };
    o += card(60, "Recency (최근성)", ["최근에 쓰인 page 일수록 곧 다시 쓰일 가능성이 크다", "→ 가장 오래전에 쓰인 page 를 내보낸다"], "LRU (Least-Recently Used)", "fg-va");
    o += card(196, "Frequency (빈도)", ["여러 번 쓰인 page 는 쓸모가 있다. 내보내지 않는다", "→ 가장 적게 쓰인 page 를 내보낸다"], "LFU (Least-Frequently Used)", "fg-pa");
    o += lines(360, [
      "• OPT 는 미래를 봐야 해서 쓰지 못한다. 대신 과거를 본다",
      "• 근거는 locality 다. 최근에 · 자주 쓰인 page 는 곧 또 쓰인다",
      "• 반대 정책(MRU, MFU)도 있지만 대부분 잘 맞지 않는다 (OSTEP)"
    ]);
    return o + calc("Learn on the past and use history to predict future");
  }
  var BS = 36, BX0 = 30;
  function sLruIdea() {
    var o = title("LRU: 가장 오래전에 쓰인 page 를 내보낸다 (p.39)");
    var cur = 5, last = { 0: 3, 1: 4, 2: 2 };
    o += L.text(BX0, 62, "참조열 (지금은 여섯 번째 접근, page 3)", "fg-t fg-t-sm fg-t-dim", "start");
    REF.forEach(function (p, i) { o += L.rect(BX0 + i * BS, 72, 32, 30, i > cur ? "fg-cell fg-off" : "fg-cell", 4) + L.text(BX0 + i * BS + 16, 92, String(p), "fg-t fg-t-mono", "middle"); });
    o += L.rect(BX0 + cur * BS - 3, 69, 38, 36, "fg-hl", 6);
    [1, 0, 2].forEach(function (q, k) {
      var y = 132 + k * 34, x1 = BX0 + cur * BS + 16, x2 = BX0 + last[q] * BS + 16, old = q === 2;
      o += L.poly([[x1, y], [x2, y]], "fg-line " + (old ? "fg-line-exc" : "fg-line-va"), old ? "exc" : "va");
      o += L.text(x2 - 22, y + 5, "page " + q, "fg-t fg-t-sm fg-t-b" + (old ? " fg-t-exc" : ""), "end");
      o += L.text(x1 + 12, y + 5, (cur - last[q]) + "칸 전", "fg-t fg-t-sm" + (old ? " fg-t-b fg-t-exc" : ""), "start");
    });
    o += L.text(20, 252, "메모리 {0, 1, 2} 중 page 2 가 가장 오래전에 쓰였다 → 2 를 내보낸다", "fg-t fg-t-sm fg-t-b", "start");
    o += lines(296, [
      "• LRU(Least-Recently-Used): 과거를 거꾸로 보고, 마지막",
      "  사용이 가장 오래된 page 를 내보낸다 (p.39)",
      "• OPT 는 앞을 보고(가장 늦게 쓰일 page), LRU 는 뒤를 본다",
      "• 이 참조열에서는 OPT 와 같은 victim 을 고른다"
    ]);
    return o + calc("미래 대신 과거를 본다");
  }
  function sLru() {
    var o = title("LRU 를 따라간다 (p.39)") + table(REF, LRU.rows, { hl: 9 });
    o += lines(tableEnd(11) + 26, [
      "• 상태는 왼쪽이 가장 오래전(LRU), 오른쪽이 가장 최근(MRU)이다.",
      "  hit 하면 그 page 를 오른쪽 끝으로 옮긴다",
      "• 교체할 때는 왼쪽 끝을 내보낸다. victim 은 2, 0 이다",
      "• hit " + LRU.hits + "번으로 OPT 와 같다. FIFO 는 4번이었다"
    ], null, 22);
    return o + calc("hit rate = " + LRU.hits + " / 11 = 54.5%");
  }
  function sNoLoc() {
    var o = title("workload 1: locality 가 없다 (p.40)") + chart("noloc");
    o += lines(396, [
      "• 100개의 page 중 아무거나 무작위로 참조한다 (10,000번)",
      "• LRU · FIFO · RAND 가 거의 겹친다. 과거가 미래를 알려 주지 않는다",
      "• cache 가 workload 전체를 담을 만큼 크면 어느 정책이든 같다"
    ]);
    return o + calc("locality 가 없으면 정책이 상관없다");
  }
  function s8020() {
    var o = title("workload 2: 80-20 (p.41)") + chart("8020");
    o += lines(396, [
      "• 참조의 80% 가 20% 의 page(hot page)에 몰린다",
      "• LRU 가 FIFO · RAND 보다 높다. 최근에 쓰인 hot page 를",
      "  붙잡아 두기 때문이다. OPT 보다는 낮다"
    ]);
    return o + calc("LRU is more likely to hold onto the hot pages");
  }
  function sLoop() {
    var o = title("workload 3: looping sequential (p.42)") + chart("loop");
    o += L.poly([[cx(50), 90], [cx(50), 330]], "fg-line fg-line-faint") + L.text(cx(50) + 6, 300, "50", "fg-t fg-t-sm fg-t-b", "start");
    o += lines(396, [
      "• page 0 ~ 49 를 차례로 계속 반복한다 (10,000번)",
      "• cache 가 49 이하면 LRU · FIFO 는 hit 가 0 이다. 가장 오래된",
      "  page 가 가장 먼저 다시 쓰일 page 라서 늘 그것을 내보낸다",
      "• cache 가 50 이상이면 compulsory miss 50번 빼고 모두 hit 다"
    ]);
    return o + calc("LRU · FIFO 의 최악: hit 0%");
  }
  function sCounter() {
    var o = title("구현 1: counter (p.43~44)");
    o += L.text(20, 62, "p.39 의 여섯 번째 접근(시각 6, page 3) 직전", "fg-t fg-t-sm fg-t-dim", "start");
    o += L.rect(60, 74, 120, 28, "fg-reg", 0) + L.text(120, 93, "page", "fg-t fg-t-sm fg-t-b", "middle") + L.rect(180, 74, 140, 28, "fg-reg", 0) + L.text(250, 93, "counter", "fg-t fg-t-sm fg-t-b", "middle");
    [[0, 4], [1, 5], [2, 3]].forEach(function (r, k) {
      var y = 102 + k * 30, low = r[0] === 2;
      o += L.rect(60, y, 120, 30, "fg-cell", 0) + L.rect(180, y, 140, 30, low ? "fg-exc" : "fg-cell", 0);
      o += L.text(120, y + 20, String(r[0]), "fg-t fg-t-mono", "middle") + L.text(250, y + 20, String(r[1]), "fg-t fg-t-mono fg-t-b", "middle");
    });
    o += L.text(330, 168, "← 가장 작다 → victim", "fg-t fg-t-sm fg-t-b fg-t-exc", "start");
    o += L.text(20, 226, "clock 은 참조할 때마다 1씩 는다. 지금은 6 이다", "fg-t fg-t-sm fg-t-b", "start");
    o += lines(268, [
      "• LRU 를 하려면 참조할 때마다 기록(accounting)이 필요하다.",
      "  그래서 하드웨어의 도움을 조금 받는다 (p.43)",
      "• page 마다 counter 를 둔다. 참조할 때 clock 값을 그 page 의",
      "  counter 에 복사한다 (p.44)",
      "• 교체할 때 counter 가 가장 작은 page 를 찾는다",
      "• 단점: 교체할 때마다 표 전체를 검색해야 한다"
    ]);
    return o + calc("참조는 싸다, 교체 때 검색이 든다");
  }
  function stack(x, y, st, label) {
    var o = "";
    st.forEach(function (p, k) { o += L.rect(x, y + k * 30, 50, 30, k === 0 ? "fg-hlfill" : "fg-va", 0) + L.text(x + 25, y + k * 30 + 20, String(p), "fg-t fg-t-mono", "middle"); });
    return o + L.text(x + 25, y + st.length * 30 + 20, label, "fg-t fg-t-sm fg-t-b", "middle");
  }
  function refStr(y, marks) {
    var o = L.text(20, y + 15, "참조열", "fg-t fg-t-sm fg-t-b", "start");
    SREF.forEach(function (p, i) { o += L.text(80 + i * 27, y + 15, String(p), "fg-t fg-t-mono", "middle"); });
    (marks || []).forEach(function (m) { var x = 80 + m[0] * 27 + 13; o += L.poly([[x, y + 44], [x, y + 24]], "fg-line", "ink") + L.text(x, y + 60, m[1], "fg-t fg-t-sm fg-t-b", "middle"); });
    return o;
  }
  function sStack() {
    var o = title("구현 2: stack (p.45)") + refStr(52, [[9, "a"], [10, "b"]]);
    o += stack(90, 130, stackAt(9), "a 시점") + stack(250, 130, stackAt(10), "b 시점 (7 참조 뒤)");
    o += L.text(160, 145, "← 맨 위 (MRU)", "fg-t fg-t-sm", "start") + L.text(160, 265, "← 맨 아래 (LRU)", "fg-t fg-t-sm", "start");
    o += lines(330, [
      "• page 번호를 linked list 형태의 stack 에 둔다. 참조된 page 를",
      "  맨 위로 옮긴다 (p.45)",
      "• 옮길 때 pointer 를 여러 개 고쳐야 한다. 갱신 한 번이",
      "  counter 보다 비싸다",
      "• 대신 교체할 때 검색이 없다. 맨 아래가 LRU 다"
    ]);
    return o + calc("참조는 비싸다, 교체는 맨 아래를 꺼낸다");
  }

  F["lru-main"] = {
    title: "과거를 보는 LRU 와 세 workload",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "recency · frequency", caption: "① 과거로 미래를 예측한다. 최근성(recency)을 보면 LRU, 빈도(frequency)를 보면 LFU 다 (p.38).", svg: L.svg(W, H, sHistory()) },
      { id: "2", label: "②", short: "LRU 의 원리", caption: "② LRU 는 마지막으로 쓰인 지 가장 오래된 page 를 내보낸다. OPT 가 앞을 본다면 LRU 는 뒤를 본다 (p.39).", svg: L.svg(W, H, sLruIdea()) },
      { id: "3", label: "③", short: "LRU 표", caption: "③ LRU 는 hit " + LRU.hits + "번으로 OPT 와 같다. 상태는 왼쪽이 LRU, 오른쪽이 MRU 다 (p.39).", svg: L.svg(W, H, sLru()) },
      { id: "4", label: "④", short: "no-locality", caption: "④ locality 가 없으면 LRU · FIFO · RAND 가 같다. hit rate 는 cache 크기에 비례한다 (p.40). 곡선은 직접 시뮬레이션한 값이다.", svg: L.svg(W, H, sNoLoc()) },
      { id: "5", label: "⑤", short: "80-20", caption: "⑤ hot page 가 있으면 LRU 가 FIFO · RAND 보다 낫다 (p.41).", svg: L.svg(W, H, s8020()) },
      { id: "6", label: "⑥", short: "looping", caption: "⑥ 50 page 를 반복하면 cache 가 49 이하일 때 LRU · FIFO 는 hit 가 0 이다. RAND 가 오히려 낫다 (p.42).", svg: L.svg(W, H, sLoop()) },
      { id: "7", label: "⑦", short: "counter", caption: "⑦ counter 구현: 참조 때 clock 을 복사하고, 교체 때 가장 작은 counter 를 찾는다. 검색이 단점이다 (p.43~44).", svg: L.svg(W, H, sCounter()) },
      { id: "8", label: "⑧", short: "stack", caption: "⑧ stack 구현: 참조된 page 를 맨 위로 옮긴다. 갱신은 비싸지만 교체 때 검색이 없다 (p.45).", svg: L.svg(W, H, sStack()) }
    ]
  };
  F["lru-core"] = {
    title: "80-20 workload 에서 LRU 는 hot page 를 붙잡는다",
    legend: LEGEND.slice(3),
    scenes: [{ id: "0", caption: "80-20 workload 에서 LRU 는 FIFO · RAND 보다 hit rate 가 높고 OPT 보다는 낮다 (p.41).", svg: L.svg(W, H, title("과거를 보면 hot page 를 지킨다 (p.41)") + chart("8020") + lines(396, ["• LRU: 가장 오래전에 쓰인 page 를 내보낸다", "• locality 가 있으면 FIFO · RAND 보다 낫다", "• looping 처럼 최악의 workload 도 있다 (p.42)"]) + calc("OPT > LRU > FIFO ≈ RAND")) }]
  };

  // ── 예측
  var EX = [1, 2, 3, 1, 4, 1, 5, 4, 2, 4], EL = sim(EX, 3);
  function exHead(s) { return title(s) + L.text(16, 48, "참조열 1 2 3 1 4 1 5 4 2 4, frame 3개", "fg-t fg-t-sm fg-t-dim", "start"); }
  var tx = { title: "LRU 를 직접 따라간다", legend: LEGEND, scenes: [] };
  var cnt = [[0, 7], [3, 8], [1, 9]];
  function counterQ(show) {
    var o = title("counter 로 victim 찾기 (p.44)") + L.text(20, 62, "p.39 의 열 번째 접근(시각 10, page 2) 직전", "fg-t fg-t-sm fg-t-dim", "start");
    o += L.rect(60, 74, 120, 28, "fg-reg", 0) + L.text(120, 93, "page", "fg-t fg-t-sm fg-t-b", "middle") + L.rect(180, 74, 140, 28, "fg-reg", 0) + L.text(250, 93, "counter", "fg-t fg-t-sm fg-t-b", "middle");
    cnt.forEach(function (r, k) {
      var y = 102 + k * 30, low = show && r[0] === 0;
      o += L.rect(60, y, 120, 30, "fg-cell", 0) + L.rect(180, y, 140, 30, low ? "fg-exc" : "fg-cell", 0);
      o += L.text(120, y + 20, String(r[0]), "fg-t fg-t-mono", "middle") + L.text(250, y + 20, String(r[1]), "fg-t fg-t-mono fg-t-b", "middle");
    });
    if (show) o += L.text(330, 128, "← 가장 작다", "fg-t fg-t-sm fg-t-b fg-t-exc", "start");
    return o;
  }
  var X = [
    { id: "1", q: exHead("LRU: 4 가 들어올 때") + table(EX, EL.rows, { upto: 3, q: 4 }) + calc("내보낼 page = ?"), qc: "LRU 다. 다섯 번째 접근(4)에서 무엇을 내보낼까? 상태는 왼쪽이 가장 오래전에 쓰인 page 다.",
      a: exHead("LRU: 4 가 들어올 때") + table(EX, EL.rows, { upto: 4, hl: 4 }) + lines(tableEnd(10) + 30, ["• 1 은 방금(네 번째) 쓰였다. 3 은 세 번째, 2 는 두 번째", "• 2 가 가장 오래전에 쓰였다"]) + calc("2 를 내보낸다"), ac: "1 은 네 번째 접근에서 다시 쓰여 MRU 가 되었다. 가장 오래된 것은 2 다. FIFO 는 여기서 1 을 내보냈다." },
    { id: "2", q: exHead("LRU: 5 가 들어올 때") + table(EX, EL.rows, { upto: 5, q: 6 }) + calc("내보낼 page = ?"), qc: "일곱 번째 접근(5)에서 LRU 는 무엇을 내보낼까?",
      a: exHead("LRU: 5 가 들어올 때") + table(EX, EL.rows, { upto: 6, hl: 6 }) + lines(tableEnd(10) + 30, ["• 3 은 세 번째 접근 뒤로 쓰이지 않았다", "• OPT 는 여기서 1 을 내보냈다. 1 은 다시 쓰이지 않기 때문이다"]) + calc("3 을 내보낸다"), ac: "3 이 가장 오래전에 쓰였다. 미래를 보는 OPT 는 1 을 내보냈다. 과거와 미래가 다르게 고른 자리다." },
    { id: "3", q: exHead("LRU: 끝까지") + table(EX, EL.rows, { upto: 6 }) + calc("LRU 의 hit 수 = ?"), qc: "LRU 로 끝까지 따라가면 hit 는 모두 몇 번일까?",
      a: exHead("LRU: 끝까지") + table(EX, EL.rows) + lines(tableEnd(10) + 30, ["• 2 가 들어올 때 1 을 내보낸다. 마지막 4 는 hit 다", "• OPT 5 · LRU " + EL.hits + " · FIFO 2"]) + calc("LRU: hit " + EL.hits), ac: "hit 는 네 번째 · 여섯 번째 · 여덟 번째 · 마지막의 " + EL.hits + "번이다." },
    { id: "4", q: counterQ(false) + lines(240, ["• 교체할 때 counter 가 가장 작은 page 를 찾는다"]) + calc("victim = ?"), qc: "counter 가 0 → 7, 3 → 8, 1 → 9 다. LRU 의 victim 은 어느 page 일까?",
      a: counterQ(true) + lines(240, ["• 0 은 시각 7 에 마지막으로 쓰였다. 가장 오래됐다", "• p.39 의 표에서도 이 자리의 victim 은 0 이다"]) + calc("0 을 내보낸다"), ac: "counter 가 가장 작은 0 이 victim 이다. p.39 의 표와 같다." },
    { id: "5", q: title("stack 을 갱신한다 (p.45)") + refStr(52, [[10, "b"]]) + stack(90, 130, stackAt(10), "b 시점") + stack(250, 130, ["?", "?", "?", "?", "?"], "다음 1 을 참조한 뒤") + calc("stack (위 → 아래) = ?"), qc: "b 시점의 stack 은 위부터 7 2 1 0 4 다. 다음에 1 을 참조하면 stack 은 어떻게 될까?",
      a: title("stack 을 갱신한다 (p.45)") + refStr(52, [[10, "b"], [11, "다음"]]) + stack(90, 130, stackAt(10), "b 시점") + stack(250, 130, stackAt(11), "다음 1 을 참조한 뒤") + lines(330, ["• 1 을 꺼내 맨 위로 옮긴다. 나머지 순서는 그대로다", "• 맨 아래 4 가 LRU 다. 교체할 때 검색이 필요 없다"]) + calc(stackAt(11).join(" ")), ac: "1 을 빼서 맨 위에 둔다. 7 · 2 는 한 칸씩 내려가고 0 · 4 는 그대로다." },
    { id: "6", q: title("looping: 50 page, frame 49개 (p.42)") + chart("loop", ["LRU", "FIFO"]) + lines(396, ["• page 0 ~ 49 를 차례로 반복한다", "• LRU 와 FIFO 의 곡선은 가렸다"]) + calc("LRU 의 hit rate = ?"), qc: "50개 page 를 차례로 반복한다. frame 이 49개면 LRU 의 hit rate 는?",
      a: sLoop(), ac: "0% 다. 다음에 쓸 page 가 늘 가장 오래전에 쓰인 page 라서 LRU 는 바로 그것을 내보낸다." }
  ];
  X.forEach(function (t) { tx.scenes.push({ id: "q" + t.id, caption: t.qc, svg: L.svg(W, H, t.q) }); tx.scenes.push({ id: "a" + t.id, caption: t.ac, svg: L.svg(W, H, t.a) }); });
  F["lru-x"] = tx;
  var loop49 = WL.loop.LRU[WS.indexOf(49)];
  P["lru-x"] = {
    fig: "lru-x",
    placeholder: "숫자",
    formatHint: "횟수는 숫자로 적는다.",
    steps: [
      { id: "1", answer: "page " + EL.rows[4].ev, choices: ["page 1", "page 2", "page 3"], meta: { refs: EX, i: 4 }, text: "LRU, 다섯 번째 접근(4). 메모리 1, 2, 3 중 무엇을 내보내나?",
        ok: "맞다. 1 은 방금 쓰였고 2 가 가장 오래됐다.", no: "아니다. 정답은 page 2 다. 1 은 네 번째 접근에서 다시 쓰였다." },
      { id: "2", answer: "page " + EL.rows[6].ev, choices: ["page 1", "page 3", "page 4"], meta: { refs: EX, i: 6 }, text: "LRU, 일곱 번째 접근(5). 무엇을 내보내나?",
        ok: "맞다. 3 이 가장 오래전에 쓰였다.", no: "아니다. 정답은 page 3 이다. 1 은 여섯 번째, 4 는 다섯 번째에 쓰였다." },
      { id: "3", answer: EL.hits, meta: { policy: "LRU" }, text: "LRU 의 hit 는 모두 몇 번인가?",
        ok: "맞다. OPT(5)와 FIFO(2) 사이다.", no: "아니다. 정답은 " + EL.hits + " 이다. 2 가 들어올 때 1 을 내보내고 마지막 4 는 hit 다.", hints: [[5, "OPT 의 결과다."], [2, "FIFO 의 결과다."]] },
      { id: "4", answer: "page 0", choices: ["page 0", "page 1", "page 3"], meta: { counters: cnt }, text: "counter 0 → 7, 3 → 8, 1 → 9 일 때 victim 은?",
        ok: "맞다. counter 가 가장 작다.", no: "아니다. 정답은 page 0 이다. counter 가 작을수록 오래전에 쓰였다." },
      { id: "5", answer: stackAt(11).join(" "), choices: [stackAt(11).join(" "), "7 2 1 0 4", "1 2 7 0 4"], meta: { stack: stackAt(11) }, text: "stack 7 2 1 0 4 에서 1 을 참조한 뒤의 stack(위 → 아래)은?",
        ok: "맞다. 1 만 맨 위로 옮긴다.", no: "아니다. 정답은 " + stackAt(11).join(" ") + " 다. 참조된 1 을 맨 위로 옮기고 나머지 순서는 그대로 둔다." },
      { id: "6", answer: "0%", choices: ["0%", "약 50%", "약 98%"], meta: { sim: loop49 }, text: "50 page 를 차례로 반복, frame 49개. LRU 의 hit rate 는?",
        ok: "맞다. frame 이 49개면 늘 바로 다음에 쓸 page 를 내보낸다.", no: "아니다. 정답은 0% 다. 다음에 쓸 page 가 언제나 가장 오래전에 쓰인 page 다." }
    ],
    summary: "LRU 는 가장 오래전에 쓰인 page 를 내보낸다(이 참조열에서 hit " + EL.hits + "번). 구현은 counter(교체 때 검색)나 stack(참조 때 pointer 갱신)으로 한다. locality 가 있으면 FIFO · RAND 보다 낫지만, looping 에서 cache 가 조금만 모자라도 hit 가 0 이다."
  };
})(typeof window !== "undefined" ? window : globalThis);
