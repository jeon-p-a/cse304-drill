/* 16-5 3단계 이상으로 늘린다 (16강 p.25~29).
 * p.25 1 GB 주소 공간(2^30), 512 B page(2^9): VPN 21 + offset 9. linear page table = 2^21 × 4 B = 8 MB (= 512 B page 16384개)
 * p.26 2단계: PD index 14 | PT index 7 | offset 9. page table 조각은 PTE 128개(2^7) = 512 B 이지만,
 *      page directory 는 2^14 칸 × 4 B = 64 KB 라 page 하나에 들어가지 않는다
 * p.27 page directory 를 다시 page 크기로 자르고 단계를 하나 더 둔다: PD index 0 (7) | PD index 1 (7) | PT index (7) | offset (9)
 *      ⚠️ p.27 · p.28 의 비트 번호 "29 … 16 | 15 … 16 | 15 … 9 | 8 … 0" 은 틀렸다. 29~23 | 22~16 | 15~9 | 8~0 이다
 * p.28 level 0 PD · level 1 PD · page table 이 모두 128칸 = 512 B = page 하나
 * p.29 VA 를 91 | 44 | 118 | 273 으로 나누고 PDBR → level 0[91] → level 1[44] → page table[118] → PA 4131230 | 273
 *      ⚠️ 슬라이드의 "5553166273 (or 0x2DACECBB)" 는 그림의 분할과 맞지 않는다. 91 | 44 | 118 | 273 은 0x2DACED11 = 766307601 이다 */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  var LEGEND = [["hw", "PD index 0 · level 0"], ["pa", "PD index 1 · level 1"], ["reg", "PT index · page table"], ["va", "offset"], ["hl", "지금 보는 것"]];
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }
  var VA = 0x2DACED11, WID = [7, 7, 7, 9], PFN = 4131230;
  // 위 비트부터 widths 대로 자른다
  function split(v, widths) {
    var out = [], sh = widths.reduce(function (a, b) { return a + b; }, 0);
    widths.forEach(function (k) { sh -= k; out.push(Math.floor(v / Math.pow(2, sh)) % Math.pow(2, k)); });
    return out;
  }
  var IDX = split(VA, WID);                        // 91, 44, 118, 273
  var BIN = VA.toString(2);
  while (BIN.length < 30) BIN = "0" + BIN;
  var GCLS = ["fg-hw", "fg-pa", "fg-reg", "fg-va"];
  var hex = function (n) { return "0x" + n.toString(16).toUpperCase(); };

  // 30비트 막대. groups: [[이름, 비트 수, class], …] 높은 비트부터. o2: { bin(칸마다 비트), vals(묶음 값, null 이면 ?), noBits }
  function bar(y, groups, o2) {
    o2 = o2 || {};
    var o = "", cw = 14, x0 = 20, hi = 29, k = 0;
    groups.forEach(function (gp, gi) {
      var x = x0 + (29 - hi) * cw, w = gp[1] * cw, lo = hi - gp[1] + 1;
      for (var b = 0; b < gp[1]; b++) {
        o += L.rect(x + b * cw, y, cw, 26, gp[2], 0);
        if (o2.bin) o += L.text(x + b * cw + cw / 2, y + 18, o2.bin.charAt(k + b), "fg-t fg-t-sm fg-t-mono", "middle");
      }
      if (!o2.noBits) o += L.text(x + 2, y - 5, String(hi), "fg-t fg-t-sm fg-t-mono fg-t-dim", "start") + L.text(x + w - 2, y - 5, String(lo), "fg-t fg-t-sm fg-t-mono fg-t-dim", "end");
      o += L.text(x + w / 2, y + 42, gp[0], "fg-t fg-t-sm fg-t-b", "middle");
      if (o2.vals) o += L.text(x + w / 2, y + 62, o2.vals[gi] === null ? "?" : String(o2.vals[gi]), "fg-t fg-t-b fg-t-mono", "middle");
      hi = lo - 1; k += gp[1];
    });
    return o;
  }
  var G2 = [["VPN (21비트)", 21, "fg-reg"], ["offset (9비트)", 9, "fg-va"]];
  var G3 = [["PD index (14비트)", 14, "fg-hw"], ["PT index (7)", 7, "fg-reg"], ["offset (9)", 9, "fg-va"]];
  var G4 = [["PD index 0", 7, "fg-hw"], ["PD index 1", 7, "fg-pa"], ["PT index", 7, "fg-reg"], ["offset", 9, "fg-va"]];
  // 두 칸짜리 표
  function table(x, y, rows, o2) {
    o2 = o2 || {};
    var o = "";
    rows.forEach(function (r, i) {
      var cls = (o2.hl || []).indexOf(i) >= 0 ? "fg-exc" : "fg-cell";
      o += L.rect(x, y + i * 24, 210, 24, cls, 0) + L.rect(x + 210, y + i * 24, 210, 24, cls, 0);
      o += L.text(x + 8, y + i * 24 + 17, r[0], "fg-t fg-t-sm", "start") + L.text(x + 218, y + i * 24 + 17, r[1], "fg-t fg-t-sm fg-t-mono", "start");
    });
    return o;
  }
  function warnBox(y, lines) {
    return L.rect(16, y, 428, lines.length * 20 + 14, "fg-exc", 6) + L.lines(26, y + 20, lines, "fg-t fg-t-sm", "start", 20);
  }

  // p.25: linear page table 은 8 MB
  function s25() {
    var o = L.text(16, 30, "1 GB 주소 공간, 512 B page (p.25)", "fg-t fg-t-b", "start");
    o += bar(70, G2);
    o += table(20, 160, [["virtual address", "1 GB (2³⁰)"], ["page 크기", "512 B (2⁹)"], ["VPN", "21 비트"], ["offset", "9 비트"], ["linear page table", "2²¹ × 4 B = 8 MB"], ["", "= 512 B page 16384개"]], { hl: [4, 5] });
    o += L.lines(16, 334, ["• 프로세스마다 8 MB 다. 16-1 의 4 MB 보다 크다", "• 16-3 처럼 page 크기로 잘라 2단계로 만들어 보자 (p.26)"], "fg-t fg-t-sm", "start", 22);
    return o;
  }
  // p.26: 2단계면 page directory 가 64 KB
  function s26() {
    var o = L.text(16, 30, "2단계로 나누면? (p.26)", "fg-t fg-t-b", "start");
    o += bar(70, G3);
    o += table(20, 160, [["page 하나의 PTE", "512 ÷ 4 = 128 (2⁷)"], ["page table 조각 하나", "512 B = page 하나"], ["PDE 수", "2¹⁴ = 16384 (프로세스마다)"], ["page directory 크기", "16384 × 4 B = 64 KB"], ["", "= 512 B page 128개"]], { hl: [2, 3, 4] });
    o += L.lines(16, 310, ["• page table 조각은 page 하나에 들어간다", "• page directory 는 page 하나(512 B)에 들어가지 않는다", "  → 128 page 를 이어서 두어야 한다. 16-3 의 장점이 사라진다"], "fg-t fg-t-sm", "start", 22);
    o += warnBox(392, ["⚠️ p.26 의 표는 'Page dictionary entry' · 'Page dictionary", "table size' 라고 적었다. page directory 의 오타다."]);
    return o;
  }
  // p.27: page directory 를 다시 자른다
  function s27() {
    var o = L.text(16, 30, "page directory 도 page 크기로 자른다 (p.27)", "fg-t fg-t-b", "start");
    o += bar(70, G4);
    o += L.lines(16, 168, ["• PDE 2¹⁴ 칸은 page 하나가 아니라 128 page 에 걸친다", "• 그래서 page directory 자신을 page 크기로 자르고,", "  그 위에 단계를 하나 더 둔다 (나무가 한 층 깊어진다)", "• 14비트 PD index 가 7비트 둘로 나뉜다: PD index 0 | PD index 1"], "fg-t fg-t-sm", "start", 22);
    o += warnBox(276, ["⚠️ p.27 · p.28 의 비트 번호는 '29 … 16 | 15 … 16 | 15 … 9 | 8 … 0'", "으로 적혀 있다. 7 | 7 | 7 | 9 라면 위 그림처럼", "29~23 | 22~16 | 15~9 | 8~0 이다."]);
    return o;
  }
  // p.28: 모든 표가 page 하나
  function s28() {
    var o = L.text(16, 30, "이제 모든 표가 page 하나다 (p.28)", "fg-t fg-t-b", "start");
    o += bar(70, G4, { noBits: true });
    var col = function (x, title, cls, n, sub) {
      var s = L.text(x + 40, 178, title, "fg-t fg-t-sm fg-t-b", "middle");
      for (var i = 0; i < n; i++) s += L.rect(x + i * 6, 190 + i * 8, 80, 44, cls, 3);
      s += L.lines(x + 40 + (n - 1) * 3, 210 + (n - 1) * 8, sub, "fg-t fg-t-sm fg-t-mono", "middle", 16);
      return s;
    };
    o += col(16, "level 0 PD", "fg-hw", 1, ["128칸", "512 B"]);
    o += col(126, "level 1 PD", "fg-pa", 3, ["128칸", "512 B"]);
    o += col(236, "page table", "fg-reg", 3, ["128칸", "512 B"]);
    o += col(346, "데이터 page", "fg-va", 3, ["", "512 B"]);
    [[98, 124], [220, 234], [330, 344]].forEach(function (a) { o += L.poly([[a[0], 212], [a[1], 212]], "fg-line", "ink"); });
    o += L.lines(16, 290, ["• 단계마다 index 7비트 → 128칸 × 4 B = 512 B = page 하나 (Fit into a single page)", "• level 0 PD 는 프로세스마다 하나, 그 아래는 쓰는 곳만 둔다", "• level 1 PD 는 최대 128개, page table 은 최대 128 × 128 개다"], "fg-t fg-t-sm", "start", 22);
    return o;
  }
  // p.29: VA 를 7 | 7 | 7 | 9 로 나눈다
  function s29split() {
    var o = L.text(16, 30, "VA 를 7 | 7 | 7 | 9 로 나눈다 (p.29)", "fg-t fg-t-b", "start");
    o += bar(70, G4, { bin: BIN, vals: IDX });
    o += L.lines(16, 184, ["0x2DACED11 = 10 1101 1010 1100 1110 1101 0001 0001", "→ 1011011 | 0101100 | 1110110 | 100010001", "→ 91 | 44 | 118 | 273"], "fg-t fg-t-sm fg-t-mono", "start", 22);
    o += warnBox(268, ["⚠️ p.29 는 VA 를 '5553166273 (or 0x2DACECBB)' 라고 적었다.", "• 5553166273 은 0x2DACECBB(= 766307515)와 다르고,", "  30비트(최대 1,073,741,823)도 넘는다", "• 0x2DACECBB 로 나누면 91 | 44 | 118 | 187 이라 offset 이 다르다", "• 그림의 91 | 44 | 118 | 273 은 0x2DACED11 = 766307601 이다"]);
    o += L.text(16, 410, "이 위키는 그림의 분할(0x2DACED11)을 따른다.", "fg-t fg-t-sm fg-t-b", "start");
    return o;
  }
  function plus(cx, cy) { return L.circle(cx, cy, 9, "fg-hw") + L.text(cx, cy + 5, "+", "fg-t fg-t-b", "middle"); }
  // p.29: 세 표를 걷는다
  function s29walk() {
    var o = L.text(16, 30, "세 표를 차례로 걷는다 (p.29)", "fg-t fg-t-b", "start");
    var cx = [100, 196, 292];
    [[String(IDX[0]), 52, 96, "fg-hw"], [String(IDX[1]), 148, 96, "fg-pa"], [String(IDX[2]), 244, 96, "fg-reg"], [String(IDX[3]), 340, 100, "fg-va"]].forEach(function (c, i) {
      o += L.text(c[1] + c[2] / 2, 52, WID[i] + "-bit", "fg-t fg-t-sm fg-t-dim", "middle") + L.rect(c[1], 56, c[2], 24, c[3], 2) + L.text(c[1] + c[2] / 2, 73, c[0], "fg-t fg-t-sm fg-t-mono fg-t-b", "middle");
    });
    var rh = 18;
    // 표 하나: 7줄 (0, 1, …, 고른 칸, …, 126, 127)
    var tab = function (x, y0, title, cls, pick, label) {
      var s = L.text(x, y0 - 6, title, "fg-t fg-t-sm fg-t-b", "start");
      ["0", "1", "…", String(pick), "…", "126", "127"].forEach(function (t, i) {
        s += L.rect(x, y0 + i * rh, 60, rh, i === 3 ? cls + " fg-hlfill" : cls, 0) + L.text(x + 4, y0 + i * rh + 13, t, "fg-t fg-t-sm fg-t-mono" + (i === 3 ? " fg-t-b" : " fg-t-dim"), "start");
      });
      return s + L.text(x + 44, y0 + 3 * rh + 13, label, "fg-t fg-t-sm fg-t-b", "middle");
    };
    var y0 = [110, 200, 290], ry = y0.map(function (y) { return y + 3 * rh + rh / 2; });
    o += L.rect(16, ry[0] - 12, 66, 24, "fg-hw", 4) + L.text(49, ry[0] + 5, "PDBR", "fg-t fg-t-sm fg-t-b", "middle") + L.poly([[82, ry[0]], [91, ry[0]]], "fg-line", "ink");
    o += tab(116, y0[0], "level 0 PD", "fg-hw", IDX[0], "PDE");
    o += tab(212, y0[1], "level 1 PD", "fg-pa", IDX[1], "PDE");
    o += tab(308, y0[2], "page table", "fg-reg", IDX[2], "PTE");
    // ⊕0: PDBR + index 0 → level 0 의 칸
    o += plus(cx[0], ry[0]) + L.poly([[cx[0], 80], [cx[0], ry[0] - 9]], "fg-line", "ink") + L.poly([[cx[0] + 9, ry[0]], [116, ry[0]]], "fg-line", "ink");
    // ⊕1 · ⊕2: 앞 표의 칸(PDE) → ⊕ ← index, ⊕ 아래로 내려가 다음 표의 칸으로
    for (var i = 1; i < 3; i++) {
      o += L.poly([[116 + (i - 1) * 96 + 60, ry[i - 1]], [cx[i] - 9, ry[i - 1]]], "fg-line", "ink") + plus(cx[i], ry[i - 1]);
      o += L.poly([[cx[i], 80], [cx[i], ry[i - 1] - 9]], "fg-line", "ink");
      o += L.poly([[cx[i], ry[i - 1] + 9], [cx[i], ry[i]], [116 + i * 96, ry[i]]], "fg-line", "ink");
    }
    // PTE 의 PFN 과 offset → PA
    o += L.poly([[368, ry[2]], [376, ry[2]], [376, 434]], "fg-line", "ink") + L.poly([[440, 68], [452, 68], [452, 434]], "fg-line", "ink");
    o += L.text(332, 452, "PA", "fg-t fg-t-b", "end") + L.rect(338, 436, 76, 26, "fg-pa fg-hlfill", 3) + L.text(376, 454, String(PFN), "fg-t fg-t-sm fg-t-mono fg-t-b", "middle");
    o += L.rect(414, 436, 42, 26, "fg-va", 3) + L.text(435, 454, String(IDX[3]), "fg-t fg-t-sm fg-t-mono fg-t-b", "middle");
    o += L.text(16, 486, "PA = 4131230 × 512 + 273 = 2115190033 (" + hex(PFN * 512 + IDX[3]) + ")", "fg-t fg-t-sm fg-t-mono", "start");
    return o;
  }
  // 단계 수 구하기와 비용
  function general() {
    var o = L.text(16, 30, "단계 수 구하기", "fg-t fg-t-b", "start");
    o += L.lines(16, 60, ["index 비트 = log₂(page 크기 ÷ entry 크기)   (page 하나의 칸 수)", "단계 수 = ⌈VPN 비트 ÷ index 비트⌉", "아래부터 채운다: offset → PT index → … → 남는 비트가 맨 위"], "fg-t fg-t-sm fg-t-mono", "start", 22);
    var cols = [16, 186, 228, 266, 308, 346], heads = ["주소 · page · entry", "offset", "VPN", "index", "단계", "나누기"];
    var rows = [["14비트 · 64 B · 4 B (p.21)", "6", "8", "4", "2", "4|4|6"], ["30비트 · 512 B · 4 B (p.25)", "9", "21", "7", "3", "7|7|7|9"], ["32비트 · 4 KB · 4 B", "12", "20", "10", "2", "10|10|12"], ["32비트 · 1 KB · 4 B", "10", "22", "8", "3", "6|8|8|10"], ["48비트 · 4 KB · 8 B", "12", "36", "9", "4", "9|9|9|9|12"]];
    o += L.rect(16, 136, 428, 26, "fg-hw", 0);
    heads.forEach(function (h, i) { o += L.text(cols[i] + 6, 154, h, "fg-t fg-t-sm fg-t-b", "start"); });
    rows.forEach(function (r, j) {
      o += L.rect(16, 162 + j * 26, 428, 26, j === 1 ? "fg-cell fg-hlfill" : "fg-cell", 0);
      r.forEach(function (c, i) { o += L.text(cols[i] + 6, 180 + j * 26, c, "fg-t fg-t-sm" + (i ? " fg-t-mono" : ""), "start"); });
    });
    o += L.lines(16, 330, ["• 32비트 · 1 KB 는 VPN 22비트를 8비트씩 채우면 맨 위가 6비트만 남는다", "• TLB miss 때 메모리 읽기 = 단계 수 + 1 (데이터)", "   2단계 3번, 3단계 4번, 4단계 5번"], "fg-t fg-t-sm", "start", 22);
    return o;
  }

  F["deep-main"] = {
    title: "page directory 마저 크면?",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "8 MB",
        caption: "① 1 GB 주소 공간(2³⁰), 512 B page(2⁹)면 VPN 21비트, offset 9비트다. linear page table 은 2²¹ × 4 B = 8 MB, 512 B page 로 16384개다 (p.25).",
        svg: L.svg(W, H, s25() + calc("2²¹ × 4 B = 8 MB")) },
      { id: "2", label: "②", short: "2단계",
        caption: "② 2단계로 나누면 page 하나에 PTE 128개라 PT index 는 7비트, PD index 는 14비트다. page directory 는 2¹⁴ × 4 B = 64 KB 라 page 하나에 들어가지 않는다 (p.26).",
        svg: L.svg(W, H, s26() + calc("page directory 64 KB = 128 page")) },
      { id: "3", label: "③", short: "다시 자르기",
        caption: "③ page directory 자신을 page 크기로 자르고 그 위에 단계를 하나 더 둔다. VA 는 PD index 0 | PD index 1 | PT index | offset = 7 | 7 | 7 | 9 다 (p.27).",
        svg: L.svg(W, H, s27() + calc("7 | 7 | 7 | 9")) },
      { id: "4", label: "④", short: "page 하나",
        caption: "④ 이제 level 0 PD, level 1 PD, page table 이 모두 128칸 × 4 B = 512 B 로 page 하나에 들어간다 (p.28).",
        svg: L.svg(W, H, s28() + calc("모든 표 = 128칸 = 512 B")) },
      { id: "5", label: "⑤", short: "VA 나누기",
        caption: "⑤ p.29 의 그림은 VA 를 91 | 44 | 118 | 273 으로 나눈다. 이 분할은 0x2DACED11 의 값이다. 슬라이드가 적은 주소(5553166273, 0x2DACECBB)는 이 분할과 맞지 않는다.",
        svg: L.svg(W, H, s29split() + calc("0x2DACED11 → 91 | 44 | 118 | 273")) },
      { id: "6", label: "⑥", short: "세 표",
        caption: "⑥ PDBR + 91 × 4 에서 level 0 의 PDE 를, 그 PDE 가 가리키는 표의 44 × 4 자리에서 level 1 의 PDE 를, 다시 118 × 4 자리에서 PTE 를 읽는다. PTE 의 PFN 4131230 뒤에 offset 273 을 붙인다. TLB miss 면 메모리를 네 번 읽는다 (p.29).",
        svg: L.svg(W, H, s29walk() + calc("PDE · PDE · PTE · 데이터 = 4번")) },
      { id: "7", label: "⑦", short: "일반화",
        caption: "⑦ 단계 수는 VPN 비트를 index 비트(log₂ 한 page 의 칸 수)로 나눠 올림한 값이다. 단계가 하나 늘 때마다 TLB miss 때 메모리 읽기도 하나 는다.",
        svg: L.svg(W, H, general() + calc("단계 = ⌈VPN ÷ index⌉, miss 때 읽기 = 단계 + 1")) }
    ]
  };

  F["deep-core"] = {
    title: "7 | 7 | 7 | 9 로 나누는 3단계 page table",
    legend: LEGEND.slice(0, 4),
    scenes: [{ id: "0", caption: "1 GB 주소 공간 · 512 B page · entry 4 B 면 단계마다 index 가 7비트라 표가 모두 page 하나에 들어간다. 비트 번호는 바로잡은 값이다(p.27 · p.28 의 표기는 틀렸다).", svg: L.svg(W, H, L.text(16, 30, "3단계 page table 의 VA (p.27~29)", "fg-t fg-t-b", "start") + bar(70, G4, { bin: BIN, vals: IDX }) + L.lines(16, 190, ["• level 0 PD[91] → level 1 PD[44] → page table[118] → PFN", "• 단계마다 128칸 × 4 B = 512 B = page 하나", "• TLB miss 때 메모리 읽기: PDE 2 + PTE 1 + 데이터 1 = 4번", "• 그림의 비트는 VA 0x2DACED11 이다 (p.29 의 값을 바로잡았다)"], "fg-t fg-t-sm", "start", 24) + calc("PD0 7 | PD1 7 | PT 7 | offset 9")) }]
  };

  // ── 예측하며 따라 하기
  var STEPS = [
    { f: "page 하나의 PTE 수 = 512 B ÷ 4 B", q: "= ?", a: "= 128 = 2⁷", short: "page 하나에 PTE 128개" },
    { f: "PT index 비트 = log₂ 128", q: "= ?", a: "= 7", short: "PT index 7비트" },
    { f: "2단계면 PD = 2¹⁴ 칸 × 4 B = 64 KB", q: "= 512 B page ? 개", a: "= 512 B page 128개", short: "2단계 page directory = 128 page" },
    { f: "단계 수 = ⌈VPN 21비트 ÷ 7비트⌉", q: "= ?", a: "= 3 → 7 | 7 | 7 | 9", short: "3단계: 7 | 7 | 7 | 9" },
    { f: "PD index 0 = 1011011₂", q: "= ?", a: "= " + IDX[0], short: "PD index 0 = " + IDX[0] },
    { f: "PD index 1 = 0101100₂", q: "= ?", a: "= " + IDX[1], short: "PD index 1 = " + IDX[1] },
    { f: "PT index = 1110110₂", q: "= ?", a: "= " + IDX[2], short: "PT index = " + IDX[2] },
    { f: "offset = 100010001₂", q: "= ?", a: "= " + IDX[3], short: "offset = " + IDX[3] },
    { f: "TLB miss 때 메모리 읽기 (데이터 포함)", q: "= ? 번", a: "= PDE 2 + PTE 1 + 데이터 1 = 4번", short: "" }
  ];
  function sheet(k, show) {   // k: 지금 묻는 줄(1~9), show: 그 줄의 답을 보이나
    var o = L.text(16, 30, "1 GB (2³⁰) 주소 공간 · 512 B page · entry 4 B", "fg-t fg-t-b", "start");
    var done = function (n) { return n < k || (n === k && show); };
    if (k <= 4) o += bar(70, G2);
    else o += L.text(16, 56, "VA 0x2DACED11 (p.29 의 그림)", "fg-t fg-t-sm fg-t-b", "start") + bar(82, G4, { bin: BIN, vals: IDX.map(function (v, i) { return done(5 + i) ? v : null; }) });
    var y = 190;
    for (var n = 1; n <= k; n++) {
      var s = STEPS[n - 1], mark = "①②③④⑤⑥⑦⑧⑨".charAt(n - 1);
      if (n < k) { o += L.text(16, y, mark + " " + s.short, "fg-t fg-t-sm fg-t-mono fg-t-dim", "start"); y += 24; continue; }
      o += L.text(16, y + 6, mark + " " + s.f, "fg-t fg-t-mono", "start") + L.text(40, y + 32, show ? s.a : s.q, "fg-t fg-t-mono fg-t-b", "start");
    }
    return o;
  }
  var X = [
    { qc: "page 는 512 B, PTE 는 4 B 다. page 하나에 PTE 가 몇 개 들어갈까?", ac: "512 ÷ 4 = 128 = 2⁷ 개다 (p.26 의 'Page table entry (per page)')." },
    { qc: "page table 조각 안에서 PTE 칸 하나를 고르는 PT index 는 몇 비트일까?", ac: "128칸 중 하나를 고르려면 log₂ 128 = 7비트다." },
    { qc: "2단계로만 나누면 PD index 는 21 − 7 = 14비트다. page directory 는 512 B page 몇 개를 차지할까?", ac: "2¹⁴ × 4 B = 64 KB = 512 B page 128개다. page 하나에 들어가지 않는다 (p.26 · p.27)." },
    { qc: "단계마다 index 를 7비트로 두면 몇 단계가 될까?", ac: "21 ÷ 7 = 3 이라 3단계다. VA 는 7 | 7 | 7 | 9 다 (p.27)." },
    { qc: "VA 0x2DACED11 의 PD index 0(비트 29~23)은 얼마일까?", ac: "1011011₂ = 64 + 16 + 8 + 2 + 1 = 91 이다 (p.29 그림의 첫 칸)." },
    { qc: "PD index 1(비트 22~16)은 얼마일까?", ac: "0101100₂ = 32 + 8 + 4 = 44 다." },
    { qc: "PT index(비트 15~9)는 얼마일까?", ac: "1110110₂ = 64 + 32 + 16 + 4 + 2 = 118 이다." },
    { qc: "offset(비트 8~0)은 얼마일까?", ac: "100010001₂ = 256 + 16 + 1 = 273 이다. 16진수로 0x111 이다." },
    { qc: "TLB miss 였다면 이 접근 하나에 메모리를 모두 몇 번 읽을까? 데이터 읽기도 센다.", ac: "level 0 PDE, level 1 PDE, PTE, 데이터로 4번이다. 2단계보다 한 번 많다." }
  ];
  var x = { title: "3단계로 나누고 VA 를 자른다", legend: LEGEND, scenes: [] };
  X.forEach(function (t, i) {
    x.scenes.push({ id: "q" + (i + 1), caption: t.qc, svg: L.svg(W, H, sheet(i + 1, false) + calc(STEPS[i].f.split(" = ")[0] + " = ?")) });
    x.scenes.push({ id: "a" + (i + 1), caption: t.ac, svg: L.svg(W, H, sheet(i + 1, true) + calc(STEPS[i].short || "4번")) });
  });
  F["deep-x"] = x;

  var META = { bits: 30, page: 512, ent: 4, va: VA };
  P["deep-x"] = {
    fig: "deep-x",
    placeholder: "예: 77",
    formatHint: "값은 10진수로 적는다. 16진수(0x…)로 적어도 같은 값이면 맞다.",
    steps: [
      { id: "1", answer: 512 / 4, meta: META, text: "page 512 B, PTE 4 B 다. page 하나에 PTE 는 몇 개인가?",
        ok: "맞다. 512 ÷ 4 = 128 이다.", no: "아니다. 정답은 128 이다. page 크기를 entry 크기로 나눈다." },
      { id: "2", answer: Math.log2(512 / 4), meta: META, text: "PT index 는 몇 비트인가?",
        ok: "맞다. log₂ 128 = 7 이다.", no: "아니다. 정답은 7 이다. 128칸을 고르는 비트 수다.",
        hints: [[9, "offset 비트(log₂ 512)와 헷갈렸다. index 는 page 하나의 칸 수로 정한다."]] },
      { id: "3", answer: Math.pow(2, 21 - 7) * 4 / 512, meta: META, text: "2단계로만 나누면 page directory 는 512 B page 몇 개인가?",
        ok: "맞다. 2¹⁴ × 4 B = 64 KB = 128 page 다.", no: "아니다. 정답은 128 이다. PDE 2¹⁴ 개 × 4 B = 64 KB 를 512 B 로 나눈다.",
        hints: [[64, "64 KB 는 크기다. 512 B page 로 몇 개인지 센다."]] },
      { id: "4", answer: Math.ceil(21 / 7), meta: META, text: "단계마다 index 를 7비트로 두면 몇 단계인가?",
        ok: "맞다. 21 ÷ 7 = 3 단계다.", no: "아니다. 정답은 3 이다. VPN 21비트를 7비트씩 나눈다." },
      { id: "5", answer: IDX[0], meta: META, text: "VA 0x2DACED11 의 PD index 0 (비트 29~23)은?",
        ok: "맞다. 1011011₂ = 91 이다.", no: "아니다. 정답은 91 이다. 위 7비트 1011011 을 10진수로 바꾼다." },
      { id: "6", answer: IDX[1], meta: META, text: "PD index 1 (비트 22~16)은?",
        ok: "맞다. 0101100₂ = 44 다.", no: "아니다. 정답은 44 다. 다음 7비트 0101100 이다." },
      { id: "7", answer: IDX[2], meta: META, text: "PT index (비트 15~9)는?",
        ok: "맞다. 1110110₂ = 118 이다.", no: "아니다. 정답은 118 이다. 그다음 7비트 1110110 이다." },
      { id: "8", answer: IDX[3], meta: META, text: "offset (비트 8~0)은?",
        ok: "맞다. 100010001₂ = 273 이다.", no: "아니다. 정답은 273 이다. 아래 9비트 100010001 이다.",
        hints: [[0xBB, "슬라이드의 0x2DACECBB 로 계산했다. 그림의 분할은 0x2DACED11 이다."]] },
      { id: "9", answer: 4, text: "TLB miss 였다면 이 접근 하나에 메모리를 모두 몇 번 읽나? (데이터 포함)",
        ok: "맞다. PDE 2번, PTE 1번, 데이터 1번이다.", no: "아니다. 정답은 4 다. 표 셋과 데이터를 하나씩 읽는다.",
        hints: [[3, "2단계일 때의 수다. 3단계는 PDE 를 한 번 더 읽는다."]] }
    ],
    summary: "index 비트 = log₂(page ÷ entry) 이고, 단계 수 = ⌈VPN 비트 ÷ index 비트⌉ 다. 1 GB · 512 B · 4 B 는 7 | 7 | 7 | 9 의 3단계이고, TLB miss 때 메모리를 네 번 읽는다."
  };
})(typeof window !== "undefined" ? window : globalThis);
