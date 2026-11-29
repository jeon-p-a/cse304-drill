/* 16-2 hybrid: segment 마다 page table 을 둔다 (16강 p.12~16).
 * p.12 segment 마다 base(그 segment 의 page table 의 물리 주소)와 bound(page table 의 끝)를 둔다
 * p.13 하나의 큰 page table (PTBR) 대신 code · heap · stack 의 page table 셋
 * p.14 32비트 · 4KB page: seg 2비트 (00 미사용, 01 code, 10 heap, 11 stack) | VPN 18비트 | offset 12비트
 * p.15 seg 로 segment table 을 고르고, VPN < bound 가 아니면 memory trap, PTE 주소 = base + VPN × PTE 크기
 * p.16 page table 크기가 제각각이고 이어져 있어야 해서 external fragmentation 이 생긴다
 * 계산 예(이 위키): code base 0x10000 · bound 3, heap base 0x20000 · bound 2, stack base 0x30000 · bound 4, PTE 4 B.
 *   code 의 page table: VPN 0 → PFN 3, 1 → 9, 2 → 7. VA 0x40002ABC → code, VPN 2, offset 0xABC → PTE 0x10008 → PA 0x7ABC */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  var LEGEND = [["hw", "segment table (register)"], ["va", "page table"], ["pa", "valid · 물리 frame"], ["exc", "trap · 낭비"], ["hl", "지금 보는 것"]];
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }
  var SEG = [["01", "code", 3, 0x10000], ["10", "heap", 2, 0x20000], ["11", "stack", 4, 0x30000]];
  var CODE_PT = [3, 9, 7], PTE = 4;
  var hex = function (n) { return "0x" + n.toString(16).toUpperCase(); };

  // p.12~13: 큰 page table 하나 vs segment 별 page table 셋 (16-1 의 예: code 0, heap 4, stack 13~15)
  function compare(only) {
    var o = L.text(16, 30, "page table 하나 vs segment 마다 하나 (p.12~13)", "fg-t fg-t-b", "start");
    if (only !== "hybrid") {
      o += L.text(90, 62, "linear (PTBR 하나)", "fg-t fg-t-sm fg-t-b", "middle");
      o += L.rect(30, 74, 60, 26, "fg-hw", 4) + L.text(60, 92, "PTBR", "fg-t fg-t-sm fg-t-b", "middle") + L.poly([[90, 87], [112, 87], [112, 100], [118, 100]], "fg-line", "ink");
      var used = { 0: 1, 4: 1, 13: 1, 14: 1, 15: 1 };
      for (var v = 0; v < 16; v++) o += L.rect(120, 90 + v * 20, 60, 18, used[v] ? "fg-pa" : "fg-exc", 2) + L.text(150, 103 + v * 20, used[v] ? "valid" : "invalid", "fg-t fg-t-sm", "middle");
      o += L.text(150, 430, "16칸 (11칸 invalid)", "fg-t fg-t-sm fg-t-b fg-t-exc", "middle");
    }
    var x0 = only === "hybrid" ? 120 : 230;
    o += L.text(x0 + 100, 62, "hybrid (segment 마다)", "fg-t fg-t-sm fg-t-b", "middle");
    [["code", 1, 90], ["heap", 1, 190], ["stack", 3, 290]].forEach(function (s) {
      o += L.rect(x0, s[2], 90, 46, "fg-hw", 4) + L.lines(x0 + 45, s[2] + 19, [s[0] + " 의", "base · bound"], "fg-t fg-t-sm", "middle", 16);
      o += L.poly([[x0 + 90, s[2] + 23], [x0 + 120, s[2] + 23]], "fg-line", "ink");
      for (var k = 0; k < s[1]; k++) o += L.rect(x0 + 122, s[2] + k * 20, 70, 18, "fg-pa", 2) + L.text(x0 + 157, s[2] + 13 + k * 20, "valid", "fg-t fg-t-sm", "middle");
      o += L.text(x0 + 200, s[2] + 14, s[1] + "칸", "fg-t fg-t-sm fg-t-b", "start");
    });
    o += L.text(x0 + 110, 430, "1 + 1 + 3 = 5칸", "fg-t fg-t-sm fg-t-b fg-t-pa", "middle");
    return o;
  }
  // p.14: 주소 막대
  function vaBar(y, f, o2) {
    o2 = o2 || {};
    // 칸 폭은 비트 수에 비례하지 않는다. seg 칸을 넓혀 글자가 들어가게 했다
    var o = "", cells = [["seg", 2, f[0], 72], ["VPN", 18, f[1], 208], ["offset", 12, f[2], 120]], x = 30;
    cells.forEach(function (c, i) {
      var w = c[3];
      o += L.rect(x, y, w, 40, i === 0 ? "fg-hw" : i === 1 ? "fg-reg" : "fg-cell", 3) + L.text(x + w / 2, y + 17, c[0] + " (" + c[1] + "비트)", "fg-t fg-t-sm fg-t-dim", "middle") + L.text(x + w / 2, y + 34, c[2], "fg-t fg-t-sm fg-t-b fg-t-mono", "middle");
      x += w;
    });
    if (o2.bits) {
      // 비트 번호: 칸의 양 끝에 단다. seg 31~30, VPN 29~12, offset 11~0
      var bt = function (bx, s, a) { return L.text(bx, y - 6, s, "fg-t fg-t-sm fg-t-dim fg-t-mono", a); };
      o += bt(30, "31", "start") + bt(100, "30", "end") + bt(104, "29", "start") + bt(308, "12", "end") + bt(312, "11", "start") + bt(430, "0", "end");
    }
    return o;
  }
  function layout() {
    var o = L.text(16, 30, "hybrid 의 가상 주소 (p.14)", "fg-t fg-t-b", "start");
    o += vaBar(70, ["seg", "VPN", "offset"], { bits: true });
    o += L.text(16, 150, "seg 값", "fg-t fg-t-b", "start");
    [["00", "쓰지 않음"], ["01", "code"], ["10", "heap"], ["11", "stack"]].forEach(function (r, i) {
      o += L.rect(16, 160 + i * 30, 60, 26, "fg-hw", 3) + L.text(46, 178 + i * 30, r[0], "fg-t fg-t-sm fg-t-mono fg-t-b", "middle") + L.text(86, 178 + i * 30, r[1], "fg-t fg-t-sm", "start");
    });
    o += L.lines(200, 170, ["• 32비트 주소, 4KB page:", "  seg 2 + VPN 18 + offset 12 비트", "• 하드웨어: base / bound 레지스터 쌍 셋", "  (code · heap · stack 하나씩)", "• OS: context switch 때 이 레지스터를", "  새 프로세스의 page table 위치로 바꾼다"], "fg-t fg-t-sm", "start", 22);
    o += L.lines(16, 330, ["⚠️ p.14 그림의 비트 번호는 '31 29 … 12 13 … 0' 으로 적혀 있다.", "seg 는 31~30, VPN 은 29~12, offset 은 11~0 이다."], "fg-t fg-t-sm", "start", 22);
    return o;
  }
  // p.15: 변환 흐름
  function flow() {
    var o = L.text(16, 30, "hybrid 의 변환 (p.15)", "fg-t fg-t-b", "start");
    var box = function (y, t, cls) { return L.rect(80, y, 240, 40, cls, 6) + L.text(200, y + 25, t, "fg-t fg-t-sm fg-t-b", "middle"); };
    var down = function (y1, y2) { return L.poly([[200, y1], [200, y2]], "fg-line", "ink"); };
    o += box(50, "VA = seg | VPN | offset", "fg-reg") + down(90, 108);
    o += box(110, "seg 로 segment table 의 칸을 고른다", "fg-hw") + down(150, 168);
    o += '<path d="M200,170 L285,196 L200,222 L115,196 z" class="fg-hw"/>' + L.text(200, 201, "VPN < bound ?", "fg-t fg-t-sm fg-t-b", "middle");
    o += L.poly([[285, 196], [330, 196]], "fg-line fg-line-exc", "exc") + L.text(308, 188, "아니오", "fg-t fg-t-sm fg-t-exc", "middle") + L.rect(332, 180, 118, 32, "fg-exc", 6) + L.text(391, 201, "memory trap", "fg-t fg-t-sm fg-t-b fg-t-exc", "middle");
    o += down(222, 246) + L.text(208, 240, "예", "fg-t fg-t-sm", "start");
    o += box(248, "PTE 주소 = base + VPN × PTE 크기", "fg-cell") + down(288, 306);
    o += box(308, "PTE 를 읽어 PFN(f) 을 얻는다", "fg-cell") + down(348, 366);
    o += box(368, "PA = f | offset", "fg-pa");
    o += L.lines(16, 440, ["• base 는 segment 의 시작이 아니라 그 segment 의 page table 의 물리 주소다", "• 나머지는 linear page table 의 변환(15-3)과 같다"], "fg-t fg-t-sm", "start", 22);
    return o;
  }
  // 계산 예. show = 0~5 단계까지 값을 보인다. ask 는 ? 로 둘 항목
  function worked(show, o2) {
    o2 = o2 || {};
    var o = L.text(16, 30, o2.title || "계산 예: VA 0x40002ABC", "fg-t fg-t-b", "start");
    o += vaBar(50, [show >= 1 ? "01" : "?", show >= 2 ? "0x00002" : "?", "0xABC"]);
    o += L.text(16, 116, "segment table (레지스터)", "fg-t fg-t-sm fg-t-b", "start");
    o += L.text(51, 136, "seg", "fg-t fg-t-sm fg-t-dim", "middle") + L.text(121, 136, "bound", "fg-t fg-t-sm fg-t-dim", "middle") + L.text(199, 136, "base", "fg-t fg-t-sm fg-t-dim", "middle");
    SEG.forEach(function (r, i) {
      var y = 142 + i * 30, on = show >= 1 && i === 0 && !o2.trap, onT = o2.trap && i === 1;
      o += L.rect(16, y, 70, 26, on || onT ? "fg-hw fg-hl" : "fg-hw", 3) + L.text(51, y + 18, r[0] + " " + r[1], "fg-t fg-t-sm fg-t-mono", "middle");
      o += L.rect(90, y, 62, 26, "fg-hw", 3) + L.text(121, y + 18, String(r[2]), "fg-t fg-t-sm fg-t-mono", "middle");
      o += L.rect(156, y, 86, 26, "fg-hw", 3) + L.text(199, y + 18, hex(r[3]), "fg-t fg-t-sm fg-t-mono", "middle");
    });
    o += L.text(372, 116, "code 의 page table", "fg-t fg-t-sm fg-t-b", "middle");
    CODE_PT.forEach(function (f, i) {
      var y = 130 + i * 30, hl = show >= 4 && i === 2;
      o += L.text(296, y + 18, o2.noAddr ? "VPN " + i : hex(0x10000 + i * PTE), "fg-t fg-t-sm fg-t-mono fg-t-dim", "end");
      o += L.rect(302, y, 120, 26, hl ? "fg-va fg-hl" : "fg-cell", 3) + L.text(362, y + 18, "PFN " + (o2.hidePFN && i === 2 ? "?" : f), "fg-t fg-t-sm fg-t-mono", "middle");
    });
    o += L.text(362, 238, "(물리 주소 0x10000 부터)", "fg-t fg-t-sm fg-t-dim", "middle");
    var lines = [
      "① seg = " + (show >= 1 ? "01 → code" : "?"),
      "② VPN = " + (show >= 2 ? "2" : "?") + (show >= 3 ? ",  2 < bound 3 → 통과" : ""),
      "③ PTE 주소 = " + (show >= 4 ? "0x10000 + 2 × 4 = 0x10008" : "base + VPN × 4 = ?"),
      "④ PFN = " + (show >= 5 || o2.showPFN ? "7" : "?"),
      "⑤ PA = PFN | offset = " + (show >= 5 ? "0x7ABC" : "?")
    ];
    o += L.lines(16, 290, lines.slice(0, o2.upto || 5), "fg-t fg-t-mono", "start", 30);
    return o;
  }
  function trapScene(show) {
    var o = L.text(16, 30, "bound 를 넘으면: VA 0x80005123", "fg-t fg-t-b", "start");
    o += vaBar(50, ["10", "0x00005", "0x123"]);
    o += L.text(16, 116, "segment table (레지스터)", "fg-t fg-t-sm fg-t-b", "start");
    SEG.forEach(function (r, i) {
      var y = 130 + i * 30;
      o += L.rect(16, y, 220, 26, i === 1 ? "fg-hw fg-hl" : "fg-hw", 3) + L.text(26, y + 18, r[0] + " " + r[1] + "   bound " + r[2] + "   base " + hex(r[3]), "fg-t fg-t-sm fg-t-mono", "start");
    });
    o += L.lines(16, 260, ["① seg = 10 → heap", "② VPN = 5, heap 의 bound = 2", "③ 5 < 2 ? → " + (show ? "아니다 → memory trap" : "?")], "fg-t fg-t-mono", "start", 30);
    return o;
  }
  function problems() {
    var o = L.text(16, 30, "hybrid 의 문제 (p.16)", "fg-t fg-t-b", "start");
    o += L.text(16, 62, "물리 메모리", "fg-t fg-t-sm fg-t-b", "start");
    var blocks = [[0, 40, "fg-va", "PT A"], [40, 20, "fg-free", ""], [60, 70, "fg-va", "PT B"], [130, 25, "fg-free", ""], [155, 50, "fg-va", "PT C"], [205, 30, "fg-free", ""], [235, 45, "fg-va", "PT D"], [280, 34, "fg-free", ""]];
    blocks.forEach(function (b) { o += L.rect(16 + b[0] * 1.35, 72, b[1] * 1.35, 44, b[2], 2) + (b[3] ? L.text(16 + (b[0] + b[1] / 2) * 1.35, 99, b[3], "fg-t fg-t-sm", "middle") : ""); });
    o += L.text(230, 140, "크기가 제각각인 page table 사이에 빈칸이 흩어진다", "fg-t fg-t-sm fg-t-exc", "middle");
    o += L.lines(16, 190, ["• segmentation 과 같은 문제가 돌아온다 (p.16)", "• external fragmentation: page table 은 이어진 공간에", "  할당해야 하고, 크기도 제각각이다", "• 빈 공간 관리가 쉽지 않다: best fit, worst fit, …", "", "• (OSTEP 20장) heap 을 드문드문 쓰면 그 segment 의", "  page table 안에는 여전히 invalid 칸이 많다"], "fg-t", "start", 28);
    return o;
  }

  F["hyb-main"] = {
    title: "segment 마다 page table 을 두면?",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "발상",
        caption: "① segmentation 과 paging 을 합친다. 주소 공간 전체에 page table 하나를 두는 대신, code · heap · stack 마다 page table 을 하나씩 둔다 (p.12).",
        svg: L.svg(W, H, compare("hybrid") + calc("segment 마다 page table")) },
      { id: "2", label: "②", short: "비교",
        caption: "② 16-1 의 예라면 linear page table 은 16칸이고 그중 11칸이 invalid 다. segment 마다 쓰는 page 만큼만 두면 1 + 1 + 3 = 5칸이다 (p.13).",
        svg: L.svg(W, H, compare() + calc("16칸 → 5칸")) },
      { id: "3", label: "③", short: "주소 구조",
        caption: "③ 32비트 · 4KB page 라면 VA 의 위 2비트가 segment, 그다음 18비트가 VPN, 아래 12비트가 offset 이다. 하드웨어에는 base / bound 쌍이 셋 있고, OS 는 context switch 때 이를 바꾼다 (p.14).",
        svg: L.svg(W, H, layout() + calc("seg 2 | VPN 18 | offset 12")) },
      { id: "4", label: "④", short: "변환 흐름",
        caption: "④ seg 로 segment table 의 칸을 고르고, VPN 이 bound 보다 작은지 본다. 아니면 memory trap 이다. 맞으면 base + VPN × PTE 크기에서 PTE 를 읽어 PFN 을 얻는다 (p.15).",
        svg: L.svg(W, H, flow() + calc("base = 그 segment 의 page table 주소")) },
      { id: "5", label: "⑤", short: "계산 예",
        caption: "⑤ 계산 예다(이 위키의 값). VA 0x40002ABC 는 seg 01(code), VPN 2, offset 0xABC 다. 2 < bound 3 이라 통과하고, PTE 는 0x10000 + 2 × 4 = 0x10008 에 있다. PFN 7 이라 PA 는 0x7ABC 다.",
        svg: L.svg(W, H, worked(5) + calc("0x40002ABC → 0x7ABC")) },
      { id: "6", label: "⑥", short: "문제",
        caption: "⑥ hybrid 는 segmentation 의 문제를 다시 부른다. page table 의 크기가 제각각이고 이어진 공간이 필요해서 external fragmentation 이 생기고, 빈 공간 관리가 어렵다 (p.16).",
        svg: L.svg(W, H, problems() + calc("external fragmentation 이 돌아온다")) }
    ]
  };

  F["hyb-core"] = {
    title: "segment table 이 page table 을 가리킨다",
    legend: LEGEND.slice(0, 4),
    scenes: [{ id: "0", caption: "seg 로 segment table 의 base · bound 를 고르고, VPN < bound 를 검사한 뒤, base + VPN × PTE 크기에서 PTE 를 읽는다.", svg: L.svg(W, H, flow() + calc("base = 그 segment 의 page table 주소")) }]
  };

  // ── 예측하며 따라 하기
  var X = [
    { id: "1", q: L.svg(W, H, worked(0, { noAddr: true, upto: 1 }) + calc("seg = ?")), qc: "VA 0x40002ABC 의 위 2비트는 어느 segment 일까? (0x4 = 0100)",
      a: L.svg(W, H, worked(1, { noAddr: true, upto: 1 }) + calc("01 → code")), ac: "0x4 = 0100 이라 위 2비트는 01, code 다 (p.14)." },
    { id: "2", q: L.svg(W, H, worked(1, { noAddr: true, upto: 2 }) + calc("VPN = ?")), qc: "VPN(비트 29~12)은 얼마일까?",
      a: L.svg(W, H, worked(2, { noAddr: true, upto: 2 }) + calc("VPN 2")), ac: "0x40002ABC 를 12비트 오른쪽으로 밀면 0x40002, 위 2비트를 빼면 0x00002 다. VPN 2 다." },
    { id: "3", q: L.svg(W, H, worked(2, { noAddr: true, upto: 2 }) + calc("VPN 2 와 code 의 bound 3")), qc: "bound 검사(VPN < bound)의 결과는?",
      a: L.svg(W, H, worked(3, { noAddr: true, upto: 2 }) + calc("2 < 3 → 통과")), ac: "2 < 3 이라 통과한다. code segment 의 page table 에는 3칸(VPN 0~2)이 있다." },
    { id: "4", q: L.svg(W, H, worked(3, { noAddr: true, upto: 3 }) + calc("PTE 주소 = ?")), qc: "PTE 의 물리 주소는? (16진수로)",
      a: L.svg(W, H, worked(4, { upto: 3 }) + calc("0x10000 + 8 = 0x10008")), ac: "base 0x10000 + VPN 2 × PTE 4 = 0x10008 이다 (OSTEP 20장의 AddressOfPTE)." },
    { id: "5", q: L.svg(W, H, worked(4, { upto: 5, showPFN: true }) + calc("PA = ?")), qc: "PTE 의 PFN 이 7 이다. PA 는? (16진수로)",
      a: L.svg(W, H, worked(5) + calc("0x7 | 0xABC = 0x7ABC")), ac: "PFN 7 뒤에 offset 0xABC(12비트)를 붙인다. 7 × 4096 + 0xABC = 0x7ABC 다." },
    { id: "6", q: L.svg(W, H, trapScene(false) + calc("결과 = ?")), qc: "VA 0x80005123 에 접근하면 어떻게 될까?",
      a: L.svg(W, H, trapScene(true) + calc("5 ≥ 2 → memory trap")), ac: "heap(seg 10)의 VPN 5 는 bound 2 이상이라 memory trap 이다 (p.15)." },
    { id: "7", q: L.svg(W, H, L.text(16, 30, "hybrid 의 약점 (p.16)", "fg-t fg-t-b", "start") + L.lines(16, 80, ["• segment 마다 page table 의 크기가 다르다", "• 각 page table 은 물리 메모리에 이어진 공간을 차지한다", "", "그러면 무엇이 다시 생길까?"], "fg-t", "start", 30) + calc("다시 생기는 문제 = ?")), qc: "page table 의 크기가 제각각이고 이어진 공간이 필요하면 무엇이 다시 생길까?",
      a: L.svg(W, H, problems() + calc("external fragmentation")), ac: "external fragmentation 이다. segmentation 의 문제가 돌아온다 (p.16)." }
  ];
  var x = { title: "hybrid 변환을 따라간다", legend: LEGEND, scenes: [] };
  X.forEach(function (t) {
    x.scenes.push({ id: "q" + t.id, caption: t.qc, svg: t.q });
    x.scenes.push({ id: "a" + t.id, caption: t.ac, svg: t.a });
  });
  F["hyb-x"] = x;

  var VA = 0x40002abc, sn = VA >>> 30, vpn = (VA >>> 12) & 0x3ffff, off = VA & 0xfff;
  P["hyb-x"] = {
    fig: "hyb-x",
    placeholder: "예: 0x1A 또는 12",
    formatHint: "주소는 16진수(0x…)로 적는다. 10진수로 적어도 같은 값이면 맞다.",
    steps: [
      { id: "1", answer: ["code", "heap", "stack", "쓰지 않음"][sn - 1], choices: ["쓰지 않음", "code", "heap", "stack"], meta: { va: VA }, text: "VA 0x40002ABC 의 위 2비트는 어느 segment 인가?",
        ok: "맞다. 0x4 = 0100 이라 seg 01, code 다.", no: "아니다. 정답은 code 다. 0x4 = 0100 의 위 2비트는 01 이다." },
      { id: "2", answer: vpn, meta: { va: VA }, text: "VPN(비트 29~12)은?",
        ok: "맞다. VPN 은 2 다.", no: "아니다. 정답은 2 다. 위 2비트와 아래 12비트를 뺀 18비트다.",
        hints: [[0x40002, "위 2비트(seg)까지 넣었다. seg 비트를 뺀다."]] },
      { id: "3", answer: "통과", choices: ["통과", "memory trap"], text: "code segment 의 bound 는 3 이다. bound 검사의 결과는?",
        ok: "맞다. 2 < 3 이다.", no: "아니다. 정답은 통과다. VPN 2 는 bound 3 보다 작다." },
      { id: "4", answer: SEG[0][3] + vpn * PTE, meta: { base: SEG[0][3], vpn: vpn, pte: PTE }, text: "PTE 의 물리 주소는? (code 의 base = 0x10000, PTE 4바이트)",
        ok: "맞다. 0x10000 + 2 × 4 = 0x10008 이다.", no: "아니다. 정답은 0x10008 이다. base + VPN × PTE 크기다.",
        hints: [[SEG[0][3] + vpn, "VPN 에 PTE 크기 4 를 곱한다."]] },
      { id: "5", answer: CODE_PT[vpn] * 4096 + off, meta: { pfn: CODE_PT[vpn], off: off }, text: "그 PTE 의 PFN 은 7 이다. PA 는?",
        ok: "맞다. 0x7ABC 다.", no: "아니다. 정답은 0x7ABC 다. PFN × 4096 + offset 이다." },
      { id: "6", answer: "memory trap", choices: ["memory trap", "통과"], text: "heap 의 bound 는 2 다. VA 0x80005123 에 접근하면?",
        ok: "맞다. seg 10(heap), VPN 5 ≥ 2 라서 trap 이다.", no: "아니다. 정답은 memory trap 이다. VPN 5 는 bound 2 이상이다." },
      { id: "7", answer: "external fragmentation", choices: ["external fragmentation", "TLB miss 가 늘어난다", "internal fragmentation 만 생긴다"], text: "hybrid 에서 page table 의 크기가 제각각이고 이어진 공간이 필요하면 무엇이 다시 생기나?",
        ok: "맞다. segmentation 의 문제가 돌아온다 (p.16).", no: "아니다. 정답은 external fragmentation 이다." }
    ],
    summary: "hybrid 는 segment 마다 page table 을 두어 segment 사이의 invalid 칸을 없앤다. base 는 그 segment 의 page table 주소이고, bound 를 넘으면 trap 이다. 대신 page table 의 크기가 제각각이라 external fragmentation 이 돌아온다."
  };
})(typeof window !== "undefined" ? window : globalThis);
