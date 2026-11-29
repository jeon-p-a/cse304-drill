/* 15-2 VA 를 VPN 과 offset 으로 나눈다 (15강 p.13~18).
 * 예 B (p.12~16): 64바이트 주소 공간(6비트 VA), 16바이트 page(offset 4비트), VPN 2비트. page table 0→3, 1→7, 2→5, 3→2.
 *   VA 21 = 01 0101 → VPN 1, offset 5 → PFN 7 → PA 111 0101 = 117 (p.13~14). 물리 메모리 128바이트 → PA 7비트.
 * 예 A (p.18): 16바이트 주소 공간(4비트 VA), 4바이트 page(offset 2비트). page table 0→5, 1→6, 2→1, 3→2. 물리 메모리 32바이트 → PA 5비트. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  var LEGEND = [["hw", "VPN · PFN 비트"], ["va", "offset 비트"], ["pa", "물리 주소"], ["hl", "지금 보는 것"]];
  var SET = {
    B: { vaBits: 6, off: 4, paBits: 7, page: 16, table: [3, 7, 5, 2], name: "64바이트 주소 공간 · 16바이트 page (p.13~16)" },
    A: { vaBits: 4, off: 2, paBits: 5, page: 4, table: [5, 6, 1, 2], name: "16바이트 주소 공간 · 4바이트 page (p.18)" }
  };
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }
  function bin(n, w) { return ("0000000000" + n.toString(2)).slice(-w); }

  // 비트 막대 한 줄. bits: 문자열, split: 앞 부분 비트 수, hideHead/hideTail: ? 로 가림, hl: "head" | "tail" | "both"
  function bar(x, y, bits, split, o2) {
    o2 = o2 || {};
    var o = "", BW = 30;
    for (var i = 0; i < bits.length; i++) {
      var head = i < split, hide = head ? o2.hideHead : o2.hideTail;
      var hl = o2.hl === "both" || (o2.hl === "head" && head) || (o2.hl === "tail" && !head);
      o += L.rect(x + i * BW, y, BW - 2, 32, (head ? "fg-hw" : "fg-va") + (hl ? " fg-hlfill" : ""), 3);
      o += L.text(x + i * BW + BW / 2 - 1, y + 22, hide ? "?" : bits[i], "fg-t fg-t-mono", "middle");
    }
    return o;
  }
  // s: set, va, show: { vpn, off, pfn, pa }, hl, rowHL, calc
  function draw(s) {
    var S = SET[s.set], va = s.va, vpn = Math.floor(va / S.page), off = va % S.page, pfn = S.table[vpn], pa = pfn * S.page + off;
    var sh = s.show || {};
    var o = L.text(16, 24, S.name, "fg-t fg-t-sm fg-t-dim", "start");
    // 가상 주소
    o += L.text(16, 58, "가상 주소 " + va, "fg-t fg-t-b", "start");
    o += bar(150, 38, bin(va, S.vaBits), S.vaBits - S.off, { hl: s.vaHL });
    o += L.text(150, 88, "VPN " + (sh.vpn ? "= " + vpn : "= ?"), "fg-t fg-t-sm fg-t-b", "start");
    o += L.text(150 + (S.vaBits - S.off) * 30 + 4, 88, "offset " + (sh.off ? "= " + off : "= ?"), "fg-t fg-t-sm fg-t-b", "start");
    // page table
    o += L.text(16, 136, "page table", "fg-t fg-t-b", "start");
    o += L.rect(150, 116, 150, 26 + S.table.length * 24, "fg-reg", 6) + L.text(185, 134, "VPN", "fg-t fg-t-sm fg-t-dim", "middle") + L.text(262, 134, "PFN", "fg-t fg-t-sm fg-t-dim", "middle");
    S.table.forEach(function (f, i) {
      var y = 158 + i * 24;
      if (s.rowHL && i === vpn) o += L.rect(154, y - 17, 142, 22, "fg-hlfill", 4);
      o += L.text(185, y, String(i), "fg-t fg-t-mono", "middle") + L.text(262, y, s.hidePfn && i === vpn ? "?" : String(f), "fg-t fg-t-mono" + (s.rowHL && i === vpn ? " fg-t-b" : ""), "middle");
    });
    // 화살표는 주소 막대의 왼쪽 끝에서 나가 VPN 줄로 간다 (VPN · offset 글자를 지나지 않게)
    if (s.rowHL) o += L.poly([[148, 54], [124, 54], [124, 158 + vpn * 24 - 5], [152, 158 + vpn * 24 - 5]], "fg-line fg-line-va", "va");
    // 물리 주소
    var py = 156 + S.table.length * 24 + 40;
    o += L.text(16, py + 20, "물리 주소", "fg-t fg-t-b", "start");
    if (sh.pfn || sh.pa) {
      o += bar(150, py, bin(pfn, S.paBits - S.off) + bin(off, S.off), S.paBits - S.off, { hideHead: !sh.pfn, hideTail: !sh.off, hl: s.paHL });
      o += L.text(150, py + 50, "PFN " + (sh.pfn ? "= " + pfn : "= ?"), "fg-t fg-t-sm fg-t-b", "start");
      o += L.text(150 + (S.paBits - S.off) * 30 + 4, py + 50, "offset 그대로", "fg-t fg-t-sm fg-t-b", "start");
      o += L.text(16, py + 84, "PA = PFN × " + S.page + " + offset = " + (sh.pa ? pfn + " × " + S.page + " + " + off + " = " + pa : "?"), "fg-t fg-t-mono" + (sh.pa ? " fg-t-b" : ""), "start");
    } else {
      o += L.rect(150, py, (S.paBits) * 30 - 2, 32, "fg-free", 3) + L.text(150 + S.paBits * 15, py + 22, "?", "fg-t fg-t-b", "middle");
    }
    if (s.notes) o += L.lines(16, py + 120, s.notes, "fg-t fg-t-sm", "start", 20);
    return L.svg(W, H, o + (s.calc ? calc(s.calc) : ""), s.aria || "");
  }

  F["ptr-main"] = {
    title: "가상 주소 21 은 물리 주소 몇인가?",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "비트 수",
        caption: "① 64바이트 주소 공간은 주소가 6비트(2⁶ = 64)다. page 가 16바이트라 page 안의 위치(offset)는 4비트(2⁴ = 16), page 는 4개라 VPN 은 2비트(2² = 4)다 (p.13).",
        svg: draw({ set: "B", va: 21, vaHL: "both", notes: ["• VA 비트 수 = log₂(주소 공간 크기) = log₂ 64 = 6", "• offset 비트 수 = log₂(page 크기) = log₂ 16 = 4", "• VPN 비트 수 = 6 − 4 = 2"], calc: "6비트 = VPN 2비트 + offset 4비트" }) },
      { id: "2", label: "②", short: "VPN · offset",
        caption: "② VA 21 = 01 0101 이다. 위 2비트 01 이 VPN 1, 아래 4비트 0101 이 offset 5 다. 21 ÷ 16 의 몫과 나머지와 같다 (p.13).",
        svg: draw({ set: "B", va: 21, vaHL: "both", show: { vpn: true, off: true }, calc: "21 = 16 × 1 + 5 → VPN 1, offset 5" }) },
      { id: "3", label: "③", short: "page table",
        caption: "③ page table 을 VPN 으로 찾는다. 1번 줄(PTE)에 PFN 7 이 적혀 있다 (p.15).",
        svg: draw({ set: "B", va: 21, show: { vpn: true, off: true }, rowHL: true, calc: "page table[1] = PFN 7" }) },
      { id: "4", label: "④", short: "PA",
        caption: "④ PFN 7(111) 뒤에 offset 0101 을 그대로 붙이면 111 0101 = 117 이다. offset 은 바뀌지 않는다 (p.14).",
        svg: draw({ set: "B", va: 21, show: { vpn: true, off: true, pfn: true, pa: true }, rowHL: true, paHL: "both", calc: "PA = 7 × 16 + 5 = 117" }) },
      { id: "5", label: "⑤", short: "일반화",
        caption: "⑤ 일반적으로 VA = (VPN, VPO) 이고, page table 이 VPN 을 PFN 으로 바꾼다. PA = (PFN, VPO) 다. VPO(offset)는 그대로 내려온다 (p.17).",
        svg: draw({ set: "B", va: 21, show: { vpn: true, off: true, pfn: true, pa: true }, rowHL: true, notes: ["• VA = VPN | VPO  →  PA = PFN | VPO", "• 바뀌는 것은 VPN → PFN 뿐이다", "• VPO 는 page 안의 위치라서 그대로다"], calc: "VPN 만 PFN 으로 바뀐다" }) }
    ]
  };

  // 핵심 그림: p.17 의 일반 그림
  function core() {
    var o = L.text(16, 30, "CPU 가 낸 가상 주소", "fg-t fg-t-b", "start");
    o += L.rect(40, 44, 110, 40, "fg-hw", 4) + L.text(95, 69, "VPN", "fg-t fg-t-b", "middle") + L.rect(150, 44, 110, 40, "fg-va", 4) + L.text(205, 69, "VPO", "fg-t fg-t-b", "middle");
    o += L.rect(60, 150, 150, 150, "fg-reg", 8) + L.text(135, 172, "page table", "fg-t fg-t-b", "middle") + L.text(135, 190, "(프로세스마다)", "fg-t fg-t-sm fg-t-dim", "middle");
    o += L.rect(72, 220, 126, 26, "fg-hlfill", 4) + L.text(135, 238, "VPN 번째 줄 → PFN", "fg-t fg-t-sm", "middle");
    o += L.poly([[95, 84], [95, 218]], "fg-line fg-line-va", "va");
    o += L.text(16, 350, "물리 주소", "fg-t fg-t-b", "start");
    o += L.rect(40, 364, 110, 40, "fg-pa", 4) + L.text(95, 389, "PFN", "fg-t fg-t-b fg-t-pa", "middle") + L.rect(150, 364, 110, 40, "fg-va", 4) + L.text(205, 389, "VPO", "fg-t fg-t-b", "middle");
    o += L.poly([[135, 300], [135, 330], [95, 330], [95, 362]], "fg-line fg-line-pa", "pa");
    o += L.poly([[205, 84], [205, 120], [300, 120], [300, 340], [205, 340], [205, 362]], "fg-line fg-line-va", "va") + L.text(306, 230, "그대로", "fg-t fg-t-va", "start");
    o += L.text(W / 2, 450, "PA = PFN × page 크기 + offset", "fg-t fg-t-calc", "middle");
    return L.svg(W, 464, o, "VPN 은 page table 로 PFN 이 되고 offset 은 그대로 내려온다");
  }
  F["ptr-core"] = {
    title: "VPN 은 바뀌고, offset 은 그대로 (p.17)",
    legend: LEGEND.slice(0, 3),
    scenes: [{ id: "0", caption: "가상 주소를 VPN 과 offset(VPO)으로 나눈다. page table 이 VPN 을 PFN 으로 바꾸고, offset 은 그대로 붙여 물리 주소를 만든다.", svg: core() }]
  };

  // ── 예측하며 따라 하기 전용 그림
  var X = [
    { id: "1", set: "A", va: 9, q: { show: {} , calc: "VPN = ?" }, a: { show: { vpn: true }, vaHL: "head", calc: "9 = 4 × 2 + 1 → VPN 2" }, qc: "p.18 의 예다. VA 9 의 VPN 은 얼마일까? page 는 4바이트다.", ac: "9 = 10 01 이다. 위 2비트 10 = 2 가 VPN 이다 (p.18)." },
    { id: "2", set: "A", va: 9, q: { show: { vpn: true }, calc: "offset = ?" }, a: { show: { vpn: true, off: true }, vaHL: "tail", calc: "9 mod 4 = 1" }, qc: "VA 9 의 offset 은 얼마일까?", ac: "아래 2비트 01 = 1 이다. 9 를 4 로 나눈 나머지와 같다." },
    { id: "3", set: "A", va: 9, q: { show: { vpn: true, off: true }, rowHL: true, hidePfn: true, calc: "PA = ?" }, a: { show: { vpn: true, off: true, pfn: true, pa: true }, rowHL: true, calc: "1 × 4 + 1 = 5" }, qc: "page table 은 0→5, 1→6, 2→1, 3→2 다. VA 9 의 물리 주소는?", ac: "page table[2] = PFN 1 이다. 1 × 4 + 1 = 5 다. 물리 주소 5 에 j 가 있다 (p.18)." },
    { id: "4", set: "A", va: 13, q: { show: {}, calc: "PA = ?" }, a: { show: { vpn: true, off: true, pfn: true, pa: true }, rowHL: true, calc: "2 × 4 + 1 = 9" }, qc: "VA 13 의 물리 주소는?", ac: "13 = 11 01 → VPN 3, offset 1. page table[3] = 2 → 2 × 4 + 1 = 9 다. 물리 주소 9 에 n 이 있다 (p.18)." },
    { id: "5", set: "B", va: 40, q: { show: {}, calc: "PA = ?" }, a: { show: { vpn: true, off: true, pfn: true, pa: true }, rowHL: true, calc: "5 × 16 + 8 = 88" }, qc: "이번에는 p.15 의 page table(0→3, 1→7, 2→5, 3→2)과 16바이트 page 다. VA 40 의 물리 주소는?", ac: "40 = 10 1000 → VPN 2, offset 8. page table[2] = 5 → 5 × 16 + 8 = 88 이다." },
    { id: "6", set: "B", va: 63, q: { show: {}, calc: "PA = ?" }, a: { show: { vpn: true, off: true, pfn: true, pa: true }, rowHL: true, calc: "2 × 16 + 15 = 47" }, qc: "주소 공간의 마지막 바이트 VA 63 의 물리 주소는?", ac: "63 = 11 1111 → VPN 3, offset 15. page table[3] = 2 → 2 × 16 + 15 = 47 이다." }
  ];
  var x = { title: "VA 를 PA 로 바꿔 본다", legend: LEGEND, scenes: [] };
  X.forEach(function (t) {
    x.scenes.push({ id: "q" + t.id, caption: t.qc, svg: draw(Object.assign({ set: t.set, va: t.va }, t.q)) });
    x.scenes.push({ id: "a" + t.id, caption: t.ac, svg: draw(Object.assign({ set: t.set, va: t.va }, t.a)) });
  });
  F["ptr-x"] = x;

  function pa(setName, va) { var S = SET[setName]; return S.table[Math.floor(va / S.page)] * S.page + va % S.page; }
  P["ptr-x"] = {
    fig: "ptr-x",
    placeholder: "예: 12",
    formatHint: "10진수로 적는다 (예: 12).",
    steps: [
      { id: "1", answer: 2, text: "16바이트 주소 공간, 4바이트 page (p.18). VA 9 의 VPN 은?",
        ok: "맞다. 9 = 10 01 이고, 위 2비트 10 = 2 다.", no: "아니다. 정답은 2 다. 9 ÷ 4 의 몫이다.",
        hints: [[1, "그것은 offset 이다. VPN 은 위쪽 비트, 곧 몫이다."]] },
      { id: "2", answer: 1, text: "VA 9 의 offset 은?",
        ok: "맞다. 아래 2비트 01 = 1 이다. 9 ÷ 4 의 나머지와 같다.", no: "아니다. 정답은 1 이다. 9 ÷ 4 의 나머지다." },
      { id: "3", answer: pa("A", 9), text: "page table 이 0→5, 1→6, 2→1, 3→2 일 때, VA 9 의 물리 주소는?",
        ok: "맞다. page table[2] = 1 → 1 × 4 + 1 = 5 다 (p.18 의 j).", no: "아니다. 정답은 5 다. VPN 2 의 PFN 은 1 이고, 1 × 4 + 1 = 5 다.",
        hints: [[9, "VA 를 그대로 적었다. PFN 으로 바꿔야 한다."], [21, "PFN 5 를 썼다. 5 는 VPN 0 의 PFN 이다."]] },
      { id: "4", answer: pa("A", 13), text: "같은 page table 에서 VA 13 의 물리 주소는?",
        ok: "맞다. VPN 3 → PFN 2 → 2 × 4 + 1 = 9 다 (p.18 의 n).", no: "아니다. 정답은 9 다. 13 = 11 01 → VPN 3, offset 1, PFN 2." },
      { id: "5", answer: pa("B", 40), text: "64바이트 주소 공간, 16바이트 page, page table 0→3, 1→7, 2→5, 3→2 (p.15). VA 40 의 물리 주소는?",
        ok: "맞다. VPN 2, offset 8 → PFN 5 → 5 × 16 + 8 = 88 이다.", no: "아니다. 정답은 88 이다. 40 ÷ 16 = 2 … 8 이다.",
        hints: [[80, "offset 8 을 더하지 않았다. offset 은 그대로 붙는다."]] },
      { id: "6", answer: pa("B", 63), text: "같은 설정에서 VA 63 의 물리 주소는?",
        ok: "맞다. VPN 3, offset 15 → PFN 2 → 2 × 16 + 15 = 47 이다.", no: "아니다. 정답은 47 이다. 63 ÷ 16 = 3 … 15 이고, VPN 3 의 PFN 은 2 다." }
    ],
    summary: "VPN = VA ÷ page 크기, offset = 나머지. page table 로 VPN 을 PFN 으로 바꾸고 PA = PFN × page 크기 + offset 이다. offset 은 그대로다."
  };
})(typeof window !== "undefined" ? window : globalThis);
