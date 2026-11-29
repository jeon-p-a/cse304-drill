/* 15-7 TLB miss 는 누가 처리하나 (15강 p.39~44).
 * hardware-managed (p.40~41): 하드웨어가 PTBR(x86 은 CR3)로 page table 을 찾아 걷는다. ① page table 로 ② PTE 찾기 ③ 변환 꺼내기 ④ TLB 갱신 ⑤ 재실행
 * software-managed (p.42~43): 하드웨어는 예외만 일으킨다. trap handler 가 page table 에서 찾고, 특권 명령으로 TLB 를 고친 뒤 돌아온다. 하드웨어가 그 명령을 재실행한다
 * 재실행은 system call 의 복귀(다음 명령)와 다르다 (OSTEP 19장 19.3)
 * p.44 장단점 */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  var LEGEND = [["hw", "하드웨어"], ["os", "OS"], ["va", "page table"], ["exc", "miss · 예외"], ["hl", "지금 보는 것"]];
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }

  // 공통: DRAM 안의 page table (VPN 줄 몇 개)
  function dram(hlRow, label) {
    var o = L.rect(300, 48, 144, 300, "fg-hw", 8) + L.text(372, 70, "DRAM", "fg-t fg-t-b", "middle");
    o += L.text(372, 96, "page table", "fg-t fg-t-sm fg-t-b", "middle");
    for (var i = 0; i < 4; i++) {
      var y = 104 + i * 26, on = hlRow === i;
      o += L.rect(316, y, 112, 24, on ? "fg-hl fg-cell" : "fg-cell", 3) + L.text(330, y + 17, "VPN " + (i + 3), "fg-t fg-t-sm fg-t-dim", "start") + L.text(414, y + 17, on ? "PFN" : "…", "fg-t fg-t-sm fg-t-mono", "end");
    }
    o += L.rect(316, 270, 112, 64, "fg-pa", 4) + L.text(372, 306, "page frames", "fg-t fg-t-sm", "middle");
    if (label) o += L.text(372, 230, label, "fg-t fg-t-sm fg-t-b", "middle");
    return o;
  }

  // p.40~41: hardware-managed. o.hidePTBR 면 레지스터 이름을 ? 로, o.addr 이 있으면 PTE 주소 계산을 적는다
  function hw(o2) {
    o2 = o2 || {};
    var o = L.text(16, 30, "hardware-managed TLB (p.40~41)", "fg-t fg-t-b", "start");
    o += L.rect(16, 60, 246, 208, "fg-free", 10) + L.text(250, 260, "CPU chip", "fg-t fg-t-sm fg-t-dim", "end");
    o += L.rect(28, 86, 80, 32, "fg-reg", 4) + L.text(68, 107, o2.hidePTBR ? "?" : "PTBR", "fg-t fg-t-b fg-t-mono", "middle") + L.text(68, 134, o2.hidePTBR ? "(x86: ?)" : "(x86: CR3)", "fg-t fg-t-sm fg-t-dim", "middle");
    o += L.rect(28, 180, 80, 44, "fg-reg", 6) + L.text(68, 207, "CPU", "fg-t fg-t-b", "middle");
    o += L.rect(130, 80, 90, 34, "fg-exc", 6) + L.text(175, 102, "TLB · miss", "fg-t fg-t-b fg-t-exc", "middle");
    o += L.rect(130, 150, 90, 80, "fg-hw", 6) + L.text(175, 195, "MMU", "fg-t fg-t-b", "middle");
    o += dram(2, "② PTE 찾기");
    o += L.poly([[68, 86], [68, 48], [290, 48], [290, 116], [314, 116]], "fg-line fg-line-va", "va") + L.text(200, 72, "① page table 로", "fg-t fg-t-sm fg-t-va fg-t-b", "middle");
    o += L.poly([[316, 168], [222, 168]], "fg-line fg-line-pa", "pa") + L.text(242, 160, "③ PFN", "fg-t fg-t-sm fg-t-pa fg-t-b", "middle");
    o += L.poly([[175, 150], [175, 116]], "fg-line", "ink") + L.text(181, 138, "④ TLB 갱신", "fg-t fg-t-sm fg-t-b", "start");
    o += L.text(68, 244, "⑤ 재실행", "fg-t fg-t-sm fg-t-b", "middle");
    if (o2.addr) o += L.lines(16, 300, o2.addr, "fg-t fg-t-mono", "start", 26);
    else if (!o2.noNote) o += L.lines(16, 380, ["• 하드웨어가 page table 의 위치(PTBR)와 형식을 안다", "• miss 가 나면 하드웨어가 page table 을 걷는다(walk)", "• 예: Intel x86. page table 위치는 CR3 레지스터에 있다"], "fg-t fg-t-sm", "start", 24);
    return o;
  }

  // p.39: 누가 PTE 를 TLB 로 옮기나
  function who() {
    var o = L.text(16, 30, "TLB miss 를 누가 처리하나 (p.39)", "fg-t fg-t-b", "start");
    o += L.rect(16, 56, 246, 212, "fg-free", 10) + L.text(28, 74, "CPU chip", "fg-t fg-t-sm fg-t-dim", "start");
    o += L.rect(28, 180, 80, 44, "fg-reg", 6) + L.text(68, 207, "CPU", "fg-t fg-t-b", "middle");
    o += L.rect(130, 80, 90, 34, "fg-exc", 6) + L.text(175, 102, "TLB · miss", "fg-t fg-t-b fg-t-exc", "middle");
    o += L.rect(130, 150, 90, 80, "fg-hw", 6) + L.text(175, 195, "MMU", "fg-t fg-t-b", "middle");
    o += L.poly([[108, 202], [128, 202]], "fg-line fg-line-va", "va");
    o += dram(2);
    o += L.poly([[316, 168], [240, 168], [240, 97], [222, 97]], "fg-line fg-line-faint", "ink") + L.text(281, 160, "PTE", "fg-t fg-t-sm fg-t-dim", "middle");
    o += L.text(245, 136, "?", "fg-t fg-t-big fg-t-exc", "start");
    o += L.lines(16, 384, ["TLB 에 없는 변환을 page table 에서 찾아 TLB 에 넣어야 한다. 누가 하나?", "• 하드웨어(CPU)가 직접 → hardware-managed TLB (p.40)", "• 하드웨어는 알리기만 하고 OS 가 → software-managed TLB (p.42)"], "fg-t fg-t-sm", "start", 26);
    return o;
  }

  // p.42~43: software-managed. hide1 · hide4 는 해당 단계 이름을 ? 로 둔다
  function sw(o2) {
    o2 = o2 || {};
    var o = L.text(16, 30, "software-managed TLB (p.42~43)", "fg-t fg-t-b", "start");
    o += L.rect(16, 48, 266, 160, "fg-free", 10) + L.text(28, 66, "CPU chip", "fg-t fg-t-sm fg-t-dim", "start");
    o += L.rect(28, 140, 70, 44, "fg-reg", 6) + L.text(63, 167, "CPU", "fg-t fg-t-b", "middle");
    o += L.rect(160, 70, 100, 34, "fg-exc", 6) + L.text(210, 92, "TLB · miss", "fg-t fg-t-b fg-t-exc", "middle");
    o += L.rect(160, 124, 100, 64, "fg-hw", 6) + L.text(210, 161, "MMU", "fg-t fg-t-b", "middle");
    o += L.rect(16, 226, 266, 110, "fg-os", 10) + L.text(28, 328, "OS (kernel mode)", "fg-t fg-t-sm fg-t-os fg-t-b", "start");
    o += L.rect(130, 262, 140, 56, "fg-reg", 6) + L.lines(200, 286, ["TLB miss", "trap handler"], "fg-t fg-t-sm fg-t-b", "middle", 18);
    o += dram(2);
    o += L.poly([[200, 188], [200, 260]], "fg-line fg-line-exc", "exc") + L.text(194, 221, o2.hide1 ? "① ?" : "① 예외 발생", "fg-t fg-t-sm fg-t-exc fg-t-b", "end");
    o += L.text(206, 240, "② handler 실행", "fg-t fg-t-sm fg-t-b", "start");
    o += L.poly([[270, 290], [292, 290], [292, 168], [314, 168]], "fg-line fg-line-os", "os") + L.text(286, 221, "③ 변환 찾기", "fg-t fg-t-sm fg-t-os fg-t-b", "end");
    o += L.poly([[130, 300], [116, 300], [116, 87], [158, 87]], "fg-line fg-line-os", "os") + L.text(110, 120, o2.hide4 ? "④ ? 로" : "④ 특권 명령으로", "fg-t fg-t-sm fg-t-os fg-t-b", "end") + L.text(110, 136, "TLB 갱신", "fg-t fg-t-sm fg-t-os fg-t-b", "end");
    if (!o2.noNote) o += L.lines(16, 372, ["• ① 하드웨어는 예외만 일으킨다: 실행을 멈추고, kernel mode 로", "   올리고, trap handler 로 뛴다", "• ③④ OS 가 page table 에서 변환을 찾아 TLB 에 넣는다", "• ⑤ return-from-trap ⑥ 하드웨어가 그 명령을 다시 실행한다", "• 예: MIPS 등 RISC 구조"], "fg-t fg-t-sm", "start", 22);
    return o;
  }

  // OSTEP 그림 19.1 (하드웨어가 처리) 과 19.3 (OS 가 처리) 의 제어 흐름. hl 은 강조할 줄 번호 범위
  var HWCODE = ["VPN = (VirtualAddress & VPN_MASK) >> SHIFT", "(Success, TlbEntry) = TLB_Lookup(VPN)", "if (Success == True)   // TLB hit", "  if (CanAccess(TlbEntry.ProtectBits) == True)", "    Offset   = VirtualAddress & OFFSET_MASK", "    PhysAddr = (TlbEntry.PFN << SHIFT) | Offset", "    AccessMemory(PhysAddr)", "  else", "    RaiseException(PROTECTION_FAULT)", "else                   // TLB miss",
    "  PTEAddr = PTBR + (VPN * sizeof(PTE))", "  PTE = AccessMemory(PTEAddr)", "  if (PTE.Valid == False)", "    RaiseException(SEGMENTATION_FAULT)", "  else if (CanAccess(PTE.ProtectBits) == False)", "    RaiseException(PROTECTION_FAULT)", "  else", "    TLB_Insert(VPN, PTE.PFN, PTE.ProtectBits)", "    RetryInstruction()"];
  var SWCODE = HWCODE.slice(0, 6).concat(["    Register = AccessMemory(PhysAddr)", "  else", "    RaiseException(PROTECTION_FAULT)", "else                   // TLB miss", "  RaiseException(TLB_MISS)"]);
  function code(title, lines, hl, note) {
    var o = L.text(16, 30, title, "fg-t fg-t-b", "start");
    o += L.rect(38, 58 + (hl[0] - 1) * 20 - 15, 414, (hl[1] - hl[0] + 1) * 20 + 2, "fg-hl", 3);
    lines.forEach(function (t, i) {
      var y = 58 + i * 20, ind = t.match(/^ */)[0].length;   // SVG 는 앞 공백을 지우므로 들여쓰기를 x 로 옮긴다
      o += L.text(32, y, String(i + 1), "fg-t fg-t-sm fg-t-dim", "end") + L.text(44 + ind * 7, y, t.trim(), "fg-t fg-t-sm fg-t-mono", "start");
    });
    o += L.lines(16, 58 + lines.length * 20 + 16, note, "fg-t fg-t-sm", "start", 22);
    return o;
  }

  // OSTEP 19.3: system call 은 다음 명령으로, TLB miss 는 같은 명령으로 돌아온다. hide 면 TLB miss 의 복귀 위치를 ? 로
  function retry(hide) {
    var o = L.text(16, 30, "trap 에서 어디로 돌아오나 (OSTEP 19장)", "fg-t fg-t-b", "start");
    function row(y, label, mid, back, q) {
      var s = L.text(16, y - 14, label, "fg-t fg-t-b", "start");
      ["명령 1", mid, "명령 3"].forEach(function (t, i) { s += L.rect(30 + i * 140, y, 120, 40, i === 1 ? "fg-exc" : "fg-reg", 6) + L.text(90 + i * 140, y + 25, t, "fg-t fg-t-sm fg-t-b", "middle"); });
      s += L.rect(170, y + 80, 120, 36, "fg-os", 6) + L.text(230, y + 103, "trap handler", "fg-t fg-t-sm fg-t-os fg-t-b", "middle");
      s += L.poly([[215, y + 40], [215, y + 78]], "fg-line fg-line-exc", "exc");
      if (q) s += L.text(310, y + 103, "돌아갈 곳 = ?", "fg-t fg-t-b fg-t-exc", "start");
      else if (back === 1) s += L.poly([[265, y + 80], [265, y + 42]], "fg-line fg-line-os", "os") + L.text(275, y + 66, "같은 명령", "fg-t fg-t-sm fg-t-os fg-t-b", "start");
      else s += L.poly([[290, y + 98], [370, y + 98], [370, y + 42]], "fg-line fg-line-os", "os") + L.text(378, y + 70, "다음 명령", "fg-t fg-t-sm fg-t-os fg-t-b", "start");
      return s;
    }
    o += row(70, "system call", "명령 2: syscall", 2, false);
    o += row(250, "TLB miss (software-managed)", "명령 2: load", 1, hide);
    if (!hide) o += L.lines(16, 410, ["• system call 은 trap 이 끝나면 다음 명령부터 실행한다", "• TLB miss 는 miss 를 낸 그 명령을 다시 실행한다. 이번에는 hit 다", "• 그래서 trap 때 저장하는 PC 가 원인에 따라 다르다"], "fg-t fg-t-sm", "start", 22);
    return o;
  }

  // p.44 장단점. ask 가 있으면 특징 한 가지만 보여 주고 어느 쪽인지 묻는다
  var PROS = {
    hw: [["+", "효율적: miss 처리에 CPU cycle 이 적게 든다"], ["−", "CPU 설계가 복잡하다"], ["−", "유연성이 없다"], ["−", "(아마도) TLB miss ratio 가 높다: 하드웨어가 victim 을 고른다"]],
    sw: [["+", "CPU 설계가 단순하다"], ["+", "유연성: 하드웨어를 바꾸지 않고 page table 을 구현한다"], ["+", "TLB miss ratio 가 낮다"], ["−", "비교적 느리다: trap handler 실행에 CPU cycle 이 많이 든다"]]
  };
  function table(hl) {
    var o = L.text(16, 30, "hardware- vs software-managed (p.44)", "fg-t fg-t-b", "start");
    [["hw", "hardware-managed TLB", 56], ["sw", "software-managed TLB", 260]].forEach(function (c) {
      var on = hl === c[0];
      o += L.rect(16, c[2], 428, 190, on ? "fg-reg fg-hlfill" : "fg-reg", 8) + L.text(30, c[2] + 26, c[1], "fg-t fg-t-b", "start");
      PROS[c[0]].forEach(function (p, i) {
        o += L.text(36, c[2] + 60 + i * 32, p[0], p[0] === "+" ? "fg-t fg-t-b fg-t-pa" : "fg-t fg-t-b fg-t-exc", "middle") + L.text(52, c[2] + 60 + i * 32, p[1], "fg-t fg-t-sm", "start");
      });
    });
    return o;
  }
  function ask(lines) {
    var o = L.text(16, 30, "어느 쪽의 특징일까? (p.44)", "fg-t fg-t-b", "start");
    o += L.rect(16, 60, 428, 40 + lines.length * 30, "fg-reg fg-hlfill", 8);
    o += L.lines(36, 92, lines, "fg-t", "start", 30);
    o += L.lines(16, 260, ["• 하드웨어가 page table 을 걷는 쪽", "• 하드웨어는 예외만 일으키고 OS 가 처리하는 쪽"], "fg-t fg-t-sm fg-t-dim", "start", 24);
    return o;
  }

  F["miss-main"] = {
    title: "TLB miss 는 누가 처리하나?",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "누가?",
        caption: "① TLB miss 가 나면 page table 에서 PTE 를 찾아 TLB 에 넣어야 한다. 이 일을 하드웨어(CPU)가 할까, 소프트웨어(OS)가 할까 (p.39)?",
        svg: L.svg(W, H, who() + calc("하드웨어 · OS 둘 다 가능하다")) },
      { id: "2", label: "②", short: "HW 처리",
        caption: "② hardware-managed TLB: 하드웨어가 page table 의 위치(PTBR, x86 은 CR3)와 형식을 안다. miss 가 나면 page table 을 걸어 PTE 를 찾고, TLB 를 고친 뒤 명령을 다시 실행한다 (p.40~41).",
        svg: L.svg(W, H, hw({}) + calc("하드웨어가 page table 을 걷는다")) },
      { id: "3", label: "③", short: "HW 흐름",
        caption: "③ 하드웨어가 처리할 때의 흐름이다. miss 쪽(10~19줄)에서 PTBR 로 PTE 주소를 계산해 읽고, 검사한 뒤 TLB 에 넣고 재실행한다 (OSTEP 19장 그림 19.1).",
        svg: L.svg(W, H, code("하드웨어가 처리하는 흐름 (OSTEP 그림 19.1)", HWCODE, [10, 19], ["• 11줄: PTE 주소 = PTBR + VPN × PTE 크기", "• 18~19줄: TLB 에 넣고 명령을 다시 실행한다"]) + calc("miss 쪽을 하드웨어가 모두 한다")) },
      { id: "4", label: "④", short: "SW 처리",
        caption: "④ software-managed TLB: 하드웨어는 예외만 일으킨다. OS 의 trap handler 가 page table 에서 변환을 찾고, 특권 명령으로 TLB 를 고친 뒤 돌아온다. 하드웨어가 그 명령을 다시 실행한다 (p.42~43).",
        svg: L.svg(W, H, sw({}) + calc("하드웨어는 예외만, 나머지는 OS")) },
      { id: "5", label: "⑤", short: "SW 흐름",
        caption: "⑤ OS 가 처리할 때 하드웨어의 흐름이다. hit 쪽은 같고, miss 쪽은 RaiseException(TLB_MISS) 한 줄뿐이다 (OSTEP 19장 그림 19.3).",
        svg: L.svg(W, H, code("OS 가 처리할 때 하드웨어의 흐름 (OSTEP 그림 19.3)", SWCODE, [10, 11], ["• miss 쪽은 예외를 일으키는 한 줄뿐이다", "• page table 을 찾고 TLB 에 넣는 일은 OS 의 trap handler 가 한다", "• 그래서 하드웨어가 page table 의 형식을 몰라도 된다"]) + calc("하드웨어가 할 일이 적다")) },
      { id: "6", label: "⑥", short: "재실행",
        caption: "⑥ TLB miss 의 trap 은 system call 과 다르게 돌아온다. system call 은 다음 명령으로, TLB miss 는 miss 를 낸 그 명령으로 돌아와 다시 실행한다 (OSTEP 19장).",
        svg: L.svg(W, H, retry(false) + calc("TLB miss 는 같은 명령을 재실행")) },
      { id: "7", label: "⑦", short: "장단점",
        caption: "⑦ 하드웨어 처리는 빠르지만 CPU 가 복잡하고 유연하지 않다. 소프트웨어 처리는 CPU 가 단순하고 유연하지만, trap handler 를 돌리느라 비교적 느리다 (p.44).",
        svg: L.svg(W, H, table(null) + calc("빠름 vs 단순 · 유연")) }
    ]
  };

  F["miss-core"] = {
    title: "TLB miss 처리 두 가지 (p.40~44)",
    legend: LEGEND.slice(0, 4),
    scenes: [{ id: "0", caption: "hardware-managed 는 하드웨어가 page table 을 걷고, software-managed 는 하드웨어가 예외를 일으켜 OS 가 처리한다.", svg: L.svg(W, H, table(null) + calc("x86 은 hardware, MIPS 는 software")) }]
  };

  // ── 예측하며 따라 하기
  var X = [
    { id: "1", q: L.svg(W, H, hw({ hidePTBR: true, noNote: true }) + calc("page table 의 위치를 담는 레지스터 = ?")), qc: "하드웨어가 TLB miss 를 처리하려면 page table 의 위치를 알아야 한다. 그 위치를 담는 레지스터는?",
      a: L.svg(W, H, hw({}) + calc("PTBR (x86 은 CR3)")), ac: "page-table base register, PTBR 이다. x86 에서는 CR3 레지스터다 (p.40)." },
    { id: "2", q: L.svg(W, H, hw({ addr: ["PTBR = 4096", "VPN = 5, PTE 크기 = 4 바이트", "PTEAddr = PTBR + VPN × 4 = ?"] }) + calc("PTE 의 주소 = ?")), qc: "PTBR 이 4096, VPN 이 5, PTE 가 4바이트다. 하드웨어가 읽는 PTE 의 주소는?",
      a: L.svg(W, H, hw({ addr: ["PTBR = 4096", "VPN = 5, PTE 크기 = 4 바이트", "PTEAddr = 4096 + 5 × 4 = 4116"] }) + calc("4096 + 20 = 4116")), ac: "PTBR + VPN × 4 = 4096 + 20 = 4116 이다 (OSTEP 그림 19.1 의 11줄)." },
    { id: "3", q: L.svg(W, H, sw({ hide1: true, hide4: true, noNote: true }) + calc("miss 때 하드웨어가 하는 일 = ?")), qc: "software-managed TLB 에서 miss 가 나면 하드웨어는 무엇을 하나?",
      a: L.svg(W, H, sw({ hide4: true, noNote: true }) + calc("예외를 일으킨다")), ac: "예외를 일으킨다. 실행을 멈추고, kernel mode 로 올리고, trap handler 로 뛴다 (p.42)." },
    { id: "4", q: L.svg(W, H, sw({ hide4: true, noNote: true }) + calc("OS 가 TLB 를 고치는 수단 = ?")), qc: "OS 의 trap handler 는 무엇으로 TLB 를 고치나?",
      a: L.svg(W, H, sw({}) + calc("특권 명령")), ac: "특권 명령(privileged instruction)이다. user mode 에서는 쓸 수 없다 (p.42)." },
    { id: "5", q: L.svg(W, H, retry(true) + calc("TLB miss 처리 뒤 실행할 명령 = ?")), qc: "trap handler 가 TLB 를 고치고 돌아오면, 하드웨어는 어느 명령을 실행하나?",
      a: L.svg(W, H, retry(false) + calc("miss 를 낸 그 명령")), ac: "miss 를 낸 그 명령을 다시 실행한다. 이번에는 TLB hit 다 (p.42, OSTEP 19장)." },
    { id: "6", q: L.svg(W, H, ask(["(+) CPU 설계가 단순하다", "(+) 하드웨어를 바꾸지 않고 page table 구조를 바꾼다"]) + calc("어느 쪽?")), qc: "CPU 설계가 단순하고, 하드웨어를 바꾸지 않고 page table 구조를 바꿀 수 있는 쪽은?",
      a: L.svg(W, H, table("sw") + calc("software-managed")), ac: "software-managed TLB 다. page table 의 형식을 OS 가 정한다 (p.44)." },
    { id: "7", q: L.svg(W, H, ask(["(+) miss 하나를 처리하는 데 CPU cycle 이 적게 든다"]) + calc("어느 쪽?")), qc: "TLB miss 하나를 처리하는 데 CPU cycle 이 적게 드는 쪽은?",
      a: L.svg(W, H, table("hw") + calc("hardware-managed")), ac: "hardware-managed TLB 다. trap handler 를 돌리지 않는다 (p.44)." }
  ];
  var x = { title: "TLB miss 처리를 따라간다", legend: LEGEND, scenes: [] };
  X.forEach(function (t) {
    x.scenes.push({ id: "q" + t.id, caption: t.qc, svg: t.q });
    x.scenes.push({ id: "a" + t.id, caption: t.ac, svg: t.a });
  });
  F["miss-x"] = x;

  P["miss-x"] = {
    fig: "miss-x",
    placeholder: "예: 12",
    formatHint: "값은 10진수로 적는다 (예: 12). 고르는 문제는 버튼을 누른다.",
    steps: [
      { id: "1", answer: "PTBR", choices: ["PTBR", "PC", "TLB"], text: "하드웨어가 TLB miss 를 처리하려면 page table 의 위치를 알아야 한다. 그 위치를 담는 레지스터는?",
        ok: "맞다. page-table base register 다. x86 에서는 CR3 다 (p.40).", no: "아니다. 정답은 PTBR 이다. PC 는 다음 명령의 주소, TLB 는 변환을 담는 캐시다." },
      { id: "2", answer: 4096 + 5 * 4, meta: { ptbr: 4096, vpn: 5, pte: 4 }, text: "PTBR = 4096, VPN = 5, PTE 4바이트다. 하드웨어가 읽는 PTE 의 주소는? (10진수)",
        ok: "맞다. 4096 + 5 × 4 = 4116 이다.", no: "아니다. 정답은 4116 이다. PTBR + VPN × PTE 크기다.",
        hints: [[4096, "PTBR 그대로다. VPN × 4 를 더한다."], [4101, "VPN 에 PTE 크기 4 를 곱해서 더한다."]] },
      { id: "3", answer: "예외를 일으킨다", choices: ["예외를 일으킨다", "page table 을 직접 걷는다", "TLB 를 모두 비운다"], text: "software-managed TLB 에서 miss 가 나면 하드웨어는 무엇을 하나?",
        ok: "맞다. 나머지는 OS 의 trap handler 가 한다 (p.42).", no: "아니다. 정답은 '예외를 일으킨다' 다. page table 을 걷는 것은 hardware-managed TLB 다." },
      { id: "4", answer: "특권 명령", choices: ["특권 명령", "일반 store 명령", "system call"], text: "OS 의 trap handler 는 무엇으로 TLB 를 고치나?",
        ok: "맞다. TLB 를 고치는 특권 명령(privileged instruction)이다 (p.42).", no: "아니다. 정답은 특권 명령이다. TLB 는 메모리가 아니라서 store 로 쓰지 못하고, handler 는 이미 kernel 안에 있다." },
      { id: "5", answer: "miss 를 낸 그 명령", choices: ["miss 를 낸 그 명령", "그다음 명령", "trap handler 의 첫 명령"], text: "trap handler 가 TLB 를 고치고 돌아오면, 하드웨어는 어느 명령을 실행하나?",
        ok: "맞다. 다시 실행하면 이번에는 TLB hit 다 (p.42).", no: "아니다. 정답은 'miss 를 낸 그 명령' 이다. 다음 명령으로 가는 것은 system call 이다." },
      { id: "6", answer: "software-managed", choices: ["hardware-managed", "software-managed"], text: "CPU 설계가 단순하고, 하드웨어를 바꾸지 않고 page table 구조를 바꿀 수 있는 쪽은?",
        ok: "맞다. page table 의 형식을 OS 가 정한다 (p.44).", no: "아니다. 정답은 software-managed 다. hardware-managed 는 하드웨어가 page table 형식을 알아야 한다." },
      { id: "7", answer: "hardware-managed", choices: ["hardware-managed", "software-managed"], text: "TLB miss 하나를 처리하는 데 CPU cycle 이 적게 드는 쪽은?",
        ok: "맞다. trap handler 를 돌리지 않는다 (p.44).", no: "아니다. 정답은 hardware-managed 다. software-managed 는 trap handler 실행에 cycle 이 많이 든다." }
    ],
    summary: "hardware-managed 는 하드웨어가 PTBR 로 page table 을 걷고, software-managed 는 하드웨어가 예외를 일으켜 OS 가 특권 명령으로 TLB 를 고친다. 둘 다 끝나면 그 명령을 다시 실행한다."
  };
})(typeof window !== "undefined" ? window : globalThis);
