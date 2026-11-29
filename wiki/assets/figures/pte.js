/* 15-3 page table 은 어디에 두고, 무엇을 담나 (15강 p.19~22).
 * p.19: 32비트 주소, 4KB page → VPN 20비트 → 2^20 PTE × 4바이트 = 4MB. 레지스터로는 불가능 → main memory 에 둔다.
 * p.20: page table 은 kernel memory(frame 0)에 있다. PTE 주소 = PTBR + VPN × sizeof(PTE) 는 OSTEP 18장(한국어판 21장).
 * p.22: 16KB 주소 공간, 2KB page → 8 page. VPN 0 → PFN 5 (RE), 2 → 2 (RW), 7 → 7 (RW), 나머지는 invalid. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  var LEGEND = [["hw", "VPN 비트"], ["va", "offset 비트"], ["os", "kernel memory"], ["pa", "물리 page frame"], ["exc", "invalid"], ["hl", "지금 보는 것"]];
  var P22 = [[5, 1, "RE"], [null, 0], [2, 1, "RW"], [null, 0], [null, 0], [null, 0], [null, 0], [7, 1, "RW"]];
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }

  // ① 32비트 주소 막대: VPN 20 | offset 12
  function bits32(o2) {
    o2 = o2 || {};
    var o = L.text(16, 30, "32비트 가상 주소, 4KB page (p.19)", "fg-t fg-t-b", "start");
    o += L.rect(16, 46, 280, 40, "fg-hw", 4) + L.text(156, 72, o2.hideVpn ? "VPN ? 비트" : "VPN 20비트", "fg-t fg-t-b", "middle");
    o += L.rect(296, 46, 148, 40, "fg-va", 4) + L.text(370, 72, "offset 12비트", "fg-t fg-t-b", "middle");
    o += L.lines(16, 130, ["• offset 비트 = log₂ 4096 = 12", "• VPN 비트 = 32 − 12 = " + (o2.hideVpn ? "?" : "20"), "• PTE 개수 = 2^VPN 비트 = " + (o2.hideCount ? "?" : "2²⁰ = 1,048,576"),
      "• PTE 하나 = 4 바이트", "• page table = PTE 개수 × 4 바이트 = " + (o2.hideSize ? "?" : "4MB")], "fg-t", "start", 28);
    if (!o2.hideSize) o += L.rect(16, 290, 428, 70, "fg-reg", 8) + L.lines(30, 318, ["프로세스 하나에 4MB. 레지스터로는 둘 수 없다 (p.19)", "→ main memory(kernel memory)에 둔다"], "fg-t fg-t-b", "start", 24);
    return o;
  }
  // ② · ③ 물리 메모리: frame 0 에 page table (p.20)
  function kernel(o2) {
    o2 = o2 || {};
    var o = L.text(16, 30, o2.title || "page table 은 kernel memory 에 (p.20)", "fg-t fg-t-b", "start");
    var X = 300, map = { 2: "page 3", 3: "page 0", 5: "page 2", 7: "page 1" };
    for (var f = 0; f < 8; f++) {
      var y = 50 + f * 52;
      o += L.rect(X, y, 110, 52, f === 0 ? "fg-os" : map[f] ? "fg-pa" : "fg-free");
      o += L.text(X + 55, y + 31, f === 0 ? "page table" : map[f] ? map[f] + " 의 내용" : "(비어 있음)", "fg-t fg-t-sm" + (f === 0 ? " fg-t-os fg-t-b" : map[f] ? " fg-t-pa" : " fg-t-dim"), "middle");
      o += L.text(X - 6, y + 5, String(f * 16), "fg-t fg-t-sm fg-t-mono fg-t-dim", "end") + L.text(X + 116, y + 31, "frame " + f, "fg-t fg-t-sm fg-t-dim", "start");
    }
    // page table 의 네 줄 (PTE 4 바이트씩, frame 0 의 0~15)
    o += L.rect(20, 70, 236, 150, "fg-os", 8) + L.text(138, 92, "page table (frame 0)", "fg-t fg-t-b fg-t-os", "middle");
    [3, 7, 5, 2].forEach(function (pfn, v) {
      var y = 118 + v * 24, on = o2.vpn === v;
      if (on) o += L.rect(28, y - 16, 220, 22, "fg-hlfill", 4);
      o += L.text(36, y, "주소 " + (o2.hideAddr && on ? "?" : v * 4), "fg-t fg-t-sm fg-t-mono", "start") + L.text(116, y, "VPN " + v + " → PFN " + pfn, "fg-t fg-t-sm fg-t-mono", "start");
    });
    o += L.poly([[256, 80], [298, 80]], "fg-line fg-line-os", "os");
    if (o2.ptbr) o += L.rect(20, 240, 236, 40, "fg-hw", 6) + L.text(138, 265, "PTBR = 0 (frame 0 의 시작)", "fg-t fg-t-sm fg-t-b", "middle");
    // 설명은 왼쪽 열(폭 270 안)에만 쓴다. 오른쪽은 메모리 열이다
    if (o2.notes) o += L.lines(16, 316, o2.notes, "fg-t fg-t-sm", "start", 22);
    return o;
  }
  // ④ PTE 의 비트 (p.21)
  function fields(hl) {
    var o = L.text(16, 30, "PTE 한 줄에 담기는 것 (p.21)", "fg-t fg-t-b", "start");
    var F5 = [["PFN", 140, "pa"], ["V", 40, "hw"], ["Prot", 60, "hw"], ["P", 40, "hw"], ["D", 40, "hw"], ["R", 40, "hw"]], x = 30;
    F5.forEach(function (f) {
      o += L.rect(x, 50, f[1], 40, "fg-" + f[2] + ((hl || []).indexOf(f[0]) >= 0 ? " fg-hlfill" : ""), 3) + L.text(x + f[1] / 2, 76, f[0], "fg-t fg-t-b fg-t-mono", "middle");
      x += f[1];
    });
    var rows = [["V", "valid", "이 변환이 유효한가. 쓰지 않는 page 는 invalid"], ["Prot", "protection", "읽기 · 쓰기 · 실행 가운데 무엇을 허용하나"], ["P", "present", "물리 메모리에 있나, 디스크로 나갔나(swapped out)"],
      ["D", "dirty", "메모리에 올라온 뒤 바뀌었나"], ["R", "reference", "접근된 적이 있나 (accessed bit)"]];
    rows.forEach(function (r, i) {
      var y = 130 + i * 56, on = (hl || []).indexOf(r[0]) >= 0;
      if (on) o += L.rect(16, y - 20, 428, 50, "fg-hlfill", 6);
      o += L.text(24, y, r[0], "fg-t fg-t-b fg-t-mono", "start") + L.text(80, y, r[1] + " bit", "fg-t fg-t-b", "start") + L.text(80, y + 22, r[2], "fg-t fg-t-sm", "start");
    });
    return o;
  }
  // ⑤ p.22 의 page table 과 물리 배치. o2.vpn: 강조할 줄, hideRow: 그 줄을 ? 로
  function p22(o2) {
    o2 = o2 || {};
    var o = L.text(16, 30, "16KB 주소 공간, 2KB page (p.22)", "fg-t fg-t-b", "start");
    o += L.rect(16, 46, 220, 30, "fg-reg", 4) + L.text(40, 66, "VPN", "fg-t fg-t-sm fg-t-dim", "middle") + L.text(100, 66, "PFN", "fg-t fg-t-sm fg-t-dim", "middle") + L.text(150, 66, "Valid", "fg-t fg-t-sm fg-t-dim", "middle") + L.text(205, 66, "Prot", "fg-t fg-t-sm fg-t-dim", "middle");
    P22.forEach(function (r, v) {
      var y = 76 + v * 40, on = o2.vpn === v, hide = on && o2.hideRow;
      o += L.rect(16, y, 220, 40, r[1] ? (on ? "fg-reg fg-hlfill" : "fg-reg") : (on ? "fg-exc fg-hlfill" : "fg-free"));
      o += L.text(40, y + 25, String(v), "fg-t fg-t-mono", "middle") + L.text(100, y + 25, hide ? "?" : (r[0] === null ? "-" : String(r[0])), "fg-t fg-t-mono", "middle");
      o += L.text(150, y + 25, hide ? "?" : String(r[1]), "fg-t fg-t-mono", "middle") + L.text(205, y + 25, hide ? "?" : (r[2] || ""), "fg-t fg-t-mono", "middle");
    });
    o += L.lines(256, 96, ["VPN 0: code (0~2KB)", "VPN 2: heap (4~6KB)", "VPN 7: stack (14~16KB)", "", "나머지 page 는 invalid", "→ frame 을 주지 않는다", "→ 접근하면 OS 로 trap"], "fg-t fg-t-sm", "start", 22);
    if (o2.notes) o += L.lines(16, 420, o2.notes, "fg-t", "start", 22);
    return o;
  }

  F["pte-main"] = {
    title: "page table 은 어디에 있고, 한 줄에는 무엇이 있나?",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "4MB",
        caption: "① 32비트 주소에 4KB page 면 VPN 이 20비트라 PTE 가 2²⁰ 개다. PTE 하나가 4바이트면 page table 은 프로세스마다 4MB 다 (p.19).",
        svg: L.svg(W, H, bits32() + calc("2²⁰ × 4 바이트 = 4MB")) },
      { id: "2", label: "②", short: "memory 에",
        caption: "② 4MB 를 레지스터에 담을 수는 없다. 그래서 page table 은 main memory, 그중 OS 가 쓰는 kernel memory 에 둔다 (p.19~20).",
        svg: L.svg(W, H, kernel({ notes: ["• p.20: page table 이", "  frame 0(kernel memory)에 있다", "• 프로세스의 page 는", "  다른 frame 에 있다"] }) + calc("page table 도 메모리에 있다")) },
      { id: "3", label: "③", short: "PTE 주소",
        caption: "③ 하드웨어는 page table 의 시작 주소를 PTBR(page-table base register)로 안다. VPN 의 PTE 는 PTBR + VPN × PTE 크기에 있다 (OSTEP 18장).",
        svg: L.svg(W, H, kernel({ title: "PTE 주소 = PTBR + VPN × sizeof(PTE)", vpn: 1, ptbr: true, notes: ["• PTE 를 4 바이트로 두면", "  네 줄이 frame 0(0~15)에 든다", "• VPN 1 의 PTE 주소", "  = 0 + 1 × 4 = 4", "• 그 4 바이트를 읽어야", "  PFN 7 을 안다"] }) + calc("0 + 1 × 4 = 4")) },
      { id: "4", label: "④", short: "PTE 비트",
        caption: "④ PTE 에는 PFN 말고도 비트가 여럿 있다. valid, protection, present, dirty, reference 다 (p.21).",
        svg: L.svg(W, H, fields([]) + calc("PFN + 상태 비트들")) },
      { id: "5", label: "⑤", short: "valid · prot",
        caption: "⑤ p.22 의 프로세스는 8 page 가운데 code · heap · stack 의 3 page 만 valid 다. invalid page 에는 frame 을 주지 않는다. code 는 RE, heap 과 stack 은 RW 다 (p.22).",
        svg: L.svg(W, H, p22({ notes: ["• valid = 0 인 page 를 쓰면 OS 로 trap 이 걸린다 (OSTEP 18장)", "• code 에 쓰려 하면 protection 으로 막힌다"] }) + calc("3 page 만 valid, 5 page 는 invalid")) }
    ]
  };

  F["pte-core"] = {
    title: "PTE 한 줄 (p.21)",
    legend: [["pa", "PFN"], ["hw", "상태 비트"]],
    scenes: [{ id: "0", caption: "PTE 는 PFN 과 상태 비트로 이루어진다. valid 와 protection 은 변환할 때, present · dirty · reference 는 swapping 과 page 교체(17강)에서 쓴다.", svg: L.svg(W, H, fields([]) + calc("PTE = PFN + V · Prot · P · D · R")) }]
  };

  // ── 예측하며 따라 하기
  var X = [
    { id: "1", q: L.svg(W, H, bits32({ hideVpn: true, hideCount: true, hideSize: true }) + calc("VPN 비트 = ?")), qc: "32비트 주소, 4KB page 다. VPN 은 몇 비트일까?",
      a: L.svg(W, H, bits32() + calc("32 − 12 = 20")), ac: "offset 이 log₂ 4096 = 12 비트이므로 VPN 은 32 − 12 = 20 비트다 (p.19)." },
    { id: "2", q: L.svg(W, H, bits32({ hideCount: true, hideSize: true }) + calc("page table 크기 = ?")), qc: "PTE 가 4바이트라면 page table 은 얼마일까? 바이트나 KB 로 적는다.",
      a: L.svg(W, H, bits32() + calc("2²⁰ × 4 = 4,194,304 바이트 = 4MB")), ac: "2²⁰ × 4 = 4,194,304 바이트, 곧 4MB 다 (p.19)." },
    { id: "3", q: L.svg(W, H, kernel({ title: "PTE 주소 = PTBR + VPN × sizeof(PTE)", vpn: 3, hideAddr: true, ptbr: true }) + calc("PTBR + 3 × 4 = ?")), qc: "PTBR 이 0 이고 PTE 가 4바이트다. VPN 3 의 PTE 는 물리 주소 몇에 있을까?",
      a: L.svg(W, H, kernel({ title: "PTE 주소 = PTBR + VPN × sizeof(PTE)", vpn: 3, ptbr: true }) + calc("0 + 3 × 4 = 12")), ac: "0 + 3 × 4 = 12 다. 이 4 바이트를 읽으면 PFN 2 가 나온다." },
    { id: "4", q: L.svg(W, H, p22({}) + calc("load VA 1000 → PA = ?")), qc: "p.22 의 프로세스가 VA 1000 을 읽는다. page 는 2KB 다. 물리 주소는?",
      a: L.svg(W, H, p22({ vpn: 0 }) + calc("VPN 0 → PFN 5: 5 × 2048 + 1000 = 11240")), ac: "1000 ÷ 2048 = 0 … 1000 → VPN 0 은 valid, PFN 5 다. 5 × 2048 + 1000 = 11240 이다." },
    { id: "5", q: L.svg(W, H, p22({}) + calc("VA 7000 → ?")), qc: "같은 프로세스가 VA 7000 을 읽는다. 어떻게 될까?",
      a: L.svg(W, H, p22({ vpn: 3 }) + calc("VPN 3 은 invalid → trap")), ac: "7000 ÷ 2048 = 3 … 856 → VPN 3 은 invalid 다. 하드웨어가 OS 로 trap 을 걸고, OS 는 보통 프로세스를 끝낸다 (OSTEP 18장)." },
    { id: "6", q: L.svg(W, H, p22({}) + calc("store VA 1000 → ?")), qc: "같은 프로세스가 VA 1000 에 쓴다(store). 어떻게 될까?",
      a: L.svg(W, H, p22({ vpn: 0 }) + calc("code page 는 RE → 쓰기 금지")), ac: "VPN 0 은 valid 지만 권한이 RE 라서 쓰기는 protection fault 다." },
    { id: "7", q: L.svg(W, H, fields([]).replace(/>D</g, ">?<").replace(/>dirty bit</, ">? bit<").replace(/메모리에 올라온 뒤 바뀌었나/, "?") + calc("? bit")), qc: "page 가 메모리에 올라온 뒤 바뀌었는지 나타내는 비트는?",
      a: L.svg(W, H, fields(["D"]) + calc("dirty bit")), ac: "dirty bit 다 (p.21). 바뀐 page 는 내보낼 때 디스크에 다시 써야 한다(17강)." }
  ];
  var x = { title: "page table 을 계산하고 판정한다", legend: LEGEND, scenes: [] };
  X.forEach(function (t) {
    x.scenes.push({ id: "q" + t.id, caption: t.qc, svg: t.q });
    x.scenes.push({ id: "a" + t.id, caption: t.ac, svg: t.a });
  });
  F["pte-x"] = x;

  P["pte-x"] = {
    fig: "pte-x",
    placeholder: "예: 1234 또는 12KB",
    formatHint: "10진수나 KB 로 적는다 (예: 1234, 12KB).",
    steps: [
      { id: "1", answer: 20, text: "32비트 가상 주소, 4KB page 다. VPN 은 몇 비트인가?",
        ok: "맞다. offset 12비트를 빼면 20비트다 (p.19).", no: "아니다. 정답은 20 이다. 32 − log₂ 4096 = 32 − 12 = 20.",
        hints: [[12, "그것은 offset 의 비트 수다."]] },
      { id: "2", answer: 4 * 1024 * 1024, text: "PTE 가 4바이트일 때 page table 의 크기는? (바이트, 또는 KB)",
        ok: "맞다. 2²⁰ × 4 = 4,194,304 바이트 = 4MB 다 (p.19).", no: "아니다. 정답은 4MB(4,194,304 바이트, 4096KB)다. 2²⁰ × 4 를 계산한다.",
        hints: [[1048576, "PTE 개수를 적었다. PTE 하나가 4 바이트다."]] },
      { id: "3", answer: 12, earlyOk: { "*": "offset 12비트 (VPN 3 의 PTE 주소와 뜻이 다르다)" }, text: "page table 이 물리 주소 0 에서 시작하고(PTBR = 0), PTE 가 4바이트다. VPN 3 의 PTE 주소는?",
        ok: "맞다. PTBR + VPN × sizeof(PTE) = 0 + 3 × 4 = 12 다 (OSTEP 18장).", no: "아니다. 정답은 12 다. 0 + 3 × 4 를 계산한다.",
        hints: [[3, "VPN 을 그대로 적었다. PTE 크기 4 를 곱한다."]] },
      { id: "4", answer: 5 * 2048 + 1000, text: "p.22 의 page table 에서 VA 1000 을 읽으면 물리 주소는? (page 2KB)",
        ok: "맞다. VPN 0 → PFN 5 이고 5 × 2048 + 1000 = 11240 이다.", no: "아니다. 정답은 11240 이다. 1000 은 VPN 0, offset 1000 이고 VPN 0 의 PFN 은 5 다.",
        hints: [[1000, "VA 를 그대로 적었다. PFN 5 로 바꿔야 한다."]] },
      { id: "5", answer: "trap (invalid)", choices: ["trap (invalid)", "7000", "7000 + 2048"], text: "같은 page table 에서 VA 7000 을 읽으면?",
        ok: "맞다. 7000 은 VPN 3 이고 invalid 라서 OS 로 trap 이 걸린다 (OSTEP 18장).", no: "아니다. VPN 3 은 valid 가 0 이다. 변환할 PFN 이 없어 OS 로 trap 이 걸린다." },
      { id: "6", answer: "protection fault", choices: ["정상 접근", "protection fault", "trap (invalid)"], text: "같은 page table 에서 VA 1000 에 쓰면(store)?",
        ok: "맞다. VPN 0 은 valid 지만 code 라서 RE 다. 쓰기가 금지되어 protection fault 다.", no: "아니다. 정답은 protection fault 다. VPN 0 은 valid 이고, 권한 RE 에 쓰기(W)가 없다." },
      { id: "7", answer: "dirty bit", choices: ["valid bit", "present bit", "dirty bit", "reference bit"], text: "page 가 메모리에 올라온 뒤 바뀌었는지 나타내는 PTE 비트는?",
        ok: "맞다. dirty bit 다 (p.21).", no: "아니다. 정답은 dirty bit 다. present 는 메모리에 있는지, reference 는 접근되었는지를 나타낸다 (p.21)." }
    ],
    summary: "page table 은 프로세스마다 크기가 커서(32비트 · 4KB 면 4MB) 메모리에 두고, PTE 는 PTBR + VPN × PTE 크기에 있다. invalid 면 trap, 권한이 없으면 protection fault 다."
  };
})(typeof window !== "undefined" ? window : globalThis);
