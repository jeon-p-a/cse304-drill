/* 17-4 교체는 언제 일어나나: working set, thrashing, watermark (17강 p.27~28, p.54).
 * p.27 working set < 메모리 → compulsory miss 뒤 좋은 성능, working set > 메모리 → thrashing
 * p.54 working set 의 합이 물리 메모리를 넘으면(oversubscribed) 일부 프로세스를 돌리지 않는다
 *      (OSTEP 22.11 의 admission control, Linux 의 OOM killer)
 * p.28 빈 frame 이 LW 보다 적어지면 swap daemon 이 깨어나 HW 가 될 때까지 page 를 내보낸다
 * 본문 예: A 40 + B 35 + C 30 = 105 > 100 frame. LW 10 · HW 25 에서 빈 frame 8 → 17개를 내보낸다
 * 예측 예: A 20 + B 18 + C 30 = 68 > 64 frame. C 를 멈추면 38. LW 6 · HW 16 에서 빈 frame 7 → 잔다, 4 → 12개 */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }
  function title(s) { return L.text(16, 30, s, "fg-t fg-t-b", "start"); }
  function lines(y, arr, cls) { return L.lines(20, y, arr, cls || "fg-t fg-t-sm", "start", 26); }
  var LEGEND = [["pa", "메모리에 있는 page · hit"], ["exc", "miss · 넘친 page"], ["os", "OS (swap daemon, watermark)"], ["free", "빈 frame"]];

  // 참조열 한 줄. marks: "H" | "M" 배열(없으면 생략)
  var BX = 28, BS = 34;
  function refRow(y, refs, marks) {
    var o = L.text(BX, y - 10, "참조열 (시간 →)", "fg-t fg-t-sm fg-t-dim", "start");
    refs.forEach(function (r, i) {
      var x = BX + i * BS;
      o += L.rect(x, y, 30, 30, "fg-cell", 4) + L.text(x + 15, y + 20, String(r), "fg-t fg-t-mono", "middle");
      if (marks) o += L.text(x + 15, y + 52, marks[i] === "H" ? "hit" : "miss", "fg-t fg-t-sm fg-t-b " + (marks[i] === "H" ? "fg-t-pa" : "fg-t-exc"), "middle");
    });
    return o;
  }
  function frames(y, cells, label) {
    var o = L.text(BX, y - 10, label, "fg-t fg-t-sm fg-t-dim", "start");
    cells.forEach(function (c, i) {
      var x = BX + i * 64;
      o += L.rect(x, y, 56, 40, c == null ? "fg-free" : "fg-pa", 4) + L.text(x + 28, y + 26, c == null ? "빈" : "page " + c, "fg-t fg-t-sm", "middle");
    });
    return o;
  }

  // 메모리 막대. segs: [[이름, page 수, 멈춤?]], total: frame 수
  function memBar(y, total, segs, opt) {
    opt = opt || {};
    var s = 400 / total, acc = 0, o = L.rect(20, y, 400, 50, "fg-free", 4), off = [];
    segs.forEach(function (sg) {
      if (sg[2]) { off.push(sg); return; }
      var x = 20 + acc * s, w = sg[1] * s;
      if (x + w <= 420.01) o += L.rect(x, y, w, 50, "fg-pa", 3);
      else { o += L.rect(x, y, 420 - x, 50, "fg-pa", 3) + L.rect(420, y, x + w - 420, 50, "fg-exc", 3); }
      o += L.text(x + w / 2 - (x + w > 420.01 ? (x + w - 420) / 2 : 0), y + 30, sg[0] + " " + sg[1], "fg-t fg-t-sm fg-t-b", "middle");
      acc += sg[1];
    });
    o += L.poly([[420, y - 8], [420, y + 58]], "fg-line") + L.text(420, y - 14, "메모리 " + total + " frame", "fg-t fg-t-sm fg-t-b", "end");
    if (acc > total && !opt.noOver) o += L.text(440, y + 76, "넘친 " + (acc - total) + " page", "fg-t fg-t-sm fg-t-b fg-t-exc", "end");
    var ox = 20;
    off.forEach(function (sg) {
      var w = sg[1] * s;
      o += L.rect(ox, y + 96, w, 40, "fg-pa fg-off", 3) + L.text(ox + w / 2, y + 121, sg[0] + " " + sg[1] + " · 멈춤", "fg-t fg-t-sm", "middle");
      ox += w + 10;
    });
    return o;
  }

  // 빈 frame 수위 막대. max: 눈금 끝, lw/hw: watermark
  function gauge(y, max, free, lw, hw, label, freeTxt) {
    var s = 380 / max, X = function (n) { return 40 + n * s; };
    var o = L.text(40, y - 32, label, "fg-t fg-t-sm fg-t-b", "start");
    o += L.rect(40, y, 380, 36, "fg-cell", 4);
    if (free > 0) o += L.rect(40, y, free * s, 36, "fg-pa-free", 4);
    o += L.poly([[X(lw), y - 6], [X(lw), y + 42]], "fg-line fg-line-os") + L.text(X(lw), y - 12, "LW " + lw, "fg-t fg-t-sm fg-t-b fg-t-os", "middle");
    o += L.poly([[X(hw), y - 6], [X(hw), y + 42]], "fg-line fg-line-os") + L.text(X(hw), y - 12, "HW " + hw, "fg-t fg-t-sm fg-t-b fg-t-os", "middle");
    o += L.text(X(free), y + 56, freeTxt == null ? "빈 frame " + free : freeTxt, "fg-t fg-t-sm fg-t-b", "middle");
    return o;
  }
  function gx(max, n) { return 40 + n * (380 / max); }
  function daemon(y, arr) {
    return L.rect(40, y, 380, 56, "fg-os", 6) + L.text(56, y + 23, "swap daemon", "fg-t fg-t-sm fg-t-b fg-t-os", "start") + L.lines(56, y + 44, arr, "fg-t fg-t-sm", "start", 20);
  }

  // ── 본문 장면
  function sWs() {
    var o = title("working set: 지금 활발하게 쓰는 page 들 (p.27)");
    var refs = [1, 2, 3, 1, 2, 3, 4, 5, 4, 5, 4, 5], y = 80;
    o += refRow(y, refs);
    var br = function (a, b, s) {
      var xa = BX + a * BS, xb = BX + b * BS + 30;
      return L.poly([[xa, y + 38], [xa, y + 46], [xb, y + 46], [xb, y + 38]], "fg-line fg-line-pa") + L.text((xa + xb) / 2, y + 68, s, "fg-t fg-t-sm fg-t-b fg-t-pa", "middle");
    };
    o += br(0, 5, "working set {1, 2, 3}") + br(6, 11, "working set {4, 5}");
    o += lines(214, [
      "• working set: 어느 시점에 프로그램이 활발하게 쓰는",
      "  가상 page 의 집합이다 (p.27)",
      "• 프로그램은 한동안 몇 개의 page 만 집중해서 쓴다",
      "  (locality). 그래서 메모리가 전체보다 작아도 된다",
      "• 시간이 지나면 바뀐다. 위에서는 {1, 2, 3} 에서",
      "  {4, 5} 로 바뀌었다",
      "• temporal locality 가 좋을수록 working set 이 작다"
    ]);
    return o + calc("Virtual memory works because of locality");
  }
  function sFit() {
    var o = title("working set < 메모리 (p.27)");
    var refs = [1, 2, 3, 1, 2, 3, 1, 2, 3, 1, 2, 3];
    o += refRow(80, refs, refs.map(function (r, i) { return i < 3 ? "M" : "H"; }));
    o += L.rect(BX - 4, 76, 3 * BS + 4, 66, "fg-hl", 6);
    o += frames(200, [1, 2, 3, null], "물리 메모리 4 frame");
    o += lines(290, [
      "• working set {1, 2, 3} 은 3 page, 메모리는 4 frame 이다",
      "• 처음 세 번은 page 가 아직 메모리에 없어서 miss 다.",
      "  이것이 compulsory miss (cold-start miss) 다",
      "• 그 뒤로는 모두 hit 다. 성능이 좋다 (p.27)"
    ]);
    return o + calc("compulsory miss 3번 뒤에는 모두 hit");
  }
  function sThrash() {
    var o = title("working set > 메모리 (p.27)");
    var refs = [1, 2, 3, 4, 1, 2, 3, 4, 1, 2, 3, 4];
    o += refRow(80, refs, refs.map(function () { return "M"; }));
    o += frames(200, [2, 3, 4], "물리 메모리 3 frame (마지막 상태)");
    o += lines(290, [
      "• working set {1, 2, 3, 4} 는 4 page, 메모리는 3 frame 이다",
      "• 방금 내보낸 page 를 곧바로 다시 쓴다. LRU 든",
      "  FIFO 든 12번 모두 miss 다",
      "• page 를 끊임없이 swap in · out 하느라 일을 못 한다.",
      "  이것이 thrashing 이다 (p.27)"
    ]);
    return o + calc("12번 모두 miss: thrashing");
  }
  var SEG = [["A", 40], ["B", 35], ["C", 30]];
  function sOver() {
    var o = title("여러 프로세스: working set 의 합 (p.54)");
    o += memBar(90, 100, SEG);
    o += lines(230, [
      "• 프로세스 A · B · C 를 함께 돌린다. working set 은",
      "  각각 40 · 35 · 30 page 다",
      "• 합은 105 page 인데 메모리는 100 frame 이다",
      "• memory is oversubscribed: 돌리는 프로세스들이",
      "  요구하는 메모리가 물리 메모리를 넘었다 (p.54)",
      "• 어느 프로세스가 돌든 다른 프로세스의 page 를",
      "  내보낸다. 모두가 thrashing 에 빠진다"
    ]);
    return o + calc("40 + 35 + 30 = 105 > 100");
  }
  function sGraph() {
    var o = title("CPU 이용률이 무너진다 (p.54)");
    o += L.poly([[70, 330], [70, 80]], "fg-line", "ink") + L.poly([[70, 330], [430, 330]], "fg-line", "ink");
    o += L.text(78, 84, "CPU 이용률 (CPU utilization)", "fg-t fg-t-sm fg-t-b", "start");
    o += L.text(250, 354, "degree of multiprogramming", "fg-t fg-t-sm fg-t-b", "middle") + L.text(250, 374, "(메모리에 올려 둔 프로세스 수)", "fg-t fg-t-sm fg-t-dim", "middle");
    o += L.poly([[90, 328], [110, 302], [140, 274], [180, 247], [230, 220], [280, 197], [320, 180], [343, 172], [351, 176], [354, 200], [355, 260], [358, 314], [366, 328], [420, 328]], "fg-line");
    o += L.poly([[356, 150], [356, 330]], "fg-line fg-line-faint");
    o += L.poly([[360, 150], [420, 150]], "fg-line fg-line-exc", "exc") + L.text(390, 140, "Thrashing", "fg-t fg-t-sm fg-t-b fg-t-exc", "middle");
    o += L.text(346, 250, "합 > 메모리", "fg-t fg-t-sm fg-t-exc", "end");
    o += lines(408, [
      "• 프로세스를 늘리면 처음에는 CPU 가 덜 놀아서 이용률이 오른다",
      "• working set 의 합이 메모리를 넘는 순간, 모두 page fault",
      "  를 기다리느라 CPU 이용률이 갑자기 떨어진다 (p.54)"
    ]);
    return o + calc("프로세스를 더 넣을수록 오히려 느려진다");
  }
  function sAdmit() {
    var o = title("해결: 일부 프로세스를 돌리지 않는다 (p.54)");
    o += memBar(90, 100, [["A", 40], ["B", 35], ["C", 30, true]]);
    o += lines(270, [
      "• C 를 멈추면 40 + 35 = 75 ≤ 100 이다. 남은 프로세스의",
      "  working set 이 메모리에 들어간다 (p.54)",
      "• OSTEP 은 이것을 admission control 이라고 부른다.",
      "  많은 일을 엉성하게 하기보다 적은 일을 제대로 한다",
      "• Linux 의 일부 버전은 OOM killer (out-of-memory",
      "  killer) 로 메모리를 많이 쓰는 프로세스를 죽인다"
    ]);
    return o + calc("C 를 멈춘다 → 75 ≤ 100");
  }
  function sWait() {
    var o = title("교체는 언제 하나 (p.28)");
    o += gauge(90, 30, 18, 10, 25, "빈 frame 수 (지금 18)");
    o += daemon(186, ["빈 frame 이 LW 이상이다. 계속 잔다 (sleep)"]);
    o += lines(290, [
      "• 메모리가 꽉 찰 때까지 기다렸다 교체하는 것은",
      "  비현실적이다. OS 는 빈 frame 을 조금 남겨 둔다 (p.28)",
      "• 기준이 둘이다: low watermark (LW) 와",
      "  high watermark (HW)",
      "• 잠든 swap daemon 은 빈 frame 이 LW 이상인 동안",
      "  계속 잔다"
    ]);
    return o + calc("빈 frame 18 ≥ LW 10 → 잠든 daemon 은 계속 잔다");
  }
  function sDaemon() {
    var o = title("swap daemon 이 깨어난다 (p.28)");
    o += gauge(90, 30, 8, 10, 25, "지금: 빈 frame 이 LW 보다 적다");
    o += L.poly([[gx(30, 8), 162], [gx(30, 25), 162]], "fg-line fg-line-os", "os") + L.text((gx(30, 8) + gx(30, 25)) / 2, 182, "page 17개를 내보낸다", "fg-t fg-t-sm fg-t-b fg-t-os", "middle");
    o += gauge(250, 30, 25, 10, 25, "daemon 이 일한 뒤", "빈 frame 25 (= HW)");
    o += lines(348, [
      "• 빈 frame 이 LW 보다 적어지면 swap daemon (page",
      "  daemon) 이 깨어난다. 백그라운드 thread 다 (p.28)",
      "• 빈 frame 이 HW 가 될 때까지 page 를 내보낸다.",
      "  여기서는 25 − 8 = 17개다. 다 비우면 다시 잔다",
      "• 여러 page 를 한꺼번에 쓰면 disk 를 효율적으로 쓴다"
    ]);
    return o + calc("빈 frame 8 < LW 10 → 17개를 내보낸다");
  }

  F["wm-main"] = {
    title: "working set 이 메모리에 들어가야 하고, OS 는 빈 frame 을 미리 만든다",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "working set", caption: "① 프로그램은 한동안 몇 개의 page 만 집중해서 쓴다. 그 집합이 working set 이고, 시간이 지나면 바뀐다 (p.27).", svg: L.svg(W, H, sWs()) },
      { id: "2", label: "②", short: "들어간다", caption: "② working set(3 page)이 메모리(4 frame)보다 작으면 처음 세 번의 compulsory miss 뒤에는 모두 hit 다 (p.27).", svg: L.svg(W, H, sFit()) },
      { id: "3", label: "③", short: "넘친다", caption: "③ working set(4 page)이 메모리(3 frame)보다 크면 방금 내보낸 page 를 곧 다시 쓴다. 12번 모두 miss 인 thrashing 이다 (p.27).", svg: L.svg(W, H, sThrash()) },
      { id: "4", label: "④", short: "합이 넘친다", caption: "④ 세 프로세스의 working set 을 더한 105 page 가 메모리 100 frame 을 넘는다. memory is oversubscribed (p.54).", svg: L.svg(W, H, sOver()) },
      { id: "5", label: "⑤", short: "CPU 이용률", caption: "⑤ 프로세스를 늘리면 CPU 이용률이 오르다가, working set 의 합이 메모리를 넘으면 갑자기 무너진다 (p.54).", svg: L.svg(W, H, sGraph()) },
      { id: "6", label: "⑥", short: "일부만 돌린다", caption: "⑥ 해결은 일부 프로세스를 돌리지 않는 것이다. C 를 멈추면 75 page 가 메모리에 들어간다 (p.54, OSTEP 의 admission control).", svg: L.svg(W, H, sAdmit()) },
      { id: "7", label: "⑦", short: "LW · HW", caption: "⑦ OS 는 메모리가 꽉 찰 때까지 기다리지 않는다. 잠든 swap daemon 은 빈 frame 이 LW 이상인 동안 계속 잔다 (p.28).", svg: L.svg(W, H, sWait()) },
      { id: "8", label: "⑧", short: "swap daemon", caption: "⑧ 빈 frame 이 LW 보다 적어지면 swap daemon 이 깨어나 HW 가 될 때까지 page 를 내보낸다. 25 − 8 = 17개다 (p.28).", svg: L.svg(W, H, sDaemon()) }
    ]
  };

  function core() {
    var o = title("메모리가 모자랄 때 보는 두 가지");
    o += memBar(100, 100, SEG);
    o += L.text(20, 210, "① working set 의 합 > 메모리 → thrashing (p.27, p.54)", "fg-t fg-t-sm fg-t-b", "start");
    o += gauge(310, 30, 8, 10, 25, "② 빈 frame 의 수위 (p.28)");
    o += L.text(20, 420, "빈 frame < LW → swap daemon 이 HW 까지 비운다", "fg-t fg-t-sm fg-t-b", "start");
    return o;
  }
  F["wm-core"] = {
    title: "working set 의 합과 빈 frame 의 수위",
    legend: LEGEND,
    scenes: [{ id: "0", caption: "working set 의 합이 메모리를 넘으면 thrashing 이다(p.27, p.54). OS 는 빈 frame 이 LW 보다 적어지면 swap daemon 으로 HW 까지 비운다(p.28).", svg: L.svg(W, H, core() + calc("합 ≤ 메모리, 빈 frame ≥ LW 를 지킨다")) }]
  };

  // ── 예측: 메모리 64 frame, A 20 · B 18 · C 30, LW 6 · HW 16
  var M2 = 64, S2 = [["A", 20], ["B", 18], ["C", 30]], LW2 = 6, HW2 = 16, G2 = 20;
  var sum2 = S2.reduce(function (a, b) { return a + b[1]; }, 0);
  var left2 = sum2 - S2[2][1];
  var tx = { title: "working set 과 watermark 를 직접 따진다", legend: LEGEND, scenes: [] };
  var X = [
    { id: "1", q: title("세 프로세스를 함께 돌린다") + memBar(90, M2, S2, { noOver: true }) + lines(240, ["A 20 + B 18 + C 30 = ?"], "fg-t fg-t-mono") + calc("working set 의 합 = ?"), qc: "세 프로세스의 working set 을 더하면 몇 page 일까?",
      a: title("세 프로세스를 함께 돌린다") + memBar(90, M2, S2) + lines(240, ["A 20 + B 18 + C 30 = " + sum2, sum2 + " page > " + M2 + " frame"], "fg-t fg-t-mono") + calc("합 " + sum2 + " page"), ac: "20 + 18 + 30 = " + sum2 + " page 다. 메모리 " + M2 + " frame 보다 많다." },
    { id: "2", q: title("이대로 돌리면?") + memBar(90, M2, S2) + lines(240, [sum2 + " page > " + M2 + " frame"], "fg-t fg-t-mono") + calc("어떤 상태가 될까?"), qc: "working set 의 합이 메모리보다 크다. 어떤 상태가 될까?",
      a: title("이대로 돌리면?") + memBar(90, M2, S2) + lines(240, [sum2 + " page > " + M2 + " frame", "→ thrashing (p.27, p.54)"], "fg-t fg-t-mono") + calc("thrashing"), ac: "합이 메모리를 넘으니 page 를 끊임없이 swap in · out 하는 thrashing 이다." },
    { id: "3", q: title("C 를 멈춘다 (admission control)") + memBar(90, M2, [S2[0], S2[1], ["C", 30, true]]) + lines(270, ["A 20 + B 18 = ?"], "fg-t fg-t-mono") + calc("남은 working set 의 합 = ?"), qc: "C 를 멈추면 남은 working set 의 합은 몇 page 일까?",
      a: title("C 를 멈춘다 (admission control)") + memBar(90, M2, [S2[0], S2[1], ["C", 30, true]]) + lines(270, ["A 20 + B 18 = " + left2 + " ≤ " + M2], "fg-t fg-t-mono") + calc(left2 + " page: 메모리에 들어간다"), ac: "20 + 18 = " + left2 + " page 다. " + M2 + " frame 에 들어가니 thrashing 이 멈춘다." },
    { id: "4", q: title("빈 frame 이 7 이다") + gauge(110, G2, 7, LW2, HW2, "빈 frame 수") + daemon(210, ["?"]) + calc("swap daemon 은?"), qc: "LW 6, HW 16 이고, swap daemon 은 잠들어 있다. 빈 frame 이 7 이면 daemon 은 어떻게 할까?",
      a: title("빈 frame 이 7 이다") + gauge(110, G2, 7, LW2, HW2, "빈 frame 수") + daemon(210, ["7 ≥ LW 6 이다. 계속 잔다 (sleep)"]) + calc("LW 이상이면 계속 잔다"), ac: "잠든 daemon 은 빈 frame 이 LW 보다 적을 때만 깨어난다. 7 은 6 이상이라 계속 잔다." },
    { id: "5", q: title("빈 frame 이 4 가 되었다") + gauge(110, G2, 4, LW2, HW2, "빈 frame 수") + daemon(210, ["4 < LW 6 이다. 깨어난다"]) + calc("내보낼 page 수 = ?"), qc: "빈 frame 이 4 가 되었다. swap daemon 은 page 를 몇 개 내보낼까?",
      a: title("빈 frame 이 4 가 되었다") + gauge(110, G2, 4, LW2, HW2, "지금") + L.poly([[gx(G2, 4), 182], [gx(G2, HW2), 182]], "fg-line fg-line-os", "os") + L.text((gx(G2, 4) + gx(G2, HW2)) / 2, 202, "HW 16 − 4", "fg-t fg-t-sm fg-t-b fg-t-os", "middle") + gauge(270, G2, HW2, LW2, HW2, "daemon 이 일한 뒤", "빈 frame 16 (= HW)") + calc((HW2 - 4) + "개를 내보낸다"), ac: "HW 가 될 때까지 내보낸다. 16 − 4 = " + (HW2 - 4) + "개다. LW 까지가 아니다." },
    { id: "6", q: title("빈 frame 이 HW 에 이르렀다") + gauge(110, G2, HW2, LW2, HW2, "빈 frame 수") + daemon(210, ["?"]) + calc("swap daemon 은?"), qc: "빈 frame 이 HW(16)가 되었다. swap daemon 은 이제 어떻게 할까?",
      a: title("빈 frame 이 HW 에 이르렀다") + gauge(110, G2, HW2, LW2, HW2, "빈 frame 수") + daemon(210, ["HW 에 이르렀다. 다시 잠든다"]) + calc("다시 잠든다"), ac: "충분히 비웠으니 다시 잠든다. 빈 frame 이 LW 보다 적어지면 또 깨어난다." }
  ];
  X.forEach(function (t) { tx.scenes.push({ id: "q" + t.id, caption: t.qc, svg: L.svg(W, H, t.q) }); tx.scenes.push({ id: "a" + t.id, caption: t.ac, svg: L.svg(W, H, t.a) }); });
  F["wm-x"] = tx;
  P["wm-x"] = {
    fig: "wm-x",
    placeholder: "예: 5",
    formatHint: "개수는 숫자로 적는다.",
    steps: [
      { id: "1", answer: sum2, meta: { ws: S2.map(function (s) { return s[1]; }), mem: M2 }, text: "세 프로세스의 working set 을 더하면 몇 page 인가?",
        ok: "맞다. 20 + 18 + 30 = " + sum2 + " 이다.", no: "아니다. 정답은 " + sum2 + " 이다. 세 수를 더한다.", hints: [[M2, "메모리의 frame 수다. working set 을 더한다."]] },
      { id: "2", answer: "thrashing", choices: ["thrashing", "compulsory miss 뒤에는 모두 hit"], text: "working set 의 합이 메모리보다 크다. 어떤 상태가 되나?",
        ok: "맞다. 서로의 page 를 내보내는 thrashing 이다.", no: "아니다. 정답은 thrashing 이다. 합이 메모리를 넘으면 누군가의 working set 은 늘 밖에 있다." },
      { id: "3", answer: left2, meta: { stopped: "C" }, text: "C 를 멈추면 남은 working set 의 합은 몇 page 인가?",
        ok: "맞다. " + left2 + " page 라 메모리에 들어간다.", no: "아니다. 정답은 " + left2 + " 이다. A 와 B 만 더한다.", hints: [[sum2 - S2[0][1], "A 를 멈춘 경우다. 멈추는 것은 C 다."]] },
      { id: "4", answer: "잔다", choices: ["잔다", "깨어나 page 를 내보낸다"], text: "LW 6, HW 16 이다. 잠들어 있던 swap daemon 은 빈 frame 이 7 이면?",
        ok: "맞다. 7 은 LW 6 이상이다.", no: "아니다. 정답은 잔다 다. 잠든 daemon 은 LW 보다 적을 때만 깨어난다." },
      { id: "5", answer: HW2 - 4, meta: { free: 4, lw: LW2, hw: HW2 }, text: "빈 frame 이 4 가 되었다. swap daemon 은 page 를 몇 개 내보내나?",
        ok: "맞다. HW 16 이 될 때까지 " + (HW2 - 4) + "개를 내보낸다.", no: "아니다. 정답은 " + (HW2 - 4) + " 이다. HW − 빈 frame = 16 − 4 다.",
        hints: [[LW2 - 4, "LW 까지만 채운 경우다. daemon 은 HW 까지 비운다."], [HW2, "HW 의 값이다. 이미 비어 있는 4개를 뺀다."]] },
      { id: "6", answer: "다시 잠든다", choices: ["다시 잠든다", "빈 frame 이 20 이 될 때까지 계속 내보낸다"], text: "빈 frame 이 HW(16)가 되었다. swap daemon 은?",
        ok: "맞다. 충분히 비웠으니 잔다.", no: "아니다. 정답은 다시 잠든다 다. 목표는 HW 까지다." }
    ],
    summary: "working set 의 합(" + sum2 + ")이 메모리(" + M2 + ")를 넘으면 thrashing 이고, 일부 프로세스를 멈춰(" + left2 + ") 해결한다. 빈 frame 이 LW 보다 적어지면 swap daemon 이 깨어나 HW 까지 비우고(16 − 4 = " + (HW2 - 4) + ") 다시 잠든다."
  };
})(typeof window !== "undefined" ? window : globalThis);
