/* 18-1 I/O 시스템 구조와 canonical device (18강 p.2~9).
 * p.3~5 memory bus(AXI) → general I/O bus(PCIe) → peripheral I/O bus(SCSI · SATA · USB). 빠른 버스일수록 짧고 비싸다
 * p.6~7 레지스터 3개(Status · Command · Data)가 interface, micro-controller · memory · 칩이 internals
 * p.8 세 질문: 완료를 누가 확인하나 · 데이터를 누가 옮기나 · 장치를 어떻게 부르나
 * p.9 4단계: while (STATUS == BUSY) → DATA 에 쓰기 → COMMAND 에 쓰기 → while (STATUS == BUSY).
 *     1 · 4단계가 polling, 2단계가 programmed I/O 다 (OSTEP 36.3, 한국어판 39.3) */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }
  function title(s) { return L.text(16, 30, s, "fg-t fg-t-b", "start"); }
  function lines(y, arr, cls, gap) { return L.lines(20, y, arr, cls || "fg-t fg-t-sm", "start", gap || 22); }
  var LEGEND = [["os", "OS (CPU 에서 도는 코드)"], ["hw", "장치 · 버스"], ["disk", "느린 장치 (disk)"], ["hl", "지금 단계"]];

  // ── ① 버스 계층
  function bus() {
    var o = title("버스는 빠른 것부터 계층으로 나뉜다 (p.3~5)");
    o += L.rect(40, 52, 110, 38, "fg-hw", 4) + L.text(95, 76, "CPU", "fg-t fg-t-b", "middle");
    o += L.rect(230, 52, 130, 38, "fg-pa", 4) + L.text(295, 76, "Memory", "fg-t fg-t-b", "middle");
    o += L.poly([[95, 90], [95, 118]], "fg-line") + L.poly([[295, 90], [295, 118]], "fg-line");
    o += L.poly([[20, 118], [440, 118]], "fg-line") + L.text(440, 138, "memory bus (예: AXI)", "fg-t fg-t-sm fg-t-b", "end");
    o += L.poly([[180, 118], [180, 300]], "fg-line fg-line-faint");
    o += L.poly([[20, 208], [440, 208]], "fg-line") + L.text(440, 200, "general I/O bus (예: PCIe)", "fg-t fg-t-sm fg-t-b", "end");
    o += L.poly([[95, 208], [95, 224]], "fg-line") + L.rect(40, 224, 110, 30, "fg-hw", 4) + L.text(95, 244, "Graphics", "fg-t fg-t-sm", "middle");
    o += L.poly([[20, 300], [440, 300]], "fg-line") + L.text(440, 292, "peripheral I/O bus (예: SCSI · SATA · USB)", "fg-t fg-t-sm fg-t-b", "end");
    [30, 110, 190, 270].forEach(function (x) { o += L.poly([[x + 30, 300], [x + 30, 318]], "fg-line") + L.rect(x, 318, 60, 32, "fg-disk", 8) + L.text(x + 30, 339, "disk", "fg-t fg-t-sm", "middle"); });
    o += lines(390, [
      "• CPU 와 메모리는 memory bus 로 이어진다 (p.3)",
      "• 빠른 버스일수록 짧아야 해서 장치를 꽂을 자리가 적고,",
      "  만들기도 비싸다 (p.5)",
      "• 그래서 GPU 처럼 빠른 장치는 CPU 가까이 두고,",
      "  HDD 처럼 느린 장치는 아래 버스에 많이 단다 (p.5)"
    ]);
    return o;
  }

  // ── ② canonical device
  function regs(x, y, hl) {
    var o = "", R = [["Status", 68], ["Command", 88], ["Data", 60]];
    R.forEach(function (r) {
      o += L.rect(x, y, r[1], 32, hl === r[0] ? "fg-reg fg-hlfill" : "fg-reg", 3) + L.text(x + r[1] / 2, y + 21, r[0], "fg-t fg-t-sm fg-t-b", "middle");
      x += r[1] + 6;
    });
    return o;
  }
  var RX = { Status: 228, Command: 312, Data: 392 };   // regs(194, …) 일 때 각 레지스터의 가운데
  function device() {
    var o = title("장치 = interface + internals (p.6~7)");
    o += L.rect(24, 50, 412, 250, "fg-reg", 6) + L.text(230, 290, "canonical device", "fg-t fg-t-sm fg-t-b fg-t-dim", "middle");
    o += L.text(40, 96, "interface", "fg-t fg-t-sm fg-t-b", "start") + regs(150, 75);
    o += L.poly([[36, 134], [424, 134]], "fg-line fg-line-faint");
    o += L.text(40, 164, "internals (장치마다 다르다)", "fg-t fg-t-sm fg-t-b", "start");
    o += L.lines(56, 192, ["micro-controller (CPU) 가 firmware 를 돌린다", "memory (DRAM 이나 SRAM, 또는 둘 다)", "그 밖의 장치 전용 칩"], "fg-t fg-t-sm", "start", 24);
    o += lines(336, [
      "• Status: 장치의 지금 상태를 본다",
      "• Command: 장치에 할 일을 시킨다",
      "• Data: 장치에 데이터를 주거나 받는다",
      "• OS 는 이 세 레지스터를 읽고 써서 장치를 다룬다 (p.6)",
      "• internals 는 감춰져 있다. OS 는 interface 만 본다"
    ]);
    return o;
  }

  // ── ③~⑥ 4단계 프로토콜. k = 0(번호만) · 1~4(그 단계 강조). blank: 그 줄을 □ 로 가린다(예측 문제), upto: 그 줄까지만 보인다
  var CODE = [
    ["while (STATUS == BUSY)", 1], ["    ;   // 장치가 한가해질 때까지", 1],
    ["write data to DATA register", 2], ["write command to COMMAND register", 3],
    ["while (STATUS == BUSY)", 4], ["    ;   // 요청이 끝날 때까지", 4]
  ];
  var MARK = ["", "①", "②", "③", "④"];
  function code(k, o2) {
    o2 = o2 || {};
    var o = L.rect(16, 44, 428, 162, "fg-reg", 4), shown = {};
    CODE.forEach(function (c, i) {
      if (o2.upto != null && i > o2.upto) return;
      var y = 70 + i * 24;
      if (k && c[1] === k) o += L.rect(22, y - 17, 416, 23, "fg-hlfill", 2);
      var s = c[0];
      if (o2.blank === i) s = s.replace(/STATUS|DATA|COMMAND/, "□");
      o += L.text(30, y, s, "fg-t fg-t-mono", "start");
      if (!shown[c[1]]) { shown[c[1]] = 1; o += L.text(428, y, MARK[c[1]], "fg-t fg-t-b" + (k === c[1] ? "" : " fg-t-dim"), "end"); }
    });
    return o;
  }
  // 아래쪽: OS 상자와 장치 상자. act: { reg, dir: "read"|"write", label, state }
  function wire(act) {
    var o = L.rect(20, 244, 110, 60, "fg-os", 6) + L.text(75, 270, "OS", "fg-t fg-t-b", "middle") + L.text(75, 290, "(CPU)", "fg-t fg-t-sm", "middle");
    o += L.rect(180, 226, 260, 150, "fg-reg", 6) + regs(194, 240, act && act.reg) + L.text(428, 366, "장치", "fg-t fg-t-sm fg-t-b fg-t-dim", "end");
    if (act) {
      var x = RX[act.reg];
      o += act.dir === "write" ? L.poly([[130, 296], [x, 296], [x, 276]], "fg-line fg-line-os", "os") : L.poly([[x, 276], [x, 296], [134, 296]], "fg-line fg-line-os", "os");
      o += L.text(194, 318, act.label, "fg-t fg-t-sm fg-t-b fg-t-os", "start");
      o += L.lines(194, 342, act.state, "fg-t fg-t-sm", "start", 18);
    }
    return o;
  }
  var ACT = [null,
    { reg: "Status", dir: "read", label: "Status 를 읽고 또 읽는다", state: ["Status = BUSY 이면 다시 읽는다"] },
    { reg: "Data", dir: "write", label: "보낼 데이터를 Data 에 쓴다", state: ["CPU 가 word 단위로 직접 쓴다"] },
    { reg: "Command", dir: "write", label: "할 일을 Command 에 쓴다", state: ["명령이 들어오면 장치가 시작한다"] },
    { reg: "Status", dir: "read", label: "끝났는지 다시 읽는다", state: ["BUSY 가 풀리면 끝났다", "(성공 · 실패 코드를 받는다)"] }
  ];
  var NOTE = [null,
    ["• 장치가 앞의 일을 하고 있으면 새 명령을 받을 수 없다", "• 상태를 되풀이해 읽으며 기다린다: polling 이다"],
    ["• 예: disk 에 쓸 4 KB 블록을 Data 레지스터로 보낸다", "• CPU 가 데이터를 옮긴다: programmed I/O (PIO) 다"],
    ["• 데이터가 준비됐다고 보고 장치가 명령을 실행한다", "• 이때부터 장치가 일한다. CPU 는 할 일이 없다"],
    ["• 다시 polling 이다. 장치가 끝낼 때까지 CPU 가 돈다", "• 간단하고 잘 동작하지만 CPU 시간을 버린다 (p.10)"]
  ];
  function proto(k) {
    var o = title("OS 가 장치를 쓰는 4단계 (p.9)") + code(k) + wire(ACT[k]);
    if (k) o += lines(410, NOTE[k]);
    else o += lines(410, ["• 1 · 4단계는 기다리고, 2 · 3단계는 레지스터에 쓴다", "• 레지스터 세 개만으로 어떤 장치든 이렇게 다룬다"]);
    return o;
  }

  // ── ⑦ 세 질문
  function three(hl) {
    var o = title("장치와 주고받을 때 정할 세 가지 (p.8)");
    var X = [16, 156, 302], Wd = [140, 146, 142], y0 = 50;
    var rows = [
      ["", "1)", "2)"],
      ["끝났는지 누가 보나", "CPU 가 확인한다", "장치가 알린다"],
      ["데이터를 누가 옮기나", "CPU 가 복사한다", "장치가 메모리에서"],
      ["장치를 어떻게 부르나", "메모리와 다르게", "메모리처럼"]
    ];
    var ans = [null, ["polling", "interrupt"], ["PIO", "DMA"], ["port-mapped I/O", "memory-mapped I/O"]];
    rows.forEach(function (r, i) {
      var y = y0 + (i ? 30 + (i - 1) * 62 : 0), h = i ? 62 : 30;
      r.forEach(function (c, j) {
        o += L.rect(X[j], y, Wd[j], h, i === 0 || j === 0 ? "fg-reg" : (hl === i ? "fg-cell fg-hlfill" : "fg-cell"), 0);
        if (i === 0) { o += L.text(X[j] + Wd[j] / 2, y + 20, c, "fg-t fg-t-sm fg-t-b", "middle"); return; }
        o += L.text(X[j] + Wd[j] / 2, y + (j === 0 ? 36 : 26), c, "fg-t fg-t-sm" + (j === 0 ? " fg-t-b" : ""), "middle");
        if (j > 0) o += L.text(X[j] + Wd[j] / 2, y + 48, ans[i][j - 1], "fg-t fg-t-sm fg-t-b fg-t-os", "middle");
      });
    });
    o += lines(300, [
      "• p.9 의 4단계는 polling + PIO 다",
      "• 세 질문은 서로 독립이다. 하나를 골라도",
      "  나머지 둘이 정해지지 않는다",
      "  예: DMA 를 써도 장치는 polling 으로 확인할 수 있고,",
      "       memory-mapped I/O 로 polling 을 할 수도 있다",
      "• 답은 18-2 (확인) · 18-3 (이동) · 18-4 (주소) 에서 본다 (p.19)"
    ]);
    return o;
  }

  F["io-main"] = {
    title: "OS 는 장치와 어떻게 주고받나?",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "버스 계층", caption: "① CPU · 메모리는 memory bus, 빠른 장치는 PCIe, 느린 장치는 SATA · USB 에 붙는다. 빠른 버스일수록 짧고 비싸서 계층으로 나눈다 (p.3~5).", svg: L.svg(W, H, bus() + calc("빠를수록 짧고 비싸다 → 계층")) },
      { id: "2", label: "②", short: "canonical device", caption: "② 장치는 OS 에 보이는 interface(레지스터 3개)와 감춰진 internals 로 나뉜다 (p.6~7).", svg: L.svg(W, H, device() + calc("Status · Command · Data")) },
      { id: "3", label: "③", short: "1 기다린다", caption: "③ 1단계: Status 가 BUSY 인 동안 되풀이해 읽는다. 장치가 한가해질 때까지 기다리는 polling 이다 (p.9).", svg: L.svg(W, H, proto(1) + calc("① while (STATUS == BUSY)")) },
      { id: "4", label: "④", short: "2 Data", caption: "④ 2단계: 데이터를 Data 레지스터에 쓴다. CPU 가 데이터를 직접 옮기므로 programmed I/O(PIO) 다 (p.9).", svg: L.svg(W, H, proto(2) + calc("② Data 에 쓰기 (PIO)")) },
      { id: "5", label: "⑤", short: "3 Command", caption: "⑤ 3단계: 명령을 Command 레지스터에 쓴다. 이 쓰기가 장치를 출발시킨다 (p.9).", svg: L.svg(W, H, proto(3) + calc("③ Command 에 쓰기 → 장치 시작")) },
      { id: "6", label: "⑥", short: "4 기다린다", caption: "⑥ 4단계: 끝났는지 Status 를 다시 되풀이해 읽는다. 장치가 일하는 동안 CPU 는 기다리기만 한다 (p.9~10).", svg: L.svg(W, H, proto(4) + calc("④ while (STATUS == BUSY)")) },
      { id: "7", label: "⑦", short: "세 질문", caption: "⑦ 정할 것은 세 가지다: 완료 확인(polling · interrupt), 데이터 이동(PIO · DMA), 장치 주소(port-mapped · memory-mapped). 셋은 서로 독립이다 (p.8 · p.19).", svg: L.svg(W, H, three() + calc("확인 · 이동 · 주소")) }
    ]
  };
  F["io-core"] = {
    title: "레지스터 세 개와 4단계",
    legend: LEGEND.slice(0, 2),
    scenes: [{ id: "0", caption: "OS 는 Status · Command · Data 레지스터를 읽고 써서 장치를 다룬다. 기다리기 → 데이터 쓰기 → 명령 쓰기 → 기다리기의 4단계다 (p.6~9).", svg: L.svg(W, H, proto(0) + calc("기다림 → Data → Command → 기다림")) }]
  };

  // ── 예측: 4단계의 빈칸과 방식 이름
  function qcode(blank, upto) { return title("OS 가 장치를 쓰는 4단계 (p.9)") + code(0, { blank: blank, upto: upto }) + wire(null); }
  var REG = ["STATUS", "COMMAND", "DATA"];
  var X = [
    { id: "1", q: qcode(0, 1) + calc("□ 에 들어갈 레지스터는?"), qc: "1단계: 장치가 새 명령을 받을 수 있을 때까지 어느 레지스터를 되풀이해 읽을까?",
      a: proto(1) + calc("STATUS 를 읽는다"), ac: "STATUS 다. BUSY 인 동안 되풀이해 읽는다." },
    { id: "2", q: qcode(2, 2) + calc("□ 에 들어갈 레지스터는?"), qc: "2단계: 보낼 데이터는 어느 레지스터에 쓸까?",
      a: proto(2) + calc("DATA 에 쓴다"), ac: "DATA 다. 데이터를 먼저 넣어 둔다." },
    { id: "3", q: qcode(3, 3) + calc("□ 에 들어갈 레지스터는?"), qc: "3단계: 장치를 출발시키려면 어느 레지스터에 쓸까?",
      a: proto(3) + calc("COMMAND 에 쓴다"), ac: "COMMAND 다. 명령을 쓰면 장치가 일을 시작한다. 그래서 DATA 를 먼저 쓴다." },
    { id: "4", q: qcode(4, 4) + calc("□ 에 들어갈 레지스터는?"), qc: "4단계: 요청이 끝났는지는 어느 레지스터로 알까?",
      a: proto(4) + calc("STATUS 를 다시 읽는다"), ac: "STATUS 다. BUSY 가 풀릴 때까지 다시 되풀이해 읽는다." },
    { id: "5", q: title("OS 가 장치를 쓰는 4단계 (p.9)") + code(2) + wire(null) + calc("2단계의 방식 이름은?"), qc: "2단계처럼 CPU 가 데이터를 직접 장치로 옮기는 방식을 무엇이라 부를까?",
      a: proto(2) + calc("programmed I/O (PIO)"), ac: "programmed I/O(PIO)다. 장치가 메모리에서 직접 가져가면 DMA 다(18-3)." },
    { id: "6", q: title("OS 가 장치를 쓰는 4단계 (p.9)") + code(4) + wire(null) + calc("1 · 4단계의 방식 이름은?"), qc: "1 · 4단계처럼 상태 레지스터를 되풀이해 읽으며 기다리는 방식을 무엇이라 부를까?",
      a: proto(4) + calc("polling"), ac: "polling 이다. 장치가 끝났을 때 CPU 에 알리게 하면 interrupt 다(18-2)." }
  ];
  var x = { title: "4단계의 빈칸을 채운다", legend: LEGEND, scenes: [] };
  X.forEach(function (t) { x.scenes.push({ id: "q" + t.id, caption: t.qc, svg: L.svg(W, H, t.q) }); x.scenes.push({ id: "a" + t.id, caption: t.ac, svg: L.svg(W, H, t.a) }); });
  F["io-x"] = x;
  P["io-x"] = {
    fig: "io-x",
    steps: [
      { id: "1", answer: "STATUS", choices: REG, text: "1단계에서 되풀이해 읽는 레지스터는?", ok: "맞다. STATUS 가 BUSY 인 동안 기다린다.", no: "아니다. 정답은 STATUS 다. 상태를 알려 주는 레지스터다." },
      { id: "2", answer: "DATA", choices: REG, text: "2단계에서 보낼 데이터를 쓰는 레지스터는?", ok: "맞다. DATA 에 데이터를 쓴다.", no: "아니다. 정답은 DATA 다. COMMAND 를 먼저 쓰면 데이터가 준비되기 전에 장치가 시작한다." },
      { id: "3", answer: "COMMAND", choices: REG, text: "3단계에서 장치를 출발시키는 레지스터는?", ok: "맞다. COMMAND 에 쓰면 장치가 명령을 실행한다.", no: "아니다. 정답은 COMMAND 다." },
      { id: "4", answer: "STATUS", choices: REG, text: "4단계에서 끝났는지 확인하는 레지스터는?", ok: "맞다. 다시 STATUS 를 읽는다.", no: "아니다. 정답은 STATUS 다. 1단계와 같은 반복문이다." },
      { id: "5", answer: "programmed I/O", choices: ["programmed I/O", "direct memory access", "interrupt"], text: "2단계처럼 CPU 가 데이터를 옮기는 방식은?", ok: "맞다. programmed I/O(PIO)다.", no: "아니다. 정답은 programmed I/O 다. DMA 는 CPU 대신 DMA controller 가 옮긴다." },
      { id: "6", answer: "polling", choices: ["polling", "interrupt", "programmed I/O"], text: "1 · 4단계처럼 상태를 되풀이해 읽으며 기다리는 방식은?", ok: "맞다. polling 이다.", no: "아니다. 정답은 polling 이다. interrupt 는 장치가 끝났을 때 CPU 에 알리는 방식이다." }
    ],
    summary: "STATUS 를 읽으며 기다리고(polling) → DATA 에 데이터를 쓰고(PIO) → COMMAND 에 명령을 쓰고 → STATUS 를 읽으며 끝나기를 기다린다. 순서를 바꾸면 데이터가 준비되기 전에 장치가 시작한다."
  };
})(typeof window !== "undefined" ? window : globalThis);
