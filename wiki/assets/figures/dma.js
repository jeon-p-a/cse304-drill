/* 18-3 데이터를 누가 옮기나: PIO 와 DMA (18강 p.13~15).
 * p.13 PIO: CPU 1×4 c×3 2×5 1×3, Disk 는 c 가 끝난 뒤 1×5. "over-burdened"
 * p.14 DMA: CPU 1×4 2×8 1×3, DMA C×3, Disk 1×5. CPU 는 어디(주소)와 얼마(크기)만 알려 주고, 끝나면 DMA 가 interrupt 를 건다
 * p.15 DMA 6단계 (disk → buffer X 로 읽기):
 *   1 device driver 가 disk 데이터를 주소 X 의 buffer 로 옮기라는 요청을 받는다
 *   2 driver 가 disk controller 에 C bytes 를 disk 에서 buffer X 로 옮기라고 알린다
 *   3 disk controller 가 DMA 전송을 시작한다   4 disk controller 가 byte 를 DMA controller 로 보낸다
 *   5 DMA controller 가 byte 를 buffer X 로 옮긴다. 주소는 늘리고 C 는 줄인다(C = 0 까지)
 *   6 C = 0 이면 DMA 가 interrupt 로 CPU 에 완료를 알린다 */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520, X0 = 64, CW = 25;
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }
  function title(s) { return L.text(16, 30, s, "fg-t fg-t-b", "start"); }
  function lines(y, arr, cls, gap) { return L.lines(20, y, arr, cls || "fg-t fg-t-sm", "start", gap || 22); }
  var LEGEND = [["va", "task 1"], ["pa", "task 2"], ["exc", "CPU 가 복사 (c)"], ["hw", "DMA 가 복사 (C) · 장치"], ["disk", "disk"], ["hl", "지금 단계"]];
  var MAP = { "1": ["fg-va", "1"], "2": ["fg-pa", "2"], c: ["fg-exc", "c"], C: ["fg-hw", "C"], d: ["fg-disk", "1"] };
  function bar(y, s, label) {
    var o = L.text(20, y + 17, label, "fg-t fg-t-sm fg-t-b", "start");
    for (var i = 0; i < s.length; i++) {
      var m = MAP[s[i]]; if (!m) continue;
      o += L.rect(X0 + i * CW, y, CW - 3, 24, m[0], 2) + L.text(X0 + i * CW + (CW - 3) / 2, y + 17, m[1], "fg-t fg-t-sm fg-t-b", "middle");
    }
    return o;
  }
  function bx(i) { return X0 + i * CW - 1.5; }
  var PIO = "1111ccc22222111", PIOD = "       ddddd", DMA = "111122222222111", DMAC = "    CCC", DMAD = "       ddddd";

  function pio() {
    var o = title("PIO: CPU 가 데이터를 직접 옮긴다 (p.13)");
    o += L.poly([[bx(4), 92], [bx(4), 85], [bx(7), 85], [bx(7), 92]], "fg-line fg-line-exc") + L.text((bx(4) + bx(7)) / 2, 78, "over-burdened", "fg-t fg-t-sm fg-t-b fg-t-exc", "middle");
    o += bar(100, PIO, "CPU") + bar(140, PIOD, "Disk");
    o += lines(212, [
      "• task 1 이 disk 에 데이터를 쓰려 한다",
      "• CPU 가 메모리의 데이터를 장치로 한 word 씩 복사한다 (c)",
      "• CPU 가 데이터 이동에 관여하면 programmed I/O (PIO) 다",
      "• 큰 덩어리를 옮기면 그동안 CPU 가 다른 일을 못 한다",
      "• 복사가 끝나야 disk 가 일하고, 그때 task 2 가 돈다"
    ]);
    o += L.rect(20, 350, 420, 56, "fg-reg", 4) + L.text(230, 374, "CPU 15칸: task 1 7칸 · 복사 3칸 · task 2 5칸", "fg-t fg-t-sm fg-t-b", "middle") + L.text(230, 394, "복사 3칸은 CPU 가 단순 작업에 묶인 시간이다", "fg-t fg-t-sm", "middle");
    return o;
  }
  function dmaBar() {
    var o = title("DMA: 복사를 DMA controller 에 맡긴다 (p.14)");
    o += bar(92, DMA, "CPU") + bar(128, DMAC, "DMA") + bar(164, DMAD, "Disk");
    o += lines(228, [
      "• CPU 는 두 가지만 알려 준다: 데이터가 메모리의",
      "  어디에 있는지, 얼마나 옮길지 (p.14)",
      "• 복사(C)는 DMA controller 가 한다. 그동안 CPU 는",
      "  task 2 를 돌린다",
      "• 다 옮기면 DMA 가 interrupt 를 건다 (p.14)"
    ]);
    o += L.rect(20, 350, 420, 56, "fg-reg", 4) + L.text(230, 374, "task 2 가 PIO 의 5칸에서 8칸으로 늘었다", "fg-t fg-t-sm fg-t-b", "middle") + L.text(230, 394, "CPU 가 하던 복사 3칸을 DMA 가 맡았기 때문이다", "fg-t fg-t-sm", "middle");
    return o;
  }

  // ── p.15 의 6단계 그림
  var BOX = {
    cpu: [300, 48, 120, 40, "CPU"], cache: [318, 104, 84, 28, "cache"],
    dma: [140, 168, 130, 56, "DMA / bus /", "interrupt controller"], mem: [312, 164, 128, 64, "memory"],
    ctl: [28, 290, 140, 44, "IDE disk controller"]
  };
  function box(k, hl) {
    var b = BOX[k], cls = k === "cpu" || k === "dma" || k === "ctl" ? "fg-hw" : k === "mem" ? "fg-pa" : "fg-reg";
    var o = L.rect(b[0], b[1], b[2], b[3], cls + (hl ? " fg-hlfill" : ""), 5);
    if (k === "mem") return o + L.text(b[0] + 10, b[1] + 20, "memory", "fg-t fg-t-sm fg-t-b", "start") + L.rect(b[0] + 78, b[1] + 14, 42, 36, "fg-reg", 3) + L.text(b[0] + 99, b[1] + 31, "buffer", "fg-t fg-t-sm", "middle") + L.text(b[0] + 99, b[1] + 45, "X", "fg-t fg-t-sm fg-t-b", "middle");
    if (b[5]) return o + L.text(b[0] + b[2] / 2, b[1] + 24, b[4], "fg-t fg-t-sm fg-t-b", "middle") + L.text(b[0] + b[2] / 2, b[1] + 42, b[5], "fg-t fg-t-sm fg-t-b", "middle");
    return o + L.text(b[0] + b[2] / 2, b[1] + b[3] / 2 + 5, b[4], "fg-t fg-t-sm fg-t-b", "middle");
  }
  function board(hl) {
    hl = hl || {};
    var o = L.poly([[360, 88], [360, 104]], "fg-line") + L.poly([[360, 132], [360, 196]], "fg-line");
    o += L.poly([[270, 196], [312, 196]], "fg-line") + L.text(291, 154, "CPU memory bus", "fg-t fg-t-sm fg-t-dim", "middle");
    o += L.poly([[20, 262], [440, 262]], "fg-line") + L.text(440, 254, "PCI bus", "fg-t fg-t-sm fg-t-b", "end");
    o += L.poly([[205, 224], [205, 262]], "fg-line") + L.poly([[98, 262], [98, 290]], "fg-line");
    ["cpu", "cache", "dma", "mem", "ctl"].forEach(function (k) { o += box(k, hl[k]); });
    o += L.poly([[98, 334], [98, 348]], "fg-line") + L.poly([[58, 348], [138, 348]], "fg-line");
    [58, 138].forEach(function (x) { o += L.poly([[x, 348], [x, 362]], "fg-line") + L.circle(x, 384, 22, "fg-disk") + L.text(x, 389, "disk", "fg-t fg-t-sm", "middle"); });
    return o;
  }
  // 단계별: 강조할 상자, 화살표, 설명
  var ST = [null,
    { hl: { cpu: 1 }, ar: null, t: "device driver 가 disk 의 데이터를 주소 X 의", t2: "buffer 로 옮기라는 요청을 받는다", lab: [] },
    { hl: { cpu: 1, ctl: 1 }, ar: [[[300, 72], [190, 72], [190, 120], [80, 120], [80, 286]], "os"], t: "driver 가 disk controller 에게 알린다: C bytes 를", t2: "disk 에서 buffer X 로 옮겨라", lab: [[86, 112, "X · C 를 알린다", "start"]] },
    { hl: { ctl: 1 }, ar: [[[168, 300], [205, 300], [205, 228]], "ink"], t: "disk controller 가 DMA 전송을 시작한다", t2: "(DMA controller 에 전송을 맡긴다)", lab: [[212, 300, "DMA 시작", "start"]] },
    { hl: { ctl: 1, dma: 1 }, ar: [[[168, 316], [232, 316], [232, 228]], "disk"], t: "disk controller 가 byte 를 하나씩", t2: "DMA controller 로 보낸다", lab: [[240, 316, "byte, byte, …", "start"]] },
    { hl: { dma: 1, mem: 1 }, ar: [[[270, 206], [388, 206]], "pa"], t: "DMA controller 가 byte 를 buffer X 로 옮긴다", t2: "주소는 1씩 늘리고 C 는 1씩 줄인다. C = 0 까지", lab: [[276, 244, "X+1, C−1 …", "start"]] },
    { hl: { dma: 1, cpu: 1 }, ar: [[[180, 168], [180, 60], [300, 60]], "exc"], t: "C = 0 이면 DMA 가 interrupt 를 걸어", t2: "CPU 에 전송이 끝났다고 알린다", lab: [[186, 52, "interrupt", "start"]] }
  ];
  function step(k) {
    var s = ST[k], o = title("DMA 로 disk 를 읽는 6단계 (p.15)") + board(s.hl);
    if (s.ar) o += L.poly(s.ar[0], "fg-line " + (s.ar[1] === "ink" ? "" : "fg-line-" + s.ar[1]), s.ar[1]);
    s.lab.forEach(function (l) { o += L.text(l[0], l[1], l[2], "fg-t fg-t-sm fg-t-b", l[3]); });
    o += L.rect(16, 438, 428, 52, "fg-reg", 4) + L.text(28, 459, k + ". " + s.t, "fg-t fg-t-sm fg-t-b", "start") + L.text(42, 480, s.t2, "fg-t fg-t-sm", "start");
    return o;
  }
  function sum() {
    var o = title("DMA 를 쓰면 무엇이 달라지나 (p.14~15)");
    o += L.rect(16, 48, 428, 150, "fg-reg", 4);
    o += L.lines(30, 76, [
      "CPU 가 하는 일   : 주소 X 와 크기 C 를 알려 준다 (1~2)",
      "DMA 가 하는 일   : 실제 복사 (3~5)",
      "끝났다는 알림    : DMA 가 interrupt 를 건다 (6)"
    ], "fg-t fg-t-sm fg-t-mono", "start", 26);
    o += L.text(30, 172, "복사하는 동안 CPU 는 다른 task 를 돌린다", "fg-t fg-t-sm fg-t-b", "start");
    o += lines(240, [
      "• DMA 를 써도 interrupt 는 없어지지 않는다.",
      "  완료를 알리는 쪽이 장치에서 DMA controller 로 바뀐다",
      "• PIO · DMA 는 \"누가 옮기나\" 의 답이다. \"끝났는지",
      "  어떻게 아나\" (polling · interrupt) 와는 다른 질문이다",
      "• OSTEP 은 DMA controller 를 DMA engine 이라고도 부른다",
      "  (OSTEP 36.5)"
    ]);
    return o;
  }
  function both() {
    var o = title("PIO 와 DMA (p.13~14)");
    o += L.text(20, 62, "PIO", "fg-t fg-t-b fg-t-exc", "start") + bar(72, PIO, "CPU") + bar(104, PIOD, "Disk");
    o += L.text(20, 170, "DMA", "fg-t fg-t-b", "start") + bar(180, DMA, "CPU") + bar(212, DMAC, "DMA") + bar(244, DMAD, "Disk");
    o += lines(316, ["• PIO: CPU 가 메모리의 데이터를 장치로 복사한다 (c)", "• DMA: DMA controller 가 복사하고(C), 끝나면 interrupt 를 건다", "• 그래서 DMA 에서는 task 2 가 더 많이 돈다"]);
    return o;
  }

  var scenes = [
    { id: "1", label: "①", short: "PIO", caption: "① PIO: CPU 가 데이터를 한 word 씩 장치로 복사한다(c). 그동안 CPU 는 다른 일을 못 한다 (p.13).", svg: L.svg(W, H, pio() + calc("CPU 가 복사에 묶인다")) },
    { id: "2", label: "②", short: "DMA", caption: "② DMA: 복사를 DMA controller 가 맡는다(C). CPU 는 그동안 task 2 를 돌리고, 끝나면 interrupt 를 받는다 (p.14).", svg: L.svg(W, H, dmaBar() + calc("복사는 DMA, CPU 는 task 2")) }
  ];
  var CAP = [null, "1단계: device driver 가 disk 의 데이터를 주소 X 의 buffer 로 옮기라는 요청을 받는다 (p.15).",
    "2단계: driver 가 disk controller 에 C bytes 를 disk 에서 buffer X 로 옮기라고 알린다 (p.15).",
    "3단계: disk controller 가 DMA 전송을 시작한다 (p.15).",
    "4단계: disk controller 가 byte 를 하나씩 DMA controller 로 보낸다 (p.15).",
    "5단계: DMA controller 가 byte 를 buffer X 로 옮긴다. 주소를 늘리고 C 를 줄이며 C = 0 까지 되풀이한다 (p.15).",
    "6단계: C = 0 이 되면 DMA 가 interrupt 로 CPU 에 전송이 끝났다고 알린다 (p.15)."];
  var CALC = [null, "1 요청 받기", "2 X 와 C 를 알린다", "3 DMA 시작", "4 byte 를 DMA 로", "5 buffer X 로, C 를 줄인다", "6 C = 0 → interrupt"];
  for (var k = 1; k <= 6; k++) scenes.push({ id: String(k + 2), label: "①②③④⑤⑥⑦⑧⑨"[k + 1], short: "DMA " + k, caption: "①②③④⑤⑥⑦⑧⑨"[k + 1] + " " + CAP[k], svg: L.svg(W, H, step(k) + calc(CALC[k])) });
  scenes.push({ id: "9", label: "⑨", short: "정리", caption: "⑨ CPU 는 주소와 크기만 알려 주고, 복사는 DMA 가 하고, 끝나면 DMA 가 interrupt 를 건다. DMA 를 써도 interrupt 는 쓴다.", svg: L.svg(W, H, sum() + calc("CPU 는 알려 주고, DMA 는 옮기고 알린다")) });
  F["dma-main"] = { title: "데이터는 누가 옮기나?", legend: LEGEND, steps: true, scenes: scenes };
  F["dma-core"] = {
    title: "CPU 가 옮길까, DMA 가 옮길까",
    legend: LEGEND.slice(0, 5),
    scenes: [{ id: "0", caption: "PIO 는 CPU 가 복사하고, DMA 는 DMA controller 가 복사한 뒤 interrupt 로 알린다. 그만큼 CPU 가 다른 task 를 돌린다 (p.13~14).", svg: L.svg(W, H, both() + calc("복사: CPU(c) → DMA(C)")) }]
  };

  // ── 예측
  var X = [
    { id: "1", q: title("PIO 그림 (p.13)") + bar(100, PIO, "CPU") + bar(140, PIOD, "Disk") + calc("CPU 가 복사한 칸 = ?"), qc: "PIO 그림에서 CPU 가 데이터 복사(c)에 쓴 칸은 몇 칸일까?",
      a: pio() + calc("복사 3칸"), ac: "3칸이다. 그동안 CPU 는 다른 일을 못 한다." },
    { id: "2", q: title("DMA 그림 (p.14)") + bar(92, DMA, "CPU") + bar(128, DMAC, "DMA") + bar(164, DMAD, "Disk") + calc("task 2 가 받은 칸 = ?"), qc: "DMA 그림에서 task 2 는 몇 칸을 받았을까?",
      a: dmaBar() + calc("task 2: 8칸"), ac: "8칸이다. PIO 의 5칸에 CPU 가 복사하던 3칸이 더해졌다." },
    { id: "3", q: step(5) + calc("마지막 byte 의 주소 = ?"), qc: "buffer X = 2000 번지, C = 4,096 bytes 다. 한 byte 를 옮길 때마다 주소를 1 늘린다. 마지막 byte 는 몇 번지에 쓸까?",
      a: step(5) + calc("2000 + 4095 = 6095"), ac: "첫 byte 가 2000 번지이므로 마지막은 2000 + 4,096 − 1 = 6,095 번지다. 그때 C 가 0 이 된다." },
    { id: "4", q: title("PIO 의 비용") + lines(80, ["4 KB 를 PIO 로 장치에 옮긴다", "CPU 는 한 번에 8 B 를 옮기고, 한 번에 10 ns 걸린다", "", "CPU 가 복사에 쓰는 시간은 몇 ns 인가?"], "fg-t") + calc("CPU 시간 (ns) = ?"), qc: "4 KB 를 8 B 씩, 한 번에 10 ns 로 옮기면 CPU 는 몇 ns 를 쓸까?",
      a: title("PIO 의 비용") + lines(80, ["4,096 ÷ 8 = 512번 옮긴다", "512 × 10 ns = 5,120 ns", "", "그동안 CPU 는 다른 일을 못 한다"], "fg-t") + calc("5,120 ns"), ac: "4,096 ÷ 8 = 512번이고, 512 × 10 = 5,120 ns 다." },
    { id: "5", q: title("DMA 의 비용") + lines(80, ["같은 4 KB 를 DMA 로 옮긴다", "CPU 는 DMA 를 설정하는 데 300 ns,", "완료 interrupt 를 처리하는 데 700 ns 를 쓴다", "", "CPU 가 쓰는 시간은 몇 ns 인가?"], "fg-t") + calc("CPU 시간 (ns) = ?"), qc: "DMA 를 쓰면 CPU 는 몇 ns 를 쓸까?",
      a: title("DMA 의 비용") + lines(80, ["설정 300 ns + interrupt 처리 700 ns", "= 1,000 ns", "", "복사 자체는 DMA controller 가 한다"], "fg-t") + calc("1,000 ns"), ac: "300 + 700 = 1,000 ns 다. 복사는 DMA 가 한다." },
    { id: "6", q: title("얼마나 아끼나") + lines(80, ["PIO: CPU 5,120 ns", "DMA: CPU 1,000 ns", "", "DMA 로 아끼는 CPU 시간은 몇 ns 인가?"], "fg-t") + calc("아낀 시간 (ns) = ?"), qc: "DMA 를 쓰면 CPU 시간을 몇 ns 아낄까?",
      a: title("얼마나 아끼나") + lines(80, ["5,120 − 1,000 = 4,120 ns", "", "옮길 데이터가 클수록 차이가 커진다.", "DMA 의 비용은 크기와 거의 무관하기 때문이다"], "fg-t") + calc("4,120 ns"), ac: "5,120 − 1,000 = 4,120 ns 다. 데이터가 클수록 차이가 커진다." }
  ];
  var x = { title: "PIO 와 DMA 를 숫자로 본다", legend: LEGEND, scenes: [] };
  X.forEach(function (t) { x.scenes.push({ id: "q" + t.id, caption: t.qc, svg: L.svg(W, H, t.q) }); x.scenes.push({ id: "a" + t.id, caption: t.ac, svg: L.svg(W, H, t.a) }); });
  F["dma-x"] = x;
  var count = function (s, c) { return s.split("").filter(function (ch) { return ch === c; }).length; };
  var BUF = 2000, C = 4096, WORD = 8, NS = 10, SETUP = 300, IRQ = 700;
  P["dma-x"] = {
    fig: "dma-x",
    placeholder: "숫자",
    formatHint: "숫자만 적는다. 단위(ns)는 쓰지 않는다.",
    steps: [
      { id: "1", answer: count(PIO, "c"), text: "PIO 그림에서 CPU 가 복사(c)에 쓴 칸 수는?", ok: "맞다. 3칸이다.", no: "아니다. 정답은 3칸이다. 빨간 c 칸을 센다." },
      { id: "2", answer: count(DMA, "2"), text: "DMA 그림에서 task 2 가 받은 칸 수는?", ok: "맞다. 8칸이다. PIO 보다 3칸 많다.", no: "아니다. 정답은 8칸이다. 초록 칸(2)을 센다.", hints: [[5, "PIO 그림의 값이다. DMA 에서는 복사하던 3칸도 task 2 가 쓴다."]] },
      { id: "3", answer: BUF + C - 1, meta: { X: BUF, C: C }, text: "buffer X = 2000, C = 4,096 bytes 이면 마지막 byte 는 몇 번지에 쓰나?", ok: "맞다. 2000 + 4,095 = 6,095 번지다.", no: "아니다. 정답은 6,095 다. 첫 byte 가 2000 번지다.", hints: [[BUF + C, "첫 byte 가 2000 번지이므로 마지막은 2000 + 4,096 − 1 이다."]] },
      { id: "4", answer: (C / WORD) * NS, text: "4 KB 를 8 B 씩, 한 번에 10 ns 로 옮기면 CPU 시간은 몇 ns 인가?", ok: "맞다. 512 × 10 = 5,120 ns 다.", no: "아니다. 정답은 5,120 ns 다. 4,096 ÷ 8 = 512번 옮긴다.", hints: [[40960, "8 B 씩 옮긴다. byte 마다 10 ns 가 아니다."]] },
      { id: "5", answer: SETUP + IRQ, text: "DMA 를 쓰면 CPU 시간은 몇 ns 인가? (설정 300 ns, interrupt 처리 700 ns)", ok: "맞다. 1,000 ns 다.", no: "아니다. 정답은 1,000 ns 다. CPU 는 설정과 interrupt 처리만 한다." },
      { id: "6", answer: (C / WORD) * NS - SETUP - IRQ, text: "DMA 로 아끼는 CPU 시간은 몇 ns 인가?", ok: "맞다. 5,120 − 1,000 = 4,120 ns 다.", no: "아니다. 정답은 4,120 ns 다." }
    ],
    summary: "PIO 는 CPU 가 모든 word 를 옮기고(4 KB 면 512번), DMA 는 CPU 가 주소 X 와 크기 C 만 알려 준 뒤 DMA controller 가 옮기고 interrupt 로 알린다. 데이터가 클수록 DMA 가 CPU 시간을 많이 아낀다."
  };
})(typeof window !== "undefined" ? window : globalThis);
