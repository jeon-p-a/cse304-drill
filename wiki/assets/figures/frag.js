/* 14-5 빈 틈이 생긴다: external fragmentation 과 compaction (14강 p.16~17).
 * p.17 압축 전: OS 0~16KB, 빈칸 16~24KB(8KB), 할당 24~32KB, 빈칸 32~36KB(4KB), 할당 36~44KB, 빈칸 44~56KB(12KB), 할당 56~64KB.
 * 빈칸 합 24KB, 가장 큰 칸 12KB → 20KB 요청을 못 채운다(p.16). 압축 후: 할당 16~40KB, 빈칸 40~64KB(24KB). */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  var LEGEND = [["os", "OS"], ["pa", "할당된 segment"], ["exc", "흩어진 빈칸"], ["hl", "지금 보는 것"]];
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }
  var BEFORE = [[0, 16, "os"], [16, 24, "free"], [24, 32, "used", "A"], [32, 36, "free"], [36, 44, "used", "B"], [44, 56, "free"], [56, 64, "used", "C"]];
  var AFTER = [[0, 16, "os"], [16, 24, "used", "A"], [24, 32, "used", "B"], [32, 40, "used", "C"], [40, 64, "free"]];

  // 메모리 한 열. layout: 위 구간들, holes: 빈칸을 붉게 칠할지, side: 눈금 쪽, sizes: 빈칸 옆에 크기를 적을지
  function column(x, title, layout, o2) {
    o2 = o2 || {};
    var regions = layout.map(function (r) {
      if (r[2] === "os") return { from: r[0], to: r[1], cls: "fg-os", label: "OS", lcls: "fg-t fg-t-os fg-t-b" };
      if (r[2] === "used") return { from: r[0], to: r[1], cls: o2.hlUsed ? "fg-pa fg-hlfill" : "fg-pa", label: "할당 " + r[3], lcls: "fg-t fg-t-pa" };
      return { from: r[0], to: r[1], cls: o2.holes ? "fg-exc" : "fg-free", label: (r[1] - r[0]) >= 4 ? "빈칸" : "", lcls: o2.holes ? "fg-t fg-t-exc" : "fg-t fg-t-dim" };
    });
    var mm = L.memmap({ x: x, y: 50, w: 100, h: 400, start: 0, end: 64, side: o2.side || "left", regions: regions,
      // 눈금은 구간 경계마다 둔다. 그래야 빈칸의 크기를 눈금으로 읽을 수 있다
      ticks: layout.map(function (r) { return r[0]; }).concat([64]).map(function (k) { return [k, k + "KB"]; }) });
    var o = L.text(x + 50, 34, title, "fg-t fg-t-b", "middle") + mm.svg;
    if (o2.sizes) layout.forEach(function (r) {
      var mid = (mm.y(r[0]) + mm.y(r[1])) / 2;
      if (r[2] === "free") o += o2.side === "right" ? L.tag(x + 50, mid + 26, (r[1] - r[0]) + "KB", "fg-tag-va") : L.tag(x + 140, mid, (r[1] - r[0]) + "KB", o2.holes ? "fg-tag-exc" : "fg-tag-va");
    });
    return { svg: o, y: mm.y };
  }
  // ① ② : 압축 전 한 열 + 오른쪽 설명
  function before(holes, ask, bare) {
    var c = column(60, "압축 전 (p.17)", BEFORE, { holes: holes, sizes: !bare }), o = c.svg;
    var lines = ask === "need"
      ? ["새 segment 가 20KB 를 원한다 (p.16)", "", "빈칸 합: 8 + 4 + 12 = 24KB", "가장 큰 빈칸: 12KB", "", "→ 이어진 20KB 가 없다", "→ 할당 실패"]
      : bare ? ["segment 가 들어왔다 나가며", "빈칸이 작게 흩어졌다", "", "빈칸의 크기는 왼쪽 눈금으로 읽는다"]
      : ["segment 가 들어왔다 나가며", "빈칸이 작게 흩어졌다", "", "빈칸: 8KB · 4KB · 12KB"];
    o += L.lines(232, 120, lines, "fg-t" + (ask === "need" ? "" : ""), "start", 24);
    if (ask === "need") o += L.rect(232, 300, 100, 125, "fg-va", 6) + L.text(282, 368, "20KB 요청", "fg-t fg-t-b", "middle") + L.text(282, 445, "(같은 축척)", "fg-t fg-t-sm fg-t-dim", "middle");
    return o;
  }
  // ③ ④ : 압축 전과 후를 나란히, 옮긴 segment 에 화살표
  function both(o2) {
    o2 = o2 || {};
    var a = column(40, "압축 전", BEFORE, { holes: true }), b = column(300, "압축 후", AFTER, { side: "right", hlUsed: o2.hl, sizes: o2.sizes });
    var o = a.svg + b.svg;
    if (!o2.cost) [[28, 20], [40, 28], [60, 36]].forEach(function (m, i) {
      var lane = 200 + i * 22;
      o += L.poly([[142, a.y(m[0])], [lane, a.y(m[0])], [lane, b.y(m[1])], [298, b.y(m[1])]], "fg-line fg-line-pa", "pa");
    });
    if (o2.cost) o += L.rect(150, 150, 140, 200, "fg-reg", 8) + L.lines(162, 180, ["압축의 비용 (p.16)", "", "• 실행 중인 프로세스를", "  멈춘다", "• 데이터를 다른 곳으로", "  복사한다", "• segment register", "  값을 고친다"], "fg-t fg-t-sm", "start", 20);
    return o;
  }

  F["frag-main"] = {
    title: "빈칸이 흩어지면 무엇이 문제이고, 어떻게 모으나?",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "흩어진 빈칸",
        caption: "① 크기가 제각각인 segment 가 들어왔다 나가면, 빈 공간이 8KB · 4KB · 12KB 처럼 작은 조각으로 흩어진다 (p.16~17).",
        svg: L.svg(W, H, before(true) + calc("빈칸이 여기저기 흩어진다")) },
      { id: "2", label: "②", short: "할당 실패",
        caption: "② 빈칸의 합은 24KB 인데, 이어진 칸은 가장 커도 12KB 다. 그래서 20KB 요청을 채우지 못한다. 이것이 external fragmentation 이다 (p.16).",
        svg: L.svg(W, H, before(true, "need") + calc("합 24KB ≥ 20KB 인데도 할당 실패")) },
      { id: "3", label: "③", short: "compaction",
        caption: "③ compaction 은 쓰고 있는 segment 를 한쪽으로 옮겨 모은다. 빈칸이 40KB~64KB 의 24KB 한 덩어리가 된다 (p.17).",
        svg: L.svg(W, H, both({ sizes: true }) + calc("옮겨 모으면 24KB 가 한 덩어리")) },
      { id: "4", label: "④", short: "비용",
        caption: "④ 그런데 compaction 은 비싸다. 실행 중인 프로세스를 멈추고, 데이터를 다른 곳으로 복사하고, 옮긴 segment 의 base(segment register)를 고쳐야 한다 (p.16).",
        svg: L.svg(W, H, both({ hl: true, cost: true }) + calc("멈춤 · 복사 · register 수정 = 비싸다")) }
    ]
  };

  F["frag-core"] = {
    title: "압축 전과 후 (p.17)",
    legend: LEGEND.slice(0, 3),
    scenes: [{ id: "0", caption: "압축 전에는 빈칸이 8KB · 4KB · 12KB 로 흩어져 있다. 압축하면 할당된 segment 가 16KB~40KB 로 모이고, 빈칸은 24KB 한 덩어리가 된다.",
      svg: L.svg(W, H, both({ sizes: true }) + calc("external fragmentation → compaction")) }]
  };

  // ── 예측하며 따라 하기 전용 그림
  function qa(q, a) { return [q, a]; }
  // 압축 뒤 모습을 묻는 질문 장면: 압축 전 배치와 압축 규칙만 보인다 (압축 후 그림은 답이다)
  function rule(ask) {
    var c = column(60, "압축 전 (p.17)", BEFORE, { holes: true });
    return c.svg + L.lines(232, 120, ["압축 규칙", "OS 바로 뒤(16KB)부터", "A, B, C 를 이 순서로", "빈틈 없이 붙인다", "", ask], "fg-t", "start", 24);
  }
  var X = [
    qa({ c: "빈칸 셋을 모두 더하면 얼마일까? 크기는 눈금에서 읽는다.", s: L.svg(W, H, before(false, null, true) + calc("빈칸 합 = ?")) },
       { c: "8KB + 4KB + 12KB = 24KB 다.", s: L.svg(W, H, before(true) + calc("8 + 4 + 12 = 24KB")) }),
    qa({ c: "이어진 빈칸 가운데 가장 큰 것은 얼마일까?", s: L.svg(W, H, before(false, null, true) + calc("가장 큰 빈칸 = ?")) },
       { c: "44KB~56KB 의 12KB 가 가장 크다.", s: L.svg(W, H, before(true) + calc("가장 큰 빈칸 = 12KB")) }),
    qa({ c: "새 segment 가 20KB 를 원한다. 지금 상태로 할당할 수 있을까?", s: L.svg(W, H, column(60, "압축 전 (p.17)", BEFORE, { holes: false, sizes: false }).svg + L.lines(232, 120, ["새 segment 가 20KB 를 원한다", "", "할당할 수 있을까?"], "fg-t", "start", 24) + calc("20KB 요청 → ?")) },
       { c: "합은 24KB 지만 이어진 칸이 최대 12KB 라서 할당할 수 없다. external fragmentation 이다 (p.16).", s: L.svg(W, H, before(true, "need") + calc("할당 실패 = external fragmentation")) }),
    qa({ c: "compaction 을 하면 이어진 빈칸은 얼마가 될까?", s: L.svg(W, H, rule("압축 뒤 빈칸은?") + calc("압축 뒤 빈칸 = ?")) },
       { c: "할당된 segment 셋이 16KB~40KB 로 모이고, 빈칸은 40KB~64KB 의 24KB 한 덩어리가 된다.", s: L.svg(W, H, both({ sizes: true }) + calc("압축 뒤 빈칸 = 24KB")) }),
    qa({ c: "원래 36KB~44KB 에 있던 segment B 는 압축 뒤 어디에서 시작할까?", s: L.svg(W, H, rule("B 는 어디서 시작?") + calc("B 의 새 시작 = ?")) },
       { c: "B 는 A(16KB~24KB) 바로 뒤로 옮겨져 24KB 에서 시작한다. 그래서 B 의 base 를 24KB 로 고쳐야 한다.", s: L.svg(W, H, both({ hl: true }) + calc("B: 36KB → 24KB, base 도 고친다")) }),
    qa({ c: "슬라이드가 꼽은 compaction 의 비용이 아닌 것은 무엇일까?", s: L.svg(W, H, both({}) + calc("비용이 아닌 것은?")) },
       { c: "비용은 프로세스를 멈추고, 데이터를 복사하고, segment register 를 고치는 것이다. segment 의 크기는 바뀌지 않는다 (p.16).", s: L.svg(W, H, both({ hl: true, cost: true }) + calc("크기는 그대로다")) })
  ];
  var x = { title: "흩어진 빈칸을 계산해 본다", legend: LEGEND, scenes: [] };
  X.forEach(function (t, i) {
    x.scenes.push({ id: "q" + (i + 1), caption: t[0].c, svg: t[0].s });
    x.scenes.push({ id: "a" + (i + 1), caption: t[1].c, svg: t[1].s });
  });
  F["frag-x"] = x;

  P["frag-x"] = {
    fig: "frag-x",
    placeholder: "예: 20480 또는 20KB",
    formatHint: "숫자나 KB 로 적는다 (예: 20480, 20KB).",
    steps: [
      { id: "1", answer: 24 * 1024,
        text: "p.17 의 압축 전 메모리에서 빈칸의 합은?",
        ok: "맞다. 8KB + 4KB + 12KB = 24KB(24576)다. p.16 의 \"24KB free\" 와 같다.",
        no: "아니다. 정답은 24KB(24576)다. 16~24KB, 32~36KB, 44~56KB 를 더한다." },
      { id: "2", answer: 12 * 1024,
        text: "이어진 빈칸 가운데 가장 큰 것은?",
        ok: "맞다. 44KB~56KB 의 12KB(12288)가 가장 크다.",
        no: "아니다. 정답은 12KB(12288)다. 44KB~56KB 구간이다.",
        hints: [[24 * 1024, "24KB 는 빈칸을 모두 더한 값이다. 빈칸끼리 이어져 있지 않다."]] },
      { id: "3", answer: "할당할 수 없다", choices: ["할당할 수 있다", "할당할 수 없다"],
        text: "새 segment 가 20KB 를 원한다. 압축하지 않고 할당할 수 있나?",
        ok: "맞다. 합은 24KB 지만 이어진 칸이 최대 12KB 라서 20KB 를 줄 수 없다. external fragmentation 이다 (p.16).",
        no: "아니다. 정답은 '할당할 수 없다'다. segment 는 이어진 공간이 필요한데, 가장 큰 빈칸이 12KB 다." },
      { id: "4", answer: 24 * 1024,
        text: "compaction 을 하면 이어진 빈칸은 얼마가 되나?",
        ok: "맞다. 빈칸 셋이 한데 모여 40KB~64KB 의 24KB(24576)가 된다 (p.17).",
        no: "아니다. 정답은 24KB(24576)다. 할당된 segment 를 16KB 부터 붙여 놓으면 나머지가 한 덩어리다." },
      { id: "5", answer: 24 * 1024,
        text: "원래 36KB~44KB 에 있던 segment B 는 압축 뒤 어디에서 시작하나?",
        ok: "맞다. A(16KB~24KB) 바로 뒤인 24KB(24576)에서 시작한다. 그래서 B 의 base 도 24KB 로 고친다.",
        no: "아니다. 정답은 24KB(24576)다. OS 뒤 16KB 부터 A, B, C 를 차례로 붙인다.",
        hints: [[36 * 1024, "옮기기 전의 위치다. 압축은 segment 를 옮긴다."]] },
      { id: "6", answer: "segment 의 크기를 줄인다", choices: ["실행 중인 프로세스를 멈춘다", "데이터를 다른 곳으로 복사한다", "segment register 값을 고친다", "segment 의 크기를 줄인다"],
        text: "슬라이드(p.16)가 꼽은 compaction 의 비용이 아닌 것은?",
        ok: "맞다. compaction 은 segment 를 옮길 뿐 크기는 그대로다. 비용은 멈춤 · 복사 · register 수정이다.",
        no: "아니다. 정답은 'segment 의 크기를 줄인다'다. 나머지 셋은 p.16 이 꼽은 비용이다." }
    ],
    summary: "빈칸이 흩어지면 합이 충분해도 이어진 공간이 없어 할당에 실패한다(external fragmentation). compaction 으로 모을 수 있지만 멈춤 · 복사 · register 수정의 비용이 든다."
  };
})(typeof window !== "undefined" ? window : globalThis);
