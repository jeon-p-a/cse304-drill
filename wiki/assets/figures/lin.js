/* 16-1 linear page table 은 왜 너무 큰가 (16강 p.2~11).
 * p.3 page table 예: VPN 0~3 → PFN 3 · 7 · 5 · 2
 * p.6 남은 문제는 internal fragmentation 과 큰 page table. 선택: 4KB page + 더 나은 page table
 * p.8 32비트 · 4KB · PTE 4B → 2³² / 2¹² × 4 = 4MB
 * p.9 16KB page → 2³² / 2¹⁴ × 4 = 1MB (슬라이드는 분모를 2¹⁶ 으로 잘못 적었다)
 * p.10~11 VPN 0~15 의 page table: code 0 → 9, heap 4 → 15, stack 13 · 14 · 15 → 3 · 23 · 25. 나머지 11칸은 invalid */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  var LEGEND = [["va", "가상 주소 · page table"], ["pa", "valid 항목"], ["exc", "invalid · 낭비"], ["hl", "지금 보는 것"]];
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }

  // p.3: 작은 page table
  function recap() {
    var o = L.text(16, 30, "다시 보기: linear page table (p.2~3)", "fg-t fg-t-b", "start");
    o += L.text(120, 70, "VPN", "fg-t fg-t-sm fg-t-b", "middle") + L.text(180, 70, "PFN", "fg-t fg-t-sm fg-t-b", "middle");
    [3, 7, 5, 2].forEach(function (f, i) {
      var y = 80 + i * 34;
      o += L.text(120, y + 22, String(i), "fg-t fg-t-mono", "middle") + L.rect(150, y, 60, 30, "fg-cell", 3) + L.text(180, y + 21, String(f), "fg-t fg-t-mono fg-t-b", "middle");
    });
    o += L.text(230, 150, "← page table entry (PTE)", "fg-t fg-t-sm", "start");
    o += L.lines(16, 260, ["• 주소 공간을 page, 물리 메모리를 page frame 으로 같은 크기로 자른다", "• 프로세스마다 page table 이 하나 있다", "• 가장 단순한 꼴은 VPN 으로 찾는 배열, linear page table 이다", "• 칸 하나가 PTE 이고, 그 안에 PFN 이 있다"], "fg-t fg-t-sm", "start", 26);
    return o;
  }
  // p.4~6: 문제 셋 중 성능은 TLB 로 풀었다. 남은 둘의 trade-off
  function left() {
    var o = L.text(16, 30, "남은 문제 둘 (p.6)", "fg-t fg-t-b", "start");
    [["① internal fragmentation", "page 보다 작은 데이터는 page 안을 남긴다", false], ["② 성능 저하", "15강의 TLB 로 풀었다", true], ["③ 큰 page table", "PTE 가 아주 많다 ← 16강의 주제", false]].forEach(function (r, i) {
      var y = 50 + i * 76;
      o += L.rect(16, y, 428, 64, r[2] ? "fg-free" : i === 2 ? "fg-reg fg-hlfill" : "fg-reg", 8) + L.text(30, y + 26, r[0], "fg-t fg-t-b" + (r[2] ? " fg-t-dim" : ""), "start") + L.text(30, y + 50, r[1], "fg-t fg-t-sm" + (r[2] ? " fg-t-dim" : ""), "start");
      if (r[2]) o += L.poly([[26, y + 22], [140, y + 22]], "fg-line fg-line-exc");
    });
    o += L.lines(16, 300, ["• internal fragmentation 은 page 를 줄이지 않고는 풀 수 없다", "• page 를 줄이면 page table 이 커진다. 둘은 trade-off 다", "", "슬라이드의 선택: page 는 작게(4KB) 두고,", "page table 을 더 나은 구조로 바꾼다"], "fg-t", "start", 26);
    return o;
  }
  // p.8~9: linear page table 의 크기
  function size(o2) {
    o2 = o2 || {};
    var o = L.text(16, 30, "linear page table 의 크기 (p.8~9)", "fg-t fg-t-b", "start");
    var rows = [["4KB page", "2³² ÷ 2¹² = 2²⁰ 항목", "× 4 B", o2.h1 ? "?" : "4MB"], ["16KB page", "2³² ÷ 2¹⁴ = 2¹⁸ 항목", "× 4 B", o2.h2 ? "?" : "1MB"]];
    rows.forEach(function (r, i) {
      var y = 60 + i * 80;
      o += L.rect(16, y, 428, 64, i === 0 ? "fg-reg" : "fg-reg", 8);
      o += L.text(30, y + 26, r[0], "fg-t fg-t-b", "start") + L.text(30, y + 50, r[1], "fg-t fg-t-sm fg-t-mono", "start") + L.text(250, y + 50, r[2], "fg-t fg-t-sm fg-t-mono", "start") + L.text(430, y + 40, r[3], "fg-t fg-t-big fg-t-mono", "end");
    });
    if (!o2.noNote) o += L.lines(16, 260, ["• 32비트 주소, PTE 4 B 이다. 프로세스마다 page table 이 하나다", "• 프로세스가 100개면 page table 에만 수백 MB 를 쓴다 (p.8)", "• page 를 16KB 로 키우면 1MB 지만 internal fragmentation 이 커진다 (p.9)", "• ⚠️ p.9 는 분모를 2¹⁶ 으로 적었다. 16KB 는 2¹⁴ 이다"], "fg-t fg-t-sm", "start", 26);
    return o;
  }
  // p.10~11: VPN 0~15 의 page table
  var PT = { 0: [9, "r-x", "code"], 4: [15, "rw-", "heap"], 13: [3, "rw-", "stack"], 14: [23, "rw-", ""], 15: [25, "rw-", ""] };
  function table(o2) {
    o2 = o2 || {};
    var o = L.text(16, 30, o2.title || "주소 공간 16 page 의 page table (p.10)", "fg-t fg-t-b", "start");
    var y0 = 72, rh = 24, tx = 176;
    o += L.text(86, y0 - 8, "가상 주소 공간", "fg-t fg-t-sm fg-t-b", "middle");
    [["VPN", 40], ["PFN", 50], ["valid", 50], ["prot", 56]].reduce(function (x, c) { o += L.text(x + c[1] / 2, y0 - 8, c[0], "fg-t fg-t-sm fg-t-b", "middle"); return x + c[1] + 2; }, tx);
    for (var v = 0; v < 16; v++) {
      var y = y0 + v * rh, e = PT[v], used = !!e;
      o += L.rect(66, y, 44, rh - 2, used ? "fg-reg" : "fg-free", 2);
      if (e && e[2]) o += L.text(60, y + 16, e[2], "fg-t fg-t-sm", "end");
      // hide 면 표의 내용(PFN · valid · prot)과 색, 화살표를 모두 가린다. 쓰는 page 는 왼쪽 주소 공간으로만 보인다
      var cls = o2.hide ? "fg-cell" : used ? "fg-pa" : o2.mark ? "fg-exc" : "fg-cell", vals = [v, used ? e[0] : "-", used ? 1 : 0, used ? e[1] : "-"];
      vals.reduce(function (x, val, k) { var w = [40, 50, 50, 56][k]; o += L.rect(x, y, w, rh - 2, cls, 2) + L.text(x + w / 2, y + 16, o2.hide && k > 0 ? "?" : String(val), "fg-t fg-t-sm fg-t-mono", "middle"); return x + w + 2; }, tx);
      if (used && !o2.hide) o += L.poly([[110, y + 11], [174, y + 11]], "fg-line fg-line-va", "va");
    }
    if (o2.note) o += L.lines(16, 470, o2.note, "fg-t fg-t-sm", "start", 20);
    return o;
  }

  F["lin-main"] = {
    title: "linear page table 은 왜 너무 큰가?",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "다시 보기",
        caption: "① 15강의 paging 을 다시 본다. 프로세스마다 page table 이 있고, 가장 단순한 꼴은 VPN 으로 찾는 배열(linear page table)이다 (p.2~3).",
        svg: L.svg(W, H, recap() + calc("VPN → PTE → PFN")) },
      { id: "2", label: "②", short: "남은 문제",
        caption: "② paging 의 문제 셋 중 성능 저하는 TLB 로 풀었다. 남은 것은 internal fragmentation 과 큰 page table 이다. 슬라이드는 page 를 4KB 로 작게 두고, page table 의 구조를 바꾸기로 한다 (p.4~6).",
        svg: L.svg(W, H, left() + calc("작은 page + 더 나은 page table")) },
      { id: "3", label: "③", short: "4MB",
        caption: "③ 32비트 주소, 4KB page, PTE 4B 면 page table 은 2³² ÷ 2¹² × 4B = 4MB 다. 프로세스가 100개면 page table 에만 수백 MB 가 든다 (p.8).",
        svg: L.svg(W, H, size({}) + calc("2²⁰ × 4 B = 4MB")) },
      { id: "4", label: "④", short: "큰 page",
        caption: "④ page 를 16KB 로 키우면 page table 은 1MB 로 준다. 그러나 큰 page 는 internal fragmentation 을 부른다. p.9 는 분모를 2¹⁶ 으로 적었는데 16KB 는 2¹⁴ 다 (p.9).",
        svg: L.svg(W, H, size({}) + calc("2¹⁸ × 4 B = 1MB")) },
      { id: "5", label: "⑤", short: "예: 16 page",
        caption: "⑤ 주소 공간 16 page 의 예다. code 는 VPN 0, heap 은 VPN 4, stack 은 VPN 13~15 를 쓴다. 그런데 page table 은 주소 공간 전체에 한 칸씩, 16칸이다 (p.10).",
        svg: L.svg(W, H, table({ note: ["code 0 → 9, heap 4 → 15, stack 13 · 14 · 15 → 3 · 23 · 25"] }) + calc("쓰는 page 5개, PTE 는 16칸")) },
      { id: "6", label: "⑥", short: "invalid 투성이",
        caption: "⑥ page table 의 대부분이 쓰이지 않는 invalid 항목이다. 16칸 중 11칸이 invalid 인데도 메모리를 차지한다. 주소 공간이 클수록 이 낭비가 커진다 (p.11).",
        svg: L.svg(W, H, table({ title: "대부분이 invalid 다 (p.11)", mark: true, note: ["valid 5칸, invalid 11칸. invalid 칸도 메모리를 차지한다"] }) + calc("invalid 를 위한 자리를 없앨 수 없을까?")) }
    ]
  };

  F["lin-core"] = {
    title: "invalid 투성이 linear page table (p.11)",
    legend: LEGEND.slice(1, 3),
    scenes: [{ id: "0", caption: "linear page table 은 주소 공간 전체에 한 칸씩 둔다. 쓰지 않는 page 의 칸(invalid)도 메모리를 차지한다.", svg: L.svg(W, H, table({ title: "대부분이 invalid 다 (p.11)", mark: true, note: ["valid 5칸, invalid 11칸"] }) + calc("16강: invalid 칸의 자리를 줄인다")) }]
  };

  // ── 예측하며 따라 하기
  var X = [
    { id: "1", q: L.svg(W, H, L.text(16, 30, "32비트 주소, 4KB page", "fg-t fg-t-b", "start") + L.lines(16, 80, ["offset 비트 = log₂ 4096 = 12", "VPN 비트 = 32 − 12 = ?"], "fg-t fg-t-mono", "start", 30) + calc("VPN 비트 = ?")), qc: "32비트 주소, 4KB page 면 VPN 은 몇 비트일까?",
      a: L.svg(W, H, L.text(16, 30, "32비트 주소, 4KB page", "fg-t fg-t-b", "start") + L.lines(16, 80, ["offset 비트 = log₂ 4096 = 12", "VPN 비트 = 32 − 12 = 20"], "fg-t fg-t-mono", "start", 30) + calc("VPN 20비트")), ac: "4KB = 2¹² 라서 offset 12비트, VPN 은 20비트다." },
    { id: "2", q: L.svg(W, H, size({ h1: true, h2: true, noNote: true }) + calc("4KB page 의 page table = ? MB")), qc: "PTE 가 4바이트면 4KB page 의 linear page table 은 몇 MB 일까?",
      a: L.svg(W, H, size({ h2: true, noNote: true }) + calc("2²⁰ × 4 B = 4MB")), ac: "2²⁰ × 4 = 2²² 바이트 = 4MB 다 (p.8)." },
    { id: "3", q: L.svg(W, H, size({ h2: true, noNote: true }) + calc("16KB page 의 page table = ? MB")), qc: "page 를 16KB 로 키우면 page table 은 몇 MB 일까?",
      a: L.svg(W, H, size({}) + calc("2¹⁸ × 4 B = 1MB")), ac: "16KB = 2¹⁴ 라서 2¹⁸ 항목, × 4 = 1MB 다. p.9 의 분모 2¹⁶ 은 2¹⁴ 의 오타다." },
    { id: "4", q: L.svg(W, H, table({ hide: true, note: ["표를 가렸다. 왼쪽 주소 공간에서 흰 칸이 쓰는 page 다"] }) + calc("valid 항목 = ?")), qc: "p.10 의 page table 에서 valid 항목은 몇 칸일까?",
      a: L.svg(W, H, table({ note: ["code 1 + heap 1 + stack 3 = 5칸"] }) + calc("valid 5칸")), ac: "code(VPN 0), heap(VPN 4), stack(VPN 13 · 14 · 15) 으로 5칸이다." },
    { id: "5", q: L.svg(W, H, table({ note: ["page table 은 모두 16칸이다"] }) + calc("invalid 항목 = ?")), qc: "그러면 invalid 항목은 몇 칸일까?",
      a: L.svg(W, H, table({ mark: true, note: ["16 − 5 = 11칸이 invalid 다"] }) + calc("invalid 11칸")), ac: "16 − 5 = 11칸이다. 이 칸들도 메모리를 차지한다 (p.11)." },
    { id: "6", q: L.svg(W, H, L.text(16, 30, "page 크기와 page table 의 trade-off (p.6)", "fg-t fg-t-b", "start") + L.lines(16, 80, ["• page 를 키우면: page table ↓, internal fragmentation ↑", "• page 를 줄이면: internal fragmentation ↓, page table ↑", "", "슬라이드가 고른 길은?"], "fg-t", "start", 30) + calc("슬라이드의 선택 = ?")), qc: "internal fragmentation 과 page table 크기 사이에서 슬라이드는 어떤 길을 골랐나?",
      a: L.svg(W, H, left() + calc("작은 page + 더 나은 page table")), ac: "page 는 4KB 로 작게 두고, page table 의 구조를 바꾼다 (p.6)." }
  ];
  var x = { title: "linear page table 의 크기를 계산한다", legend: LEGEND, scenes: [] };
  X.forEach(function (t) {
    x.scenes.push({ id: "q" + t.id, caption: t.qc, svg: t.q });
    x.scenes.push({ id: "a" + t.id, caption: t.ac, svg: t.a });
  });
  F["lin-x"] = x;

  var valid = Object.keys(PT).length;
  P["lin-x"] = {
    fig: "lin-x",
    placeholder: "예: 12",
    formatHint: "10진수로 적는다 (예: 12). 고르는 문제는 버튼을 누른다.",
    steps: [
      { id: "1", answer: 32 - 12, meta: { bits: 32, page: 4096 }, text: "32비트 주소, 4KB page 면 VPN 은 몇 비트인가?",
        ok: "맞다. 32 − 12 = 20 이다.", no: "아니다. 정답은 20 이다. offset 이 12비트다." },
      { id: "2", answer: (2 ** 20 * 4) / 2 ** 20, meta: { bits: 32, page: 4096, pte: 4 }, text: "PTE 가 4바이트면 linear page table 은 몇 MB 인가? (숫자만)",
        ok: "맞다. 2²⁰ × 4 B = 4MB 다.", no: "아니다. 정답은 4 다. 2²⁰ 항목 × 4 바이트다." },
      { id: "3", answer: (2 ** 18 * 4) / 2 ** 20, meta: { bits: 32, page: 16384, pte: 4 }, text: "page 를 16KB 로 키우면 page table 은 몇 MB 인가? (숫자만)",
        ok: "맞다. 2¹⁸ × 4 B = 1MB 다.", no: "아니다. 정답은 1 이다. 16KB = 2¹⁴ 라서 VPN 은 18비트다." },
      { id: "4", answer: valid, text: "p.10 의 page table 에서 valid 항목은 몇 칸인가?",
        ok: "맞다. code 1, heap 1, stack 3 이다.", no: "아니다. 정답은 5 다. VPN 0, 4, 13, 14, 15 다." },
      { id: "5", answer: 16 - valid, earlyOk: { q4: "VPN 줄 번호 11", a4: "VPN 줄 번호 11" }, text: "invalid 항목은 몇 칸인가?",
        ok: "맞다. 16 − 5 = 11칸이다.", no: "아니다. 정답은 11 이다. page table 은 모두 16칸이다." },
      { id: "6", answer: "작은 page + 더 나은 page table", choices: ["작은 page + 더 나은 page table", "큰 page 로 바꾼다", "segmentation 으로 돌아간다"], text: "internal fragmentation 과 page table 크기 사이에서 슬라이드가 고른 길은?",
        ok: "맞다. page 는 4KB 로 두고 page table 의 구조를 바꾼다 (p.6).", no: "아니다. 정답은 '작은 page + 더 나은 page table' 이다." }
    ],
    summary: "linear page table 은 주소 공간 전체에 한 칸씩 둔다. 그래서 쓰지 않는 page 의 invalid 칸까지 메모리를 차지한다. 16강은 이 칸들의 자리를 없애는 구조를 찾는다."
  };
})(typeof window !== "undefined" ? window : globalThis);
