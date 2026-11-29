/* 17-1 swap space 와 present bit (17강 p.11~17), 17-2 page fault 한 번의 흐름 (p.18~23).
 * 두 소주제가 p.16~22 의 같은 page table 그림을 쓰므로 한 파일에 둔다(페이지는 쓰는 그림의 파일만 싣는다).
 * p.12 주소 공간의 합이 물리 메모리보다 크다
 * p.13 메모리 계층에 한 층(HDD · SSD)을 더한다
 * p.15 물리 메모리 4 frame, swap space 8 block (OSTEP 그림 21.1 과 같다)
 *   PFN 0 Proc0 VPN0, PFN 1 Proc1 VPN2, PFN 2 Proc1 VPN3, PFN 3 Proc2 VPN0
 *   Block 0 Proc0 VPN1, 1 Proc0 VPN2, 2 Free, 3 Proc1 VPN0, 4 Proc1 VPN1, 5 Proc3 VPN0, 6 Proc2 VPN1, 7 Proc3 VPN1
 * p.16 PTE 0..7 = 0 null, 1 PP0, 1 PP1, 0 disk(VP3), 1 PP3, 0 null, 0 disk(VP6), 1 PP2. DRAM: PP0 VP1, PP1 VP2, PP2 VP7, PP3 VP4
 * p.18~22 VP 3 을 읽으면 page fault → victim VP 4 → VP 3 을 PP 3 에 → PTE 3 = 1 · PP 3, PTE 4 = 0 · disk → 재실행하면 hit
 * p.23 1 Reference → 2 Trap → 3 Check storage → 4 Get the page → 5 Reset page table → 6 reinstruction */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }
  function title(s) { return L.text(16, 30, s, "fg-t fg-t-b", "start"); }

  // ── p.15 물리 메모리와 swap space
  var MEM = [["Proc 0", "VPN 0"], ["Proc 1", "VPN 2"], ["Proc 1", "VPN 3"], ["Proc 2", "VPN 0"]];
  var SWAP = [["Proc 0", "VPN 1"], ["Proc 0", "VPN 2"], null, ["Proc 1", "VPN 0"], ["Proc 1", "VPN 1"], ["Proc 3", "VPN 0"], ["Proc 2", "VPN 1"], ["Proc 3", "VPN 1"]];
  function cell(x, y, c, cls, hl) {
    var o = L.rect(x, y, 96, 46, c ? cls : "fg-free", 4);
    o += c ? L.lines(x + 48, y + 20, c, "fg-t fg-t-sm", "middle", 16) : L.text(x + 48, y + 28, "Free", "fg-t fg-t-sm fg-t-dim", "middle");
    if (hl) o += L.rect(x - 3, y - 3, 102, 52, "fg-hl", 6);
    return o;
  }
  // hl(c) 가 참이면 그 칸을 노랗게 두른다. c = 칸의 [Proc, VPN] 과 종류 ("mem" | "swap", 번호)
  function layout(hl, notes) {
    var o = title("물리 메모리와 swap space (p.15)");
    o += L.text(30, 64, "물리 메모리 (4 frame)", "fg-t fg-t-sm fg-t-b fg-t-pa", "start");
    MEM.forEach(function (c, i) { o += cell(30 + i * 102, 72, c, "fg-pa", hl && hl(c, "mem", i)) + L.text(78 + i * 102, 134, "PFN " + i, "fg-t fg-t-sm fg-t-dim", "middle"); });
    o += L.text(30, 166, "swap space (8 block, disk)", "fg-t fg-t-sm fg-t-b fg-t-disk", "start");
    SWAP.forEach(function (c, j) {
      var x = 30 + (j % 4) * 102, y = 174 + Math.floor(j / 4) * 78;
      o += cell(x, y, c, "fg-disk", c && hl && hl(c, "swap", j)) + L.text(x + 48, y + 62, "Block " + j, "fg-t fg-t-sm fg-t-dim", "middle");
    });
    o += L.lines(20, 360, notes || [
      "• 블록 하나가 page 하나다 (page-sized unit, p.14)",
      "• OS 는 page 마다 swap space 의 어느 블록에 있는지 기억한다",
      "• Proc 3 은 page 가 모두 swap space 에 있다",
      "• Block 2 는 비어 있다"
    ], "fg-t", "start", 26);
    return o;
  }

  // ── p.16~22 page table (bit, 주소) · DRAM · disk
  var PT0 = [[0, null], [1, 0], [1, 1], [0, "VP 3"], [1, 3], [0, null], [0, "VP 6"], [1, 2]];
  var DRAM0 = ["VP 1", "VP 2", "VP 7", "VP 4"];
  var DISK = ["VP 1", "VP 2", "VP 3", "VP 4", "VP 6", "VP 7"];
  var RY = 74, RH = 30;   // page table 의 첫 줄 위치와 줄 간격
  var rowMid = function (k) { return RY + k * RH + 14; };
  var dramMid = function (i) { return RY + i * RH + 14; };
  var diskY = function (j) { return 252 + j * 26; };
  // o = { pt, dram, hl: PTE 번호, hlCls, go: 화살표를 강조할 PTE 번호, dramHl, diskHl, bottom: 아래쪽 SVG, changed: [PTE 번호] }
  function table(o) {
    var pt = o.pt || PT0, dram = o.dram || DRAM0, s = "";
    s += L.text(79, 64, "bit", "fg-t fg-t-sm fg-t-b", "middle") + L.text(154, 64, "PP 번호 또는 disk 주소", "fg-t fg-t-sm fg-t-b", "middle");
    pt.forEach(function (e, k) {
      var y = RY + k * RH, ch = (o.changed || []).indexOf(k) >= 0;
      s += L.text(58, y + 19, "PTE " + k, "fg-t fg-t-sm", "end");
      s += L.rect(64, y, 30, 28, ch ? "fg-os fg-hlfill" : "fg-os", 2) + L.text(79, y + 19, String(e[0]), "fg-t fg-t-mono fg-t-b", "middle");
      var lab = e[1] === null ? "null" : typeof e[1] === "number" ? "PP " + e[1] : "disk 의 " + e[1];
      s += L.rect(94, y, 120, 28, ch ? "fg-os fg-hlfill" : "fg-os", 2) + L.text(154, y + 19, lab, "fg-t fg-t-sm" + (e[1] === null ? " fg-t-dim" : ""), "middle");
    });
    s += L.text(345, 64, "물리 메모리 (DRAM)", "fg-t fg-t-sm fg-t-b fg-t-pa", "middle");
    dram.forEach(function (v, i) {
      s += L.rect(290, RY + i * RH, 110, 28, (o.dramHl === i ? "fg-pa fg-hlfill" : "fg-pa"), 2) + L.text(345, RY + i * RH + 19, v, "fg-t fg-t-sm", "middle");
      s += L.text(406, RY + i * RH + 19, "PP " + i, "fg-t fg-t-sm fg-t-dim", "start");
    });
    s += L.text(345, 242, "disk (swap space)", "fg-t fg-t-sm fg-t-b fg-t-disk", "middle");
    DISK.forEach(function (v, j) { s += L.rect(290, diskY(j), 110, 24, o.diskHl === j ? "fg-disk fg-hlfill" : "fg-disk", 2) + L.text(345, diskY(j) + 17, v, "fg-t fg-t-sm", "middle"); });
    // 화살표: 주소 칸 오른쪽 → DRAM 칸 또는 disk 칸 왼쪽
    pt.forEach(function (e, k) {
      if (e[1] === null) return;
      var to = typeof e[1] === "number" ? dramMid(e[1]) : diskY(DISK.indexOf(e[1])) + 12;
      var strong = o.go === k, cls = strong ? (typeof e[1] === "number" ? "fg-line fg-line-pa" : "fg-line fg-line-disk") : "fg-line fg-line-faint";
      s += L.poly([[214, rowMid(k)], [240, rowMid(k)], [276, to], [288, to]], cls, strong ? (typeof e[1] === "number" ? "pa" : "disk") : null);
    });
    if (o.hl !== undefined) s += L.rect(61, RY + o.hl * RH - 3, 156, 34, "fg-hl" + (o.hlCls ? " " + o.hlCls : ""), 5);
    return s + (o.bottom || "");
  }
  var meaning = L.lines(20, 352, ["bit 1: page 가 물리 메모리에 있다 (present)", "bit 0: 메모리에 없다. 주소 칸이 disk 를 가리키면", "         disk 에 있고, null 이면 아직 할당되지 않았다"], "fg-t fg-t-sm", "start", 20);

  // ── p.12 주소 공간의 합 vs 물리 메모리
  function demand() {
    var o = title("주소 공간을 다 합하면 메모리보다 크다 (p.12)");
    var procs = [[0, 3], [1, 4], [2, 2], [3, 2]];
    procs.forEach(function (p, c) {
      var x = 30 + c * 104;
      o += L.text(x + 40, 66, "Proc " + p[0], "fg-t fg-t-sm fg-t-b fg-t-va", "middle");
      for (var v = 0; v < p[1]; v++) o += L.rect(x, 76 + v * 30, 80, 26, "fg-va", 3) + L.text(x + 40, 94 + v * 30, "VPN " + v, "fg-t fg-t-sm", "middle");
    });
    o += L.text(30, 228, "물리 메모리", "fg-t fg-t-sm fg-t-b fg-t-pa", "start");
    for (var i = 0; i < 4; i++) o += L.rect(30 + i * 104, 236, 80, 30, "fg-pa", 3) + L.text(70 + i * 104, 256, "PFN " + i, "fg-t fg-t-sm", "middle");
    o += L.lines(20, 310, [
      "• 쓰는 page 를 모두 세면 3 + 4 + 2 + 2 = 11개다",
      "• 물리 메모리에는 frame 이 4개뿐이다",
      "• 프로그램은 메모리 걱정 없이 필요한 만큼 할당한다",
      "• 그렇다면 남는 page 7개는 어디에 두나?"
    ], "fg-t", "start", 28);
    return o;
  }
  // ── p.13 메모리 계층
  function hierarchy() {
    var o = title("메모리 계층에 한 층을 더한다 (p.13)");
    var lv = [["Registers", 100, "fg-hw"], ["Cache", 170, "fg-hw"], ["Main Memory (DRAM)", 240, "fg-pa"], ["Mass Storage (HDD, SSD)", 310, "fg-disk"]];
    lv.forEach(function (l, i) { o += L.rect(200 - l[1] / 2, 60 + i * 50, l[1], 42, l[2], 4) + L.text(200, 86 + i * 50, l[0], "fg-t fg-t-sm fg-t-b", "middle"); });
    o += L.poly([[400, 236], [400, 72]], "fg-line", "ink") + L.text(400, 60, "빠르고 작다", "fg-t fg-t-sm", "middle") + L.text(400, 256, "느리고 크다", "fg-t fg-t-sm", "middle");
    o += L.text(200, 286, "↑ swap space 는 이 층에 둔다", "fg-t fg-t-sm fg-t-b fg-t-disk", "middle");
    o += L.lines(20, 340, [
      "• 지금 많이 쓰지 않는 page 를 잠시 둘 곳이 필요하다",
      "• 이 역할은 보통 HDD 나 SSD 가 맡는다",
      "• 아래 층일수록 느리지만 크다. disk 에 둔 page 를",
      "  다시 쓰려면 메모리로 가져와야 한다"
    ], "fg-t", "start", 28);
    return o;
  }
  // ── valid 와 present 를 나눈다 (OSTEP 21장)
  function vp(hlRow) {
    var o = title("valid 와 present 는 다른 질문이다");
    var cols = [[20, 54, "valid"], [74, 64, "present"], [138, 140, "뜻"], [278, 162, "접근하면"]];
    var rows = [["0", "-", "할당되지 않은 주소", "segmentation fault", "fg-exc"], ["1", "1", "메모리에 있다", "page hit", "fg-pa"], ["1", "0", "disk 에 있다", "page fault", "fg-disk"]];
    cols.forEach(function (c) { o += L.rect(c[0], 50, c[1], 30, "fg-hw", 0) + L.text(c[0] + c[1] / 2, 70, c[2], "fg-t fg-t-sm fg-t-b", "middle"); });
    rows.forEach(function (r, i) {
      var y = 80 + i * 36;
      cols.forEach(function (c, k) { o += L.rect(c[0], y, c[1], 36, k === 3 ? r[4] : "fg-reg", 0) + L.text(c[0] + c[1] / 2, y + 23, r[k], "fg-t fg-t-sm" + (k < 2 ? " fg-t-mono" : ""), "middle"); });
      if (hlRow === i) o += L.rect(18, y - 2, 424, 40, "fg-hl", 4);
    });
    o += L.lines(20, 236, [
      "• valid: 이 주소를 프로세스가 쓰기로 했는가 (15강)",
      "• present: 그 page 가 지금 물리 메모리에 있는가",
      "• p.16 은 두 비트를 \"present or valid bit\" 하나로 그렸다.",
      "  그 그림의 PTE 0 · 5(0, null)는 할당되지 않은 page,",
      "  PTE 3 · 6(0, disk 주소)은 disk 에 있는 page 다",
      "• 시험에서는 둘을 나눈다. invalid 면 page fault 가 아니다"
    ], "fg-t", "start", 28);
    return o;
  }

  var LEGEND1 = [["va", "가상 page"], ["pa", "물리 메모리"], ["disk", "disk · swap space"], ["os", "page table (OS)"], ["hl", "지금 보는 것"]];
  F["swp-main"] = {
    title: "page 를 disk 에 두고 present bit 로 표시한다",
    legend: LEGEND1,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "모자란 메모리", caption: "① 프로세스 넷이 쓰는 page 는 11개인데 물리 frame 은 4개다. OS 는 주소 공간을 넉넉하게 주고, 프로그램은 메모리 걱정 없이 할당한다 (p.12).", svg: L.svg(W, H, demand() + calc("page 11개 > frame 4개")) },
      { id: "2", label: "②", short: "계층 한 층", caption: "② 메모리 계층의 아래에 HDD · SSD 를 둔다. 지금 덜 쓰는 page 를 그곳에 잠시 옮겨 둔다 (p.13).", svg: L.svg(W, H, hierarchy() + calc("DRAM 아래에 disk")) },
      { id: "3", label: "③", short: "swap space", caption: "③ disk 의 일부를 page 크기 블록으로 나눠 swap space 로 쓴다. OS 는 page 마다 어느 블록에 있는지 기억한다 (p.14~15).", svg: L.svg(W, H, layout() + calc("블록 하나 = page 하나")) },
      { id: "4", label: "④", short: "present bit", caption: "④ PTE 에 비트 하나를 더한다. 1 이면 물리 메모리에 있고, 0 이면 메모리에 없다. 0 인데 주소 칸이 disk 를 가리키면 disk 에 있는 page 다 (p.16).", svg: L.svg(W, H, title("page table 에 present bit 를 더한다 (p.16)") + table({ bottom: meaning }) + calc("bit 0 + disk 주소 = disk 에 있다")) },
      { id: "5", label: "⑤", short: "valid vs present", caption: "⑤ 슬라이드는 \"present or valid bit\" 라고 부르지만, OSTEP 은 둘을 나눈다. invalid 면 segmentation fault, valid 인데 not present 면 page fault 다.", svg: L.svg(W, H, vp() + calc("invalid ≠ not present")) },
      { id: "6", label: "⑥", short: "page hit", caption: "⑥ VP 2 를 읽는다. PTE 2 의 bit 가 1 이라 PP 1 에서 바로 읽는다. 이것이 page hit 다 (p.17). DRAM 을 disk 의 cache 로 본 hit 다.", svg: L.svg(W, H, title("page hit: VP 2 를 읽는다 (p.17)") + table({ hl: 2, go: 2, dramHl: 1, bottom: meaning }) + calc("PTE 2 = 1 → PP 1 → hit")) }
    ]
  };
  F["swp-core"] = {
    title: "present bit 가 page 의 자리를 알려 준다",
    legend: LEGEND1.slice(1),
    scenes: [{ id: "0", caption: "PTE 의 bit 가 1 이면 물리 메모리의 PP 를, 0 이면 disk 주소(또는 null)를 담는다 (p.16).", svg: L.svg(W, H, title("page table 과 present bit (p.16)") + table({ bottom: meaning }) + calc("1 = 메모리, 0 = disk 또는 미할당")) }]
  };

  // ── 예측: p.15 배치와 p.16 page table
  var is = function (p, v) { return function (c) { return c[0] === "Proc " + p && (v === undefined || c[1] === "VPN " + v); }; };
  var X1 = [
    { id: "1", q: layout(null) + calc("Proc 1 의 page 중 메모리에 = ?"), qc: "Proc 1 은 page 4개(VPN 0~3)를 쓴다. 그중 물리 메모리에 있는 것은 몇 개일까?",
      a: layout(is(1)) + calc("PFN 1 · PFN 2 → 2개"), ac: "VPN 2 와 VPN 3 이 PFN 1 · 2 에 있다. VPN 0 · 1 은 swap space(Block 3 · 4)에 있다." },
    { id: "2", q: layout(null) + calc("Proc 3 의 page 중 메모리에 = ?"), qc: "Proc 3 의 page 중 물리 메모리에 있는 것은 몇 개일까?",
      a: layout(is(3)) + calc("0개 → 지금 돌지 않는다"), ac: "하나도 없다. Block 5 · 7 에 모두 있다. OSTEP 은 이 프로세스가 지금 돌고 있지 않다고 설명한다." },
    { id: "3", q: layout(null) + calc("Proc 0 의 VPN 2 = ?"), qc: "Proc 0 의 VPN 2 는 어디에 있을까?",
      a: layout(is(0, 2)) + calc("Block 1"), ac: "swap space 의 Block 1 이다. 이 page 를 쓰려면 먼저 메모리로 가져와야 한다." },
    { id: "4", q: title("VP 3 을 읽는다") + table({ hl: 3, bottom: meaning }) + calc("결과 = ?"), qc: "PTE 3 의 bit 는 0 이고 주소 칸은 disk 의 VP 3 을 가리킨다. VP 3 을 읽으면?",
      a: title("VP 3 을 읽는다") + table({ hl: 3, hlCls: "fg-hl-exc", go: 3, diskHl: 2, bottom: meaning }) + calc("bit 0 + disk 주소 → page fault"), ac: "page fault 다. 할당된 page 지만 메모리에 없다. OS 가 disk 에서 가져와야 한다 (p.18)." },
    { id: "5", q: title("VP 7 을 읽는다") + table({ hl: 7, bottom: meaning }) + calc("결과 = ?"), qc: "VP 7 을 읽으면?",
      a: title("VP 7 을 읽는다") + table({ hl: 7, go: 7, dramHl: 2, bottom: meaning }) + calc("bit 1 → PP 2 → page hit"), ac: "page hit 다. PTE 7 의 bit 가 1 이고 PP 2 에 있다." },
    { id: "6", q: title("VP 5 를 읽는다") + table({ hl: 5, bottom: meaning }) + calc("OSTEP 의 구분으로 = ?"), qc: "PTE 5 는 0 이고 주소 칸이 null 이다. OSTEP 처럼 valid 와 present 를 나누면, VP 5 를 읽을 때 무엇이 일어날까?",
      a: vp(0) + calc("invalid → segmentation fault"), ac: "할당되지 않은 page 라 invalid 다. page fault 가 아니라 segmentation fault 이고, 보통 프로세스가 끝난다 (OSTEP 그림 21.2 의 13~14행)." }
  ];
  var x1 = { title: "page 는 어디에 있나", legend: LEGEND1.slice(1), scenes: [] };
  X1.forEach(function (t) { x1.scenes.push({ id: "q" + t.id, caption: t.qc, svg: L.svg(W, H, t.q) }); x1.scenes.push({ id: "a" + t.id, caption: t.ac, svg: L.svg(W, H, t.a) }); });
  F["swp-x"] = x1;
  var inMem = function (p) { return MEM.filter(function (c) { return c[0] === "Proc " + p; }).length; };
  P["swp-x"] = {
    fig: "swp-x",
    placeholder: "예: 5",
    formatHint: "개수는 숫자로 적는다.",
    steps: [
      { id: "1", answer: inMem(1), meta: { proc: 1 }, text: "p.15 에서 Proc 1 의 page 중 물리 메모리에 있는 것은 몇 개인가?",
        ok: "맞다. VPN 2 · 3 이 메모리에 있다.", no: "아니다. 정답은 2 다. PFN 1 · 2 에 Proc 1 의 page 가 있다.", hints: [[4, "Proc 1 이 쓰는 page 의 수다. 물리 메모리 줄만 센다."]] },
      { id: "2", answer: inMem(3), meta: { proc: 3 }, text: "Proc 3 의 page 중 물리 메모리에 있는 것은 몇 개인가?",
        ok: "맞다. 0개다. 모두 swap space 에 있다.", no: "아니다. 정답은 0 이다. Proc 3 은 Block 5 · 7 에만 있다." },
      { id: "3", answer: "Block 1", choices: ["Block 0", "Block 1", "PFN 0"], text: "Proc 0 의 VPN 2 는 어디에 있나?",
        ok: "맞다. swap space 의 Block 1 이다.", no: "아니다. 정답은 Block 1 이다. Block 0 은 VPN 1, PFN 0 은 VPN 0 이다." },
      { id: "4", answer: "page fault", choices: ["page hit", "page fault", "segmentation fault"], text: "p.16 에서 VP 3 을 읽으면? (PTE 3 = 0, disk 주소)",
        ok: "맞다. 메모리에 없는 page 라 page fault 다.", no: "아니다. 정답은 page fault 다. 할당은 되었지만(disk 주소가 있다) 메모리에 없다." },
      { id: "5", answer: "page hit", choices: ["page hit", "page fault", "segmentation fault"], text: "VP 7 을 읽으면? (PTE 7 = 1)",
        ok: "맞다. PP 2 에서 바로 읽는다.", no: "아니다. 정답은 page hit 다. bit 1 은 메모리에 있다는 뜻이다." },
      { id: "6", answer: "segmentation fault", choices: ["page hit", "page fault", "segmentation fault"], text: "OSTEP 처럼 valid 와 present 를 나누면, PTE 5(0, null)인 VP 5 를 읽을 때는?",
        ok: "맞다. 할당되지 않은 주소라 invalid 다.", no: "아니다. 정답은 segmentation fault 다. page fault 는 valid 인데 메모리에 없을 때만 난다." }
    ],
    summary: "swap space 는 disk 를 page 크기 블록으로 나눈 곳이다. PTE 의 present bit 가 0 이면 그 page 는 메모리에 없다. 주소가 disk 를 가리키면 page fault, 아예 할당되지 않았으면(invalid) segmentation fault 다."
  };

  // ── 17-2 page fault 흐름 (p.18~23)
  var PT1 = [[0, null], [1, 0], [1, 1], [1, 3], [0, "VP 4"], [0, null], [0, "VP 6"], [1, 2]];
  var DRAM1 = ["VP 1", "VP 2", "VP 7", "VP 3"];
  var DISK4 = DISK.indexOf("VP 4");
  // 아래쪽: OS 상자와 지금 단계의 p.23 번호
  function osBox(lines, cls) {
    return L.rect(20, 340, 250, 120, cls || "fg-os", 6) + L.lines(32, 364, lines, "fg-t fg-t-sm", "start", 21);
  }
  function badge(s) { return L.tag(390, 30, s, ""); }
  var pfScenes = [
    { id: "1", label: "①", short: "참조", title: "1. Reference: VP 3 을 읽는다", badge: "p.23 ①",
      o: { hl: 3, hlCls: "fg-hl-exc", bottom: osBox(["CPU 가 Load M 을 실행한다.", "MMU 가 PTE 3 을 본다.", "bit 가 0 이다.", "→ 메모리에 없는 page 다"], "fg-reg") },
      calc: "PTE 3 = 0 → 메모리에 없다", caption: "① 명령(Load M)이 VP 3 을 읽는다. PTE 3 의 bit 가 0 이라 메모리에 없다. DRAM cache 로 보면 miss 다 (p.18, p.23 의 1)." },
    { id: "2", label: "②", short: "trap", title: "2. Trap: page fault 예외", badge: "p.23 ②",
      o: { hl: 3, hlCls: "fg-hl-exc", bottom: osBox(["page fault 는 exception 이다.", "하드웨어가 trap 으로 OS 를 부른다.", "OS 의 page-fault handler 가 돈다.", "(하드웨어가 처리하지 않는다)"], "fg-exc") },
      calc: "page fault → OS 의 handler", caption: "② page fault 는 exception 이다. 하드웨어가 trap 을 일으켜 OS 의 page-fault handler 로 넘긴다 (p.19, p.23 의 2)." },
    { id: "3", label: "③", short: "위치 확인", title: "3. Check storage: VP 3 은 어디에?", badge: "p.23 ③",
      o: { hl: 3, go: 3, diskHl: 2, bottom: osBox(["handler 가 PTE 3 의 주소 칸을 읽는다.", "PFN 자리에 disk 주소가 있다.", "→ swap space 의 VP 3", "(정말 없는 주소면 프로세스를 끝낸다)"]) },
      calc: "PTE 3 의 주소 칸 = disk 의 VP 3", caption: "③ handler 는 PTE 의 PFN 자리에 적힌 disk 주소로 page 가 swap space 의 어디에 있는지 찾는다 (p.23 의 3, OSTEP 21.3)." },
    { id: "4", label: "④", short: "victim", title: "빈 frame 이 없다: victim 을 고른다", badge: "p.20",
      o: { hl: 4, go: 4, dramHl: 3, bottom: osBox(["DRAM 의 4칸이 모두 찼다.", "교체 정책이 victim 으로 VP 4 를 고른다.", "VP 4 가 바뀌었으면(dirty) disk 에", "먼저 써야 한다 (17-8)."]) },
      calc: "victim = VP 4 (PP 3)", caption: "④ 빈 frame 이 없으므로 handler 가 내보낼 page(victim)를 고른다. 여기서는 VP 4 다. 이 선택이 page replacement 다 (p.20). 빈 frame 이 있으면 이 단계는 없다." },
    { id: "5", label: "⑤", short: "가져온다", title: "4. Get the page: VP 3 을 PP 3 으로", badge: "p.23 ④",
      o: { pt: PT0, dram: ["VP 1", "VP 2", "VP 7", "VP 3"], dramHl: 3, diskHl: 2, bottom: osBox(["disk 에서 VP 3 을 PP 3 으로 읽는다.", "disk I/O 는 아주 느리다(ms 단위).", "그동안 이 프로세스는 blocked 이고,", "OS 는 다른 프로세스를 돌린다."]) },
      calc: "disk → PP 3 (I/O 동안 blocked)", caption: "⑤ disk 에서 VP 3 을 비운 PP 3 으로 읽어 온다. I/O 동안 이 프로세스는 blocked 이고, OS 는 다른 프로세스를 돌린다 (p.21, p.23 의 4, OSTEP 21.3)." },
    { id: "6", label: "⑥", short: "PTE 갱신", title: "5. Reset page table", badge: "p.23 ⑤",
      o: { pt: PT1, dram: DRAM1, changed: [3, 4], bottom: osBox(["PTE 3 = 1, PP 3 (이제 메모리에 있다)", "PTE 4 = 0, disk 의 VP 4", "(나가는 VP 4 의 PTE 도 고친다)"]) },
      calc: "PTE 3 = 1 · PP 3, PTE 4 = 0 · disk", caption: "⑥ handler 가 page table 을 고친다. PTE 3 은 1 · PP 3 이 되고, 내보낸 VP 4 의 PTE 4 는 0 · disk 주소가 된다 (p.21, p.23 의 5)." },
    { id: "7", label: "⑦", short: "재실행", title: "6. 같은 명령을 다시 실행한다", badge: "p.23 ⑥",
      o: { pt: PT1, dram: DRAM1, hl: 3, go: 3, dramHl: 3, bottom: osBox(["handler 가 돌아오면 page fault 를 낸", "그 명령(Load M)을 다시 실행한다.", "이번에는 PTE 3 = 1 → page hit.", "(OSTEP: TLB miss 를 한 번 더 거친다)"], "fg-pa") },
      calc: "재실행 → page hit", caption: "⑦ fault 를 낸 명령을 다시 실행한다. 이번에는 page hit 다 (p.22, p.23 의 6). OSTEP 에 따르면 재실행 때 TLB miss 가 한 번 나서 TLB 를 채운 뒤, 다시 실행해 hit 한다." }
  ];
  var LEGEND2 = [["pa", "물리 메모리"], ["disk", "disk · swap space"], ["os", "page table · OS"], ["exc", "fault · trap"], ["hl", "지금 보는 것 · 바뀐 값"]];
  F["pf-main"] = {
    title: "page fault 를 처리하는 일곱 단계",
    legend: LEGEND2,
    steps: true,
    scenes: pfScenes.map(function (s) {
      return { id: s.id, label: s.label, short: s.short, caption: s.caption, svg: L.svg(W, H, L.text(16, 30, s.title, "fg-t fg-t-b", "start") + badge(s.badge) + table(s.o) + calc(s.calc)) };
    })
  };
  // p.23 의 흐름 그림
  function flow(upto) {
    var o = title("page fault 제어 흐름 (p.23)"), on = function (k) { return upto === undefined || k <= upto; };
    o += L.rect(20, 60, 120, 44, "fg-reg", 4) + L.text(80, 87, "Load M", "fg-t fg-t-mono fg-t-b", "middle");
    o += L.text(80, 52, "명령 (Instruction)", "fg-t fg-t-sm fg-t-dim", "middle");
    o += L.rect(190, 60, 120, 120, "fg-os", 4) + L.text(250, 84, "Page Table", "fg-t fg-t-sm fg-t-b", "middle");
    for (var r = 0; r < 4; r++) o += L.rect(200, 94 + r * 20, 100, 18, "fg-reg", 0);
    o += L.text(250, 127, "PTE: 0 (i)", "fg-t fg-t-sm fg-t-mono", "middle");
    o += L.rect(330, 60, 110, 70, "fg-os", 4) + L.lines(385, 88, ["Operating", "System"], "fg-t fg-t-sm fg-t-b", "middle", 18);
    o += L.rect(330, 220, 110, 80, "fg-disk", 4) + L.lines(385, 252, ["Secondary", "Storage"], "fg-t fg-t-sm fg-t-b", "middle", 18);
    o += L.rect(190, 220, 120, 100, "fg-pa", 4) + L.lines(250, 246, ["Physical", "Memory"], "fg-t fg-t-sm fg-t-b", "middle", 18);
    o += L.rect(205, 285, 90, 24, "fg-free", 2) + L.text(250, 302, "빈 frame", "fg-t fg-t-sm", "middle");
    var A = [
      [1, [[140, 82], [188, 82]], "1. Reference", 164, 52, "ink"],
      [2, [[310, 110], [328, 110]], "", 0, 0, "exc"],
      [3, [[385, 130], [385, 218]], "3. Check storage", 378, 202, "os"],
      [4, [[330, 296], [297, 296]], "", 0, 0, "disk"],
      [5, [[250, 220], [250, 182]], "", 0, 0, "os"],
      [6, [[188, 160], [80, 160], [80, 106]], "", 0, 0, "pa"]
    ];
    A.forEach(function (a) {
      if (!on(a[0])) return;
      o += L.poly(a[1], "fg-line" + (a[5] !== "ink" ? " fg-line-" + a[5] : ""), a[5]);
      if (a[2]) o += L.text(a[3], a[4], a[2], "fg-t fg-t-sm", a[0] === 3 ? "end" : "middle");
    });
    o += L.lines(20, 360, [
      (on(1) ? "1 Reference" : "") + (on(2) ? " → 2 Trap" : "") + (on(3) ? " → 3 Check storage" : ""),
      (on(4) ? "→ 4 Get the page (빈 frame 으로)" : ""),
      (on(5) ? "→ 5 Reset page table" : "") + (on(6) ? " → 6 같은 명령을 재실행" : "")
    ].filter(Boolean), "fg-t fg-t-sm", "start", 22);
    o += L.lines(20, 440, ["• 빈 frame 이 없으면 4 앞에 victim 을 내보낸다 (p.20)", "• 2 의 trap 은 page fault exception 이다"], "fg-t fg-t-sm", "start", 22);
    return o;
  }
  F["pf-core"] = {
    title: "p.23 의 여섯 화살표",
    legend: [["os", "page table · OS"], ["pa", "물리 메모리"], ["disk", "secondary storage"], ["exc", "trap"]],
    scenes: [{ id: "0", caption: "1 참조 → 2 trap → 3 storage 확인 → 4 page 가져오기 → 5 page table 갱신 → 6 재실행 (p.23).", svg: L.svg(W, H, flow() + calc("trap 은 2, 재실행은 6")) }]
  };

  // ── 예측: p.18~22 를 따라간다
  var X2 = [
    { id: "1", q: title("VP 3 을 읽는다") + table({ hl: 3, bottom: meaning }) + calc("하드웨어가 하는 일 = ?"), qc: "PTE 3 의 bit 가 0 이다. 하드웨어(MMU)는 무엇을 할까?",
      a: title("page fault: OS 로 넘긴다") + table({ hl: 3, hlCls: "fg-hl-exc", bottom: osBox(["page fault exception → trap", "→ OS 의 page-fault handler"], "fg-exc") }) + calc("trap → handler"), ac: "page fault exception 을 일으켜 OS 의 handler 로 넘긴다. disk 를 직접 읽지 않는다 (p.19)." },
    { id: "2", q: title("DRAM 4칸이 모두 찼다") + table({ hl: 3, hlCls: "fg-hl-exc", bottom: osBox(["handler 가 VP 3 을 가져오려 한다.", "그런데 빈 frame 이 없다.", "먼저 무엇을 해야 할까?"]) }) + calc("handler 가 먼저 할 일 = ?"), qc: "빈 frame 이 없다. handler 는 먼저 무엇을 할까?",
      a: L.text(16, 30, "victim 을 고른다", "fg-t fg-t-b", "start") + table({ hl: 4, go: 4, dramHl: 3, bottom: osBox(["교체 정책이 VP 4 를 고른다 (p.20)."]) }) + calc("victim = VP 4"), ac: "내보낼 page(victim)를 고른다. 여기서는 VP 4 다. 이것이 page replacement 다 (p.20)." },
    { id: "3", q: title("VP 4 를 내보낸다") + table({ hl: 4, go: 4, dramHl: 3, bottom: osBox(["VP 4 는 이제 메모리에 없다.", "PTE 4 는 어떻게 바뀌어야 할까?"]) }) + calc("PTE 4 = ?"), qc: "VP 4 를 내보내면 PTE 4 는 어떻게 바뀔까?",
      a: title("VP 4 를 내보낸다") + table({ pt: [PT0[0], PT0[1], PT0[2], PT0[3], [0, "VP 4"], PT0[5], PT0[6], PT0[7]], dram: ["VP 1", "VP 2", "VP 7", "—"], changed: [4], go: 4, diskHl: 3 }) + calc("PTE 4 = 0 · disk 의 VP 4"), ac: "bit 0 과 disk 주소가 된다. 다음에 VP 4 를 쓰면 page fault 가 나고 disk 에서 다시 가져온다." },
    { id: "4", q: title("VP 3 을 disk 에서 읽는다") + table({ pt: [PT0[0], PT0[1], PT0[2], PT0[3], [0, "VP 4"], PT0[5], PT0[6], PT0[7]], dram: ["VP 1", "VP 2", "VP 7", "—"], go: 3, diskHl: 2, bottom: osBox(["disk I/O 는 몇 ms 걸린다.", "그동안 이 프로세스는?"]) }) + calc("프로세스 상태 = ?"), qc: "disk 에서 VP 3 을 읽는 동안 이 프로세스는 어떤 상태일까?",
      a: title("VP 3 을 disk 에서 읽는다") + table({ pt: [PT0[0], PT0[1], PT0[2], PT0[3], [0, "VP 4"], PT0[5], PT0[6], PT0[7]], dram: ["VP 1", "VP 2", "VP 7", "VP 3"], dramHl: 3, diskHl: 2, bottom: osBox(["I/O 를 기다리며 blocked.", "OS 는 그동안 다른 프로세스를 돌린다", "(OSTEP 21.5)."], "fg-reg") }) + calc("blocked"), ac: "blocked 다. I/O 를 기다리는 동안 OS 는 다른 프로세스를 돌려 CPU 를 놀리지 않는다 (OSTEP 21.5)." },
    { id: "5", q: title("page table 을 고친다") + table({ pt: [PT0[0], PT0[1], PT0[2], PT0[3], [0, "VP 4"], PT0[5], PT0[6], PT0[7]], dram: DRAM1, dramHl: 3, hl: 3 }) + calc("PTE 3 = ?"), qc: "VP 3 이 PP 3 에 들어왔다. PTE 3 은 어떻게 바뀔까?",
      a: title("page table 을 고친다") + table({ pt: PT1, dram: DRAM1, changed: [3], go: 3 }) + calc("PTE 3 = 1 · PP 3"), ac: "bit 1 과 PP 3 이다. 이제 VP 3 은 메모리에 있다 (p.21)." },
    { id: "6", q: title("handler 가 끝났다") + table({ pt: PT1, dram: DRAM1 }) + calc("CPU 가 다음에 실행할 것 = ?"), qc: "handler 가 끝나면 CPU 는 무엇을 실행할까?",
      a: title("같은 명령을 다시 실행한다") + table({ pt: PT1, dram: DRAM1, hl: 3, go: 3, dramHl: 3 }) + calc("Load M 재실행 → hit"), ac: "page fault 를 낸 그 명령(Load M)을 다시 실행한다. 이번에는 page hit 다 (p.22). 다음 명령으로 넘어가면 읽기가 빠진다." }
  ];
  var x2 = { title: "page fault 를 따라간다", legend: LEGEND2, scenes: [] };
  X2.forEach(function (t) { x2.scenes.push({ id: "q" + t.id, caption: t.qc, svg: L.svg(W, H, t.q) }); x2.scenes.push({ id: "a" + t.id, caption: t.ac, svg: L.svg(W, H, t.a) }); });
  F["pf-x"] = x2;
  P["pf-x"] = {
    fig: "pf-x",
    steps: [
      { id: "1", answer: "page fault exception 을 일으킨다", choices: ["disk 에서 직접 읽어 온다", "page fault exception 을 일으킨다", "다음 명령으로 넘어간다"], text: "VP 3 의 PTE 가 0(disk 주소)이다. 하드웨어는?",
        ok: "맞다. trap 으로 OS 의 page-fault handler 를 부른다.", no: "아니다. 정답은 page fault exception 이다. 하드웨어는 swap space 의 구조를 모른다." },
      { id: "2", answer: "victim 을 골라 내보낸다", choices: ["victim 을 골라 내보낸다", "VP 3 을 아무 frame 에 덮어쓴다", "프로세스를 끝낸다"], text: "빈 frame 이 없다. handler 가 먼저 할 일은?",
        ok: "맞다. 교체 정책이 victim(VP 4)을 고른다.", no: "아니다. 정답은 victim 을 고르는 것이다. 그냥 덮어쓰면 그 page 의 PTE 가 틀린 frame 을 가리킨다." },
      { id: "3", answer: "0 · disk 주소", choices: ["0 · disk 주소", "0 · null", "1 · PP 3"], text: "VP 4 를 내보낸 뒤 PTE 4 는?",
        ok: "맞다. 메모리에 없고 disk 에 있다는 표시다.", no: "아니다. 정답은 0 · disk 주소다. null 이면 할당되지 않은 page 가 된다." },
      { id: "4", answer: "blocked", choices: ["running", "ready", "blocked"], text: "disk 에서 VP 3 을 읽는 동안 이 프로세스의 상태는?",
        ok: "맞다. I/O 를 기다린다.", no: "아니다. 정답은 blocked 다. I/O 가 끝나야 다시 돌 수 있다." },
      { id: "5", answer: "1 · PP 3", choices: ["1 · PP 3", "0 · PP 3", "1 · disk 주소"], text: "VP 3 이 PP 3 에 들어온 뒤 PTE 3 은?",
        ok: "맞다.", no: "아니다. 정답은 1 · PP 3 이다. bit 를 1 로 하고 주소 칸에 frame 번호를 적는다." },
      { id: "6", answer: "page fault 를 낸 그 명령", choices: ["page fault 를 낸 그 명령", "그다음 명령", "프로그램의 처음"], text: "handler 가 끝나면 CPU 는 무엇을 실행하나?",
        ok: "맞다. 같은 명령을 다시 실행해 이번에는 hit 한다.", no: "아니다. 정답은 같은 명령이다. 그 명령은 아직 메모리를 읽지 못했다." }
    ],
    summary: "page fault: present 0 → trap → handler 가 disk 주소 확인 → (빈 frame 이 없으면 victim 을 내보내고 PTE 를 0 · disk 로) → page 를 읽는 동안 blocked → PTE 를 1 · PFN 으로 → 같은 명령 재실행."
  };
})(typeof window !== "undefined" ? window : globalThis);
