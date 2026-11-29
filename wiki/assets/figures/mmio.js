/* 18-4 장치를 어떻게 부르나: port-mapped I/O 와 memory-mapped I/O (18강 p.16~19).
 * p.16 두 방법: special I/O instructions (old style) / memory-mapped I/O
 * p.17 in · out (x86), 보통 privileged. outb(0x1f2, reg): reg 는 데이터가 든 레지스터, 0x1f2 는 장치를 가리키는 port
 * p.18 장치 레지스터를 메모리 주소처럼. load/store(mov) 를 HW 가 RAM 대신 장치로 보낸다. 0x00000~0xFFFFF 중 I/O 구간
 * p.19 세 질문: 누가 확인하나(polling/interrupt), 누가 옮기나(PIO/DMA), 어떻게 부르나(port-mapped/memory-mapped)
 * 예: xv6-riscv kernel/memlayout.h (UART0 0x10000000, VIRTIO0 0x10001000, PLIC 0x0c000000, KERNBASE 0x80000000),
 *     kernel/uart.c uartputc_sync (LSR 을 polling 한 뒤 THR 에 쓴다), kernel/virtio_disk.c (device reads/writes b->data, virtio_disk_intr),
 *     OSTEP 36.8 IDE (ide_wait_ready 가 0x1f7 polling, outb(0x1f2..), outsl/insl, ide_intr) */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }
  function title(s) { return L.text(16, 30, s, "fg-t fg-t-b", "start"); }
  function lines(y, arr, cls, gap) { return L.lines(20, y, arr, cls || "fg-t fg-t-sm", "start", gap || 22); }
  function t(x, y, s, cls, a) { return L.text(x, y, s, cls || "fg-t fg-t-sm", a || "start"); }
  var LEGEND = [["os", "CPU · OS"], ["pa", "RAM"], ["hw", "장치 레지스터"], ["reg", "주소 공간"], ["hl", "지금 볼 것"]];

  function p16() {
    var o = title("OS 는 장치 레지스터를 어떻게 부르나 (p.16)");
    o += L.rect(30, 74, 130, 44, "fg-os", 5) + t(95, 101, "OS (CPU)", "fg-t fg-t-sm fg-t-b", "middle");
    o += L.rect(290, 56, 140, 120, "fg-hw", 5) + t(360, 74, "장치", "fg-t fg-t-sm fg-t-b", "middle");
    ["Status", "Command", "Data"].forEach(function (r, i) { o += L.rect(304, 84 + i * 26, 112, 20, "fg-reg", 3) + t(360, 98 + i * 26, r, "fg-t fg-t-sm", "middle"); });
    o += L.poly([[160, 96], [286, 96]], "fg-line fg-line-os", "os") + t(223, 88, "?", "fg-t fg-t-b fg-t-os", "middle");
    o += t(20, 206, "질문: OS 는 어떤 명령으로 저 레지스터에 닿나?", "fg-t fg-t-b", "start");
    o += L.rect(20, 226, 205, 140, "fg-reg", 5) + t(32, 250, "① 전용 I/O 명령어", "fg-t fg-t-sm fg-t-b") + t(32, 270, "(old style)", "fg-t fg-t-sm fg-t-dim");
    o += L.lines(32, 298, ["x86 의 in · out 처럼", "I/O 만 하는 명령어를 쓴다", "→ port-mapped I/O (p.17)"], "fg-t fg-t-sm", "start", 22);
    o += L.rect(235, 226, 205, 140, "fg-reg", 5) + t(247, 250, "② memory-mapped I/O", "fg-t fg-t-sm fg-t-b") + t(247, 270, "(메모리처럼)", "fg-t fg-t-sm fg-t-dim");
    o += L.lines(247, 298, ["보통의 load · store (mov)", "로 레지스터를 읽고 쓴다", "→ memory-mapped I/O (p.18)"], "fg-t fg-t-sm", "start", 22);
    o += lines(404, ["• 둘 다 지금도 쓰인다. 어느 쪽도 크게 낫지는 않다", "  (OSTEP 36.6)"]);
    return o;
  }

  // port-mapped: 주소 공간이 둘이다
  function portSpaces(x0, y0, sc) {
    sc = sc || 1;
    var o = "", w = 120 * sc, h = 150 * sc, gx = x0 + w + 40 * sc;
    o += t(x0 + w / 2, y0 - 8, "memory 공간", "fg-t fg-t-sm fg-t-b", "middle") + L.rect(x0, y0, w, h, "fg-pa", 3) + t(x0 + w / 2, y0 + h / 2 + 4, "RAM", "fg-t fg-t-sm fg-t-b", "middle");
    o += t(gx + w / 2, y0 - 8, "I/O port 공간", "fg-t fg-t-sm fg-t-b", "middle") + L.rect(gx, y0, w, h, "fg-reg", 3);
    o += L.rect(gx, y0 + h * 0.36, w, h * 0.28, "fg-hw", 0) + (sc < 1 ? t(gx + w / 2, y0 + h * 0.5 + 4, "disk", "fg-t fg-t-sm fg-t-b", "middle") : t(gx + w / 2, y0 + h * 0.5 - 2, "disk 레지스터", "fg-t fg-t-sm fg-t-b", "middle") + t(gx + w / 2, y0 + h * 0.5 + 14, "0x1f0~0x1f7", "fg-t fg-t-sm fg-t-mono", "middle"));
    return o;
  }
  function port() {
    var o = title("port-mapped I/O: 전용 명령어로 부른다 (p.17)");
    o += L.rect(180, 50, 100, 34, "fg-os", 5) + t(230, 72, "CPU", "fg-t fg-t-sm fg-t-b", "middle");
    o += portSpaces(40, 140);
    o += L.poly([[196, 84], [100, 114]], "fg-line fg-line-pa", "pa") + t(134, 94, "mov", "fg-t fg-t-sm fg-t-b fg-t-mono", "end");
    o += L.poly([[264, 84], [360, 114]], "fg-line fg-line-os", "os") + t(326, 94, "in · out", "fg-t fg-t-sm fg-t-b fg-t-mono", "start");
    o += L.rect(20, 314, 420, 44, "fg-reg", 4) + t(230, 342, "outb(0x1f2, reg)", "fg-t fg-t-mono fg-t-b", "middle");
    o += lines(388, [
      "• 0x1f2 = port: 어느 장치의 어느 레지스터인지 가리킨다",
      "• reg = 보낼 데이터가 든 CPU 레지스터",
      "• in · out 은 보통 privileged 명령어다 (p.17)",
      "  user 프로그램은 장치를 직접 건드리지 못한다 (OSTEP 36.6)"
    ]);
    return o;
  }

  // memory-mapped: 주소 공간 하나에 I/O 구간이 있다
  function oneSpace(x0, y0, sc, dev) {
    sc = sc || 1;
    var o = "", w = 150 * sc, h = 210 * sc, io0 = y0 + h * 0.48, io1 = y0 + h * 0.7;
    o += t(x0 + w / 2, y0 - 8, "memory 공간 (하나)", "fg-t fg-t-sm fg-t-b", "middle");
    o += L.rect(x0, y0, w, io0 - y0, "fg-pa", 0) + t(x0 + w / 2, (y0 + io0) / 2 + 4, "RAM", "fg-t fg-t-sm fg-t-b", "middle");
    o += L.rect(x0, io0, w, io1 - io0, "fg-hw", 0) + t(x0 + w / 2, (io0 + io1) / 2 + 4, "I/O 구간", "fg-t fg-t-sm fg-t-b", "middle");
    o += L.rect(x0, io1, w, y0 + h - io1, "fg-pa", 0) + t(x0 + w / 2, (io1 + y0 + h) / 2 + 4, "RAM", "fg-t fg-t-sm fg-t-b", "middle");
    if (dev) {
      o += t(x0 + w + 6, y0 + 12, "0x00000", "fg-t fg-t-sm fg-t-mono") + t(x0 + w + 6, y0 + h, "0xFFFFF", "fg-t fg-t-sm fg-t-mono");
      o += L.poly([[x0 + w, (io0 + io1) / 2], [x0 + w + 74, (io0 + io1) / 2]], "fg-line fg-line-os", "os");
      o += L.rect(x0 + w + 78, io0 - 6, 112, io1 - io0 + 12, "fg-hw", 5) + t(x0 + w + 134, (io0 + io1) / 2 - 3, "장치", "fg-t fg-t-sm fg-t-b", "middle") + t(x0 + w + 134, (io0 + io1) / 2 + 13, "레지스터", "fg-t fg-t-sm fg-t-b", "middle");
    }
    return o;
  }
  function mm() {
    var o = title("memory-mapped I/O: 메모리처럼 부른다 (p.18)");
    o += L.rect(55, 50, 100, 34, "fg-os", 5) + t(105, 72, "CPU", "fg-t fg-t-sm fg-t-b", "middle");
    o += L.poly([[105, 84], [105, 120]], "fg-line fg-line-os", "os") + t(114, 106, "mov (load · store)", "fg-t fg-t-sm fg-t-b fg-t-mono");
    o += oneSpace(30, 142, 1, true);
    o += lines(398, [
      "• 장치 레지스터를 메모리 주소처럼 보이게 한다",
      "• OS 는 그 주소에 load(읽기) · store(쓰기) 를 한다",
      "• HW 가 그 load · store 를 RAM 대신 장치로 보낸다",
      "• 새 명령어가 필요 없다는 점이 좋다 (OSTEP 36.6)"
    ]);
    return o;
  }

  function xv6() {
    var o = title("xv6-riscv 는 memory-mapped I/O 를 쓴다");
    var R = [["0x0c000000", "PLIC", "fg-hw"], ["0x10000000", "UART0", "fg-hw fg-hlfill"], ["0x10001000", "VIRTIO0 (disk)", "fg-hw"], ["0x80000000", "RAM (KERNBASE~)", "fg-pa"]];
    R.forEach(function (r, i) {
      var y = 56 + i * 40 + (i === 3 ? 14 : 0);
      o += L.rect(20, y, 230, 32, r[2], 3) + t(30, y + 21, r[0], "fg-t fg-t-sm fg-t-mono") + t(128, y + 21, r[1], "fg-t fg-t-sm fg-t-b");
    });
    o += t(135, 189, "⋮", "fg-t fg-t-dim", "middle");
    o += L.lines(264, 76, ["kernel/memlayout.h 가", "장치마다 물리 주소를", "정해 둔다.", "", "UART0 + 레지스터 번호", "= 그 레지스터의 주소"], "fg-t fg-t-sm", "start", 21);
    o += L.rect(16, 236, 428, 112, "fg-reg", 4);
    o += t(28, 256, "kernel/uart.c  uartputc_sync()", "fg-t fg-t-sm fg-t-dim");
    o += L.lines(28, 282, ["while((ReadReg(LSR) & LSR_TX_IDLE) == 0)", "  ;", "WriteReg(THR, c);"], "fg-t fg-t-sm fg-t-mono", "start", 22);
    o += lines(380, [
      "• ReadReg · WriteReg 는 UART0 + 번호 주소에 하는 load · store 다",
      "   → memory-mapped I/O",
      "• LSR(상태)을 빌 때까지 되풀이해 읽는다 → polling",
      "• THR(데이터)에 CPU 가 한 글자씩 쓴다 → PIO"
    ]);
    return o;
  }

  // 표 한 칸
  function cell(x, y, w, h, a, b, cls) { return L.rect(x, y, w, h, cls || "fg-reg", 3) + t(x + w / 2, y + h / 2 - 4, a, "fg-t fg-t-sm fg-t-b", "middle") + (b ? t(x + w / 2, y + h / 2 + 14, b, "fg-t fg-t-sm", "middle") : ""); }
  var Q3 = [
    ["끝났는지", "누가 확인하나?", ["polling", "CPU 가 확인한다"], ["interrupt", "장치가 알린다"]],
    ["데이터를", "누가 옮기나?", ["PIO", "CPU 가 복사한다"], ["DMA", "장치(DMA)가 복사한다"]],
    ["장치를", "어떻게 부르나?", ["port-mapped I/O", "메모리와 다르게"], ["memory-mapped I/O", "메모리처럼"]]
  ];
  function table(y0, hlRow) {
    var o = t(85, y0 + 16, "질문", "fg-t fg-t-sm fg-t-b fg-t-dim", "middle") + t(223, y0 + 16, "1)", "fg-t fg-t-sm fg-t-b fg-t-dim", "middle") + t(370, y0 + 16, "2)", "fg-t fg-t-sm fg-t-b fg-t-dim", "middle");
    Q3.forEach(function (r, i) {
      var y = y0 + 26 + i * 70, hl = hlRow === i ? " fg-hlfill" : "";
      o += L.rect(16, y, 138, 62, "fg-os" + hl, 3) + t(85, y + 26, r[0], "fg-t fg-t-sm fg-t-b", "middle") + t(85, y + 44, r[1], "fg-t fg-t-sm fg-t-b", "middle");
      o += cell(160, y, 140, 62, r[2][0], r[2][1]) + cell(306, y, 138, 62, r[3][0], r[3][1]);
    });
    return o;
  }
  function three() {
    var o = title("장치와 주고받을 때 정할 세 가지 (p.19)") + table(46);
    o += lines(316, [
      "• 세 질문은 서로 다른 축이다. 한 장치에 대해 따로따로 답한다",
      "• 1) 은 CPU 가 직접 하는 쪽, 2) 는 장치가 맡는 쪽이다",
      "  (3행은 예외: 메모리와 다르게 / 메모리처럼)",
      "• 18-2 · 18-3 · 18-4 가 각각 한 행이다"
    ]);
    return o;
  }
  var EX = [
    ["xv6 UART 출력", "polling", "PIO", "memory-mapped"],
    ["xv6 virtio disk", "interrupt", "DMA", "memory-mapped"],
    ["OSTEP 의 IDE disk", "interrupt*", "PIO", "port-mapped"]
  ];
  function indep() {
    var o = title("세 질문은 서로 독립이다");
    var X = [16, 146, 244, 342], Wd = [126, 94, 94, 102];
    ["장치", "완료 확인", "데이터 이동", "장치 주소"].forEach(function (h, j) { o += t(X[j] + Wd[j] / 2, 62, h, "fg-t fg-t-sm fg-t-b fg-t-dim", "middle"); });
    EX.forEach(function (r, i) {
      var y = 72 + i * 50;
      r.forEach(function (c, j) { o += L.rect(X[j], y, Wd[j], 42, j ? "fg-reg" : "fg-os", 3) + t(X[j] + Wd[j] / 2, y + 26, c, "fg-t fg-t-sm" + (j ? "" : " fg-t-b"), "middle"); });
    });
    o += lines(258, [
      "• 같은 memory-mapped 장치라도 polling · PIO (UART) 일 수도",
      "  interrupt · DMA (virtio disk) 일 수도 있다",
      "• DMA 를 써도 완료는 interrupt 로 알린다 (p.14)",
      "• * IDE 는 명령을 내리기 전 준비 확인을 polling 으로 하고",
      "  (ide_wait_ready), 완료는 interrupt 로 받는다 (OSTEP 36.8)",
      "• 출처: kernel/uart.c · virtio_disk.c, OSTEP 36.8"
    ]);
    return o;
  }
  function both() {
    var o = title("주소 공간이 둘이냐, 하나냐");
    o += t(20, 62, "port-mapped I/O", "fg-t fg-t-b fg-t-os") + portSpaces(24, 96, 0.7);
    o += L.poly([[228, 50], [228, 300]], "fg-line fg-line-faint");
    o += t(244, 62, "memory-mapped I/O", "fg-t fg-t-b fg-t-os") + oneSpace(268, 96, 0.9, false);
    o += lines(336, [
      "• port-mapped: 장치 레지스터가 따로 있는 port 공간에 있다.",
      "  in · out 같은 전용 명령어로만 닿는다 (p.17)",
      "• memory-mapped: 메모리 주소의 한 구간이 장치 레지스터다.",
      "  보통의 load · store 로 닿는다 (p.18)"
    ]);
    return o;
  }

  F["mmio-main"] = {
    title: "장치를 어떻게 부르나?",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "두 방법", caption: "① OS 가 장치 레지스터에 닿는 방법은 두 가지다: 전용 I/O 명령어(port-mapped)와 memory-mapped I/O (p.16).", svg: L.svg(W, H, p16() + calc("전용 명령어 vs 메모리처럼")) },
      { id: "2", label: "②", short: "port", caption: "② port-mapped I/O: 장치 레지스터가 따로 있는 port 공간에 있고, in · out 같은 privileged 명령어로 닿는다. outb(0x1f2, reg) 는 reg 의 데이터를 port 0x1f2 로 보낸다 (p.17).", svg: L.svg(W, H, port() + calc("outb(port, 데이터)")) },
      { id: "3", label: "③", short: "memory", caption: "③ memory-mapped I/O: 메모리 주소의 한 구간을 장치에 배정한다. OS 가 그 주소에 load · store 를 하면 HW 가 RAM 대신 장치로 보낸다 (p.18).", svg: L.svg(W, H, mm() + calc("주소가 I/O 구간이면 장치로")) },
      { id: "4", label: "④", short: "xv6", caption: "④ xv6-riscv 는 UART · virtio disk 를 memory-mapped I/O 로 부른다. uartputc_sync() 는 LSR 을 polling 하고 THR 에 한 글자씩 쓴다 (kernel/memlayout.h, kernel/uart.c).", svg: L.svg(W, H, xv6() + calc("memory-mapped + polling + PIO")) },
      { id: "5", label: "⑤", short: "세 질문", caption: "⑤ 장치와 주고받을 때 정할 것은 셋이다: 누가 확인하나(polling · interrupt), 누가 옮기나(PIO · DMA), 어떻게 부르나(port-mapped · memory-mapped) (p.19).", svg: L.svg(W, H, three() + calc("세 축을 따로 고른다")) },
      { id: "6", label: "⑥", short: "독립", caption: "⑥ 세 질문은 서로 독립이다. 같은 memory-mapped 장치라도 polling · PIO 일 수도, interrupt · DMA 일 수도 있다.", svg: L.svg(W, H, indep() + calc("한 장치 = 세 축의 조합")) }
    ]
  };
  F["mmio-core"] = {
    title: "port-mapped 와 memory-mapped",
    legend: LEGEND.slice(0, 4),
    scenes: [{ id: "0", caption: "port-mapped I/O 는 메모리와 따로 있는 port 공간을 전용 명령어로 부르고, memory-mapped I/O 는 메모리 주소의 한 구간을 보통의 load · store 로 부른다 (p.17~18).", svg: L.svg(W, H, both() + calc("공간 둘 vs 공간 하나")) }]
  };

  // ── 예측: 문장을 읽고 방식을 고른다
  var CH = ["polling", "interrupt", "PIO", "DMA", "port-mapped I/O", "memory-mapped I/O"];
  var QS = [
    { ans: "polling", s: ["CPU 가 Status 레지스터를 되풀이해 읽어", "장치가 끝났는지 확인한다"], why: "CPU 가 직접 확인한다" },
    { ans: "interrupt", s: ["장치가 일을 마치면 CPU 에 신호를 보내고", "OS 의 handler 가 실행된다"], why: "장치가 알린다" },
    { ans: "PIO", s: ["CPU 가 메모리의 데이터를 한 word 씩", "장치의 Data 레지스터에 쓴다"], why: "CPU 가 데이터를 옮긴다" },
    { ans: "DMA", s: ["CPU 는 주소와 크기만 알려 주고,", "복사는 다른 하드웨어가 맡는다"], why: "DMA controller 가 옮긴다" },
    { ans: "port-mapped I/O", s: ["outb(0x1f2, reg) 처럼 I/O 전용", "명령어로 장치 레지스터에 쓴다"], why: "전용 명령어와 port 번호를 쓴다" },
    { ans: "memory-mapped I/O", s: ["주소 0x10000000 에 보통의 store 를 하면", "HW 가 그 값을 UART 로 보낸다"], why: "메모리 주소로 장치에 닿는다" }
  ];
  function pick(k, show) {
    var q = QS[k], o = title("이 문장은 어느 방식인가?");
    o += L.rect(16, 52, 428, 76, "fg-reg", 4) + L.lines(30, 84, q.s, "fg-t", "start", 26);
    o += t(20, 166, "보기 (세 질문의 답 여섯 개)", "fg-t fg-t-sm fg-t-b fg-t-dim");
    CH.forEach(function (c, i) {
      var x = 16 + (i % 2) * 218, y = 180 + Math.floor(i / 2) * 54;
      o += L.rect(x, y, 210, 44, "fg-reg" + (show && c === q.ans ? " fg-hlfill" : ""), 4) + t(x + 105, y + 27, c, "fg-t fg-t-sm fg-t-b", "middle");
    });
    o += t(20, 362, "1행: 누가 확인하나 · 2행: 누가 옮기나 · 3행: 어떻게 부르나", "fg-t fg-t-sm fg-t-dim");
    if (show) o += L.rect(16, 384, 428, 44, "fg-hw", 4) + t(230, 411, q.why, "fg-t fg-t-sm fg-t-b", "middle");
    return o;
  }
  var x = { title: "어느 방식인지 고른다", legend: LEGEND, scenes: [] };
  QS.forEach(function (q, k) {
    x.scenes.push({ id: "q" + (k + 1), caption: "이 문장은 여섯 방식 가운데 어느 것일까?", svg: L.svg(W, H, pick(k, false) + calc("방식 = ?")) });
    x.scenes.push({ id: "a" + (k + 1), caption: q.ans + " 이다. " + q.why + ".", svg: L.svg(W, H, pick(k, true) + calc(q.ans)) });
  });
  F["mmio-x"] = x;
  P["mmio-x"] = {
    fig: "mmio-x",
    placeholder: "방식",
    formatHint: "보기 가운데 하나를 고른다.",
    steps: QS.map(function (q, k) {
      return { id: String(k + 1), answer: q.ans, choices: CH, text: q.s.join(" "), ok: "맞다. " + q.ans + " 다. " + q.why + ".", no: "아니다. 정답은 " + q.ans + " 다. " + q.why + "." };
    }),
    summary: "끝났는지 누가 확인하나(polling · interrupt), 데이터를 누가 옮기나(PIO · DMA), 장치를 어떻게 부르나(port-mapped · memory-mapped) 의 세 축을 따로 고른다."
  };
})(typeof window !== "undefined" ? window : globalThis);
