/* 15-6 TLB: 변환을 담아 두는 하드웨어 캐시 (15강 p.31~38).
 * p.33 TLB 없이 변환: VA → MMU → PTEA → PTE → PA → Data (메모리 두 번)
 * p.34 TLB hit: VPN → TLB → PTE, 메모리 접근은 데이터 한 번
 * p.35 TLB miss: TLB 에 없으면 메모리에서 PTE 를 읽어 TLB 에 넣는다 (메모리 두 번)
 * p.36 배열 예: 16바이트 page, a[0] 은 VA 100 (VPN 6, offset 4). miss · hit · hit · miss · hit · hit · hit · miss · hit · hit
 *      TLB 없이 20번, TLB 로 13번 (배열 접근만 센다, OSTEP 19장)
 * p.38 fully associative, 모든 칸을 병렬로 비교. VPN 27 → PFN 59 */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  var LEGEND = [["hw", "TLB · 메모리"], ["pa", "MMU · 데이터"], ["exc", "miss · 추가 접근"], ["hl", "지금 보는 것"]];
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }

  // ── p.32~35: CPU chip 안의 CPU · MMU · TLB 와 메모리. kind = none | hit | miss | intro
  function flow(kind, title) {
    var o = L.text(16, 30, title, "fg-t fg-t-b", "start");
    o += L.rect(16, 48, 260, 250, "fg-free", 10) + L.text(28, 70, "CPU chip", "fg-t fg-t-sm fg-t-dim", "start");
    o += L.rect(30, 190, 76, 50, "fg-reg", 6) + L.text(68, 220, "CPU", "fg-t fg-t-b", "middle");
    o += L.rect(170, 136, 92, 100, "fg-pa", 6) + L.text(216, 191, "MMU", "fg-t fg-t-b", "middle");
    if (kind !== "none") o += L.rect(170, 62, 92, 36, kind === "miss" ? "fg-exc" : "fg-hw", 6) + L.text(216, 85, kind === "miss" ? "TLB · miss" : "TLB", kind === "miss" ? "fg-t fg-t-b fg-t-exc" : "fg-t fg-t-b", "middle");
    o += L.rect(340, 60, 104, 240, "fg-hw", 8) + L.text(392, 82, "메모리", "fg-t fg-t-b", "middle");
    o += L.rect(352, 100, 80, 70, "fg-cell", 4) + L.lines(392, 130, ["page table", "(PTE)"], "fg-t fg-t-sm", "middle", 18);
    o += L.rect(352, 200, 80, 50, "fg-pa", 4) + L.text(392, 230, "데이터", "fg-t fg-t-sm", "middle");
    if (kind === "intro") {
      o += L.poly([[352, 120], [296, 120], [296, 80], [264, 80]], "fg-line fg-line-faint", "ink") + L.text(216, 120, "자주 쓰는 PTE 복사", "fg-t fg-t-sm fg-t-dim", "middle");
      o += L.lines(16, 350, ["• TLB 는 MMU 의 일부다 (p.32)", "• 자주 쓰는 VA → PA 변환을 담아 두는 하드웨어 캐시다", "• 자주 쓰는 PTE 를 빠른 SRAM 에 둔다", "• page table 전체는 여전히 메모리에 있다"], "fg-t", "start", 28);
      return o;
    }
    // ① VA
    o += L.poly([[106, 215], [168, 215]], "fg-line fg-line-va", "va") + L.text(137, 207, "① VA", "fg-t fg-t-sm fg-t-va fg-t-b", "middle");
    var n = 2;
    if (kind !== "none") {
      o += L.poly([[200, 136], [200, 100]], "fg-line", "ink") + L.text(194, 124, "② VPN", "fg-t fg-t-sm fg-t-b", "end");
      if (kind === "hit") o += L.poly([[234, 100], [234, 134]], "fg-line fg-line-pa", "pa") + L.text(240, 124, "③ PTE", "fg-t fg-t-sm fg-t-pa fg-t-b", "start");
      n = kind === "hit" ? 4 : 3;
    }
    var c = "①②③④⑤⑥";
    if (kind !== "hit") {
      o += L.poly([[262, 150], [350, 150]], "fg-line fg-line-exc", "exc") + L.text(306, 143, c[n - 1] + " PTEA", "fg-t fg-t-sm fg-t-exc fg-t-b", "middle");
      if (kind === "none") { o += L.poly([[352, 164], [264, 164]], "fg-line fg-line-exc", "exc") + L.text(306, 180, c[n] + " PTE", "fg-t fg-t-sm fg-t-exc fg-t-b", "middle"); }
      else { o += L.poly([[352, 112], [320, 112], [320, 88], [264, 88]], "fg-line fg-line-exc", "exc") + L.text(316, 106, c[n] + " PTE", "fg-t fg-t-sm fg-t-exc fg-t-b", "end"); }
      n += 2;
    }
    o += L.poly([[262, 225], [350, 225]], "fg-line fg-line-pa", "pa") + L.text(306, 218, c[n - 1] + " PA", "fg-t fg-t-sm fg-t-pa fg-t-b", "middle");
    o += L.poly([[392, 300], [392, 330], [68, 330], [68, 242]], "fg-line fg-line-pa", "pa") + L.text(230, 323, c[n] + " Data", "fg-t fg-t-sm fg-t-pa fg-t-b", "middle");
    var notes = {
      none: ["• MMU 가 메모리에서 PTE 를 읽는다 (②③)", "• 그 PFN 으로 데이터를 읽는다 (④⑤)", "메모리 접근: PTE 1번 + 데이터 1번 = 2번"],
      hit: ["• PTE 를 TLB 에서 바로 얻는다 (②③)", "• 메모리에는 데이터를 읽으러 한 번만 간다", "메모리 접근: 데이터 1번"],
      miss: ["• TLB 에 없으면 메모리에서 PTE 를 읽어 TLB 에 넣는다 (③④)", "• 그다음은 hit 와 같다", "메모리 접근: PTE 1번 + 데이터 1번 = 2번"]
    }[kind];
    o += L.lines(16, 380, notes, "fg-t", "start", 28);
    return o;
  }

  // ── p.36: 8비트 주소 공간, 16바이트 page. int a[10] 이 VA 100 에서 시작한다.
  var BASE = 100, PG = 16;
  function grid(o2) {
    o2 = o2 || {};
    var o = L.text(16, 30, o2.title || "int a[10], a[0] 은 VA 100 (page 16 B, p.36)", "fg-t fg-t-b", "start");
    var x0 = 70, y0 = 80, cw = 38, rh = 20;
    [0, 4, 8, 12].forEach(function (off, k) { o += L.text(x0 + k * cw + cw / 2, y0 - 6, String(off), "fg-t fg-t-sm fg-t-dim", "middle"); });
    o += L.text(x0 + 2 * cw, y0 - 22, "offset", "fg-t fg-t-sm fg-t-dim", "middle");
    for (var v = 0; v < 16; v++) {
      var y = y0 + v * rh;
      o += L.text(x0 - 6, y + 14, "VPN " + v, "fg-t fg-t-sm fg-t-dim", "end");
      for (var k = 0; k < 4; k++) {
        var va = v * PG + k * 4, i = (va - BASE) / 4, inA = i >= 0 && i < 10 && !o2.noArray;
        var first = inA && (i === 0 || Math.floor(va / PG) !== Math.floor((va - 4) / PG));
        o += L.rect(x0 + k * cw, y, cw, rh, inA ? (o2.mark && first ? "fg-exc" : "fg-pa") : "fg-cell");
        if (inA) o += L.text(x0 + k * cw + cw / 2, y + 14, "a[" + i + "]", "fg-t fg-t-sm", "middle");
      }
    }
    return o;
  }
  // 접근 순서와 hit/miss. seq 가 없으면 ? 로 둔다.
  function seq(x, y, label, s) {
    var o = L.text(x, y, label, "fg-t fg-t-sm fg-t-b", "start");
    for (var i = 0; i < 10; i++) {
      var c = s ? s[i] : "?", cx = x + i * 19;
      o += L.rect(cx, y + 8, 17, 22, c === "M" ? "fg-exc" : c === "H" ? "fg-pa" : "fg-cell", 3) + L.text(cx + 8.5, y + 24, c, "fg-t fg-t-sm fg-t-mono fg-t-b", "middle");
    }
    return o;
  }
  function trace(o2) {
    o2 = o2 || {};
    var o = grid({ mark: o2.s1 !== undefined && o2.s1 !== null });
    o += L.text(236, 96, "a[0] 부터 a[9] 까지 차례로 읽는다", "fg-t fg-t-sm", "start");
    o += seq(236, 126, "1회차 (TLB 비어 있음)", o2.s1);
    if (o2.s2 !== undefined) o += seq(236, 186, "바로 2회차 (TLB 를 비우지 않음)", o2.s2);
    var rows = o2.rows || [];
    o += L.lines(16, 420, rows, "fg-t fg-t-sm", "start", 22);
    return o;
  }
  var S1 = "MHHMHHHMHH", S2 = "HHHHHHHHHH";

  // ── p.38: TLB entry, fully associative, 병렬 검색
  function entry() {
    var o = L.text(16, 30, "TLB 는 모든 칸을 한꺼번에 비교한다 (p.38)", "fg-t fg-t-b", "start");
    o += L.rect(30, 60, 70, 30, "fg-hw", 4) + L.text(65, 80, "VPN 27", "fg-t fg-t-sm fg-t-b", "middle") + L.rect(100, 60, 50, 30, "fg-cell", 4) + L.text(125, 80, "VPO", "fg-t fg-t-sm", "middle");
    o += L.text(90, 52, "가상 주소", "fg-t fg-t-sm fg-t-dim", "middle");
    var tx = 200, ty = 70, rows = [["19", "…"], ["14", "…"], ["37", "…"], ["27", "59"], ["90", "…"]];
    o += L.text(tx + 30, ty - 6, "VPN", "fg-t fg-t-sm fg-t-b", "middle") + L.text(tx + 95, ty - 6, "PFN", "fg-t fg-t-sm fg-t-b", "middle") + L.text(tx + 190, ty - 6, "other bits", "fg-t fg-t-sm fg-t-b", "middle");
    rows.forEach(function (r, i) {
      var y = ty + i * 34, hit = r[0] === "27";
      o += L.rect(tx, y, 60, 30, hit ? "fg-pa" : "fg-cell", 3) + L.text(tx + 30, y + 20, r[0], "fg-t fg-t-sm fg-t-mono", "middle");
      o += L.rect(tx + 62, y, 66, 30, hit ? "fg-pa" : "fg-cell", 3) + L.text(tx + 95, y + 20, r[1], "fg-t fg-t-sm fg-t-mono", "middle");
      o += L.rect(tx + 140, y, 100, 30, "fg-cell", 3);
      o += L.poly([[150, 75], [176, 75], [176, y + 15], [tx - 2, y + 15]], "fg-line fg-line-faint", "ink");
    });
    o += L.text(176, 260, "병렬 비교", "fg-t fg-t-sm fg-t-dim", "middle");
    o += L.poly([[tx + 128, ty + 3 * 34 + 15], [tx + 134, ty + 3 * 34 + 15], [tx + 134, 290], [125, 290], [125, 304]], "fg-line fg-line-pa", "pa");   // 아래 칸의 … 를 지나지 않게 열 사이 틈으로 내린다
    o += L.rect(60, 306, 70, 30, "fg-pa", 4) + L.text(95, 326, "PFN 59", "fg-t fg-t-sm fg-t-b", "middle") + L.rect(130, 306, 50, 30, "fg-cell", 4) + L.text(155, 326, "VPO", "fg-t fg-t-sm", "middle");
    o += L.text(120, 352, "물리 주소", "fg-t fg-t-sm fg-t-dim", "middle");
    o += L.lines(16, 390, ["• fully associative: 변환은 TLB 의 어느 칸에나 들어갈 수 있다", "• 그래서 하드웨어가 모든 칸을 병렬로 비교한다", "• 보통 32 · 64 · 128 칸이다", "• other bits: valid bit, protection bit, ASID 등"], "fg-t fg-t-sm", "start", 22);
    return o;
  }

  F["tlb-main"] = {
    title: "TLB 는 변환을 어떻게 빠르게 하나?",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "TLB 란",
        caption: "① TLB 는 MMU 안에 있는 작은 하드웨어 캐시다. 자주 쓰는 VA → PA 변환, 곧 자주 쓰는 PTE 를 SRAM 에 담아 둔다 (p.32).",
        svg: L.svg(W, H, flow("intro", "TLB: 변환을 담아 두는 캐시 (p.32)") + calc("TLB = translation lookaside buffer")) },
      { id: "2", label: "②", short: "TLB 없이",
        caption: "② TLB 가 없으면 MMU 가 메모리의 page table 에서 PTE 를 읽고(②③), 그 PFN 으로 데이터를 읽는다(④⑤). 메모리를 두 번 읽는다 (p.33).",
        svg: L.svg(W, H, flow("none", "TLB 없이 변환한다 (p.33)") + calc("메모리 접근 2번")) },
      { id: "3", label: "③", short: "TLB hit",
        caption: "③ TLB 에 그 VPN 의 변환이 있으면(TLB hit), PTE 를 TLB 에서 바로 얻는다. 메모리 접근 하나가 줄어든다 (p.34).",
        svg: L.svg(W, H, flow("hit", "TLB hit (p.34)") + calc("메모리 접근 1번")) },
      { id: "4", label: "④", short: "TLB miss",
        caption: "④ TLB 에 없으면(TLB miss) 메모리에서 PTE 를 읽어 TLB 에 넣는다. 메모리 접근이 하나 더 든다. 다행히 miss 는 드물다 (p.35).",
        svg: L.svg(W, H, flow("miss", "TLB miss (p.35)") + calc("miss 는 드물다. 왜일까?")) },
      { id: "5", label: "⑤", short: "배열 예",
        caption: "⑤ a[0]~a[9] 를 읽으면 page 가 바뀌는 a[0] · a[3] · a[7] 에서만 miss 가 난다. 배열 접근 10번에 PTE 접근이 3번이라 모두 13번이다. TLB 가 없으면 20번이다 (p.36).",
        svg: L.svg(W, H, trace({ s1: S1, rows: ["TLB 없음: a[i] 10번 + PTE 10번 = 20번", "TLB 있음: a[i] 10번 + PTE 3번 = 13번", "hit rate = 7 ÷ 10 = 70%"] }) + calc("20번 → 13번")) },
      { id: "6", label: "⑥", short: "locality",
        caption: "⑥ miss 가 드문 까닭은 locality 다. 같은 page 의 이웃 원소를 이어서 읽고(spatial), 같은 배열을 곧 다시 읽는다(temporal) (p.37).",
        svg: L.svg(W, H, trace({ s1: S1, s2: S2, rows: ["spatial locality: 1회차에서 page 마다 첫 원소만 miss 다", "temporal locality: 2회차는 TLB 에 변환이 남아 있어 모두 hit 다", "(TLB 가 세 변환을 담을 만큼 크다고 본다, OSTEP 19장)"] }) + calc("이웃 주소 · 같은 주소를 다시 쓴다")) },
      { id: "7", label: "⑦", short: "TLB entry",
        caption: "⑦ TLB 는 fully associative 다. 변환이 어느 칸에나 들어갈 수 있어서, 하드웨어가 모든 칸을 병렬로 비교해 VPN 27 을 찾고 PFN 59 를 꺼낸다 (p.38).",
        svg: L.svg(W, H, entry() + calc("VPN 27 → PFN 59")) }
    ]
  };

  F["tlb-core"] = {
    title: "TLB hit 와 TLB miss (p.34~35)",
    legend: LEGEND.slice(0, 3),
    scenes: [{ id: "0", caption: "TLB 에 변환이 있으면(hit) 메모리 접근은 데이터 한 번이다. 없으면(miss) PTE 를 메모리에서 읽어 TLB 에 넣는다.", svg: L.svg(W, H, flow("hit", "TLB hit: PTE 를 TLB 에서 얻는다 (p.34)") + calc("hit 면 메모리 접근 1번")) }]
  };

  // ── 예측하며 따라 하기: p.36 의 배열
  var Q = function (rows, extra) { return L.svg(W, H, grid({ noArray: true, title: "int a[10], a[0] 은 VA 100 (page 16 B, p.36)" }) + L.lines(236, 100, rows, "fg-t fg-t-sm", "start", 22) + (extra || "")); };
  var X = [
    { id: "1", q: Q(["a[0] 의 VA = 100", "page = 16 바이트", "VPN = ?", "offset = ?"]) , qc: "a[0] 의 VA 는 100 이다. page 가 16바이트일 때 VPN 은?",
      a: L.svg(W, H, grid({}) + L.lines(236, 100, ["a[0] 의 VA = 100", "100 ÷ 16 = 6 … 4", "VPN = 6"], "fg-t fg-t-sm", "start", 22)), ac: "100 ÷ 16 = 6, 나머지 4 다. VPN 은 6 이다." },
    { id: "2", q: Q(["a[0] 의 VA = 100", "100 ÷ 16 = 6 … ?", "offset = ?"]), qc: "a[0] 의 offset 은?",
      a: L.svg(W, H, grid({}) + L.lines(236, 100, ["100 ÷ 16 = 6 … 4", "offset = 4"], "fg-t fg-t-sm", "start", 22)), ac: "나머지 4 가 offset 이다. a[0] 은 VPN 6 의 4번 바이트에서 시작한다." },
    { id: "3", q: Q(["int 는 4 바이트", "a[3] 의 VA = 100 + 3 × 4 = ?", "VPN = ?"]), qc: "a[3] 은 어느 VPN 에 있나?",
      a: L.svg(W, H, grid({}) + L.lines(236, 100, ["a[3] 의 VA = 112", "112 ÷ 16 = 7 … 0", "VPN = 7"], "fg-t fg-t-sm", "start", 22)), ac: "a[3] 의 VA 는 112 다. 112 ÷ 16 = 7 이라 VPN 7 의 첫 칸이다. a[0]~a[2] 만 VPN 6 에 들어간다." },
    { id: "4", q: L.svg(W, H, trace({ s1: null, rows: ["처음에 TLB 는 비어 있다", "miss 는 몇 번일까?"] }) + calc("miss = ?")), qc: "TLB 가 비어 있을 때 a[0]~a[9] 를 차례로 읽으면 TLB miss 는 몇 번일까?",
      a: L.svg(W, H, trace({ s1: S1, rows: ["page 가 바뀌는 a[0] · a[3] · a[7] 에서만 miss"] }) + calc("miss 3번")), ac: "VPN 6 · 7 · 8 을 처음 만날 때만 miss 다. 3번이다." },
    { id: "5", q: L.svg(W, H, trace({ s1: S1, rows: ["hit rate = hit 수 ÷ 전체 접근 수", "hit rate = ? %"] }) + calc("hit rate = ?")), qc: "TLB hit rate 는 몇 % 일까?",
      a: L.svg(W, H, trace({ s1: S1, rows: ["hit 7번 ÷ 접근 10번", "hit rate = 70%"] }) + calc("7 ÷ 10 = 70%")), ac: "hit 7번, 전체 10번이라 70% 다 (OSTEP 19장)." },
    { id: "6", q: L.svg(W, H, trace({ s1: S1, rows: ["배열 접근만 센다 (i, sum, 명령어는 뺀다)", "TLB 없음: a[i] 10번 + PTE 10번 = 20번", "TLB 있음: a[i] 10번 + PTE ?번 = ?번"] }) + calc("TLB 있을 때 메모리 접근 = ?")), qc: "TLB 가 있을 때 메모리 접근은 모두 몇 번일까? (배열 접근만 센다)",
      a: L.svg(W, H, trace({ s1: S1, rows: ["배열 접근만 센다 (i, sum, 명령어는 뺀다)", "TLB 없음: a[i] 10번 + PTE 10번 = 20번", "TLB 있음: a[i] 10번 + PTE 3번 = 13번"] }) + calc("10 + 3 = 13")), ac: "PTE 는 miss 때만 메모리에서 읽는다. 10 + 3 = 13번이다 (p.36)." },
    { id: "7", q: L.svg(W, H, trace({ s1: S1, s2: null, rows: ["루프가 끝나자마자 배열을 다시 읽는다", "TLB 는 세 변환을 담을 만큼 크고, 비우지 않는다"] }) + calc("2회차 miss = ?")), qc: "루프가 끝나자마자 같은 배열을 다시 읽으면, 2회차의 TLB miss 는 몇 번일까?",
      a: L.svg(W, H, trace({ s1: S1, s2: S2, rows: ["VPN 6 · 7 · 8 의 변환이 TLB 에 남아 있다", "temporal locality"] }) + calc("2회차 miss 0번")), ac: "세 변환이 모두 TLB 에 남아 있어 모두 hit 다. temporal locality 다 (OSTEP 19장)." }
  ];
  // trace 에서 s2 를 null 로 주면 2회차 줄을 ? 로 그린다
  var x = { title: "배열을 읽으며 TLB 를 따라간다", legend: LEGEND, scenes: [] };
  X.forEach(function (t) {
    x.scenes.push({ id: "q" + t.id, caption: t.qc, svg: t.q });
    x.scenes.push({ id: "a" + t.id, caption: t.ac, svg: t.a });
  });
  F["tlb-x"] = x;

  P["tlb-x"] = {
    fig: "tlb-x",
    placeholder: "예: 12",
    formatHint: "10진수로 적는다 (예: 12). % 는 숫자만 적는다.",
    steps: [
      { id: "1", answer: Math.floor(BASE / PG), meta: { va: BASE, page: PG }, text: "a[0] 의 VA 는 100 이고 page 는 16바이트다. a[0] 의 VPN 은?",
        ok: "맞다. 100 ÷ 16 = 6 이다.", no: "아니다. 정답은 6 이다. 100 ÷ 16 의 몫이다." },
      { id: "2", answer: BASE % PG, meta: { va: BASE, page: PG }, text: "a[0] 의 offset 은?",
        ok: "맞다. 100 mod 16 = 4 다.", no: "아니다. 정답은 4 다. 100 ÷ 16 의 나머지다." },
      { id: "3", answer: Math.floor((BASE + 12) / PG), meta: { va: BASE + 12, page: PG }, text: "int 는 4바이트다. a[3] 은 어느 VPN 에 있나?",
        ok: "맞다. VA 112 ÷ 16 = 7 이다.", no: "아니다. 정답은 7 이다. a[3] 의 VA 는 100 + 12 = 112 다." },
      { id: "4", answer: 3, text: "TLB 가 비어 있을 때 a[0]~a[9] 를 차례로 읽으면 TLB miss 는 몇 번인가?",
        ok: "맞다. a[0] · a[3] · a[7] 에서 miss 다.", no: "아니다. 정답은 3 이다. 새 page(VPN 6 · 7 · 8)를 처음 만날 때만 miss 다." },
      { id: "5", answer: 70, text: "이때 TLB hit rate 는 몇 % 인가? (숫자만)",
        ok: "맞다. hit 7 ÷ 10 = 70% 다.", no: "아니다. 정답은 70 이다. hit 는 7번이다." },
      { id: "6", answer: 13, earlyOk: { "*": "VPN 13 줄 이름 (메모리 접근 횟수와 뜻이 다르다)" }, text: "TLB 가 있을 때 메모리 접근은 모두 몇 번인가? (배열 접근과 그 PTE 접근만 센다)",
        ok: "맞다. a[i] 10번 + PTE 3번 = 13번이다 (p.36).", no: "아니다. 정답은 13 이다. PTE 는 miss 때만 메모리에서 읽는다." },
      { id: "7", answer: 0, text: "루프가 끝나자마자 같은 배열을 다시 읽는다. TLB 가 충분히 크고 비우지 않으면 2회차의 miss 는 몇 번인가?",
        ok: "맞다. 모두 hit 다. temporal locality 다.", no: "아니다. 정답은 0 이다. VPN 6 · 7 · 8 의 변환이 TLB 에 남아 있다." }
    ],
    summary: "page 가 바뀔 때만 miss 가 나고(spatial locality), 다시 읽으면 모두 hit 다(temporal locality). 그래서 TLB 는 작아도 대부분의 변환을 맞힌다."
  };
})(typeof window !== "undefined" ? window : globalThis);
