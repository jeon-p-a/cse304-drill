/* 14-1 base and bounds 의 낭비를 segment 로 줄인다 (14강 p.2~6).
 * 주소 공간(p.3): code 0~2KB, 빈칸 2~4KB, heap 4~6KB, 빈칸 6~14KB, stack 14~16KB.
 * segment 배치(p.6): stack 26~28KB(base 28K, 거꾸로 자람), code 32~34KB, heap 34~36KB. 크기는 모두 2KB. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  var LEGEND = [["va", "주소 공간에서 쓰는 부분"], ["pa", "물리 메모리에 올린 부분"], ["exc", "차지만 하고 안 쓰는 부분"], ["hl", "지금 보는 것"]];
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }

  // 왼쪽: 16KB 주소 공간 (p.3)
  function space(hl) {
    var o = L.text(90, 30, "주소 공간 (p.3)", "fg-t fg-t-b", "middle");
    var mm = L.memmap({ x: 40, y: 44, w: 100, h: 400, start: 0, end: 16, side: "left",
      regions: [{ from: 0, to: 2, cls: "fg-va", label: "code" }, { from: 2, to: 4, cls: "fg-free", label: "", lcls: "fg-t fg-t-dim" },
        { from: 4, to: 6, cls: "fg-va", label: "heap" }, { from: 6, to: 14, cls: "fg-free", label: "(free)", lcls: "fg-t fg-t-dim" },
        { from: 14, to: 16, cls: "fg-va", label: "stack" }],
      ticks: [[0, "0KB"], [2, "2KB"], [4, "4KB"], [6, "6KB"], [14, "14KB"], [16, "16KB"]], hl: hl || null });
    return { svg: o + mm.svg, y: mm.y };
  }
  // 오른쪽: 물리 메모리 16KB~48KB 부분 (0~16KB 는 OS, 48KB 위는 비어 있다)
  var PX = 310;
  function phys(regions, hl) {
    var o = L.text(PX + 50, 30, "물리 메모리", "fg-t fg-t-b", "middle");
    var mm = L.memmap({ x: PX, y: 44, w: 100, h: 400, start: 16, end: 48, side: "right", regions: regions,
      ticks: [[16, "16KB"], [26, "26KB"], [28, "28KB"], [32, "32KB"], [34, "34KB"], [36, "36KB"], [48, "48KB"]], hl: hl || null });
    o += L.text(PX + 50, 466, "(0~16KB 는 OS)", "fg-t fg-t-dim", "middle");
    return { svg: o + mm.svg, y: mm.y };
  }
  // base and bounds: 주소 공간 16KB 를 32KB~48KB 에 통째로 올린다. waste 이면 안 쓰는 칸을 붉게 칠한다.
  function whole(waste) {
    var free = waste ? "fg-exc" : "fg-pa-free", lf = waste ? "fg-t fg-t-exc" : "fg-t fg-t-dim";
    return phys([{ from: 16, to: 32, cls: "fg-free", label: "(not in use)", lcls: "fg-t fg-t-dim" },
      { from: 32, to: 34, cls: "fg-pa", label: "code", lcls: "fg-t fg-t-pa" }, { from: 34, to: 36, cls: free, label: "", lcls: lf },
      { from: 36, to: 38, cls: "fg-pa", label: "heap", lcls: "fg-t fg-t-pa" }, { from: 38, to: 46, cls: free, label: waste ? "안 씀" : "(free)", lcls: lf },
      { from: 46, to: 48, cls: "fg-pa", label: "stack", lcls: "fg-t fg-t-pa" }], [32, 48]);
  }
  // segmentation: 세 segment 를 따로 올린다 (p.6)
  function parts(hl) {
    return phys([{ from: 16, to: 26, cls: "fg-free", label: "(not in use)", lcls: "fg-t fg-t-dim" }, { from: 26, to: 28, cls: "fg-pa", label: "stack", lcls: "fg-t fg-t-pa" },
      { from: 28, to: 32, cls: "fg-free", label: "", lcls: "fg-t fg-t-dim" }, { from: 32, to: 34, cls: "fg-pa", label: "code", lcls: "fg-t fg-t-pa" },
      { from: 34, to: 36, cls: "fg-pa", label: "heap", lcls: "fg-t fg-t-pa" }, { from: 36, to: 48, cls: "fg-free", label: "(not in use)", lcls: "fg-t fg-t-dim" }], hl);
  }
  // 주소 공간의 구역에서 물리 메모리로 가는 화살표. 세로선 위치를 달리해 겹치지 않게 한다.
  function link(sp, ph, va, pa, lane) {
    return L.poly([[142, sp.y(va)], [lane, sp.y(va)], [lane, ph.y(pa)], [PX - 2, ph.y(pa)]], "fg-line fg-line-va", "va");
  }
  function scWhole(waste, label) {
    var sp = space(waste ? [0, 16] : null), ph = whole(waste);
    var o = sp.svg + ph.svg + L.poly([[142, sp.y(8)], [230, sp.y(8)], [230, ph.y(40)], [PX - 2, ph.y(40)]], "fg-line fg-line-va", "va");
    o += L.tag(230, 120, label || "통째로", "fg-tag-va");
    return o;
  }
  function scParts(hl, named) {
    var sp = space(), ph = parts(hl), o = sp.svg + ph.svg;
    o += link(sp, ph, 1, 33, 190) + link(sp, ph, 5, 35, 220) + link(sp, ph, 15, 27, 250);
    if (named) o += L.tag(220, 484, "code · heap · stack 을 따로", "fg-tag-va");
    return o;
  }
  // 세 segment 로 나눈 주소 공간 (p.5)
  function split() {
    var sp = space([0, 2]), o = sp.svg;
    [[1, "code segment"], [5, "heap segment"], [15, "stack segment"]].forEach(function (s) {
      o += L.poly([[142, sp.y(s[0])], [200, sp.y(s[0])]], "fg-line fg-line-va", "va") + L.text(206, sp.y(s[0]) + 5, s[1], "fg-t fg-t-b fg-t-va", "start");
    });
    o += L.lines(206, 250, ["segment = 주소 공간에서", "이어진 한 부분 (p.5)", "", "segment 마다 base 와 bounds 를", "따로 둔다"], "fg-t", "start", 22);
    return o;
  }
  // p.6 의 segment 표
  function table(x, y) {
    var o = L.rect(x, y, 200, 120, "fg-reg", 8) + L.text(x + 14, y + 26, "segment", "fg-t fg-t-dim", "start") + L.text(x + 104, y + 26, "base", "fg-t fg-t-dim", "start") + L.text(x + 154, y + 26, "size", "fg-t fg-t-dim", "start");
    [["code", "32K", "2K"], ["heap", "34K", "2K"], ["stack", "28K", "2K"]].forEach(function (r, i) {
      var yy = y + 54 + i * 26;
      o += L.text(x + 14, yy, r[0], "fg-t fg-t-b", "start") + L.text(x + 104, yy, r[1], "fg-t fg-t-mono", "start") + L.text(x + 154, yy, r[2], "fg-t fg-t-mono", "start");
    });
    return o;
  }

  // 핵심 그림: p.6 의 segment 표(왼쪽)와 물리 배치(오른쪽)
  function core() {
    var o = L.text(116, 30, "segment 표 (p.6)", "fg-t fg-t-b", "middle") + table(16, 50) + parts(null).svg;
    o += L.lines(16, 214, ["base = 물리 메모리의 시작 위치", "size = segment 의 크기", "", "stack 은 base 28K 에서", "작은 주소 쪽으로 자란다", "→ 26KB~28KB 를 쓴다 (14-3)"], "fg-t", "start", 22);
    return o;
  }

  F["seg-main"] = {
    title: "주소 공간을 통째로 올리지 않으려면?",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "통째로",
        caption: "① base and bounds 는 16KB 주소 공간을 물리 메모리의 한 구간에 통째로 올린다. 가운데 빈 공간까지 함께 올라간다 (p.2~3).",
        svg: L.svg(W, H, scWhole(false) + calc("16KB 를 통째로 올린다")) },
      { id: "2", label: "②", short: "안쪽 낭비",
        caption: "② 올린 16KB 가운데 실제로 쓰는 것은 code · heap · stack 6KB 뿐이다. 나머지 10KB 는 차지만 하고 쓰지 않는다. 이것이 internal fragmentation 이다 (p.3).",
        svg: L.svg(W, H, scWhole(true, "16KB 중 6KB 만 씀") + calc("할당한 단위 안의 낭비 = internal fragmentation")) },
      { id: "3", label: "③", short: "segment",
        caption: "③ 주소 공간을 논리적으로 다른 부분인 code · heap · stack segment 로 나눈다. segment 는 주소 공간에서 이어진 한 부분이다 (p.5).",
        svg: L.svg(W, H, split() + calc("segment = code · heap · stack")) },
      { id: "4", label: "④", short: "따로 배치",
        caption: "④ segment 마다 base 와 size 를 따로 두고, 물리 메모리의 다른 곳에 올린다. 빈 공간은 올리지 않는다 (p.6).",
        svg: L.svg(W, H, scParts([26, 36], true) + calc("쓰는 6KB 만 올린다")) }
    ]
  };

  F["seg-core"] = {
    title: "segment 마다 따로 올린다 (p.6)",
    legend: LEGEND.slice(0, 2),
    scenes: [{ id: "0", caption: "segment 마다 base 와 size 를 따로 두고 각자 다른 물리 위치에 올린다. 주소 공간 가운데의 빈 공간은 물리 메모리를 차지하지 않는다.",
      svg: L.svg(W, H, core() + calc("쓰는 segment 만 올린다")) }]
  };

  // ── 예측하며 따라 하기 전용 그림
  function scQ(o, s) { return L.svg(W, H, o + calc(s)); }
  F["seg-x"] = {
    title: "base and bounds 와 segmentation 은 물리 메모리를 얼마나 쓰나?",
    legend: LEGEND,
    scenes: [
      { id: "q1", caption: "base and bounds 로 p.3 의 주소 공간을 올린다. 물리 메모리를 얼마나 차지할까?", svg: scQ(scWhole(false, "?"), "차지하는 물리 메모리 = ?") },
      { id: "a1", caption: "주소 공간 전체 16KB 를 통째로 올리므로 16KB 를 차지한다.", svg: scQ(scWhole(false, "16KB"), "16KB = 16384") },
      { id: "q2", caption: "그 16KB 가운데 code · heap · stack 으로 실제로 쓰는 부분은 얼마일까?", svg: scQ(scWhole(false, "쓰는 부분 = ?"), "code + heap + stack = ?") },
      { id: "a2", caption: "code 2KB + heap 2KB + stack 2KB = 6KB 다.", svg: scQ(scWhole(false, "쓰는 부분 6KB"), "2KB + 2KB + 2KB = 6KB") },
      { id: "q3", caption: "차지하고도 쓰지 않는 부분은 얼마일까?", svg: scQ(scWhole(false, "안 쓰는 부분 = ?"), "16KB − 6KB = ?") },
      { id: "a3", caption: "16KB − 6KB = 10KB 가 차지만 하고 쓰지 않는 공간이다.", svg: scQ(scWhole(true, "10KB 를 안 씀"), "16KB − 6KB = 10KB") },
      { id: "q4", caption: "segmentation 으로 세 segment 만 따로 올리면 물리 메모리를 얼마나 차지할까?", svg: scQ(scParts(null, false), "차지하는 물리 메모리 = ?") },
      { id: "a4", caption: "쓰는 segment 셋만 올리므로 2KB × 3 = 6KB 다. 빈 공간 10KB 는 올리지 않는다.", svg: scQ(scParts([26, 36], true), "2KB × 3 = 6KB") },
      { id: "q5", caption: "할당한 단위 안에서 쓰지 않아 버려지는 공간을 무엇이라 부를까?", svg: scQ(scWhole(true, "이 낭비의 이름은?"), "할당한 단위 안의 낭비 = ?") },
      { id: "a5", caption: "internal fragmentation 이다. 할당한 단위 안이 다 쓰이지 않아 낭비된다 (p.3).", svg: scQ(scWhole(true, "internal fragmentation"), "internal fragmentation") }
    ]
  };

  P["seg-x"] = {
    fig: "seg-x",
    placeholder: "예: 20480 또는 20KB",
    formatHint: "숫자나 KB 로 적는다 (예: 20480, 20KB).",
    steps: [
      { id: "1", answer: 16 * 1024,
        text: "base and bounds 로 p.3 의 16KB 주소 공간을 올리면 물리 메모리를 얼마나 차지하나?",
        ok: "맞다. base and bounds 는 주소 공간 전체를 통째로 올리므로 16KB(16384)를 차지한다.",
        no: "아니다. 정답은 16KB(16384)다. 가운데 빈 공간까지 통째로 올린다.",
        hints: [[6 * 1024, "6KB 는 실제로 쓰는 부분이다. base and bounds 는 빈 공간까지 통째로 올린다."]] },
      { id: "2", answer: 6 * 1024,
        text: "그중 code(0~2KB) · heap(4~6KB) · stack(14~16KB)으로 실제로 쓰는 부분은?",
        ok: "맞다. 2KB + 2KB + 2KB = 6KB(6144)다.",
        no: "아니다. 정답은 6KB(6144)다. 세 구역이 각각 2KB 다." },
      { id: "3", answer: 10 * 1024,
        text: "차지하고도 쓰지 않는 공간은?",
        ok: "맞다. 16KB − 6KB = 10KB(10240)다. 2~4KB 의 빈칸 2KB 와 가운데 (free) 8KB 를 합친 값이다.",
        no: "아니다. 정답은 10KB(10240)다. 16KB − 6KB 를 계산한다.",
        hints: [[8 * 1024, "가운데 (free) 8KB 만 셌다. code 와 heap 사이의 2~4KB 빈칸도 쓰지 않는다."]] },
      { id: "4", answer: 6 * 1024,
        text: "segmentation 으로 code · heap · stack segment 만 따로 올리면 물리 메모리를 얼마나 차지하나? (p.6 의 크기는 모두 2KB)",
        ok: "맞다. 2KB × 3 = 6KB(6144)다. 빈 공간은 올리지 않는다.",
        no: "아니다. 정답은 6KB(6144)다. segment 셋의 크기만 더한다." },
      { id: "5", answer: "internal fragmentation", choices: ["internal fragmentation", "external fragmentation", "compaction"],
        text: "3번처럼 할당한 단위 안에서 쓰지 않아 낭비되는 공간을 무엇이라 부르나? (p.3)",
        ok: "맞다. 할당한 단위(여기서는 16KB) 안이 다 쓰이지 않아 낭비되므로 internal fragmentation 이다.",
        no: "아니다. 정답은 internal fragmentation 이다. external fragmentation 은 할당 단위 바깥, 곧 빈 칸들 사이의 틈이다 (14-5)." }
    ],
    summary: "base and bounds 는 16KB 를 통째로 올려 10KB 를 낭비한다(internal fragmentation). segmentation 은 쓰는 segment 6KB 만 올린다."
  };
})(typeof window !== "undefined" ? window : globalThis);
