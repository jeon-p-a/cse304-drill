/* 18-6 디스크 스케줄링 (18강 p.31~40).
 * p.32 seek · rotation 이 지배적 → arm 이동을 줄인다. p.33 요청 = 읽기/쓰기, 메모리 주소, disk 주소, 길이. disk 가 바쁘면 queue.
 * p.34 head 53, 큐 98 183 37 122 14 124 65 67 (범위 0~199)
 * p.35 FCFS 640. p.36 SSTF 236, SJF 의 한 형태, starvation.
 * p.37 SCAN: 그림은 0 쪽으로 가서 0 에서 꺾는다 → 236. 슬라이드의 208 은 14 에서 꺾는 값(LOOK)이다.
 * p.38 head 바로 앞의 요청은 곧 처리, 아니면 끝까지 갔다 돌아올 때까지 기다린다.
 * p.39 C-SCAN: 위로 끝까지 가며 처리하고, 끝에 닿으면 처리 없이 처음으로 돌아간다. 53→…183→199→0→14→37: 복귀 포함 382, 제외 183.
 * p.40 SSTF 는 흔하고 자연스럽다. 부하가 크면 SCAN · C-SCAN 이 낫다(starvation 이 적다).
 * OSTEP 37.5 (한국어판 40.5): SSTF(NBF), elevator, F-SCAN, C-SCAN(가운데 track 을 덜 편애), SPTF */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520, MAX = 199;
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }
  function title(s) { return L.text(16, 30, s, "fg-t fg-t-b", "start"); }
  function lines(y, arr, cls, gap) { return L.lines(20, y, arr, cls || "fg-t fg-t-sm", "start", gap || 22); }
  function t(x, y, s, cls, a) { return L.text(x, y, s, cls || "fg-t fg-t-sm", a || "start"); }
  var LEGEND = [["os", "head 의 시작 위치"], ["va", "요청"], ["disk", "head 가 지나간 길"], ["hl", "지금 볼 것"]];

  var HEAD = 53, Q = [98, 183, 37, 122, 14, 124, 65, 67];
  var TICKS = [0, 14, 37, 53, 65, 67, 98, 122, 124, 183, 199];
  // 경로 계산
  function total(p) { var s = 0; for (var i = 1; i < p.length; i++) s += Math.abs(p[i] - p[i - 1]); return s; }
  function diffs(p) { var d = []; for (var i = 1; i < p.length; i++) d.push(Math.abs(p[i] - p[i - 1])); return d; }
  function sstf(h, q) { var r = q.slice(), p = [h], cur = h; while (r.length) { r.sort(function (a, b) { return Math.abs(a - cur) - Math.abs(b - cur); }); cur = r.shift(); p.push(cur); } return p; }
  function down(h, q) { return q.filter(function (x) { return x < h; }).sort(function (a, b) { return b - a; }); }
  function up(h, q) { return q.filter(function (x) { return x >= h; }).sort(function (a, b) { return a - b; }); }
  var FCFS = [HEAD].concat(Q), SSTF = sstf(HEAD, Q);
  var SCAN = [HEAD].concat(down(HEAD, Q), [0], up(HEAD, Q)), LOOK = [HEAD].concat(down(HEAD, Q), up(HEAD, Q));
  var CSCAN = [HEAD].concat(up(HEAD, Q), [MAX, 0], down(HEAD, Q).reverse()), CRET = CSCAN.indexOf(MAX);   // CRET → CRET+1 이 복귀
  var CLOOK = [HEAD].concat(up(HEAD, Q), down(HEAD, Q).reverse());
  var CS_NORET = total(CSCAN) - MAX, CL_NOJUMP = total(CLOOK) - (up(HEAD, Q).slice(-1)[0] - down(HEAD, Q).slice(-1)[0]);

  // ── 축과 궤적
  function xs(c, x0, x1) { return x0 + (c * (x1 - x0)) / MAX; }
  function axis(ay, x0, x1, ticks) {
    var o = L.poly([[x0, ay], [x1, ay]], "fg-line");
    (ticks || TICKS).forEach(function (c, i) {
      var x = xs(c, x0, x1);
      o += L.poly([[x, ay - 3], [x, ay + 3]], "fg-line") + t(x, ay - (i % 2 ? 24 : 10), String(c), "fg-t fg-t-sm fg-t-mono", "middle");
    });
    return o;
  }
  // path 를 위에서 아래로(시간) 그린다. o = { x0, x1, y0, dy, ret(복귀 구간 시작 번호), upto(그릴 구간 수), turn(요청이 아닌 꺾는 점) }
  function traj(p, o) {
    var x0 = o.x0, x1 = o.x1, s = "", n = o.upto === undefined ? p.length - 1 : o.upto, yb = o.y0 + n * o.dy;
    if (o.grid !== false) Q.forEach(function (c) { s += L.poly([[xs(c, x0, x1), o.ay + 6], [xs(c, x0, x1), yb + 6]], "fg-line fg-line-faint"); });
    for (var i = 0; i < n; i++) {
      var a = [xs(p[i], x0, x1), o.y0 + i * o.dy], b = [xs(p[i + 1], x0, x1), o.y0 + (i + 1) * o.dy];
      s += L.poly([a, b], i === o.ret ? "fg-line fg-line-faint" : "fg-line fg-line-disk", i === n - 1 ? "disk" : null);
    }
    for (var j = 1; j <= n; j++) if (Q.indexOf(p[j]) >= 0) s += L.circle(xs(p[j], x0, x1), o.y0 + j * o.dy, o.r || 4, "fg-va");
    s += L.circle(xs(p[0], x0, x1), o.y0, (o.r || 4) + 1, "fg-os");
    return s;
  }
  var BIG = { x0: 30, x1: 430, ay: 74, y0: 96, dy: 26 };
  function plot(p, extra) { var o = {}; for (var k in BIG) o[k] = BIG[k]; for (var e in extra || {}) o[e] = extra[e]; return axis(BIG.ay, BIG.x0, BIG.x1) + traj(p, o); }
  function order(p, turn) { return p.map(function (c) { return turn && turn.indexOf(c) >= 0 && Q.indexOf(c) < 0 ? "(" + c + ")" : String(c); }).join(" → "); }
  function sumLine(p) { return diffs(p).join(" + ") + " = " + total(p); }

  // ① 큐 (p.32~34)
  function queue() {
    var o = title("디스크 스케줄링: 무엇을 먼저 하나 (p.32~34)");
    o += L.rect(20, 46, 80, 32, "fg-reg", 4) + t(60, 67, "App", "fg-t fg-t-sm fg-t-b", "middle");
    o += L.poly([[100, 62], [146, 62]], "fg-line", "ink");
    o += L.rect(150, 46, 150, 32, "fg-os", 4) + t(225, 67, "OS · I/O queue", "fg-t fg-t-sm fg-t-b", "middle");
    o += L.poly([[300, 62], [346, 62]], "fg-line", "ink");
    o += L.rect(350, 46, 90, 32, "fg-disk", 4) + t(395, 67, "disk", "fg-t fg-t-sm fg-t-b", "middle");
    o += lines(110, [
      "• 요청에 담긴 것: 읽기/쓰기, 메모리 주소, disk 주소(offset), 길이 (p.33)",
      "• disk 가 바쁘면 요청은 I/O queue 에서 기다린다",
      "• OS 가 queue 에서 다음 요청을 고른다. 고르는 규칙이 스케줄링이다",
      "• 목표: seek 가 지배적이므로 arm 의 이동을 줄인다 (p.32)"
    ]);
    o += t(20, 222, "예 (p.34): head 53, 범위 0~199", "fg-t fg-t-sm fg-t-b");
    o += axis(290, 30, 430);
    Q.forEach(function (c) { o += L.circle(xs(c, 30, 430), 290, 5, "fg-va"); });
    o += L.circle(xs(HEAD, 30, 430), 290, 6, "fg-os") + t(xs(HEAD, 30, 430), 312, "head", "fg-t fg-t-sm fg-t-b fg-t-os", "middle");
    o += t(20, 352, "queue (도착 순서)", "fg-t fg-t-sm fg-t-b");
    Q.forEach(function (c, i) { o += L.rect(20 + i * 52, 362, 46, 30, "fg-va", 3) + t(43 + i * 52, 382, String(c), "fg-t fg-t-sm fg-t-b", "middle"); });
    o += lines(422, ["• 같은 queue 를 규칙마다 다른 순서로 처리한다", "• 비교 기준: head 의 총 이동량(지나간 cylinder 수)"]);
    return o;
  }
  function algo(ttl, p, ls, ex) { return title(ttl) + plot(p, ex) + lines(96 + (p.length - 1) * 26 + 34, ls); }
  function fcfs() { return algo("FCFS: 온 순서대로 (p.35)", FCFS, ["순서: " + order(FCFS), "이동: " + sumLine(FCFS), "• 공평하지만 arm 이 183 ↔ 37 ↔ 122 ↔ 14 로 크게 오간다"]); }
  function sstfS() {
    return algo("SSTF: 가장 가까운 요청부터 (p.36)", SSTF, ["순서: " + order(SSTF), "이동: " + sumLine(SSTF),
      "• SJF 와 닮았다. 가까운 요청이 계속 오면 먼 요청은 starvation",
      "• 늘 최선은 아니다: 37 · 14 를 먼저 하고 올라가면 208 이다"]);
  }
  function scanS() {
    return algo("SCAN (elevator): 끝까지 갔다 돌아온다 (p.37)", SCAN, ["순서: " + order(SCAN, [0]), "이동: (53 − 0) + (183 − 0) = 53 + 183 = " + total(SCAN),
      "• 슬라이드는 208 이라 적었다. 그림처럼 0 까지 가면 236 이다",
      "• 가는 길에 새 요청이 오면 그것도 처리한다 (p.37)"]);
  }
  function lookS() {
    return algo("208 은 어디서 나왔나: LOOK", LOOK, ["순서: " + order(LOOK), "이동: (53 − 14) + (183 − 14) = 39 + 169 = " + total(LOOK),
      "• 끝(0)까지 가지 않고 마지막 요청(14)에서 꺾는 방식이 LOOK 이다",
      "• LOOK 은 슬라이드에 없는 이름이다. \"끝까지 간다\" 면 236 이다"]);
  }
  // ⑥ SCAN 의 문제 (p.38)
  var PH = 120, PA = 130, PB = 110;
  function scanProb() {
    var o = title("SCAN 의 문제: 바로 뒤의 요청 (p.38)"), x0 = 30, x1 = 430, ay = 90;
    o += axis(ay, x0, x1, [0, PB, PH, PA, 199]);
    var p = [PH, PA, MAX, PB], y0 = 120, dy = 60;
    for (var i = 0; i < 3; i++) o += L.poly([[xs(p[i], x0, x1), y0 + i * dy], [xs(p[i + 1], x0, x1), y0 + (i + 1) * dy]], "fg-line fg-line-disk", i === 2 ? "disk" : null);
    o += L.circle(xs(PH, x0, x1), y0, 6, "fg-os") + t(xs(PH, x0, x1) - 10, y0 + 4, "head (위로 가는 중)", "fg-t fg-t-sm fg-t-b fg-t-os", "end");
    o += L.circle(xs(PA, x0, x1), y0 + dy, 5, "fg-va") + t(xs(PA, x0, x1) - 10, y0 + dy + 4, "A 처리", "fg-t fg-t-sm fg-t-b", "end");
    o += L.circle(xs(PB, x0, x1), y0 + 3 * dy, 5, "fg-va fg-hlfill") + t(xs(PB, x0, x1) - 10, y0 + 3 * dy + 4, "B 처리", "fg-t fg-t-sm fg-t-b", "end");
    o += lines(340, [
      "• A(130) 는 head 바로 앞이다. 10 만 움직이면 처리된다",
      "• B(110) 는 head 바로 뒤다. 199 까지 갔다 돌아와야 한다:",
      "  (199 − 120) + (199 − 110) = 79 + 89 = 168",
      "• 기다리는 시간이 요청의 자리에 따라 크게 다르다 (p.38)",
      "• 가운데 track 은 자주, 양 끝은 드물게 지나간다 (OSTEP 37.5)"
    ]);
    return o;
  }
  function cscanS() {
    return algo("C-SCAN: 한 방향으로만 처리한다 (p.39)", CSCAN, ["순서: " + order(CSCAN, [MAX, 0]),
      "복귀를 세면 146 + 199 + 37 = " + total(CSCAN) + ", 빼면 146 + 37 = " + CS_NORET,
      "• 199 → 0 (흐린 선) 에서는 요청을 처리하지 않는다 (p.39)",
      "• 복귀 이동을 셀지는 문제가 정한다. 정하지 않으면 둘 다 적는다"], { ret: CRET });
  }
  // ⑧ 비교 · 선택 (p.40)
  var TB = [
    ["FCFS", "온 순서대로", String(total(FCFS))],
    ["SSTF", "가장 가까운 것부터", String(total(SSTF))],
    ["SCAN", "끝까지 갔다 되돌아온다", String(total(SCAN))],
    ["LOOK", "마지막 요청에서 꺾는다", String(total(LOOK))],
    ["C-SCAN", "한 방향, 끝에서 처음으로", total(CSCAN) + " (복귀 제외 " + CS_NORET + ")"],
    ["C-LOOK", "한 방향, 마지막 요청에서 점프", total(CLOOK) + " (점프 제외 " + CL_NOJUMP + ")"]
  ];
  function compare() {
    var o = title("고르기 (p.40) · 같은 queue 의 총 이동량");
    o += t(56, 62, "규칙", "fg-t fg-t-sm fg-t-b fg-t-dim", "middle") + t(212, 62, "하는 일", "fg-t fg-t-sm fg-t-b fg-t-dim", "middle") + t(376, 62, "총 이동", "fg-t fg-t-sm fg-t-b fg-t-dim", "middle");
    TB.forEach(function (r, i) {
      var y = 72 + i * 36, ext = i === 3 || i === 5;
      o += L.rect(16, y, 82, 30, ext ? "fg-reg" : "fg-os", 3) + t(57, y + 20, r[0], "fg-t fg-t-sm fg-t-b", "middle");
      o += L.rect(102, y, 206, 30, "fg-reg", 3) + t(205, y + 20, r[1], "fg-t fg-t-sm", "middle");
      o += L.rect(312, y, 132, 30, "fg-reg", 3) + t(378, y + 20, r[2], "fg-t fg-t-sm fg-t-b", "middle");
    });
    o += lines(316, [
      "• 흐린 칸(LOOK · C-LOOK)은 슬라이드에 없는 변형이다",
      "• SSTF 는 흔히 쓰이고 자연스럽다 (p.40)",
      "• disk 부하가 크면 SCAN · C-SCAN 이 낫다: starvation 이 적다 (p.40)",
      "• 실제 disk 는 회전 대기까지 따지는 SPTF 를 드라이브 안에서",
      "  한다 (OSTEP 37.5)"
    ]);
    return o;
  }
  // core: 네 규칙의 작은 궤적
  function mini(x0, y0, name, p, ret) {
    var o = L.rect(x0, y0, 208, 200, "fg-reg", 4) + t(x0 + 10, y0 + 22, name + "  " + total(p) + (ret !== undefined ? " (복귀 포함)" : ""), "fg-t fg-t-sm fg-t-b");
    var X0 = x0 + 12, X1 = x0 + 196, ay = y0 + 40;
    o += L.poly([[X0, ay], [X1, ay]], "fg-line") + t(X0, ay + 14, "0", "fg-t fg-t-sm fg-t-mono", "middle") + t(X1, ay + 14, "199", "fg-t fg-t-sm fg-t-mono", "middle");
    return o + traj(p, { x0: X0, x1: X1, ay: ay + 14, y0: ay + 24, dy: 128 / (p.length - 1), ret: ret, r: 3, grid: false });
  }
  function core() {
    var o = title("같은 queue, 다른 순서 (head 53)");
    o += mini(16, 44, "FCFS", FCFS) + mini(236, 44, "SSTF", SSTF) + mini(16, 256, "SCAN", SCAN) + mini(236, 256, "C-SCAN", CSCAN, CRET);
    o += t(20, 480, "가로 = cylinder 0~199, 세로 = 시간(아래로)", "fg-t fg-t-sm fg-t-dim");
    return o;
  }

  F["dsch-main"] = {
    title: "어느 요청부터 처리하나?",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "queue", caption: "① 요청은 I/O queue 에서 기다리고, OS 가 다음 요청을 고른다. 목표는 arm 의 이동을 줄이는 것이다 (p.32~34).", svg: L.svg(W, H, queue() + calc("head 53, queue 8개")) },
      { id: "2", label: "②", short: "FCFS", caption: "② FCFS: 온 순서대로 처리한다. 총 이동 640 (p.35).", svg: L.svg(W, H, fcfs() + calc("FCFS = " + total(FCFS))) },
      { id: "3", label: "③", short: "SSTF", caption: "③ SSTF: 지금 위치에서 가장 가까운 요청부터. 총 이동 236. 먼 요청은 starvation 할 수 있다 (p.36).", svg: L.svg(W, H, sstfS() + calc("SSTF = " + total(SSTF))) },
      { id: "4", label: "④", short: "SCAN", caption: "④ SCAN: 0 쪽으로 끝까지 갔다가 되돌아오며 처리한다. 그림대로면 총 이동 236 이다. 슬라이드의 208 은 이 경로와 맞지 않는다 (p.37).", svg: L.svg(W, H, scanS() + calc("SCAN (0 까지) = " + total(SCAN))) },
      { id: "5", label: "⑤", short: "208", caption: "⑤ 14 에서 꺾으면 39 + 169 = 208 이다. 끝까지 가지 않고 마지막 요청에서 꺾는 방식을 LOOK 이라 한다.", svg: L.svg(W, H, lookS() + calc("LOOK = " + total(LOOK))) },
      { id: "6", label: "⑥", short: "문제", caption: "⑥ SCAN 에서 head 바로 앞의 요청은 곧 처리되지만, 바로 뒤의 요청은 끝까지 갔다 돌아올 때까지 기다린다 (p.38).", svg: L.svg(W, H, scanProb() + calc("앞은 10, 뒤는 168")) },
      { id: "7", label: "⑦", short: "C-SCAN", caption: "⑦ C-SCAN: 위로 끝까지 가며 처리하고, 끝에서 처리 없이 0 으로 돌아가 다시 위로 간다. 복귀를 세면 382, 빼면 183 (p.39).", svg: L.svg(W, H, cscanS() + calc("C-SCAN = " + total(CSCAN) + " / " + CS_NORET)) },
      { id: "8", label: "⑧", short: "고르기", caption: "⑧ SSTF 는 흔하고 자연스럽다. 부하가 크면 starvation 이 적은 SCAN · C-SCAN 이 낫다 (p.40).", svg: L.svg(W, H, compare() + calc("부하가 크면 SCAN · C-SCAN")) }
    ]
  };
  F["dsch-core"] = {
    title: "head 의 궤적",
    legend: LEGEND.slice(0, 3),
    scenes: [{ id: "0", caption: "같은 queue(head 53)를 FCFS 는 640, SSTF 는 236, SCAN(0 까지)은 236, C-SCAN 은 382(복귀 포함) 만큼 움직여 처리한다 (p.35~39).", svg: L.svg(W, H, core() + calc("640 · 236 · 236 · 382")) }]
  };

  // ── 예측
  function qa(ttl, p, ls, ex) { return title(ttl) + plot(p, ex) + lines(96 + (p.length - 1) * 26 + 34, ls); }
  var X = [
    { id: "1", q: qa("FCFS 의 총 이동량", FCFS, ["순서: " + order(FCFS)]) + calc("총 이동 = ?"), qc: "FCFS 로 처리하면 head 는 모두 몇 cylinder 를 움직일까?",
      a: qa("FCFS 의 총 이동량", FCFS, ["순서: " + order(FCFS), "이동: " + sumLine(FCFS)]) + calc(String(total(FCFS))), ac: "45 + 85 + 146 + 85 + 108 + 110 + 59 + 2 = 640 이다." },
    { id: "2", q: title("SSTF 의 첫 요청") + axis(74, 30, 430) + Q.map(function (c) { return L.circle(xs(c, 30, 430), 74, 5, "fg-va"); }).join("") + L.circle(xs(HEAD, 30, 430), 74, 6, "fg-os") + lines(130, ["head 는 53 에 있다. queue: " + Q.join(" "), "", "SSTF 는 어느 요청을 가장 먼저 처리할까?"]) + calc("첫 요청 = ?"), qc: "SSTF 는 53 에서 어느 요청을 먼저 처리할까?",
      a: title("SSTF 의 첫 요청") + plot(SSTF, { upto: 1 }) + lines(160, ["53 에서 65 까지 12, 37 까지 16", "→ 더 가까운 65 를 먼저 처리한다"]) + calc("65"), ac: "65 까지 12, 37 까지 16 이므로 65 다." },
    { id: "3", q: qa("SSTF 의 총 이동량", SSTF, ["순서: " + order(SSTF)]) + calc("총 이동 = ?"), qc: "SSTF 순서로 처리하면 총 이동량은 얼마일까?",
      a: qa("SSTF 의 총 이동량", SSTF, ["순서: " + order(SSTF), "이동: " + sumLine(SSTF)]) + calc(String(total(SSTF))), ac: "12 + 2 + 30 + 23 + 84 + 24 + 2 + 59 = 236 이다." },
    { id: "4", q: qa("SCAN: 0 쪽으로, 0 까지 간다", SCAN, ["순서: " + order(SCAN, [0])]) + calc("총 이동 = ?"), qc: "SCAN 이 먼저 0 쪽으로 가서 0 에서 꺾으면 총 이동량은 얼마일까?",
      a: qa("SCAN: 0 쪽으로, 0 까지 간다", SCAN, ["순서: " + order(SCAN, [0]), "이동: 53 + 183 = " + total(SCAN), "(0 까지 53, 0 에서 183 까지 183)"]) + calc(String(total(SCAN))), ac: "0 까지 53, 다시 183 까지 183 이므로 236 이다. SSTF 와 값이 같다." },
    { id: "5", q: qa("0 까지 가지 않고 14 에서 꺾으면", LOOK, ["순서: " + order(LOOK)]) + calc("총 이동 = ?"), qc: "끝(0)까지 가지 않고 14 에서 꺾으면 총 이동량은 얼마일까?",
      a: qa("0 까지 가지 않고 14 에서 꺾으면", LOOK, ["순서: " + order(LOOK), "이동: 39 + 169 = " + total(LOOK), "슬라이드 p.37 의 값이 이것이다 (LOOK)"]) + calc(String(total(LOOK))), ac: "39 + 169 = 208 이다. 슬라이드의 SCAN 값 208 은 이 경로의 값이다." },
    { id: "6", q: qa("C-SCAN: 위로, 복귀 이동도 센다", CSCAN, ["순서: " + order(CSCAN, [MAX, 0])], { ret: CRET }) + calc("총 이동 = ?"), qc: "C-SCAN 으로 위쪽부터 처리하고, 199 → 0 복귀 이동도 세면 총 이동량은 얼마일까?",
      a: qa("C-SCAN: 위로, 복귀 이동도 센다", CSCAN, ["순서: " + order(CSCAN, [MAX, 0]), "이동: 146 + 199 + 37 = " + total(CSCAN), "복귀를 빼면 " + CS_NORET], { ret: CRET }) + calc(String(total(CSCAN))), ac: "53 → 199 가 146, 복귀 199, 0 → 37 이 37 이므로 382 다. 복귀를 빼면 183 이다." }
  ];
  var x = { title: "총 이동량을 구한다", legend: LEGEND.slice(0, 3), scenes: [] };
  X.forEach(function (s) { x.scenes.push({ id: "q" + s.id, caption: s.qc, svg: L.svg(W, H, s.q) }); x.scenes.push({ id: "a" + s.id, caption: s.ac, svg: L.svg(W, H, s.a) }); });
  F["dsch-x"] = x;
  P["dsch-x"] = {
    fig: "dsch-x",
    placeholder: "숫자",
    formatHint: "cylinder 수(또는 요청 번호)만 적는다.",
    steps: [
      { id: "1", answer: total(FCFS), text: "FCFS 의 총 이동량은?", ok: "맞다. 640 이다.", no: "아니다. 정답은 640 이다. 이웃한 두 값의 차이를 모두 더한다." },
      { id: "2", answer: SSTF[1], earlyOk: { "*": "65 는 queue 에 든 요청 번호라 축에 늘 보인다" }, text: "SSTF 가 53 에서 처음 처리하는 요청은?", ok: "맞다. 65 다(거리 12).", no: "아니다. 정답은 65 다. 65 까지 12, 37 까지 16 이다.", hints: [[37, "37 까지는 16 이다. 65 까지는 12 로 더 가깝다."]] },
      { id: "3", answer: total(SSTF), text: "SSTF 의 총 이동량은?", ok: "맞다. 236 이다.", no: "아니다. 정답은 236 이다." },
      { id: "4", answer: total(SCAN), text: "SCAN(0 쪽으로, 0 까지)의 총 이동량은?", ok: "맞다. 53 + 183 = 236 이다.", no: "아니다. 정답은 236 이다. 0 까지 53, 0 에서 183 까지 183 이다.", hints: [[total(LOOK), "그것은 14 에서 꺾을 때의 값이다. 이 문제는 0 까지 간다."], [total([HEAD].concat(up(HEAD, Q), [MAX], down(HEAD, Q))), "방향이 반대다. 0 쪽으로 먼저 간다."]] },
      { id: "5", answer: total(LOOK), text: "14 에서 꺾을 때(LOOK)의 총 이동량은?", ok: "맞다. 39 + 169 = 208 이다. 슬라이드의 208 이 이 값이다.", no: "아니다. 정답은 208 이다." },
      { id: "6", answer: total(CSCAN), text: "C-SCAN(위로, 복귀 이동 포함)의 총 이동량은?", ok: "맞다. 146 + 199 + 37 = 382 다.", no: "아니다. 정답은 382 다.", hints: [[CS_NORET, "복귀 이동(199 → 0)을 뺀 값이다. 이 문제는 복귀도 센다."]] }
    ],
    summary: "FCFS 640, SSTF 236, SCAN(0 까지) 236, LOOK 208, C-SCAN 382(복귀 제외 183). 끝까지 가는지, 처음 방향, 복귀를 세는지가 답을 바꾼다."
  };
})(typeof window !== "undefined" ? window : globalThis);
