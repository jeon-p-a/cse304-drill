/* 13-3 프로세스가 보는 메모리: 가상 주소 공간 (13강 p.19~24).
 * 앞 장면은 p.21 의 16KB 주소 공간(code 0~1KB, heap 1~2KB, free 2~15KB, stack 15~16KB),
 * 뒤 장면은 p.24 의 mem.c 출력(code 0x40057d, heap 0xcf2010, stack 0x7fff9ca45fcc)이다.
 * p.24 의 실제 그림에는 code 와 heap 사이에 data 구역이 있다. p.21 은 설명을 위해 세 구역으로 줄였다(OSTEP 13장). */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  var LEGEND = [["va", "가상 주소 공간"], ["pa", "물리 메모리"], ["hl", "지금 보는 것"]];
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }
  function noteBox(x, y, w, lines) { return L.rect(x, y, w, 30 + lines.length * 22, "fg-reg", 10) + L.lines(x + 14, y + 26, lines, "fg-t", "start", 22); }

  // p.21 의 16KB 주소 공간. part: 강조할 구역("code" | "heap" | "stack" | "all")
  function small(part, note) {
    var o = L.text(130, 26, "주소 공간 (p.21)", "fg-t fg-t-b", "middle");
    var mm = L.memmap({ x: 80, y: 44, w: 100, h: 420, start: 0, end: 16, side: "left",
      regions: [{ from: 0, to: 1, cls: "fg-va", label: "code" }, { from: 1, to: 2, cls: "fg-va", label: "heap" },
        { from: 2, to: 15, cls: "fg-free", label: "(free)", lcls: "fg-t fg-t-dim" }, { from: 15, to: 16, cls: "fg-va", label: "stack" }],
      ticks: [[0, "0KB"], [1, "1KB"], [2, "2KB"], [15, "15KB"], [16, "16KB"]],
      hl: part === "code" ? [0, 1] : part === "heap" ? [1, 2] : part === "stack" ? [15, 16] : null });
    o += mm.svg;
    // 자라는 방향 (heap 은 아래로, stack 은 위로)
    if (part === "heap" || part === "stack" || part === "all") {
      if (part !== "stack") o += L.poly([[130, mm.y(2) + 6], [130, mm.y(4)]], "fg-line fg-line-va", "va") + L.text(130, mm.y(4) + 18, "heap 이 자람", "fg-t fg-t-va", "middle");
      if (part !== "heap") o += L.poly([[130, mm.y(15) - 6], [130, mm.y(13)]], "fg-line fg-line-va", "va") + L.text(130, mm.y(13) - 8, "stack 이 자람", "fg-t fg-t-va", "middle");
    }
    if (note) o += noteBox(220, 120, 228, note);
    return o;
  }
  // p.24 의 실제 64비트 주소 공간 한 열 (축척 없음). rows: [구역, 높이], tags: 주소 꼬리표를 붙일지, hl: 강조할 구역
  var TALL = [["code", 40], ["data", 30], ["heap", 34], ["(free)", 236], ["stack", 44]];    // y 40 ~ 424
  var SHORT = [["code", 34], ["data", 26], ["heap", 30], ["(free)", 150], ["stack", 40]];  // 높이 280
  function column(x, top, rows, pid, tags, shortStack, hl) {
    var o = L.text(x + 60, top - 14, "프로세스 " + pid, "fg-t fg-t-b", "middle"), y = top, mid = {};
    rows.forEach(function (r) {
      var free = r[0] === "(free)", on = hl === r[0];
      o += L.rect(x, y, 120, r[1], free ? "fg-free" : on ? "fg-va fg-hlfill" : "fg-va");
      mid[r[0]] = y + r[1] / 2;
      // 꼬리표를 붙이는 구역은 이름 대신 주소를 보인다 (이름은 ④ 의 왼쪽에 따로 적는다)
      if (!(tags && (r[0] === "code" || r[0] === "heap" || r[0] === "stack"))) o += L.text(x + 60, y + r[1] / 2 + 5, r[0], free ? "fg-t fg-t-dim" : "fg-t", "middle");
      y += r[1];
    });
    if (tags) {
      o += L.tag(x + 60, mid.code, "0x40057d", "fg-tag-va");
      o += L.tag(x + 60, mid.heap, "0xcf2010", "fg-tag-va");
      o += L.tag(x + 60, mid.stack, shortStack ? "0x7fff…5fcc" : "0x7fff9ca45fcc", "fg-tag-va");
    }
    return { svg: o, mid: mid };
  }
  // ④ 한 프로세스의 출력 (p.24). 꼬리표가 구역 이름을 가리므로 이름은 열의 왼쪽에 적는다.
  function one() {
    var c = column(90, 40, TALL, "2134", true, false), o = c.svg;
    ["code", "heap", "stack"].forEach(function (k) { o += L.text(74, c.mid[k] + 5, k, "fg-t fg-t-dim", "end"); });
    o += L.lines(232, 70, ["mem.c 가 찍은 주소", "(p.24)"], "fg-t fg-t-b", "start", 20);
    o += L.lines(232, 130, ["code  0x40057d", "heap  0xcf2010", "stack 0x7fff9ca45fcc"], "fg-t fg-t-mono", "start", 24);
    o += L.lines(232, 240, ["heap 과 stack 사이", "빈 공간이 128 TB 다 (p.24)"], "fg-t fg-t-dim", "start", 20);
    return o;
  }
  // ⑤ 두 프로세스 (p.24). 물리 메모리를 가운데에 두어 화살표가 다른 프로세스를 가로지르지 않게 한다. map 이 거짓이면 물리 쪽을 비운다.
  function two(map) {
    var a = column(16, 40, TALL, "2413", true, true), b = column(324, 40, TALL, "2414", true, true);
    var o = a.svg + b.svg;
    o += L.text(230, 26, "물리 메모리", "fg-t fg-t-b", "middle");
    o += L.rect(176, 40, 108, 384, "fg-free");
    if (map) {
      o += L.rect(176, 90, 108, 60, "fg-pa") + L.lines(230, 116, ["2413 의", "heap"], "fg-t fg-t-pa", "middle", 18);
      o += L.rect(176, 280, 108, 60, "fg-pa") + L.lines(230, 306, ["2414 의", "heap"], "fg-t fg-t-pa", "middle", 18);
      o += L.poly([[136, a.mid.heap], [156, a.mid.heap], [156, 120], [174, 120]], "fg-line fg-line-pa", "pa");
      o += L.poly([[324, b.mid.heap], [304, b.mid.heap], [304, 310], [286, 310]], "fg-line fg-line-pa", "pa");
      o += L.text(230, 452, "(물리 위치는 예시다)", "fg-t fg-t-dim", "middle");
    } else {
      o += L.text(230, 240, "?", "fg-t fg-t-b fg-t-big", "middle");
    }
    return o;
  }

  F["as-main"] = {
    title: "프로세스가 보는 메모리에는 무엇이 있나?",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "code",
        caption: "① code: 프로그램의 명령어가 있는 구역이다. 주소 공간의 맨 앞(0KB~1KB)에 놓인다.",
        svg: L.svg(W, H, small("code", ["code (코드)", "명령어가 산다", "p.22: Where instructions live"]) + calc("code = 명령어")) },
      { id: "2", label: "②", short: "heap",
        caption: "② heap: 실행 중에 malloc 이나 new 로 빌린 메모리다. 필요할수록 아래쪽(큰 주소)으로 자란다.",
        svg: L.svg(W, H, small("heap", ["heap (힙)", "동적으로 할당한 메모리", "C 의 malloc, 객체의 new"]) + calc("heap = malloc · new")) },
      { id: "3", label: "③", short: "stack",
        caption: "③ stack: 함수의 지역 변수, 인자, 리턴 주소가 있다. 맨 끝에서 위쪽(작은 주소)으로 자란다.",
        svg: L.svg(W, H, small("stack", ["stack (스택)", "지역 변수 · 인자", "리턴 주소나 값"]) + calc("stack = 지역 변수 · 리턴 주소")) },
      { id: "4", label: "④", short: "실제 주소",
        caption: "④ 실제 64비트 리눅스에서 mem.c 를 돌리면 code · heap · stack 의 주소가 이렇게 찍힌다. 이 주소는 모두 가상 주소다. code 와 heap 사이의 data 는 p.21 에서 생략한 구역이다.",
        svg: L.svg(W, H, one() + calc("실행 중인 프로그램의 주소는 모두 가상이다")) },
      { id: "5", label: "⑤", short: "같은 주소, 다른 위치",
        caption: "⑤ p.24 의 예에서는 같은 프로그램을 둘 실행해도 두 프로세스가 똑같은 주소를 찍는다. 값은 같아도 각자의 주소 공간의 주소라서, OS 가 두 heap 을 서로 다른 물리 위치에 둔다.",
        svg: L.svg(W, H, two(true) + calc("같은 가상 주소 ≠ 같은 물리 위치")) }
    ]
  };

  F["as-core"] = {
    title: "가상 주소 공간의 구조",
    legend: LEGEND.slice(0, 1),
    scenes: [{ id: "0", caption: "프로세스가 보는 메모리는 0번지부터 시작하는 하나의 주소 공간이다. code 와 heap 은 앞쪽, stack 은 끝쪽에 있고 둘은 마주 보며 자란다.",
      svg: L.svg(W, H, small("all", ["code: 명령어", "heap: 동적 할당 (↓)", "stack: 지역 변수 (↑)", "가운데는 비어 있다"])) }]
  };

  // ── 예측하며 따라 하기 전용 그림. 문제 장면(q)은 구역을 가리고, 판정 뒤 장면(a)에서 보여 준다.
  var MEMC = [["main", "0x40057d", "code", ["code: main 은 함수,", "곧 명령어다"]],
    ["malloc(1)", "0xcf2010", "heap", ["heap: malloc 으로", "빌린 메모리다"]],
    ["&x (int x = 3)", "0x7fff9ca45fcc", "stack", ["stack: 함수 안의", "지역 변수다"]]];
  function pick(i, reveal) {
    var o = L.text(16, 28, "mem.c 가 찍은 주소 (p.23~24)", "fg-t fg-t-b", "start");
    MEMC.forEach(function (m, k) {
      var y = 60 + k * 30;
      if (k === i) o += L.rect(12, y - 20, 436, 28, "fg-hlfill", 4);
      o += L.text(22, y, m[0], "fg-t fg-t-mono", "start") + L.text(250, y, "→ " + m[1], "fg-t fg-t-mono", "start");
    });
    // 아래쪽에 p.24 의 주소 공간 한 열을 짧게 그린다 (y 186 ~ 466)
    var c = column(40, 186, SHORT, "2134", false, false, reveal ? MEMC[i][2] : null);
    o += c.svg;
    if (reveal) {
      o += L.poly([[240, 60 + i * 30 + 8], [240, c.mid[MEMC[i][2]]], [162, c.mid[MEMC[i][2]]]], "fg-line fg-line-va", "va");
      o += noteBox(250, 300, 196, MEMC[i][3]);
    } else {
      o += noteBox(250, 300, 196, ["이 주소는", "어느 구역일까?"]);
    }
    return o;
  }
  // 주소의 비트 수와 주소 개수 (p.20)
  function bits(reveal) {
    var o = L.text(16, 28, "주소의 비트 수와 주소 개수 (p.20)", "fg-t fg-t-b", "start");
    o += L.text(16, 72, "n = 2 비트", "fg-t fg-t-b", "start");
    ["00", "01", "10", "11"].forEach(function (b, i) { o += L.rect(110 + i * 48, 50, 44, 32, "fg-va", 4) + L.text(132 + i * 48, 72, b, "fg-t fg-t-mono", "middle"); });
    o += L.text(310, 72, "→ 4 개 (0~3)", "fg-t", "start");
    o += L.text(16, 136, "n = 3 비트", "fg-t fg-t-b", "start");
    for (var k = 0; k < 8; k++) {
      var b = ("00" + k.toString(2)).slice(-3);
      o += L.rect(110 + k * 40, 114, 37, 32, "fg-va", 4) + L.text(128 + k * 40, 136, b, "fg-t fg-t-mono", "middle");
    }
    o += L.text(110, 176, "→ 8 개 (0~7)", "fg-t", "start");
    o += L.text(16, 218, "비트가 하나 늘 때마다 주소 개수가 두 배가 된다.", "fg-t", "start");
    o += L.rect(16, 246, 428, 150, "fg-reg", 10) + L.text(34, 280, "가상 주소가 n = 32 비트이면", "fg-t fg-t-b", "start");
    if (reveal) o += L.lines(34, 314, ["N = 2³² = 4,294,967,296 개", "주소 범위: 0 ~ 2³² − 1", "바이트 하나에 주소 하나 → 4GB"], "fg-t fg-t-mono", "start", 26);
    else o += L.text(34, 320, "N = ?", "fg-t fg-t-b fg-t-big", "start");
    return o;
  }
  // 범례도 문제 장면과 함께 보이므로, 4번의 답(가상 주소)을 적지 않는다
  F["as-x"] = {
    title: "mem.c 의 출력을 읽는다",
    legend: [["va", "프로세스가 찍은 주소"], ["pa", "물리 메모리"], ["hl", "지금 보는 것"]],
    scenes: [
      { id: "q1", caption: "지역 변수 x 의 주소 &x 는 0x7fff9ca45fcc 다. x 는 어느 구역에 있을까?", svg: L.svg(W, H, pick(2, false) + calc("x 는 어느 구역?")) },
      { id: "a1", caption: "함수 안의 지역 변수는 stack 에 있다. 그래서 &x 가 주소 공간 끝쪽 값(0x7fff…)이다 (p.22, p.24).", svg: L.svg(W, H, pick(2, true) + calc("지역 변수 → stack")) },
      { id: "q2", caption: "malloc(1) 이 돌려준 주소는 0xcf2010 이다. 이 메모리는 어느 구역에 있을까?", svg: L.svg(W, H, pick(1, false) + calc("malloc 의 결과는 어느 구역?")) },
      { id: "a2", caption: "malloc 과 new 로 빌린 메모리는 heap 이다 (p.22).", svg: L.svg(W, H, pick(1, true) + calc("malloc → heap")) },
      { id: "q3", caption: "(void *) main 이 찍은 주소는 0x40057d 다. 이 주소는 어느 구역일까?", svg: L.svg(W, H, pick(0, false) + calc("main 은 어느 구역?")) },
      { id: "a3", caption: "main 은 함수, 곧 명령어라서 code 구역에 있다 (p.22).", svg: L.svg(W, H, pick(0, true) + calc("함수 → code")) },
      { id: "q4", caption: "프로세스 2413 과 2414 가 똑같은 heap 주소 0xcf2010 을 찍었다. 그래도 서로 부딪히지 않는 이유는 무엇일까?", svg: L.svg(W, H, two(false) + calc("같은 값인데 왜 부딪히지 않나?")) },
      { id: "a4", caption: "찍힌 주소는 각자의 주소 공간 안의 가상 주소다. 물리 위치는 OS 가 프로세스마다 따로 정한다.", svg: L.svg(W, H, two(true) + calc("같은 가상 주소 ≠ 같은 물리 위치")) },
      { id: "q5", caption: "주소가 n 비트이면 주소는 몇 개일까? 작은 예에서 규칙을 찾는다.", svg: L.svg(W, H, bits(false) + calc("n = 32 → N = ?")) },
      { id: "a5", caption: "N = 2ⁿ 이다. n = 32 이면 2³² 개이고, 주소는 0 부터라서 가장 큰 주소는 2³² − 1 이다 (p.20).", svg: L.svg(W, H, bits(true) + calc("N = 2ⁿ = 2³²")) }
    ]
  };

  P["as-x"] = {
    fig: "as-x",
    steps: [
      { id: "1", answer: "stack", choices: ["code", "heap", "stack"],
        text: "mem.c 의 <code>int x = 3;</code> 에서 지역 변수 x 는 어느 구역에 있나?",
        ok: "맞다. 지역 변수는 stack 에 있다. 그래서 &x 가 0x7fff… 처럼 주소 공간 끝쪽 값이다 (p.24).",
        no: "아니다. 정답은 stack 이다. 함수의 지역 변수는 stack 에 놓인다 (p.22)." },
      { id: "2", answer: "heap", choices: ["code", "heap", "stack"],
        text: "<code>malloc(1)</code> 이 돌려준 주소 0xcf2010 은 어느 구역인가?",
        ok: "맞다. malloc 으로 빌린 메모리는 heap 이다.",
        no: "아니다. 정답은 heap 이다. malloc 과 new 는 heap 에서 메모리를 빌린다 (p.22)." },
      { id: "3", answer: "code", choices: ["code", "heap", "stack"],
        text: "<code>(void *) main</code> 이 찍은 주소 0x40057d 는 어느 구역인가?",
        ok: "맞다. 함수 main 은 명령어이므로 code 구역에 있다.",
        no: "아니다. 정답은 code 다. main 은 함수, 곧 명령어다." },
      { id: "4", answer: "가상 주소라서", choices: ["가상 주소라서", "두 프로세스가 물리 메모리를 함께 써서", "우연히 같은 자리에 올라가서"],
        text: "p.24 에서 프로세스 2413 과 2414 는 똑같은 heap 주소 0xcf2010 을 찍는다. 값이 같아도 서로 부딪히지 않는 이유는?",
        ok: "맞다. 찍힌 주소는 각자의 주소 공간 안의 가상 주소다. 그래서 값이 같아도 되고, heap 의 물리 위치는 OS 가 따로 정한다.",
        no: "아니다. 정답은 '가상 주소라서'다. 같은 값이어도 각자의 주소 공간 안의 주소라서 부딪히지 않는다." },
      { id: "5", answer: "2^32", choices: ["32", "2^16", "2^32", "2^64"],
        text: "가상 주소가 n = 32 비트이면, 가상 주소 공간의 주소 개수 N 은? (p.20)",
        ok: "맞다. N = 2^n 이므로 2^32 개다. 바이트 하나에 주소 하나라서 4GB 다.",
        no: "아니다. 정답은 2^32 다. 가상 주소 공간은 N = 2^n 개의 주소다 (p.20)." }
    ],
    summary: "지역 변수는 stack, malloc 은 heap, 함수는 code 에 있다. 찍힌 주소는 모두 가상 주소라서, 두 프로세스가 같은 값을 찍어도 서로 부딪히지 않는다."
  };
})(typeof window !== "undefined" ? window : globalThis);
