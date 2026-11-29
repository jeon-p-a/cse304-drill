/* 17-8 dirty page 와 가져오는 시점 (17강 p.50~53).
 * p.50 modified bit(dirty bit). dirty 인 page 는 내보내기 전에 disk 에 써야 한다. clean 이면 공짜다. 보통 clean 을 victim 으로
 * p.51 PTE 의 공통 flag: Valid · Protection · Present · Dirty · Reference(Accessed)
 * p.52 demand paging(접근할 때 가져온다) · prefetching(곧 쓰일 page 를 미리 가져온다)
 * p.53 clustering(grouping): 밀린 쓰기를 모아 한 번에 쓴다
 * 수정된 Clock 은 OSTEP 22.9: 쓰이지 않았고 clean 인 page 를 먼저, 없으면 쓰이지 않았고 dirty 인 page 를 찾는다.
 * (1, 0) → (1, 1) 의 뒷순서는 enhanced second-chance 의 네 class 순서다
 * 예측의 시간 값(위치 찾기 5 ms, page 전송 0.1 ms)은 계산 연습용 가정이다 */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }
  function title(s) { return L.text(16, 30, s, "fg-t fg-t-b", "start"); }
  function lines(y, arr, cls, gap) { return L.lines(20, y, arr, cls || "fg-t fg-t-sm", "start", gap || 24); }
  var LEGEND = [["exc", "dirty · disk 에 써야 한다"], ["pa", "clean · 그냥 비운다"], ["hl", "지금 보는 곳 · 바뀐 값"], ["disk", "disk I/O"]];

  // ── ① dirty bit 가 켜지는 때
  function flow(y, a, b, cls, bcls) {
    return L.rect(20, y, 190, 44, cls || "fg-cell", 6) + L.text(115, y + 28, a, "fg-t fg-t-sm fg-t-b", "middle") +
      L.poly([[214, y + 22], [254, y + 22]], "fg-line", "ink") + L.rect(258, y, 182, 44, bcls || "fg-cell", 6) + L.text(349, y + 28, b, "fg-t fg-t-sm fg-t-b", "middle");
  }
  function sBit() {
    var o = title("dirty bit: 쓰면 하드웨어가 켠다 (p.50)");
    o += flow(60, "disk 에서 page 를 읽어 온다", "D = 0 (clean)", "fg-disk", "fg-pa");
    o += flow(120, "CPU 가 읽기만 한다", "D = 0 그대로", "fg-cell", "fg-pa");
    o += flow(180, "CPU 가 쓴다", "하드웨어가 D = 1 (dirty)", "fg-va", "fg-exc");
    o += lines(270, [
      "• modified bit 라고도 한다. 메모리에 올라온 뒤 바뀌었는지 나타낸다",
      "• dirty 이면 메모리의 내용이 disk 의 사본과 다르다",
      "• 그래서 내보낼 때 disk 에 먼저 써야(write back) 한다",
      "• clean 이면 disk 의 사본이 그대로다. 그냥 버려도 된다"
    ]);
    return o + calc("dirty = 메모리에만 최신 내용이 있다");
  }
  // ── ② 내보내는 비용
  function lane(y, label, cls, steps, io) {
    var o = L.text(20, y - 8, label, "fg-t fg-t-sm fg-t-b", "start");
    var x = 20;
    steps.forEach(function (s, k) {
      var w = s[2] || 120;
      o += L.rect(x, y, w, 40, s[1], 5) + L.text(x + w / 2, y + 25, s[0], "fg-t fg-t-sm", "middle");
      if (k < steps.length - 1) o += L.poly([[x + w + 2, y + 20], [x + w + 18, y + 20]], "fg-line", "ink");
      x += w + 20;
    });
    return o + L.text(440, y + 64, io, "fg-t fg-t-sm fg-t-b " + cls, "end");
  }
  function sCost(core) {
    var o = title(core ? "dirty victim 은 disk 쓰기가 하나 더 든다 (p.50)" : "내보내는 비용이 다르다 (p.50)");
    o += lane(80, "victim 이 clean", "fg-t-pa", [["frame 을 비운다", "fg-pa", 130], ["새 page 를 읽는다", "fg-disk", 140]], "disk I/O 1번 (읽기)");
    o += lane(190, "victim 이 dirty", "fg-t-exc", [["swap 에 쓴다", "fg-exc", 100], ["frame 을 비운다", "fg-pa", 120], ["새 page 를 읽는다", "fg-disk", 140]], "disk I/O 2번 (쓰기 + 읽기)");
    o += lines(320, [
      "• \"If a page has not been modified, the eviction is free\"",
      "• dirty victim 은 fault 처리 시간을 거의 두 배로 늘린다",
      "• 그래서 보통 clean page 를 victim 으로 고른다 (p.50)"
    ]);
    return o + calc("Usually, a clean page is selected as a victim");
  }
  // ── ③ 수정된 Clock: (use, dirty)
  var CX = 230, CY = 200, R = 88, RB = 148;
  function pos(i, n, r) { var a = (-90 + 360 / n * i) * Math.PI / 180; return [Math.round(CX + r * Math.cos(a)), Math.round(CY + r * Math.sin(a))]; }
  function clock(pages, o) {
    o = o || {};
    var n = pages.length, out = L.circle(CX, CY, R, "fg-line fg-line-faint");
    var hp = pos(o.hand, n, R - 22), back = pos(o.hand + n / 2, n, 20);
    out += L.poly([[CX, CY], hp], "fg-line", "ink") + L.circle(CX, CY, 4, "fg-reg") + L.text(back[0], back[1] + 4, "hand", "fg-t fg-t-sm fg-t-b", "middle");
    pages.forEach(function (pg, i) {
      var p = pos(i, n, R), q = pos(i, n, RB), u = pg[1], d = pg[2];
      var cls = o.victim === i ? "fg-exc" : "fg-cell";
      out += L.rect(p[0] - 20, p[1] - 15, 40, 30, cls, 4) + L.text(p[0], p[1] + 6, pg[0], "fg-t fg-t-b", "middle");
      out += L.rect(q[0] - 30, q[1] - 11, 60, 22, d ? "fg-exc" : "fg-pa", 3) + L.text(q[0], q[1] + 5, "(" + u + ", " + d + ")", "fg-t fg-t-sm fg-t-mono", "middle");
    });
    return out;
  }
  function classes(y, hl) {
    var rows = [["(0, 0)", "쓰이지 않았고 clean", "1"], ["(0, 1)", "쓰이지 않았지만 dirty", "2"], ["(1, 0)", "최근에 쓰였고 clean", "3"], ["(1, 1)", "최근에 쓰였고 dirty", "4"]];
    var o = L.rect(40, y, 110, 24, "fg-reg", 0) + L.text(95, y + 17, "(use, dirty)", "fg-t fg-t-sm fg-t-b", "middle") + L.rect(150, y, 200, 24, "fg-reg", 0) + L.text(250, y + 17, "뜻", "fg-t fg-t-sm fg-t-b", "middle") + L.rect(350, y, 70, 24, "fg-reg", 0) + L.text(385, y + 17, "순서", "fg-t fg-t-sm fg-t-b", "middle");
    rows.forEach(function (r, k) {
      var yy = y + 24 + k * 22;
      o += L.rect(40, yy, 110, 22, k === hl ? "fg-hlfill" : "fg-cell", 0) + L.rect(150, yy, 200, 22, "fg-cell", 0) + L.rect(350, yy, 70, 22, "fg-cell", 0);
      o += L.text(95, yy + 16, r[0], "fg-t fg-t-sm fg-t-mono", "middle") + L.text(250, yy + 16, r[1], "fg-t fg-t-sm", "middle") + L.text(385, yy + 16, r[2], "fg-t fg-t-sm fg-t-b", "middle");
    });
    return o;
  }
  var BODY = [["A", 1, 1], ["B", 0, 1], ["C", 1, 0], ["D", 0, 0], ["E", 0, 1], ["F", 1, 0]];
  function firstClass(pages, hand, u, d) { for (var k = 0; k < pages.length; k++) { var i = (hand + k) % pages.length; if (pages[i][1] === u && pages[i][2] === d) return i; } return -1; }
  function plainVictim(pages, hand) { var b = pages.map(function (p) { return p[1]; }), h = hand; while (b[h] === 1) { b[h] = 0; h = (h + 1) % pages.length; } return h; }
  function modVictim(pages, hand) { var c = [[0, 0], [0, 1], [1, 0], [1, 1]]; for (var k = 0; k < 4; k++) { var i = firstClass(pages, hand, c[k][0], c[k][1]); if (i >= 0) return i; } return -1; }
  function sModClock() {
    var v = modVictim(BODY, 0);
    var o = title("수정된 Clock: clean 을 먼저 찾는다 (OSTEP 22.9)") + clock(BODY, { hand: 0, victim: v });
    o += classes(368, 0);
    return o + calc("hand 부터 돌며 (0, 0) 인 " + BODY[v][0] + " 를 내보낸다");
  }
  // ── ④ p.51 PTE flag
  function sFlags() {
    var o = title("PTE 의 공통 flag 다시 보기 (p.51)");
    var rows = [
      ["Valid", "이 변환이 유효한가", "OS", "15강"],
      ["Protection", "읽기 · 쓰기 · 실행 권한", "OS", "15강"],
      ["Present", "메모리에 있나, disk 에 있나", "OS (swap in · out)", "17-2"],
      ["Dirty", "올라온 뒤 바뀌었나", "켜기: HW, 지우기: OS", "17-8"],
      ["Reference", "접근된 적이 있나 (Accessed)", "켜기: HW, 지우기: OS", "17-7"]
    ];
    var X = [16, 104, 250, 384, 444];
    ["flag", "뜻", "바꾸는 쪽", "쓰는 곳"].forEach(function (h, k) { o += L.rect(X[k], 56, X[k + 1] - X[k], 26, "fg-reg", 0) + L.text((X[k] + X[k + 1]) / 2, 74, h, "fg-t fg-t-sm fg-t-b", "middle"); });
    rows.forEach(function (r, i) {
      var y = 82 + i * 40, hl = i >= 3;
      for (var k = 0; k < 4; k++) o += L.rect(X[k], y, X[k + 1] - X[k], 40, hl && k === 0 ? "fg-hlfill" : "fg-cell", 0);
      o += L.text((X[0] + X[1]) / 2, y + 25, r[0], "fg-t fg-t-sm fg-t-b", "middle") + L.text((X[1] + X[2]) / 2, y + 25, r[1], "fg-t fg-t-sm", "middle") + L.text((X[2] + X[3]) / 2, y + 25, r[2], "fg-t fg-t-sm", "middle") + L.text((X[3] + X[4]) / 2, y + 25, r[3], "fg-t fg-t-sm", "middle");
    });
    o += lines(318, [
      "• 하드웨어가 접근하면 Reference 를, 쓰면 Dirty 를 켠다",
      "• 지우는 것은 OS 다. Clock 은 Reference 를, write back 은",
      "  Dirty 를 지운다",
      "• Present 가 0 이면 page fault 가 난다 (17-2)"
    ]);
    return o + calc("Dirty · Reference 는 교체 정책의 재료다");
  }
  // ── ⑤ ⑥ 가져오는 시점
  function mem2(o) {
    o = o || {};
    var s = L.text(110, 64, "Physical Memory", "fg-t fg-t-sm fg-t-b", "middle") + L.text(350, 64, "Secondary Storage", "fg-t fg-t-sm fg-t-b", "middle");
    for (var i = 0; i < 4; i++) {
      var y = 76 + i * 40, inMem = (o.mem || [])[i];
      s += L.rect(40, y, 140, 32, inMem ? inMem : "fg-free", 4) + (inMem ? L.text(110, y + 21, "page " + (i + 1) + ((o.tag || {})[i] ? " (" + o.tag[i] + ")" : ""), "fg-t fg-t-sm fg-t-b", "middle") : "");
      s += L.rect(280, y, 140, 32, "fg-disk", 4) + L.text(350, y + 21, "page " + (i + 1), "fg-t fg-t-sm", "middle");
    }
    (o.arrows || []).forEach(function (i) { var y = 92 + i * 40; s += L.poly([[276, y], [184, y]], "fg-line fg-line-disk", "disk"); });
    return s;
  }
  function sDemand() {
    var o = title("demand paging: 접근할 때 가져온다 (p.52)") + mem2({ mem: ["fg-pa"], arrows: [0] });
    o += lines(270, [
      "• page 1 에 접근한다 → page fault → page 1 을 가져온다",
      "• page 2 에 접근하면 그때 또 page fault 가 난다",
      "• 필요할 때만 가져오므로 쓰지 않는 page 는 읽지 않는다",
      "• 지금까지 이 강의에서 본 방식이다"
    ]);
    return o + calc("Brings the page into memory when it is accessed");
  }
  function sPrefetch() {
    var o = title("prefetching: 곧 쓰일 page 를 미리 (p.52)") + mem2({ mem: ["fg-pa", "fg-hlfill"], arrows: [0, 1], tag: { 1: "미리" } });
    o += lines(270, [
      "• page 1 을 가져올 때 page 2 도 함께 가져온다",
      "• 코드 page P 가 들어오면 P + 1 도 곧 쓰일 가능성이 크다",
      "• 맞을 가능성이 충분할 때만 한다 (OSTEP 22.10).",
      "  틀리면 쓸모없는 page 가 자리만 차지한다"
    ]);
    return o + calc("If a page is about to be used, bring it in ahead of time");
  }
  // ── ⑦ clustering
  function sCluster() {
    var o = title("clustering: 밀린 쓰기를 모아 한 번에 (p.53)");
    o += L.text(110, 64, "Physical Memory", "fg-t fg-t-sm fg-t-b", "middle") + L.text(350, 64, "Secondary Storage", "fg-t fg-t-sm fg-t-b", "middle");
    for (var i = 0; i < 4; i++) {
      var y = 76 + i * 40;
      o += L.rect(40, y, 140, 32, "fg-exc", 4) + L.text(110, y + 21, "page " + (i + 1) + " (dirty)", "fg-t fg-t-sm", "middle");
      o += L.rect(280, y, 140, 32, "fg-disk", 4) + L.text(350, y + 21, "page " + (i + 1), "fg-t fg-t-sm", "middle");
    }
    o += L.poly([[188, 78], [196, 78], [196, 230], [188, 230]], "fg-line") + L.poly([[198, 154], [274, 154]], "fg-line fg-line-disk", "disk");
    o += L.text(236, 146, "한 번에", "fg-t fg-t-sm fg-t-b", "middle");
    o += lines(270, [
      "• pending write(밀린 쓰기) 여러 개를 메모리에 모아 둔다",
      "• 모은 page 를 disk 에 한 번의 큰 쓰기로 쓴다",
      "• disk 는 작은 쓰기 여러 번보다 큰 쓰기 한 번이 빠르다.",
      "  위치를 찾는 시간이 한 번만 들기 때문이다 (18강 HDD)",
      "• swap daemon 이 page 를 여러 개 내보낼 때 쓴다 (17-4)"
    ]);
    return o + calc("Perform a single large write more efficiently");
  }

  F["dty-main"] = {
    title: "dirty page 와 page 를 가져오는 시점",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "dirty bit", caption: "① CPU 가 page 에 쓰면 하드웨어가 dirty bit 를 1 로 켠다 (p.50).", svg: L.svg(W, H, sBit()) },
      { id: "2", label: "②", short: "내보내는 비용", caption: "② dirty victim 은 disk 에 먼저 써야 해서 disk I/O 가 하나 더 든다. 보통 clean page 를 victim 으로 고른다 (p.50).", svg: L.svg(W, H, sCost()) },
      { id: "3", label: "③", short: "수정된 Clock", caption: "③ 수정된 Clock 은 쓰이지 않았고 clean 인 page 를 먼저 찾는다 (OSTEP 22.9).", svg: L.svg(W, H, sModClock()) },
      { id: "4", label: "④", short: "PTE flag", caption: "④ PTE 의 공통 flag 다. Dirty 와 Reference 는 하드웨어가 켜고 OS 가 지운다 (p.51).", svg: L.svg(W, H, sFlags()) },
      { id: "5", label: "⑤", short: "demand paging", caption: "⑤ demand paging 은 page 를 접근할 때 가져온다 (p.52).", svg: L.svg(W, H, sDemand()) },
      { id: "6", label: "⑥", short: "prefetching", caption: "⑥ prefetching 은 곧 쓰일 page 를 미리 가져온다 (p.52).", svg: L.svg(W, H, sPrefetch()) },
      { id: "7", label: "⑦", short: "clustering", caption: "⑦ clustering 은 밀린 쓰기를 모아 한 번의 큰 쓰기로 처리한다 (p.53).", svg: L.svg(W, H, sCluster()) }
    ]
  };
  F["dty-core"] = {
    title: "dirty victim 은 disk 쓰기가 하나 더 든다",
    legend: LEGEND,
    scenes: [{ id: "0", caption: "clean page 는 그냥 비우고, dirty page 는 swap space 에 쓴 뒤 비운다 (p.50).", svg: L.svg(W, H, sCost(true)) }]
  };

  // ── 예측
  var QX = [["P", 0, 1], ["Q", 1, 0], ["R", 1, 1], ["S", 0, 1], ["T", 0, 0], ["U", 1, 0]];
  var pv = plainVictim(QX, 0), mv = modVictim(QX, 0);
  var SEEK = 5, XFER = 0.1, NP = 4;
  var sep = Math.round(NP * (SEEK + XFER) * 10) / 10, clu = Math.round((SEEK + NP * XFER) * 10) / 10;
  // prefetching: page 1 ~ 4 를 차례로 읽는다. fault 때 다음 page 1개를 함께 가져온다
  function faults(pref) { var mem = {}, f = 0; for (var p = 1; p <= 4; p++) { if (!mem[p]) { f++; mem[p] = 1; if (pref) mem[p + 1] = 1; } } return f; }
  var fDemand = faults(false), fPref = faults(true);
  var tx = { title: "dirty page 와 가져오는 시점을 따라간다", legend: LEGEND, scenes: [] };
  function qBit(show) {
    var o = title("CPU 가 page 에 쓴다");
    o += flow(70, "page 를 읽어 왔다", "D = 0 (clean)", "fg-disk", "fg-pa");
    o += flow(140, "CPU 가 page 에 쓴다", show ? "하드웨어가 D = 1" : "누가 D = 1 로?", "fg-va", show ? "fg-exc" : "fg-cell");
    return o;
  }
  function timeBox(show) {
    var o = title("clustering 으로 아끼는 시간");
    o += lines(70, [
      "• 가정: disk 에서 위치를 찾는 시간 " + SEEK + " ms (쓰기마다 한 번)",
      "• 가정: page 하나를 전송하는 시간 " + XFER + " ms",
      "• dirty page " + NP + "개를 내보낸다"
    ]);
    o += L.rect(20, 160, 420, 60, "fg-cell", 6) + L.text(36, 186, "따로 " + NP + "번 쓴다", "fg-t fg-t-sm fg-t-b", "start") + L.text(36, 208, NP + " × (" + SEEK + " + " + XFER + ") = " + sep + " ms", "fg-t fg-t-sm fg-t-mono", "start");
    o += L.rect(20, 236, 420, 60, show ? "fg-pa" : "fg-cell", 6) + L.text(36, 262, "모아서 한 번에 쓴다", "fg-t fg-t-sm fg-t-b", "start") + L.text(36, 284, show ? SEEK + " + " + NP + " × " + XFER + " = " + clu + " ms" : "? ms", "fg-t fg-t-sm fg-t-mono", "start");
    return o;
  }
  var X = [
    { id: "1", q: qBit(false) + lines(240, ["• 쓰기가 일어나면 dirty bit 가 1 이 된다", "• 이 bit 를 켜는 쪽은 누구일까"]) + calc("dirty bit 를 켜는 쪽 = ?"), qc: "CPU 가 page 에 쓴다. dirty bit 를 1 로 켜는 쪽은?",
      a: qBit(true) + lines(240, ["• 쓰기 명령을 실행할 때 하드웨어(MMU)가 PTE 의 D 를 켠다", "• OS 는 page 를 disk 에 쓴 뒤 D 를 0 으로 지운다"]) + calc("하드웨어가 켠다"), ac: "하드웨어가 켠다. 매번 OS 가 끼어들면 쓰기마다 trap 이 나서 너무 느리다." },
    { id: "2", q: title("victim 이 dirty 다") + lane(90, "page fault: victim 이 dirty", "fg-t-exc", [["?", "fg-cell", 100], ["frame 을 비운다", "fg-pa", 120], ["새 page 를 읽는다", "fg-disk", 140]], "") + calc("disk I/O 횟수 = ?"), qc: "fault 가 났고 victim 이 dirty 다. 이 fault 를 처리하는 데 disk I/O 는 몇 번 드나?",
      a: sCost(), ac: "2번이다. victim 을 swap space 에 쓰고(쓰기), 새 page 를 읽는다(읽기)." },
    { id: "3", q: title("보통 Clock 이라면") + clock(QX, { hand: 0 }) + lines(380, ["• use bit 만 본다. 1 이면 0 으로 지우고 다음 칸으로 간다", "• 괄호 안은 (use, dirty) 다"]) + calc("victim = ?"), qc: "17-7 의 보통 Clock 이다. hand 는 P 를 가리킨다. victim 은?",
      a: title("보통 Clock 이라면") + clock(QX, { hand: pv, victim: pv }) + lines(380, ["• P 는 use bit 가 0 이다. 바로 victim 이다", "• 그런데 P 는 dirty 다. disk 에 먼저 써야 한다"]) + calc(QX[pv][0] + " 를 내보낸다 (write back 필요)"), ac: "P 를 내보낸다. use bit 만 보므로 dirty 인 P 를 고른다." },
    { id: "4", q: title("수정된 Clock 이라면") + clock(QX, { hand: 0 }) + classes(368) + calc("victim = ?"), qc: "같은 상태에서 수정된 Clock 은 어느 page 를 내보낼까?",
      a: title("수정된 Clock 이라면") + clock(QX, { hand: 0, victim: mv }) + classes(368, 0) + calc("(0, 0) 인 " + QX[mv][0] + " 를 내보낸다"), ac: "T 다. hand 부터 돌며 (0, 0) 인 page 를 먼저 찾는다. disk 에 쓸 필요가 없다." },
    { id: "5", q: title("prefetching 으로 줄인 fault") + mem2({}) + lines(270, ["• 메모리는 비어 있다. page 1, 2, 3, 4 를 차례로 읽는다", "• demand paging 이면 fault 가 " + fDemand + "번이다", "• fault 때 다음 page 1개를 함께 가져오면?"]) + calc("fault 수 = ?"), qc: "page 1 ~ 4 를 차례로 읽는다. fault 가 날 때 다음 page 1개를 함께 가져오면 fault 는 몇 번일까?",
      a: title("prefetching 으로 줄인 fault") + mem2({ mem: ["fg-pa", "fg-hlfill", "fg-pa", "fg-hlfill"], arrows: [0, 1, 2, 3], tag: { 1: "미리", 3: "미리" } }) + lines(270, ["• page 1 에서 fault → page 1, 2 를 가져온다", "• page 3 에서 fault → page 3, 4 를 가져온다", "• page 2 · 4 는 hit 다"]) + calc("fault " + fPref + "번 (demand paging 은 " + fDemand + "번)"), ac: "2번이다. 차례로 읽는 경우는 prefetching 이 잘 맞는다." },
    { id: "6", q: timeBox(false) + calc("모아서 쓰는 시간 = ? ms"), qc: "가정한 시간으로 계산한다. dirty page 4개를 모아서 한 번에 쓰면 몇 ms 걸릴까?",
      a: timeBox(true) + lines(320, ["• 위치를 찾는 시간이 한 번만 든다", "• 전송 시간은 page 수만큼 그대로 든다"]) + calc(clu + " ms (따로 쓰면 " + sep + " ms)"), ac: "5 + 4 × 0.1 = 5.4 ms 다. 따로 쓰면 20.4 ms 이므로 4배 가까이 빠르다." }
  ];
  X.forEach(function (t) { tx.scenes.push({ id: "q" + t.id, caption: t.qc, svg: L.svg(W, H, t.q) }); tx.scenes.push({ id: "a" + t.id, caption: t.ac, svg: L.svg(W, H, t.a) }); });
  F["dty-x"] = tx;
  P["dty-x"] = {
    fig: "dty-x",
    placeholder: "숫자",
    formatHint: "횟수와 시간(ms)은 숫자로 적는다.",
    steps: [
      { id: "1", answer: "하드웨어", choices: ["하드웨어", "OS", "disk"], meta: {}, text: "CPU 가 page 에 쓴다. dirty bit 를 1 로 켜는 쪽은?",
        ok: "맞다. 쓰기 때마다 하드웨어가 켠다.", no: "아니다. 정답은 하드웨어다. OS 는 write back 뒤에 지운다." },
      { id: "2", answer: 2, meta: { io: ["write", "read"] }, text: "victim 이 dirty 다. 이 fault 의 disk I/O 는 몇 번인가?",
        ok: "맞다. 쓰기 1번, 읽기 1번이다.", no: "아니다. 정답은 2 다. victim 을 먼저 disk 에 쓰고, 새 page 를 읽는다.", hints: [[1, "victim 이 clean 일 때다. dirty 는 먼저 써야 한다."]] },
      { id: "3", answer: "page " + QX[pv][0], choices: ["page P", "page Q", "page T"], meta: { victim: pv }, text: "보통 Clock, hand 는 P. victim 은?",
        ok: "맞다. use bit 만 보면 P 다.", no: "아니다. 정답은 page P 다. P 의 use bit 가 0 이라 바로 내보낸다." },
      { id: "4", answer: "page " + QX[mv][0], choices: ["page P", "page S", "page T"], meta: { victim: mv }, text: "수정된 Clock 이면 victim 은?",
        ok: "맞다. (0, 0) 인 T 를 먼저 찾는다.", no: "아니다. 정답은 page T 다. 쓰이지 않았고 clean 인 (0, 0) 을 먼저 찾는다." },
      { id: "5", answer: fPref, meta: { demand: fDemand }, text: "page 1 ~ 4 를 차례로 읽고, fault 때 다음 page 1개를 함께 가져온다. fault 는 몇 번인가?",
        ok: "맞다. page 1 과 page 3 에서만 fault 가 난다.", no: "아니다. 정답은 " + fPref + " 다. page 1 에서 1 · 2, page 3 에서 3 · 4 를 가져온다.", hints: [[fDemand, "demand paging 의 결과다. 함께 가져온 page 는 hit 다."]] },
      { id: "6", answer: clu, tol: 0.01, meta: { seek: SEEK, xfer: XFER, n: NP }, text: "dirty page 4개를 모아서 한 번에 쓰는 시간(ms)은?",
        ok: "맞다. 위치 찾기는 한 번만 든다.", no: "아니다. 정답은 " + clu + " 이다. " + SEEK + " + 4 × " + XFER + " 다.", hints: [[sep, "따로 네 번 쓴 시간이다."], [SEEK + XFER, "page 1개만 쓴 시간이다."]] }
    ],
    summary: "dirty page 는 내보내기 전에 disk 에 써야 해서 disk I/O 가 하나 더 든다. 그래서 clean 이고 쓰이지 않은 page 를 먼저 고른다(수정된 Clock). page 는 보통 접근할 때 가져오고(demand paging), 곧 쓰일 것이 확실하면 미리 가져온다(prefetching). 내보낼 page 는 모아서 한 번에 쓴다(clustering)."
  };
})(typeof window !== "undefined" ? window : globalThis);
