/* 14-3 거꾸로 자라는 stack 을 변환한다 (14강 p.12).
 * stack: base 28K, size 2K, 방향 비트 0 (p.12). 물리 26KB~28KB, 가상 14KB~16KB 를 쓴다.
 * 계산 예는 OSTEP 16장(한국어판 19장): VA 15KB → offset 3KB → 3KB − 4KB(최대 segment 크기) = −1KB → 28KB − 1KB = 27KB.
 * 경계: VA 14KB 는 offset 2KB → −2KB → 26KB 로 stack 의 첫 바이트다. 그래서 검사는 |음수 offset| ≤ size 다. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520, KB = 1024, MAX = 4 * KB, BASE = 28 * KB, SIZE = 2 * KB;
  var LEGEND = [["hw", "segment 비트"], ["va", "offset 비트"], ["pa", "물리 메모리"], ["exc", "fault"], ["hl", "지금 보는 것"]];
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }
  function bits(va) { return ("00000000000000" + va.toString(2)).slice(-14); }

  // ── 위: 14비트 주소 막대
  var BX = 34, BY = 46, BW = 28, BH = 30;
  function bar(va, s) {
    var b = bits(va), o = L.text(16, 22, "가상 주소 " + (s.vaLabel || va) + " (14비트)", "fg-t fg-t-b", "start");
    for (var i = 0; i < 14; i++) {
      var x = BX + i * BW, seg = i < 2;
      var cls = seg ? (s.segHL ? "fg-hw fg-hlfill" : "fg-hw") : (s.offHL ? "fg-va fg-hlfill" : "fg-va");
      o += L.text(x + BW / 2 - 1, BY - 5, String(13 - i), "fg-t fg-t-sm fg-t-dim", "middle");
      o += L.rect(x, BY, BW - 2, BH, cls, 3) + L.text(x + BW / 2 - 1, BY + 21, b[i], "fg-t fg-t-mono", "middle");
    }
    o += L.text(16, BY + BH + 24, "segment 비트 " + b.slice(0, 2) + " → " + (s.showSeg ? "stack" : "?"), "fg-t" + (s.segHL ? " fg-t-b" : ""), "start");
    o += L.text(16, BY + BH + 46, "offset = " + (s.showOff ? (va & 0xfff) + " (" + ((va & 0xfff) / KB) + "KB)" : "?"), "fg-t fg-t-mono" + (s.offHL ? " fg-t-b" : ""), "start");
    return o;
  }
  // ── segment 표 (p.12): 방향 비트 열을 더했다
  function table(s) {
    var x = 16, y = 146, o = L.rect(x, y, 274, 110, "fg-reg", 8);
    // 강조 배경을 글자보다 먼저 그려야 열 제목이 가려지지 않는다
    if (s.dirHL) o += L.rect(x + 190, y + 6, 80, 98, "fg-hlfill", 4);
    o += L.text(x + 12, y + 22, "segment", "fg-t fg-t-dim", "start") + L.text(x + 92, y + 22, "base", "fg-t fg-t-dim", "start") + L.text(x + 148, y + 22, "size", "fg-t fg-t-dim", "start") + L.text(x + 196, y + 22, "양의 방향?", "fg-t fg-t-dim", "start");
    [["code", "32K", "2K", "1"], ["heap", "34K", "2K", "1"], ["stack", "28K", "2K", "0"]].forEach(function (r, i) {
      var yy = y + 46 + i * 24;
      if (s.row === r[0]) o += L.rect(x + 4, yy - 16, 266, 22, "fg-hlfill", 4);
      o += L.text(x + 12, yy, r[0], "fg-t fg-t-b", "start") + L.text(x + 92, yy, r[1], "fg-t fg-t-mono", "start") + L.text(x + 148, yy, r[2], "fg-t fg-t-mono", "start") + L.text(x + 228, yy, r[3], "fg-t fg-t-mono fg-t-b", "middle");
    });
    return o;
  }
  // ── 계산 칸 셋: 음수 offset · 검사 · 덧셈
  function boxes(s) {
    var o = "", rows = [["① 음수 offset = offset − 4KB", s.neg], ["② |음수 offset| ≤ size(2KB) ?", s.chk], ["③ PA = base + 음수 offset", s.add]];
    rows.forEach(function (r, i) {
      var y = 270 + i * 62, on = r[1] !== undefined, fail = i === 1 && s.fault;
      o += L.rect(16, y, 274, 52, on ? "fg-hw" + (fail ? " fg-hl-exc" : (s.hl === i ? " fg-hl" : "")) : "fg-free", 8);
      o += L.text(28, y + 20, r[0], "fg-t fg-t-b", "start") + L.text(28, y + 42, on ? r[1] : "", "fg-t fg-t-mono" + (fail ? " fg-t-exc" : ""), "start");
    });
    if (s.fault) o += L.text(153, 472, "segmentation fault!", "fg-t fg-t-b fg-t-exc", "middle");
    return o;
  }
  // ── 오른쪽: 물리 메모리 24KB~32KB. grow 이면 자라는 방향 화살표를 그린다
  var PX = 318;
  function phys(s) {
    var o = L.text(PX + 41, 136, "물리 메모리", "fg-t fg-t-b", "middle");
    var mm = L.memmap({ x: PX, y: 146, w: 82, h: 320, start: 24, end: 32, side: "right",
      regions: [{ from: 24, to: 26, cls: "fg-free", label: "", lcls: "fg-t fg-t-dim" }, { from: 26, to: 28, cls: "fg-pa", label: "stack", lcls: "fg-t fg-t-pa" },
        { from: 28, to: 32, cls: "fg-free", label: "(not in use)", lcls: "fg-t fg-t-dim" }],
      ticks: [[24, "24KB"], [26, "26KB"], [27, "27KB"], [28, "28KB"], [32, "32KB"]], hl: s.phl || null, cover: s.pa === undefined ? undefined : s.pa / KB });
    o += mm.svg;
    if (s.grow) o += L.poly([[PX + 70, mm.y(28) - 4], [PX + 70, mm.y(26) + 6]], "fg-line fg-line-va", "va") + L.text(PX + 64, mm.y(27) + 30, "자람", "fg-t fg-t-sm fg-t-va", "end");
    if (s.pa !== undefined) {
      var ty = mm.y(s.pa / KB);
      o += L.poly([[290, 396], [304, 396], [304, ty], [PX - 2, ty]], "fg-line fg-line-pa", "pa") + L.tag(PX + 41, ty, String(s.pa), "fg-tag-pa");
    }
    return o;
  }
  function draw(va, s) { return L.svg(W, H, bar(va, s) + table(s) + boxes(s) + phys(s) + (s.calc ? calc(s.calc) : ""), s.aria || ""); }
  var V15 = 15 * KB;

  F["stk-main"] = {
    title: "거꾸로 자라는 stack 은 어떻게 바꾸나?",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "거꾸로 자람",
        caption: "① stack 은 물리 28KB 에서 시작해 26KB 쪽, 곧 작은 주소 쪽으로 자란다 (p.12). base 28K 는 stack 의 끝(위쪽 경계)이다.",
        svg: draw(V15, { vaLabel: "15KB (15360)", row: "stack", grow: true, phl: [26, 28], calc: "28KB 에서 시작해 26KB 쪽으로 자란다" }) },
      { id: "2", label: "②", short: "방향 비트",
        caption: "② 하드웨어는 segment 가 어느 쪽으로 자라는지 알아야 한다. segment 마다 비트 하나를 두어 1 은 양의 방향, 0 은 음의 방향으로 적는다 (p.12).",
        svg: draw(V15, { vaLabel: "15KB (15360)", row: "stack", dirHL: true, grow: true, calc: "stack 의 방향 비트 = 0 (음의 방향)" }) },
      { id: "3", label: "③", short: "segment · offset",
        caption: "③ VA 15KB 는 11 1100 0000 0000 이다. 위 2비트 11 이 stack 이고, offset 은 아래 12비트 3KB(3072)다 (OSTEP 16장).",
        svg: draw(V15, { vaLabel: "15KB (15360)", segHL: true, offHL: true, showSeg: true, showOff: true, row: "stack", calc: "segment 11 = stack, offset = 3KB" }) },
      { id: "4", label: "④", short: "음수 offset",
        caption: "④ offset 3KB 에서 최대 segment 크기 4KB(offset 12비트의 범위)를 빼면 음수 offset −1KB 가 나온다.",
        svg: draw(V15, { vaLabel: "15KB (15360)", showSeg: true, showOff: true, row: "stack", neg: "3072 − 4096 = −1024", hl: 0, calc: "음수 offset = 3KB − 4KB = −1KB" }) },
      { id: "5", label: "⑤", short: "검사와 덧셈",
        caption: "⑤ |−1KB| 가 size 2KB 를 넘지 않으므로 통과하고, base 28KB 에 −1KB 를 더해 27KB 가 된다.",
        svg: draw(V15, { vaLabel: "15KB (15360)", showSeg: true, showOff: true, row: "stack", neg: "3072 − 4096 = −1024", chk: "1024 ≤ 2048 → 통과", add: "28672 + (−1024) = 27648", hl: 2, pa: 27 * KB, phl: [26, 28], calc: "PA = 28KB − 1KB = 27KB" }) }
    ]
  };

  // 핵심 그림: 가상 주소의 stack(14~16KB)과 물리 주소(26~28KB)가 거꾸로 짝지어진다
  function core() {
    var o = L.text(110, 30, "가상 주소 공간", "fg-t fg-t-b", "middle") + L.text(350, 30, "물리 메모리", "fg-t fg-t-b", "middle");
    var va = L.memmap({ x: 60, y: 50, w: 100, h: 300, start: 12, end: 16, side: "left",
      regions: [{ from: 12, to: 14, cls: "fg-free", label: "(free)", lcls: "fg-t fg-t-dim" }, { from: 14, to: 16, cls: "fg-va", label: "stack" }],
      ticks: [[12, "12KB"], [14, "14KB"], [15, "15KB"], [16, "16KB"]] });
    var pa = L.memmap({ x: 300, y: 50, w: 100, h: 300, start: 24, end: 28, side: "right",
      regions: [{ from: 24, to: 26, cls: "fg-free", label: "", lcls: "fg-t fg-t-dim" }, { from: 26, to: 28, cls: "fg-pa", label: "stack", lcls: "fg-t fg-t-pa" }],
      ticks: [[24, "24KB"], [26, "26KB"], [27, "27KB"], [28, "28KB"]] });
    o += va.svg + pa.svg;
    [[16, 28], [15, 27], [14, 26]].forEach(function (p) {
      o += L.poly([[162, va.y(p[0]) - (p[0] === 16 ? 2 : 0)], [298, pa.y(p[1]) - (p[1] === 28 ? 2 : 0)]], "fg-line fg-line-va", "va");
    });
    o += L.text(230, va.y(15) - 8, "15KB → 27KB", "fg-t fg-t-mono", "middle");
    o += L.lines(30, 390, ["음수 offset = offset − 4KB (최대 segment 크기)", "PA = base + 음수 offset", "검사: |음수 offset| ≤ size"], "fg-t fg-t-mono", "start", 24);
    o += L.text(W / 2, 474, "VA 가 클수록 PA 도 크다. 다만 기준점이 base(28KB, 끝)다", "fg-t fg-t-calc", "middle");
    return L.svg(W, 488, o, "stack 의 가상 주소와 물리 주소 대응");
  }
  F["stk-core"] = {
    title: "stack 은 base 에서 거꾸로 센다",
    legend: [["va", "가상 주소의 stack"], ["pa", "물리 메모리의 stack"]],
    scenes: [{ id: "0", caption: "stack segment 는 가상 14KB~16KB, 물리 26KB~28KB 다. base 28KB 는 stack 의 끝이라서, offset 에서 4KB 를 뺀 음수 offset 을 더한다.", svg: core() }]
  };

  // ── 예측하며 따라 하기 전용 그림
  function tr(va) { var off = va & 0xfff, neg = off - MAX; return -neg <= SIZE ? BASE + neg : "segmentation fault"; }
  var X = [
    { id: "1", va: V15, label: "15KB (15360)", q: { segHL: true, offHL: true, showSeg: true, row: "stack", calc: "offset = ?" },
      a: { segHL: true, offHL: true, showSeg: true, showOff: true, row: "stack", calc: "offset = 3072 (3KB)" },
      qc: "VA 15KB 는 stack 이다. offset(아래 12비트)은 얼마일까?", ac: "15KB = 11 1100 0000 0000 이고, 아래 12비트는 1100 0000 0000 = 3072(3KB)다." },
    { id: "2", va: V15, label: "15KB (15360)", q: { showSeg: true, showOff: true, row: "stack", neg: "3072 − 4096 = ?", calc: "음수 offset = ?" },
      a: { showSeg: true, showOff: true, row: "stack", neg: "3072 − 4096 = −1024", hl: 0, calc: "음수 offset = −1KB" },
      qc: "stack 은 음의 방향으로 자란다. offset 에서 최대 segment 크기 4KB 를 빼면?", ac: "3072 − 4096 = −1024(−1KB)다." },
    { id: "3", va: V15, label: "15KB (15360)", q: { showSeg: true, showOff: true, row: "stack", neg: "3072 − 4096 = −1024", chk: "1024 ≤ 2048 → 통과", add: "28672 + (−1024) = ?", calc: "PA = ?" },
      a: { showSeg: true, showOff: true, row: "stack", neg: "3072 − 4096 = −1024", chk: "1024 ≤ 2048 → 통과", add: "28672 + (−1024) = 27648", hl: 2, pa: tr(V15), phl: [26, 28], calc: "PA = 27KB" },
      qc: "검사를 통과했다. base 28KB 에 음수 offset 을 더하면 물리 주소는?", ac: "28672 − 1024 = 27648(27KB)다." },
    { id: "4", va: 16383, label: "16383 (16KB − 1)", q: { row: "stack", calc: "VA 16383 → PA = ?" },
      a: { showSeg: true, showOff: true, row: "stack", neg: "4095 − 4096 = −1", chk: "1 ≤ 2048 → 통과", add: "28672 + (−1) = 28671", hl: 2, pa: tr(16383), phl: [26, 28], calc: "PA = 28671" },
      qc: "이번에는 주소 공간의 맨 끝 VA 16383 이다. 물리 주소는?", ac: "offset 4095 → 음수 offset −1 → 28672 − 1 = 28671 이다. 가상 공간의 끝이 물리 stack 의 끝(base 바로 아래)이다." },
    { id: "5", va: 14 * KB, label: "14KB (14336)", q: { row: "stack", calc: "VA 14KB → PA = ?" },
      a: { showSeg: true, showOff: true, row: "stack", neg: "2048 − 4096 = −2048", chk: "2048 ≤ 2048 → 통과", add: "28672 + (−2048) = 26624", hl: 2, pa: tr(14 * KB), phl: [26, 28], calc: "PA = 26KB" },
      qc: "VA 14KB 는 stack 의 어디일까? 물리 주소를 구한다.", ac: "offset 2048 → 음수 offset −2048 이다. |−2048| = size 2048 이라 통과하고, 26624(26KB)는 stack 의 첫 바이트다." },
    { id: "6", va: 13 * KB, label: "13KB (13312)", q: { row: "stack", calc: "VA 13KB → ?" },
      a: { showSeg: true, showOff: true, row: "stack", neg: "1024 − 4096 = −3072", chk: "3072 ≤ 2048 → 거짓", fault: true, calc: "segmentation fault" },
      qc: "VA 13KB 를 읽으려 한다. 어떻게 될까?", ac: "offset 1024 → 음수 offset −3072 이다. |−3072| 가 size 2048 을 넘어 segmentation fault 다." }
  ];
  var x = { title: "stack 주소를 바꿔 본다", legend: LEGEND, scenes: [] };
  X.forEach(function (t) {
    x.scenes.push({ id: "q" + t.id, caption: t.qc, svg: draw(t.va, Object.assign({ vaLabel: t.label }, t.q)) });
    x.scenes.push({ id: "a" + t.id, caption: t.ac, svg: draw(t.va, Object.assign({ vaLabel: t.label }, t.a)) });
  });
  F["stk-x"] = x;

  P["stk-x"] = {
    fig: "stk-x",
    placeholder: "예: 12345 또는 -123",
    formatHint: "10진수로 적는다. 음수는 앞에 - 를 붙인다 (예: -123).",
    steps: [
      { id: "1", answer: 3 * KB,
        text: "VA 15KB 의 offset 은? (stack: base 28K, size 2K, 음의 방향)",
        ok: "맞다. 15KB = 11 1100 0000 0000 이고, 아래 12비트는 3072(3KB)다.",
        no: "아니다. 정답은 3072(3KB)다. 위 2비트(11)를 뺀 아래 12비트만 읽는다.",
        hints: [[15 * KB, "VA 전체를 적었다. offset 은 아래 12비트다."]] },
      { id: "2", answer: -1 * KB,
        text: "음수 offset 은? (offset − 최대 segment 크기 4KB)",
        ok: "맞다. 3072 − 4096 = −1024(−1KB)다.",
        no: "아니다. 정답은 −1024 다. 3KB − 4KB = −1KB 다.",
        hints: [[1024, "부호가 빠졌다. stack 은 base 에서 아래로 내려가므로 음수다."]] },
      { id: "3", answer: tr(V15),
        text: "VA 15KB 의 물리 주소는?",
        ok: "맞다. 28672 + (−1024) = 27648(27KB)다 (OSTEP 16장).",
        no: "아니다. 정답은 27648(27KB)이다. base 28KB 에 음수 offset −1KB 를 더한다.",
        hints: [[31744, "offset 3KB 를 그대로 더했다. stack 은 음수 offset 을 더한다."], [44032, "VA 전체(15360)에 base 를 더했다."]] },
      { id: "4", answer: tr(16383),
        text: "VA 16383 (주소 공간의 맨 끝)의 물리 주소는?",
        ok: "맞다. offset 4095 → −1 → 28671 이다. base 바로 아래 바이트다.",
        no: "아니다. 정답은 28671 이다. 4095 − 4096 = −1 을 base 28672 에 더한다." },
      { id: "5", answer: tr(14 * KB),
        text: "VA 14KB 의 물리 주소는?",
        ok: "맞다. offset 2048 → −2048 이고, |−2048| = size 라서 통과한다. 26624(26KB)는 stack 의 첫 바이트다.",
        no: "아니다. 정답은 26624(26KB)다. |−2048| 은 size 2048 과 같으므로 통과한다.",
        hints: [[30720, "offset 2KB 를 그대로 더했다. 음수 offset 을 더한다."]] },
      { id: "6", answer: "segmentation fault", choices: ["segmentation fault", "25600", "29696"],
        text: "VA 13KB 를 읽으면 어떻게 되나?",
        ok: "맞다. 음수 offset −3072 의 크기가 size 2048 을 넘어 segmentation fault 다.",
        no: "아니다. 정답은 segmentation fault 다. 25600 은 검사를 건너뛴 값, 29696 은 offset 을 양수로 더한 값이다." }
    ],
    summary: "stack 은 offset 에서 4KB 를 뺀 음수 offset 을 base 에 더한다. |음수 offset| 이 size 를 넘으면 fault 다. VA 14KB ~ 16KB − 1 이 물리 26KB ~ 28KB − 1 로 간다."
  };
})(typeof window !== "undefined" ? window : globalThis);
