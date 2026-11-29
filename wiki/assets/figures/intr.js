/* 18-2 끝났는지 어떻게 아나: polling 과 interrupt (18강 p.10~12).
 * p.10 CPU: 1×5 p×5 1×5, Disk: 가운데 1×5. "waiting IO" 동안 CPU 는 Status 만 읽는다
 * p.11 CPU: 1×5 2×5 1×5, Disk: 가운데 1×5. task 1 을 재우고 task 2 로 context switch, 끝나면 interrupt 로 깨운다
 * p.12 장치가 빠르면 interrupt 가 오히려 느리다(context switch 가 비싸다). 빠르면 poll, 느리면 interrupt
 * OSTEP 36.4 (한국어판 39.4): two-phase(hybrid), livelock, coalescing
 * 비용 모형(이 위키): polling 이 버리는 CPU 시간 = 장치 시간 D, interrupt 의 추가 비용 = context switch 2번(2S). handler 시간은 0 으로 둔다 */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520, X0 = 64, CW = 25;
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }
  function title(s) { return L.text(16, 30, s, "fg-t fg-t-b", "start"); }
  function lines(y, arr, cls, gap) { return L.lines(20, y, arr, cls || "fg-t fg-t-sm", "start", gap || 22); }
  var LEGEND = [["va", "task 1"], ["pa", "task 2"], ["exc", "polling (기다림)"], ["os", "context switch"], ["disk", "disk 가 task 1 의 요청을 처리"]];
  var MAP = { "1": ["fg-va", "1"], "2": ["fg-pa", "2"], p: ["fg-exc", "p"], s: ["fg-os", "s"], d: ["fg-disk", "1"] };

  // 시간 막대 한 줄. s 의 글자 하나가 한 칸이다(공백은 빈칸)
  function bar(y, s, label) {
    var o = L.text(20, y + 17, label, "fg-t fg-t-sm fg-t-b", "start");
    for (var i = 0; i < s.length; i++) {
      var m = MAP[s[i]]; if (!m) continue;
      o += L.rect(X0 + i * CW, y, CW - 3, 24, m[0], 2) + L.text(X0 + i * CW + (CW - 3) / 2, y + 17, m[1], "fg-t fg-t-sm fg-t-b", "middle");
    }
    return o;
  }
  function bx(i) { return X0 + i * CW - 1.5; }      // i번째 칸의 왼쪽 경계
  function bracket(i, j, y, s, cls) {
    return L.poly([[bx(i), y], [bx(i), y - 7], [bx(j), y - 7], [bx(j), y]], "fg-line " + (cls || "fg-line-exc")) + L.text((bx(i) + bx(j)) / 2, y - 13, s, "fg-t fg-t-sm fg-t-b fg-t-exc", "middle");
  }
  function up(i, y1, y2, s, anchor) { return L.poly([[bx(i), y1], [bx(i), y2]], "fg-line fg-line-os", "os") + L.text(bx(i) + (anchor === "end" ? 4 : -4), y1 + 16, s, "fg-t fg-t-sm fg-t-b fg-t-os", anchor || "start"); }

  var POLL = "11111ppppp11111", INTR = "111112222211111", DISK = "     ddddd";

  function polling() {
    var o = title("polling: 끝날 때까지 CPU 가 돈다 (p.10)");
    o += bracket(5, 10, 92, "waiting I/O") + bar(100, POLL, "CPU") + bar(140, DISK, "Disk");
    o += lines(212, [
      "• task 1 이 disk 에 I/O 를 낸다. disk 가 일하는 동안",
      "  CPU 는 Status 레지스터를 되풀이해 읽는다 (p)",
      "• 장점: 간단하고 잘 동작한다",
      "• 단점: 기다리는 동안 CPU 시간을 버린다",
      "  그 시간에 다른 ready 프로세스를 돌리면 CPU 를",
      "  더 잘 쓴다 (p.10)"
    ]);
    o += L.rect(20, 360, 420, 56, "fg-reg", 4) + L.text(230, 384, "CPU 의 15칸 중 task 1 이 10칸, 기다림(p)이 5칸", "fg-t fg-t-sm fg-t-b", "middle") + L.text(230, 404, "disk 가 일하는 동안 CPU 는 쓸모 있는 일을 하지 않는다", "fg-t fg-t-sm", "middle");
    return o;
  }
  function interrupt() {
    var o = title("interrupt: 기다리는 동안 다른 일을 한다 (p.11)");
    o += bar(100, INTR, "CPU") + bar(140, DISK, "Disk");
    o += up(5, 196, 168, "① task 1 을 재우고 task 2 로", "end") + up(10, 222, 168, "② interrupt → task 1 을 깨운다", "start");
    o += lines(272, [
      "• 요청을 낸 프로세스를 재우고(sleep), 다른 task 로",
      "  context switch 한다 (p.11)",
      "• 장치가 끝나면 interrupt 를 건다. OS 의 interrupt",
      "  handler 가 기다리던 task 1 을 깨운다",
      "• CPU 와 disk 가 동시에 일한다. 15칸이 모두 쓰인다"
    ]);
    o += L.text(20, 410, "※ 그림은 context switch 와 handler 의 시간을 0 으로 그렸다", "fg-t fg-t-sm fg-t-dim", "start");
    return o;
  }
  function fast() {
    var o = title("장치가 빠르면 polling 이 낫다 (p.12)");
    o += L.text(20, 62, "polling", "fg-t fg-t-b fg-t-exc", "start") + bar(72, "11111p11111", "CPU") + bar(104, "     d", "Disk");
    o += L.text(20, 162, "interrupt", "fg-t fg-t-b fg-t-os", "start") + bar(172, "11111ss11111", "CPU") + bar(204, "     d", "Disk");
    o += L.text(bx(11) + 6, 89, "← 먼저 끝난다", "fg-t fg-t-sm fg-t-b", "start");
    o += lines(272, [
      "• disk 가 1칸 만에 끝나는 빠른 장치라고 하자",
      "• interrupt 는 context switch(s)를 두 번 한다:",
      "  task 2 로 갔다가, interrupt 를 받고 task 1 로 돌아온다",
      "• switch 비용이 장치 시간보다 크면 interrupt 가 더 느리다",
      "• 경험칙: 빠른 장치는 polling, 느린 장치는 interrupt (p.12)"
    ]);
    return o;
  }
  function cost() {
    var o = title("어느 쪽이 CPU 를 덜 버리나? (위키의 비용 모형)");
    o += L.rect(16, 48, 428, 128, "fg-reg", 4);
    o += L.lines(30, 76, [
      "polling   : 버리는 시간 = 장치 시간 D",
      "interrupt : 더 드는 시간 = switch 2번 = 2 × S",
      "",
      "D > 2S → interrupt,   D < 2S → polling"
    ], "fg-t fg-t-mono", "start", 26);
    o += L.text(20, 212, "예 1. disk 읽기 D = 10 ms, S = 4 µs", "fg-t fg-t-b", "start");
    o += L.lines(36, 238, ["polling 10,000 µs  vs  interrupt 8 µs → interrupt"], "fg-t fg-t-mono", "start", 24);
    o += L.text(20, 290, "예 2. 빠른 장치 D = 3 µs, S = 4 µs", "fg-t fg-t-b", "start");
    o += L.lines(36, 316, ["polling 3 µs  vs  interrupt 8 µs → polling"], "fg-t fg-t-mono", "start", 24);
    o += lines(370, [
      "• S 는 context switch 한 번의 비용이다. interrupt 를 쓰면",
      "  다른 task 로 한 번, 돌아올 때 한 번 switch 한다",
      "• 실제로는 interrupt handler 시간도 더해진다",
      "• 문제가 비용 항목을 주면 그 항목을 그대로 더한다"
    ]);
    return o;
  }
  function more() {
    var o = title("둘을 섞어 쓰는 방법 (OSTEP 36.4)");
    var B = [
      ["two-phase (hybrid)", ["잠깐 polling 하다가, 그래도 안 끝나면", "interrupt 로 바꾼다. 장치 속도를 모를 때 쓴다"]],
      ["livelock", ["패킷마다 interrupt 가 오면 OS 가 handler 만", "돌다가 프로세스를 못 돌린다. 이때는 polling 이 낫다"]],
      ["coalescing (병합)", ["interrupt 를 조금 미뤄 여러 완료를 한 번에", "알린다. 오버헤드는 줄고 지연은 는다"]]
    ];
    B.forEach(function (b, i) {
      var y = 52 + i * 112;
      o += L.rect(16, y, 428, 96, "fg-reg", 4) + L.text(30, y + 26, b[0], "fg-t fg-t-b fg-t-os", "start") + L.lines(30, y + 54, b[1], "fg-t fg-t-sm", "start", 22);
    });
    o += lines(410, ["• 슬라이드에는 없고 OSTEP 의 보충이다", "• 셋 다 interrupt 의 비용과 polling 의 낭비를 절충한다"]);
    return o;
  }
  function both() {
    var o = title("polling 과 interrupt (p.10~11)");
    o += L.text(20, 66, "polling", "fg-t fg-t-b fg-t-exc", "start") + bar(78, POLL, "CPU") + bar(110, DISK, "Disk");
    o += L.text(20, 182, "interrupt", "fg-t fg-t-b fg-t-os", "start") + bar(194, INTR, "CPU") + bar(226, DISK, "Disk");
    o += lines(300, ["• polling: disk 를 기다리는 동안 CPU 가 Status 를 읽는다", "• interrupt: 그동안 task 2 를 돌리고, 끝나면 알림을 받는다", "• 장치가 빠르면 context switch 비용 때문에 polling 이 낫다"]);
    return o;
  }

  F["intr-main"] = {
    title: "장치가 끝난 것을 어떻게 아나?",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "polling", caption: "① polling: disk 가 일하는 동안 CPU 는 Status 를 되풀이해 읽는다(p). 간단하지만 CPU 시간을 버린다 (p.10).", svg: L.svg(W, H, polling() + calc("기다리는 동안 CPU 는 놀고 있다")) },
      { id: "2", label: "②", short: "interrupt", caption: "② interrupt: task 1 을 재우고 task 2 를 돌린다. disk 가 끝나면 interrupt 로 task 1 을 깨운다. CPU 와 disk 가 함께 일한다 (p.11).", svg: L.svg(W, H, interrupt() + calc("CPU 와 disk 가 겹쳐서 일한다")) },
      { id: "3", label: "③", short: "빠른 장치", caption: "③ 장치가 빠르면 interrupt 의 context switch 두 번이 장치 시간보다 비싸다. 빠르면 polling, 느리면 interrupt 다 (p.12).", svg: L.svg(W, H, fast() + calc("빠르면 poll, 느리면 interrupt")) },
      { id: "4", label: "④", short: "비용 비교", caption: "④ polling 은 장치 시간 D 를 버리고, interrupt 는 switch 두 번(2S)을 더 쓴다. D 와 2S 중 작은 쪽을 고른다 (이 위키의 비용 모형).", svg: L.svg(W, H, cost() + calc("D 와 2S 를 비교한다")) },
      { id: "5", label: "⑤", short: "섞어 쓰기", caption: "⑤ OSTEP 의 보충: 잠깐 polling 하다 interrupt 로 바꾸는 two-phase, interrupt 폭주(livelock), 여러 interrupt 를 묶는 coalescing.", svg: L.svg(W, H, more() + calc("hybrid · livelock · coalescing")) }
    ]
  };
  F["intr-core"] = {
    title: "기다릴까, 다른 일을 할까",
    legend: LEGEND.slice(0, 3).concat([LEGEND[4]]),
    scenes: [{ id: "0", caption: "polling 은 장치를 기다리며 CPU 를 쓰고, interrupt 는 그동안 다른 task 를 돌린 뒤 알림을 받는다 (p.10~11).", svg: L.svg(W, H, both() + calc("기다림(p) 대신 task 2")) }]
  };

  // ── 예측: 그림 읽기와 비용 비교
  function model(rows) { return L.rect(16, 48, 428, 92, "fg-reg", 4) + L.lines(30, 76, rows, "fg-t fg-t-mono", "start", 26); }
  var MD = ["polling  : CPU 가 버리는 시간 = D", "interrupt: 더 드는 시간 = 2 × S"];
  var X = [
    { id: "1", q: title("polling 그림 (p.10)") + bar(100, POLL, "CPU") + bar(140, DISK, "Disk") + calc("task 1 이 쓴 칸 = ?"), qc: "polling 그림에서 CPU 의 15칸 중 task 1 을 실행한 칸은 몇 칸일까?",
      a: polling() + calc("task 1: 10칸"), ac: "10칸이다. 나머지 5칸은 disk 를 기다리며 Status 를 읽었다(p)." },
    { id: "2", q: title("interrupt 그림 (p.11)") + bar(100, INTR, "CPU") + bar(140, DISK, "Disk") + calc("task 2 가 쓴 칸 = ?"), qc: "interrupt 그림에서 task 2 는 몇 칸을 받았을까?",
      a: interrupt() + calc("task 2: 5칸"), ac: "5칸이다. polling 이었다면 기다림(p)으로 버렸을 칸을 task 2 가 쓴다." },
    { id: "3", q: title("느린 장치: disk 읽기") + model(MD) + lines(190, ["D = 2 ms, S = 5 µs", "", "polling 이 버리는 CPU 시간은 몇 µs 인가?"], "fg-t") + calc("polling 의 낭비 (µs) = ?"), qc: "D = 2 ms 이면 polling 은 CPU 시간을 몇 µs 버릴까?",
      a: title("느린 장치: disk 읽기") + model(MD) + lines(190, ["D = 2 ms = 2,000 µs", "polling 은 장치 시간 전체를 기다린다"], "fg-t") + calc("2,000 µs"), ac: "2 ms = 2,000 µs 다. polling 은 장치 시간 전체를 기다린다." },
    { id: "4", q: title("느린 장치: disk 읽기") + model(MD) + lines(190, ["D = 2 ms, S = 5 µs", "", "interrupt 가 더 쓰는 CPU 시간은 몇 µs 인가?"], "fg-t") + calc("interrupt 의 추가 비용 (µs) = ?"), qc: "같은 조건에서 interrupt 를 쓰면 CPU 시간을 몇 µs 더 쓸까?",
      a: title("느린 장치: disk 읽기") + model(MD) + lines(190, ["2 × S = 2 × 5 = 10 µs", "polling 의 2,000 µs 보다 훨씬 적다 → interrupt"], "fg-t") + calc("10 µs → interrupt"), ac: "switch 두 번이라 10 µs 다. polling 의 2,000 µs 보다 훨씬 적으니 interrupt 가 낫다." },
    { id: "5", q: title("빠른 장치") + model(MD) + lines(190, ["D = 4 µs, S = 5 µs", "", "interrupt 를 쓰면 polling 보다", "CPU 시간을 몇 µs 더 쓰나?"], "fg-t") + calc("차이 (µs) = ?"), qc: "D = 4 µs 인 빠른 장치라면 interrupt 는 polling 보다 몇 µs 를 더 쓸까?",
      a: title("빠른 장치") + model(MD) + lines(190, ["polling 4 µs, interrupt 2 × 5 = 10 µs", "interrupt 가 6 µs 더 쓴다 → polling (p.12)"], "fg-t") + calc("6 µs 손해 → polling"), ac: "10 − 4 = 6 µs 를 더 쓴다. 빠른 장치에는 polling 이 낫다 (p.12)." },
    { id: "6", q: title("갈림길") + model(MD) + lines(190, ["S = 5 µs 일 때", "", "장치 시간 D 가 몇 µs 보다 길어야", "interrupt 가 이득인가?"], "fg-t") + calc("D > ? µs"), qc: "S = 5 µs 이면 장치 시간이 몇 µs 보다 길어야 interrupt 가 이득일까?",
      a: title("갈림길") + model(MD) + lines(190, ["D > 2 × S = 10 µs 이면 interrupt", "D < 10 µs 이면 polling"], "fg-t") + calc("D > 10 µs"), ac: "D > 2S = 10 µs 이면 interrupt 가 이득이다." }
  ];
  var x = { title: "polling 과 interrupt 를 숫자로 비교한다", legend: LEGEND, scenes: [] };
  X.forEach(function (t) { x.scenes.push({ id: "q" + t.id, caption: t.qc, svg: L.svg(W, H, t.q) }); x.scenes.push({ id: "a" + t.id, caption: t.ac, svg: L.svg(W, H, t.a) }); });
  F["intr-x"] = x;
  var count = function (s, c) { return s.split("").filter(function (ch) { return ch === c; }).length; };
  P["intr-x"] = {
    fig: "intr-x",
    placeholder: "숫자",
    formatHint: "숫자만 적는다. 단위(µs)는 쓰지 않는다.",
    steps: [
      { id: "1", answer: count(POLL, "1"), text: "polling 그림에서 task 1 을 실행한 칸 수는?", ok: "맞다. 10칸이다. 5칸은 기다림이다.", no: "아니다. 정답은 10칸이다. 파란 칸(1)을 센다.", hints: [[15, "p 칸은 task 1 의 일이 아니다. Status 를 읽으며 기다린 칸이다."]] },
      { id: "2", answer: count(INTR, "2"), text: "interrupt 그림에서 task 2 가 받은 칸 수는?", ok: "맞다. 5칸이다. disk 가 일하는 동안이다.", no: "아니다. 정답은 5칸이다. 초록 칸(2)을 센다." },
      { id: "3", answer: 2000, meta: { D: 2000, S: 5 }, text: "D = 2 ms 이면 polling 이 버리는 CPU 시간은 몇 µs 인가?", ok: "맞다. 2 ms = 2,000 µs 다.", no: "아니다. 정답은 2,000 µs 다. 1 ms = 1,000 µs 다.", hints: [[2, "단위가 µs 다. 2 ms = 2,000 µs 다."]] },
      { id: "4", answer: 10, meta: { S: 5 }, text: "같은 조건에서 interrupt 가 더 쓰는 CPU 시간은 몇 µs 인가?", ok: "맞다. switch 두 번, 10 µs 다. interrupt 가 낫다.", no: "아니다. 정답은 10 µs 다. task 2 로 한 번, 돌아올 때 한 번 switch 한다.", hints: [[5, "switch 는 두 번이다. 돌아올 때도 한다."]] },
      { id: "5", answer: 6, meta: { D: 4, S: 5 }, text: "D = 4 µs 이면 interrupt 는 polling 보다 몇 µs 를 더 쓰나?", ok: "맞다. 10 − 4 = 6 µs 다. 빠른 장치는 polling 이 낫다.", no: "아니다. 정답은 6 µs 다. interrupt 10 µs − polling 4 µs 다." },
      { id: "6", answer: 10, meta: { S: 5 }, text: "S = 5 µs 이면 D 가 몇 µs 보다 길어야 interrupt 가 이득인가?", ok: "맞다. D > 2S = 10 µs 다.", no: "아니다. 정답은 10 µs 다. polling 의 낭비 D 가 interrupt 의 비용 2S 보다 커야 한다.", hints: [[5, "switch 는 두 번이라 2S 와 비교한다."]] }
    ],
    summary: "polling 은 장치 시간 D 를 버리고, interrupt 는 context switch 두 번(2S)을 더 쓴다. D > 2S 이면 interrupt, 아니면 polling 이다. 그래서 빠른 장치는 polling, 느린 장치는 interrupt 가 낫다 (p.12)."
  };
})(typeof window !== "undefined" ? window : globalThis);
