/* 16-4 2단계 변환을 손으로 계산한다 (16강 p.21~24).
 * p.21 16 KB 주소 공간(2^14), 64 B page(2^6): VA 14비트 = VPN 8 + offset 6. linear page table = 2^8 × 4 B = 1 KB = 64 B page 16개
 * p.22~23 page 하나 = PTE 16개(2^4 × 4 B). page table 이 16 page 라서 page directory 도 PDE 16개 = 64 B = page 하나
 *         VA = PD index(13~10) | PT index(9~6) | offset(5~0). PDE 가 invalid 면 exception, valid 면 그 PDE 가 가리키는 page 에서 PTE 를 읽는다
 * p.24 VA 5844 (0x16D4) = 5 | 11 | 20. PDBR + 5 → PDE → (그 page) + 11 → PTE 의 PFN 230 → PA = 230 | 20 = 14740
 * 이 위키가 정한 값(슬라이드에 없다): PDBR = 1024 (page directory 는 frame 16), PDE 5 의 PFN = 50 (page table 의 page 는 frame 50)
 * OSTEP 20.3 (한국어판 23.3), 그림 20.6: PDEAddr = PDBR + (PDIndex * sizeof(PDE)), PTEAddr = (PDE.PFN << SHIFT) + (PTIndex * sizeof(PTE)) */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  var LEGEND = [["hw", "register · page directory"], ["cell", "page table"], ["pa", "물리 frame · 데이터"], ["exc", "메모리 접근 · exception"], ["hl", "지금 보는 것"]];
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }
  var PG = 64, ENT = 4, PER = PG / ENT, VA = 5844, PDBR = 1024, PDE_PFN = 50, PTE_PFN = 230;
  var OFF = VA % PG, VPN = Math.floor(VA / PG), PDI = Math.floor(VPN / PER), PTI = VPN % PER;   // 20, 91, 5, 11
  var PDE_A = PDBR + PDI * ENT, PTE_A = PDE_PFN * PG + PTI * ENT, PA = PTE_PFN * PG + OFF;        // 1044, 3244, 14740
  var hex = function (n) { return "0x" + n.toString(16).toUpperCase(); };

  // 14비트 막대. parts: [[이름, 시작 비트, 끝 비트, 칸 class], …] (높은 비트부터)
  function bitBar(y, parts) {
    var o = "", cw = 28, x0 = 34;
    parts.forEach(function (p) {
      var n = p[1] - p[2] + 1, x = x0 + (13 - p[1]) * cw;
      for (var b = p[1]; b >= p[2]; b--) o += L.rect(x0 + (13 - b) * cw, y, cw, 30, p[3], 0) + L.text(x0 + (13 - b) * cw + cw / 2, y + 20, String(b), "fg-t fg-t-sm fg-t-mono", "middle");
      o += L.text(x + n * cw / 2, y - 8, p[0], "fg-t fg-t-sm fg-t-b", "middle");
    });
    return o;
  }
  // p.21 예제의 설정
  function setup() {
    var o = L.text(16, 30, "예제: 16 KB 주소 공간, 64 B page (p.21)", "fg-t fg-t-b", "start");
    ["code", "code", "(free)", "(free)", "heap", "heap", "(free)", "(free)", "stack", "stack"].forEach(function (s, i) {
      var y = 50 + i * 24, used = s.charAt(0) !== "(";
      o += L.rect(96, y, 80, 22, used ? "fg-pa" : "fg-free", 2) + L.text(136, y + 15, s, "fg-t fg-t-sm" + (used ? "" : " fg-t-dim"), "middle");
    });
    var lab = function (y, s) { return L.text(90, y, s, "fg-t fg-t-sm fg-t-mono fg-t-dim", "end"); };
    o += lab(65, "0000 0000") + lab(89, "0000 0001") + lab(113, "…") + lab(281, "1111 1111");
    o += L.text(136, 306, "VPN 0 ~ 255", "fg-t fg-t-sm fg-t-dim", "middle");
    [["address space", "16 KB = 2¹⁴"], ["page 크기", "64 B = 2⁶"], ["VA", "14 비트"], ["VPN", "8 비트"], ["offset", "6 비트"], ["linear page table", "2⁸ × 4 B = 1 KB"], ["", "= 64 B page 16개"]].forEach(function (r, i) {
      var y = 50 + i * 26;
      o += L.rect(196, y, 250, 26, "fg-cell", 0) + L.text(204, y + 18, r[0], "fg-t fg-t-sm fg-t-b", "start") + L.text(330, y + 18, r[1], "fg-t fg-t-sm fg-t-mono", "start");
    });
    o += bitBar(350, [["VPN (8비트)", 13, 6, "fg-reg"], ["offset (6비트)", 5, 0, "fg-cell"]]);
    o += L.lines(16, 420, ["• 256 page 가운데 쓰는 page 는 code · heap · stack 의 몇 개뿐이다", "• 그래도 linear page table 은 256칸, 1 KB(page 16개)를 다 쓴다"], "fg-t fg-t-sm", "start", 22);
    return o;
  }
  // p.22~23: VPN 을 PD index 와 PT index 로 나눈다
  function split() {
    var o = L.text(16, 30, "VPN 을 둘로 나눈다 (p.22~23)", "fg-t fg-t-b", "start");
    o += L.lines(16, 62, ["• page 하나 = 64 B = 4 B × 16 → page 하나에 PTE 16개", "• page table 1 KB = page 16개 → PDE 도 16개 필요", "• page directory = 4 B × 16 = 64 B = page 하나", "• PT index = log₂ 16 = 4비트, PD index = 8 − 4 = 4비트"], "fg-t fg-t-sm", "start", 22);
    o += bitBar(190, [["PD index (4비트)", 13, 10, "fg-hw"], ["PT index (4비트)", 9, 6, "fg-reg"], ["offset (6비트)", 5, 0, "fg-cell"]]);
    o += L.text(16, 262, "PDE 를 읽은 뒤 (p.22)", "fg-t fg-t-sm fg-t-b", "start");
    o += L.rect(16, 272, 428, 34, "fg-exc", 6) + L.text(28, 294, "PDE 가 invalid → exception (잘못된 접근이다)", "fg-t fg-t-sm", "start");
    o += L.rect(16, 314, 428, 34, "fg-cell", 6) + L.text(28, 336, "PDE 가 valid → 그 PDE 가 가리키는 page 에서 PTE 를 읽는다", "fg-t fg-t-sm", "start");
    o += L.lines(16, 384, ["⚠️ p.23 의 표는 'Page dictionary entry' 라고 적었다.", "page directory entry(PDE)의 오타다."], "fg-t fg-t-sm", "start", 22);
    return o;
  }
  function plus(cx, cy) { return L.circle(cx, cy, 9, "fg-hw") + L.text(cx, cy + 5, "+", "fg-t fg-t-b", "middle"); }
  // p.24 의 그림. lvl 0: VA 를 나눔, 1: PDE, 2: PTE, 3: PA
  function walk(lvl, o2) {
    o2 = o2 || {};
    var o = L.text(16, 30, o2.title || "p.24 의 변환: VA 5844", "fg-t fg-t-b", "start");
    o += L.text(16, 76, "VA " + VA, "fg-t fg-t-b fg-t-mono", "start") + L.text(16, 94, "= " + hex(VA), "fg-t fg-t-sm fg-t-mono fg-t-dim", "start");
    [["PD index", PDI, 146, 76, "fg-hw"], ["PT index", PTI, 222, 80, "fg-reg"], ["offset", OFF, 302, 98, "fg-cell"]].forEach(function (c) {
      o += L.text(c[2] + c[3] / 2, 56, c[0], "fg-t fg-t-sm fg-t-dim", "middle") + L.rect(c[2], 62, c[3], 28, c[4], 3) + L.text(c[2] + c[3] / 2, 81, String(c[1]), "fg-t fg-t-b fg-t-mono", "middle");
    });
    // PDBR + PD index → page directory 의 칸
    o += L.rect(16, 213, 84, 26, "fg-hw", 4) + L.text(58, 230, "PDBR " + PDBR, "fg-t fg-t-sm fg-t-mono fg-t-b", "middle");
    o += L.poly([[100, 226], [109, 226]], "fg-line", "ink") + plus(118, 226);
    o += L.poly([[184, 90], [184, 104], [118, 104], [118, 217]], "fg-line", "ink");
    o += L.poly([[127, 226], [150, 226]], "fg-line", "ink");
    var rh = 12, pdY = 160, ptY = 190;
    o += L.text(150, pdY - 6, "page directory", "fg-t fg-t-sm fg-t-b", "start") + L.text(150, pdY + PER * rh + 16, "frame " + PDBR / PG, "fg-t fg-t-sm fg-t-mono fg-t-dim", "start");
    for (var i = 0; i < PER; i++) {
      o += L.rect(150, pdY + i * rh, 70, rh, lvl >= 1 && i === PDI ? "fg-hw fg-hlfill" : "fg-hw", 0);
      o += L.text(153, pdY + i * rh + 10, String(i), "fg-t fg-t-sm fg-t-mono fg-t-dim", "start");
    }
    if (lvl >= 1) o += L.text(192, pdY + PDI * rh + 10, "PFN " + PDE_PFN, "fg-t fg-t-sm fg-t-mono fg-t-b", "middle") + L.text(150, pdY + PER * rh + 34, "PDE 주소 " + PDE_A, "fg-t fg-t-sm fg-t-mono", "start");
    // PDE → (PFN × 64) + PT index → page table 의 칸
    var ry = ptY + PTI * rh + rh / 2;
    o += L.poly([[220, pdY + PDI * rh + rh / 2], [240, pdY + PDI * rh + rh / 2], [240, ry], [253, ry]], "fg-line", "ink") + plus(262, ry);
    o += L.poly([[262, 90], [262, ry - 9]], "fg-line", "ink");
    o += L.poly([[271, ry], [290, ry]], "fg-line", "ink");
    o += L.text(290, ptY - 6, "page table", "fg-t fg-t-sm fg-t-b", "start") + (lvl >= 1 ? L.text(290, ptY + PER * rh + 16, "frame " + PDE_PFN, "fg-t fg-t-sm fg-t-mono fg-t-dim", "start") : "");
    for (i = 0; i < PER; i++) {
      o += L.rect(290, ptY + i * rh, 72, rh, lvl >= 2 && i === PTI ? "fg-cell fg-hlfill" : "fg-cell", 0);
      o += L.text(293, ptY + i * rh + 10, String(i), "fg-t fg-t-sm fg-t-mono fg-t-dim", "start");
    }
    if (lvl >= 2) o += L.text(334, ry + 4, "PFN " + PTE_PFN, "fg-t fg-t-sm fg-t-mono fg-t-b", "middle") + L.text(290, ptY + PER * rh + 34, "PTE 주소 " + PTE_A, "fg-t fg-t-sm fg-t-mono", "start");
    // PTE 의 PFN 과 offset → PA
    o += L.poly([[362, ry], [385, ry], [385, 428]], "fg-line", "ink");
    o += L.poly([[400, 76], [438, 76], [438, 428]], "fg-line", "ink");
    o += L.text(344, 448, "PA", "fg-t fg-t-b", "end");
    o += L.rect(350, 430, 70, 26, lvl >= 3 ? "fg-pa fg-hlfill" : "fg-pa", 3) + L.text(385, 448, lvl >= 3 ? String(PTE_PFN) : "?", "fg-t fg-t-sm fg-t-mono fg-t-b", "middle");
    o += L.rect(420, 430, 36, 26, "fg-cell", 3) + L.text(438, 448, String(OFF), "fg-t fg-t-sm fg-t-mono fg-t-b", "middle");
    if (o2.notes) o += L.lines(16, 474, o2.notes, "fg-t fg-t-sm", "start", 18);
    return o;
  }
  // TLB miss 때 메모리 접근 수
  function accesses() {
    var o = L.text(16, 30, "VA 5844 를 읽을 때 메모리 접근 (p.20, p.24)", "fg-t fg-t-b", "start");
    var chain = function (y, title, items, n) {
      var s = L.text(16, y - 10, title, "fg-t fg-t-sm fg-t-b", "start"), x = 16;
      items.forEach(function (it, i) {
        s += L.rect(x, y, 104, 40, it[1], 6) + L.lines(x + 52, y + 17, it[0], "fg-t fg-t-sm", "middle", 15);
        if (i < items.length - 1) s += L.poly([[x + 104, y + 20], [x + 120, y + 20]], "fg-line", "ink");
        x += 120;
      });
      return s + L.text(444, y + 25, n, "fg-t fg-t-b", "end");
    };
    o += chain(76, "TLB miss · 2단계 page table", [[["① PDE 읽기", "@" + PDE_A], "fg-exc"], [["② PTE 읽기", "@" + PTE_A], "fg-exc"], [["③ 데이터", "@" + PA], "fg-pa"]], "3번");
    o += chain(176, "TLB miss · linear page table (15강)", [[["① PTE 읽기", ""], "fg-exc"], [["② 데이터", ""], "fg-pa"]], "2번");
    o += chain(276, "TLB hit", [[["① 데이터", "@" + PA], "fg-pa"]], "1번");
    o += L.lines(16, 370, ["• page table 은 TLB miss 때만 걷는다 (OSTEP 그림 20.6)", "• 2단계는 miss 때 PDE 를 한 번 더 읽는다: time-space trade-off", "• 단계가 하나 늘 때마다 miss 때 읽기도 하나씩 는다 (16-5)"], "fg-t fg-t-sm", "start", 22);
    return o;
  }
  // OSTEP 그림 20.6 (한국어판 그림 23.6)의 TLB miss 쪽. 들여쓰기는 x 로 옮긴다
  var CODE = [
    [10, "else  // TLB miss"],
    [11, "  // 먼저 PDE 를 읽는다"],
    [12, "  PDIndex = (VPN & PD_MASK) >> PD_SHIFT"],
    [13, "  PDEAddr = PDBR + (PDIndex * sizeof(PDE))"],
    [14, "  PDE = AccessMemory(PDEAddr)"],
    [15, "  if (PDE.Valid == False)"],
    [16, "    RaiseException(SEGMENTATION_FAULT)"],
    [17, "  else"],
    [18, "    // PDE 가 valid: 그 page 에서 PTE 를 읽는다"],
    [19, "    PTIndex = (VPN & PT_MASK) >> PT_SHIFT"],
    [20, "    PTEAddr = (PDE.PFN << SHIFT) + (PTIndex * sizeof(PTE))"],
    [21, "    PTE = AccessMemory(PTEAddr)"],
    [22, "    if (PTE.Valid == False)"],
    [23, "      RaiseException(SEGMENTATION_FAULT)"],
    [24, "    else if (CanAccess(PTE.ProtectBits) == False)"],
    [25, "      RaiseException(PROTECTION_FAULT)"],
    [26, "    else"],
    [27, "      TLB_Insert(VPN, PTE.PFN, PTE.ProtectBits)"],
    [28, "      RetryInstruction()"]
  ];
  function code() {
    var o = L.text(16, 30, "OSTEP 그림 20.6 의 TLB miss 쪽 (주석은 이 위키)", "fg-t fg-t-b", "start");
    var y0 = 58, gap = 19, yOf = function (n) { return y0 + (n - 10) * gap; };
    o += L.rect(38, yOf(12) - 14, 418, 3 * gap + 2, "fg-hl", 3) + L.rect(38, yOf(19) - 14, 418, 3 * gap + 2, "fg-hl", 3);
    CODE.forEach(function (c) {
      var ind = c[1].match(/^ */)[0].length;
      o += L.text(32, yOf(c[0]), String(c[0]), "fg-t fg-t-sm fg-t-dim", "end") + L.text(44 + ind * 7, yOf(c[0]), c[1].trim(), "fg-t fg-t-sm fg-t-mono", "start");
    });
    o += L.lines(16, 436, ["• 13줄: PDBR 은 주소라서 그대로 더한다", "• 20줄: PDE 에는 PFN 이 있어서 SHIFT(× 64)로 주소를 만든 뒤 더한다", "• 14 · 21줄: miss 하나에 메모리를 두 번 읽는다"], "fg-t fg-t-sm", "start", 22);
    return o;
  }

  F["walk-main"] = {
    title: "VA 5844 는 어디로 가나?",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "예제",
        caption: "① 16 KB 주소 공간, 64 B page 다. VA 14비트는 VPN 8비트와 offset 6비트다. linear page table 은 2⁸ × 4 B = 1 KB, 곧 page 16개다 (p.21).",
        svg: L.svg(W, H, setup() + calc("VA 14비트 = VPN 8 + offset 6")) },
      { id: "2", label: "②", short: "VPN 나누기",
        caption: "② page 하나에 PTE 16개가 들어가므로 page table 은 16 page, PDE 도 16개(= 64 B, page 하나)다. 그래서 VPN 의 위 4비트가 PD index, 아래 4비트가 PT index 다 (p.22~23).",
        svg: L.svg(W, H, split() + calc("PD index 4 | PT index 4 | offset 6")) },
      { id: "3", label: "③", short: "VA 나누기",
        caption: "③ VA 5844 = 0x16D4 = 01 0110 1101 0100 이다. 4 | 4 | 6 비트로 끊으면 0101 | 1011 | 010100, 곧 PD index 5, PT index 11, offset 20 이다 (p.24).",
        svg: L.svg(W, H, walk(0, { notes: ["10진수로: 5844 = 91 × 64 + 20 → VPN 91, offset 20", "91 = 5 × 16 + 11 → PD index 5, PT index 11"] }) + calc("5844 → 5 | 11 | 20")) },
      { id: "4", label: "④", short: "PDE",
        caption: "④ PDE 주소 = PDBR + PD index × 4 = 1024 + 20 = 1044 다. 이 PDE 는 valid 이고 PFN 50 을 담는다. PDBR 과 PFN 50 은 이 위키가 정한 값이다. invalid 였다면 여기서 exception 이다 (p.22).",
        svg: L.svg(W, H, walk(1, { notes: ["PDBR 1024 · PDE 의 PFN 50 은 이 위키가 정한 값이다", "PDBR 은 주소라서 그대로 더한다"] }) + calc("1024 + 5 × 4 = 1044")) },
      { id: "5", label: "⑤", short: "PTE",
        caption: "⑤ PDE 의 PFN 50 은 frame 번호다. page 크기를 곱해 그 page 의 시작 주소 3200 을 만들고, PT index × 4 를 더한다. PTE 주소는 3244 이고, PTE 의 PFN 은 230 이다 (p.24).",
        svg: L.svg(W, H, walk(2, { notes: ["PFN 은 번호라서 × 64 를 해야 주소가 된다", "50 × 64 = 3200, 3200 + 11 × 4 = 3244"] }) + calc("50 × 64 + 11 × 4 = 3244")) },
      { id: "6", label: "⑥", short: "PA",
        caption: "⑥ PTE 의 PFN 230 뒤에 offset 20 을 붙인다. PA = 230 × 64 + 20 = 14740 (0x3994) 이다 (p.24).",
        svg: L.svg(W, H, walk(3, { notes: ["PA = 230 | 20 (PFN 8비트 뒤에 offset 6비트)", "= 230 × 64 + 20 = 14720 + 20 = 14740"] }) + calc("230 × 64 + 20 = 14740")) },
      { id: "7", label: "⑦", short: "접근 수",
        caption: "⑦ TLB miss 면 이 load 하나에 PDE · PTE · 데이터로 메모리를 세 번 읽는다. linear 는 두 번, TLB hit 면 한 번이다 (p.20).",
        svg: L.svg(W, H, accesses() + calc("TLB miss: PDE + PTE + 데이터 = 3번")) },
      { id: "8", label: "⑧", short: "의사코드",
        caption: "⑧ OSTEP 그림 20.6 의 TLB miss 쪽이다. 12~14줄이 PDE 를, 19~21줄이 PTE 를 읽는다. PDE 주소는 PDBR 에 더하고, PTE 주소는 PDE.PFN 을 SHIFT 한 값에 더한다.",
        svg: L.svg(W, H, code() + calc("PDBR + … / (PDE.PFN << SHIFT) + …")) }
    ]
  };

  F["walk-core"] = {
    title: "2단계 변환: VA 5844 → PA 14740",
    legend: LEGEND.slice(0, 4),
    scenes: [{ id: "0", caption: "p.24 의 그림에 주소를 적었다. PD index 로 PDE 를, PT index 로 PTE 를 찾고, PTE 의 PFN 뒤에 offset 을 붙인다. PDBR 1024 와 PDE 의 PFN 50 은 이 위키가 정한 값이다.", svg: L.svg(W, H, walk(3, { title: "PDE → PTE → PA", notes: ["PDE 주소 = PDBR + PD index × 4", "PTE 주소 = PDE.PFN × 64 + PT index × 4"] }) + calc("5 | 11 | 20 → 230 | 20")) }]
  };

  // ── 예측하며 따라 하기: 계산 줄을 하나씩 채운다
  var STEPS = [
    { f: "offset = 5844 mod 64", q: "= ?", a: "= " + OFF, short: "offset = " + OFF },
    { f: "VPN = 5844 ÷ 64 의 몫", q: "= ?", a: "= " + VPN, short: "VPN = " + VPN },
    { f: "PD index = VPN ÷ 16 의 몫", q: "= " + VPN + " ÷ 16 의 몫 = ?", a: "= " + VPN + " ÷ 16 의 몫 = " + PDI, short: "PD index = " + PDI },
    { f: "PT index = VPN mod 16", q: "= " + VPN + " mod 16 = ?", a: "= " + VPN + " mod 16 = " + PTI, short: "PT index = " + PTI },
    { f: "PDE 주소 = PDBR + PD index × 4", q: "= " + PDBR + " + " + PDI + " × 4 = ?", a: "= " + PDBR + " + " + PDI * ENT + " = " + PDE_A, short: "PDE 주소 = " + PDE_A },
    { f: "PTE 주소 = PDE.PFN × 64 + PT index × 4", q: "= " + PDE_PFN + " × 64 + " + PTI + " × 4 = ?", a: "= " + PDE_PFN * PG + " + " + PTI * ENT + " = " + PTE_A, short: "PTE 주소 = " + PTE_A },
    { f: "PA = PTE.PFN × 64 + offset", q: "= " + PTE_PFN + " × 64 + " + OFF + " = ?", a: "= " + PTE_PFN * PG + " + " + OFF + " = " + PA, short: "PA = " + PA },
    { f: "TLB miss 때 메모리 읽기 (데이터 포함)", q: "= ? 번", a: "= PDE 1 + PTE 1 + 데이터 1 = 3번", short: "" }
  ];
  function sheet(k, show) {   // k: 지금 묻는 줄(1~8), show: 그 줄의 답을 보이나
    var o = L.text(16, 30, "VA 5844 (0x16D4) · page 64 B · PDE · PTE 4 B", "fg-t fg-t-b", "start");
    var done = function (n) { return n < k || (n === k && show); };
    [["PD index", done(3) ? String(PDI) : "?", 30, 120, "fg-hw"], ["PT index", done(4) ? String(PTI) : "?", 150, 120, "fg-reg"], ["offset", done(1) ? String(OFF) : "?", 270, 160, "fg-cell"]].forEach(function (c) {
      o += L.text(c[2] + c[3] / 2, 56, c[0] + (c[0] === "offset" ? " (6비트)" : " (4비트)"), "fg-t fg-t-sm fg-t-dim", "middle") + L.rect(c[2], 62, c[3], 28, c[4], 3) + L.text(c[2] + c[3] / 2, 81, c[1], "fg-t fg-t-b fg-t-mono", "middle");
    });
    var given = [];
    if (k >= 5) given.push("PDBR = " + PDBR + "   (이 위키의 값)");
    if (k >= 6) given.push("PDE " + PDI + " → valid, PFN " + PDE_PFN + "   (이 위키의 값)");
    if (k >= 7) given.push("PTE " + PTI + " → valid, PFN " + PTE_PFN + "   (p.24)");
    if (given.length) o += L.rect(16, 104, 428, given.length * 22 + 12, "fg-hw", 6) + L.lines(28, 124, given, "fg-t fg-t-sm fg-t-mono", "start", 22);
    var y = 200;
    for (var n = 1; n <= k; n++) {
      var s = STEPS[n - 1], mark = "①②③④⑤⑥⑦⑧".charAt(n - 1);
      if (n < k) { o += L.text(16, y, mark + " " + s.short, "fg-t fg-t-sm fg-t-mono fg-t-dim", "start"); y += 24; continue; }
      o += L.text(16, y + 6, mark + " " + s.f, "fg-t fg-t-mono", "start") + L.text(40, y + 32, show ? s.a : s.q, "fg-t fg-t-mono fg-t-b", "start");
    }
    return o;
  }
  var X = [
    { id: "1", qc: "page 는 64 B 다. VA 5844 의 offset(아래 6비트)은 얼마일까?", ac: "5844 = 91 × 64 + 20 이라 offset 은 20 이다. 16진수로는 0x16D4 의 아래 6비트 010100 이다 (p.24)." },
    { id: "2", qc: "VPN(위 8비트)은 얼마일까?", ac: "5844 ÷ 64 의 몫이 91 이다. 2진수로는 0101 1011 이다." },
    { id: "3", qc: "PD index 는 VPN 의 위 4비트다. 얼마일까?", ac: "91 = 5 × 16 + 11 이라 PD index 는 5 다 (p.24 그림의 첫 칸)." },
    { id: "4", qc: "PT index 는 VPN 의 아래 4비트다. 얼마일까?", ac: "91 mod 16 = 11 이다 (p.24 그림의 둘째 칸)." },
    { id: "5", qc: "PDBR 이 1024 라면(이 위키의 값) PDE 의 물리 주소는 얼마일까? PDE 는 4 B 다.", ac: "1024 + 5 × 4 = 1044 다. PDBR 은 주소라서 그대로 더한다 (OSTEP 그림 20.6 의 13줄)." },
    { id: "6", qc: "그 PDE 는 valid 이고 PFN 50 을 담는다(이 위키의 값). PTE 의 물리 주소는 얼마일까?", ac: "PFN 50 의 page 는 50 × 64 = 3200 에서 시작한다. 3200 + 11 × 4 = 3244 다 (20줄)." },
    { id: "7", qc: "PTE 는 valid 이고 PFN 230 을 담는다(p.24). PA 는 얼마일까?", ac: "230 × 64 + 20 = 14740 (0x3994) 이다 (p.24 의 230 | 20)." },
    { id: "8", qc: "TLB miss 였다면, 이 load 하나에 메모리를 모두 몇 번 읽을까? 데이터 읽기도 센다.", ac: "PDE 1번, PTE 1번, 데이터 1번으로 3번이다. TLB hit 였다면 1번이다 (p.20)." }
  ];
  var x = { title: "VA 5844 를 손으로 변환한다", legend: LEGEND, scenes: [] };
  X.forEach(function (t, i) {
    x.scenes.push({ id: "q" + t.id, caption: t.qc, svg: L.svg(W, H, sheet(i + 1, false) + calc(STEPS[i].f.split(" = ")[0] + " = ?")) });
    x.scenes.push({ id: "a" + t.id, caption: t.ac, svg: L.svg(W, H, sheet(i + 1, true) + calc(STEPS[i].short || "3번")) });
  });
  F["walk-x"] = x;

  var META = { va: VA, page: PG, ent: ENT, pdbr: PDBR, pdePfn: PDE_PFN, ptePfn: PTE_PFN };
  P["walk-x"] = {
    fig: "walk-x",
    placeholder: "예: 77",
    formatHint: "값은 10진수로 적는다. 16진수(0x…)로 적어도 같은 값이면 맞다.",
    steps: [
      { id: "1", answer: OFF, meta: META, text: "VA 5844, page 64 B 다. offset(아래 6비트)은?",
        ok: "맞다. 5844 = 91 × 64 + 20 이다.", no: "아니다. 정답은 20 이다. 5844 를 64 로 나눈 나머지다." },
      { id: "2", answer: VPN, meta: META, text: "VPN(위 8비트)은?",
        ok: "맞다. 5844 ÷ 64 의 몫 91 이다.", no: "아니다. 정답은 91 이다. 5844 를 64 로 나눈 몫이다." },
      { id: "3", answer: PDI, meta: META, text: "PD index(VPN 의 위 4비트)는?",
        ok: "맞다. 91 = 5 × 16 + 11 이다.", no: "아니다. 정답은 5 다. VPN 91 을 16 으로 나눈 몫이다.",
        hints: [[PTI, "PT index 와 바꿨다. PD index 는 위 4비트, 곧 16 으로 나눈 몫이다."]] },
      { id: "4", answer: PTI, meta: META, text: "PT index(VPN 의 아래 4비트)는?",
        ok: "맞다. 91 mod 16 = 11 이다.", no: "아니다. 정답은 11 이다. VPN 91 을 16 으로 나눈 나머지다." },
      { id: "5", answer: PDE_A, meta: META, text: "PDBR = 1024 (이 위키의 값), PDE 4 B 다. PDE 의 물리 주소는?",
        ok: "맞다. 1024 + 5 × 4 = 1044 다.", no: "아니다. 정답은 1044 다. PDBR + PD index × 4 다.",
        hints: [[PDBR + PDI, "PD index 에 PDE 크기 4 를 곱한다."], [PDBR * PG + PDI * ENT, "PDBR 은 이미 주소다. × 64 를 하지 않는다."]] },
      { id: "6", answer: PTE_A, meta: META, text: "PDE 는 valid, PFN 50 이다 (이 위키의 값). PTE 의 물리 주소는?",
        ok: "맞다. 50 × 64 + 11 × 4 = 3244 다.", no: "아니다. 정답은 3244 다. PDE.PFN × 64 + PT index × 4 다.",
        hints: [[PDE_PFN + PTI * ENT, "PFN 은 frame 번호다. × 64 를 해야 주소가 된다."], [PDE_PFN * PG + PTI, "PT index 에 PTE 크기 4 를 곱한다."], [PDE_A + PTI * ENT, "PTE 는 PDE 옆이 아니라, PDE 가 가리키는 page 에 있다."]] },
      { id: "7", answer: PA, meta: META, text: "PTE 는 valid, PFN 230 이다 (p.24). PA 는?",
        ok: "맞다. 230 × 64 + 20 = 14740 이다.", no: "아니다. 정답은 14740 이다. PTE.PFN × 64 + offset 이다.",
        hints: [[PTE_PFN + OFF, "PFN 에 page 크기 64 를 곱한다."], [PTE_A + OFF, "PTE 의 주소가 아니라 PTE 에 담긴 PFN 을 쓴다."]] },
      { id: "8", answer: 3, text: "TLB miss 였다면 이 load 하나에 메모리를 모두 몇 번 읽나? (데이터 포함)",
        ok: "맞다. PDE · PTE · 데이터로 3번이다.", no: "아니다. 정답은 3 이다. PDE, PTE, 데이터를 하나씩 읽는다.",
        hints: [[2, "데이터 읽기도 센다."], [1, "TLB hit 일 때의 수다. miss 면 page table 을 걷는다."]] }
    ],
    summary: "VA 를 PD index | PT index | offset 으로 나누고, PDE 주소 = PDBR + PD index × 4, PTE 주소 = PDE.PFN × 64 + PT index × 4, PA = PTE.PFN × 64 + offset 으로 간다. TLB miss 면 메모리를 세 번 읽는다."
  };
})(typeof window !== "undefined" ? window : globalThis);
