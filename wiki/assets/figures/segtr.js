/* 14-2 segment 주소 변환: 위 2비트와 offset (14강 p.7~11).
 * 가상 주소 14비트 = segment 2비트(13~12) + offset 12비트(11~0). code 00, heap 01, stack 11, 10 은 쓰지 않는다 (p.7).
 * segment 표(p.6): code base 32K size 2K, heap 34K 2K, stack 28K 2K. 예: VA 100 → 32868 (p.10), VA 4200 → 34920 (p.11).
 * 범위 밖 예 VA 7KB 는 OSTEP 16장(한국어판 19장)의 예다. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520, KB = 1024;
  var LEGEND = [["hw", "segment 비트"], ["va", "offset 비트"], ["pa", "물리 메모리"], ["exc", "fault"], ["hl", "지금 보는 것"]];
  var SEG = { "00": { name: "code", base: 32, size: 2 }, "01": { name: "heap", base: 34, size: 2 }, "11": { name: "stack", base: 28, size: 2 }, "10": null };
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }
  function bits(va) { return ("00000000000000" + va.toString(2)).slice(-14); }
  function group(b) { return b.slice(0, 4) + " " + b.slice(4, 8) + " " + b.slice(8); }

  // ── 위: 14비트 주소 막대. s.showSeg / s.showOff: 아래 설명에 값을 보일지, s.segHL / s.offHL: 강조
  var BX = 34, BY = 46, BW = 28, BH = 30;
  function bar(va, s) {
    var b = bits(va), o = L.text(16, 22, "가상 주소 " + (s.vaLabel || va) + " (14비트)", "fg-t fg-t-b", "start");
    for (var i = 0; i < 14; i++) {
      var x = BX + i * BW, seg = i < 2;
      var cls = seg ? (s.segHL ? "fg-hw fg-hlfill" : "fg-hw") : (s.offHL ? "fg-va fg-hlfill" : "fg-va");
      o += L.text(x + BW / 2 - 1, BY - 5, String(13 - i), "fg-t fg-t-sm fg-t-dim", "middle");
      o += L.rect(x, BY, BW - 2, BH, cls, 3) + L.text(x + BW / 2 - 1, BY + 21, b[i], "fg-t fg-t-mono", "middle");
    }
    var sb = b.slice(0, 2), seg = SEG[sb], off = va & 0xfff;
    o += L.text(16, BY + BH + 24, "segment 비트 " + sb + " → " + (s.showSeg ? (seg ? seg.name : "쓰지 않음") : "?"), "fg-t" + (s.segHL ? " fg-t-b" : ""), "start");
    o += L.text(16, BY + BH + 46, "offset 비트 " + group(b.slice(2)) + " = " + (s.showOff ? off : "?"), "fg-t fg-t-mono" + (s.offHL ? " fg-t-b" : ""), "start");
    return o;
  }
  // ── 가운데 왼쪽: segment 표 (p.6, p.7)
  function table(rowHL) {
    var x = 16, y = 150, o = L.rect(x, y, 274, 132, "fg-reg", 8);
    o += L.text(x + 12, y + 22, "segment", "fg-t fg-t-dim", "start") + L.text(x + 96, y + 22, "비트", "fg-t fg-t-dim", "start") + L.text(x + 150, y + 22, "base", "fg-t fg-t-dim", "start") + L.text(x + 214, y + 22, "size", "fg-t fg-t-dim", "start");
    [["code", "00", "32K", "2K"], ["heap", "01", "34K", "2K"], ["stack", "11", "28K", "2K"], ["(없음)", "10", "-", "-"]].forEach(function (r, i) {
      var yy = y + 46 + i * 23;
      if (rowHL === r[0]) o += L.rect(x + 4, yy - 16, 266, 22, "fg-hlfill", 4);
      o += L.text(x + 12, yy, r[0], "fg-t" + (r[0] === "(없음)" ? " fg-t-dim" : " fg-t-b"), "start") + L.text(x + 96, yy, r[1], "fg-t fg-t-mono", "start") + L.text(x + 150, yy, r[2], "fg-t fg-t-mono", "start") + L.text(x + 214, yy, r[3], "fg-t fg-t-mono", "start");
    });
    return o;
  }
  // ── 아래 왼쪽: 비교와 덧셈. cmp/add 는 보일 글. fault 이면 붉은 칸, wrong 이면 틀린 계산을 줄 그어 보인다
  function steps(s) {
    var o = "";
    o += L.rect(16, 298, 274, 52, s.cmp ? "fg-hw" + (s.fault ? " fg-hl-exc" : s.cmpHL ? " fg-hl" : "") : "fg-free", 8);
    o += L.text(28, 318, "① offset < size ?", "fg-t fg-t-b", "start") + L.text(28, 340, s.cmp || "", "fg-t fg-t-mono", "start");
    o += L.rect(16, 362, 274, 52, s.add ? "fg-hw" + (s.addHL ? " fg-hl" : "") : "fg-free", 8);
    o += L.text(28, 382, "② PA = base + offset", "fg-t fg-t-b", "start") + L.text(28, 404, s.add || "", "fg-t fg-t-mono", "start");
    if (s.fault) o += L.rect(16, 426, 274, 44, "fg-exc fg-hl-exc", 8) + L.text(153, 453, "segmentation fault!", "fg-t fg-t-b fg-t-exc", "middle");
    if (s.wrong) o += L.text(28, 446, s.wrong, "fg-t fg-t-mono fg-t-exc", "start") + L.poly([[26, 441], [26 + s.wrong.length * 8.4, 441]], "fg-line fg-line-exc", null) + L.text(28, 466, "VA 전체에 base 를 더하면 틀린다 (p.11)", "fg-t fg-t-exc", "start");
    return o;
  }
  // ── 오른쪽: 물리 메모리 24KB~40KB
  var PX = 318;
  function phys(pa, hl) {
    var o = L.text(PX + 41, 140, "물리 메모리", "fg-t fg-t-b", "middle");
    var mm = L.memmap({ x: PX, y: 150, w: 82, h: 320, start: 24, end: 40, side: "right",
      regions: [{ from: 24, to: 26, cls: "fg-free", label: "", lcls: "fg-t fg-t-dim" }, { from: 26, to: 28, cls: "fg-pa", label: "stack", lcls: "fg-t fg-t-pa" },
        { from: 28, to: 32, cls: "fg-free", label: "", lcls: "fg-t fg-t-dim" }, { from: 32, to: 34, cls: "fg-pa", label: "code", lcls: "fg-t fg-t-pa" },
        { from: 34, to: 36, cls: "fg-pa", label: "heap", lcls: "fg-t fg-t-pa" }, { from: 36, to: 40, cls: "fg-free", label: "", lcls: "fg-t fg-t-dim" }],
      ticks: [[24, "24KB"], [26, "26KB"], [28, "28KB"], [32, "32KB"], [34, "34KB"], [36, "36KB"], [40, "40KB"]], hl: hl || null, cover: pa === undefined ? undefined : pa / KB });
    o += mm.svg;
    if (pa !== undefined) {
      var ty = mm.y(pa / KB);
      o += L.poly([[290, 388], [304, 388], [304, ty], [PX - 2, ty]], "fg-line fg-line-pa", "pa") + L.tag(PX + 41, ty, String(pa), "fg-tag-pa");
    }
    return o;
  }
  function draw(va, s) {
    var o = bar(va, s) + table(s.row) + steps(s) + phys(s.pa, s.phl);
    return L.svg(W, H, o + (s.calc ? calc(s.calc) : ""), s.aria || "");
  }

  F["str-main"] = {
    title: "가상 주소 하나는 어느 segment 의 어디인가?",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "위 2비트",
        caption: "① VA 100 을 14비트로 쓰면 00 0000 0110 0100 이다. 위 2비트 00 이 code segment 를 가리킨다 (p.7).",
        svg: draw(100, { segHL: true, showSeg: true, row: "code", calc: "위 2비트 = segment" }) },
      { id: "2", label: "②", short: "offset",
        caption: "② 아래 12비트가 segment 안의 위치, offset 이다. VA 100 의 offset 은 0x064 = 100 이다 (p.7).",
        svg: draw(100, { showSeg: true, offHL: true, showOff: true, row: "code", calc: "아래 12비트 = offset (0~4095)" }) },
      { id: "3", label: "③", short: "비교 · 덧셈",
        caption: "③ offset 100 이 code 의 size 2K 보다 작으므로 통과하고, base 32K 를 더한다. 100 + 32768 = 32868 (p.9~10).",
        svg: draw(100, { showSeg: true, showOff: true, row: "code", cmp: "100 < 2048 → 통과", cmpHL: true, add: "32768 + 100 = 32868", addHL: true, pa: 32868, phl: [32, 34], calc: "PA = 32K + 100 = 32868" }) },
      { id: "4", label: "④", short: "heap 의 주소",
        caption: "④ VA 4200 은 01 0000 0110 1000 이다. 위 2비트 01 은 heap 이고, offset 은 0x068 = 104 다 (p.8, p.11).",
        svg: draw(4200, { segHL: true, offHL: true, showSeg: true, showOff: true, row: "heap", calc: "4200 = 4096 (heap 시작) + 104" }) },
      { id: "5", label: "⑤", short: "offset 에 더한다",
        caption: "⑤ heap 의 base 34K 에 VA 가 아니라 offset 104 를 더한다. 34816 + 104 = 34920 이다. VA 4200 을 더하면 틀린다 (p.11).",
        svg: draw(4200, { showSeg: true, showOff: true, row: "heap", cmp: "104 < 2048 → 통과", add: "34816 + 104 = 34920", addHL: true, pa: 34920, phl: [34, 36], wrong: "34816 + 4200 = 39016", calc: "PA = 34K + 104 = 34920" }) },
      { id: "6", label: "⑥", short: "범위 밖",
        caption: "⑥ VA 7KB(7168)는 heap 이고 offset 은 3072 다. 3072 는 size 2048 이상이라 segmentation fault 가 난다 (p.9, OSTEP 16장).",
        svg: draw(7168, { vaLabel: "7KB (7168)", showSeg: true, showOff: true, row: "heap", cmp: "3072 < 2048 → 거짓", fault: true, calc: "offset ≥ size → segmentation fault" }) }
    ]
  };

  // 핵심 그림: p.9 의 하드웨어 흐름
  function core() {
    var o = L.text(40, 94, "CPU 가 낸 가상 주소", "fg-t fg-t-b", "start");
    o += L.rect(40, 38, 60, 34, "fg-hw", 4) + L.text(70, 60, "Seg", "fg-t fg-t-b", "middle");
    o += L.rect(100, 38, 160, 34, "fg-va", 4) + L.text(180, 60, "Offset", "fg-t fg-t-b", "middle");
    // segment 표 (프로세스마다)
    o += L.rect(286, 90, 164, 124, "fg-reg", 8) + L.text(368, 110, "segment 표", "fg-t fg-t-b", "middle") + L.text(368, 128, "(프로세스마다)", "fg-t fg-t-sm fg-t-dim", "middle");
    o += L.text(298, 150, "seg", "fg-t fg-t-dim", "start") + L.text(352, 150, "size", "fg-t fg-t-dim", "start") + L.text(404, 150, "base", "fg-t fg-t-dim", "start");
    [["code", "2K", "32K"], ["heap", "2K", "34K"], ["stack", "2K", "28K"]].forEach(function (r, i) {
      var y = 170 + i * 18;
      o += L.text(298, y, r[0], "fg-t fg-t-sm", "start") + L.text(352, y, r[1], "fg-t fg-t-sm fg-t-mono", "start") + L.text(404, y, r[2], "fg-t fg-t-sm fg-t-mono", "start");
    });
    o += L.poly([[70, 38], [70, 22], [368, 22], [368, 88]], "fg-line", "ink") + L.text(220, 16, "Seg 로 행을 고른다", "fg-t fg-t-dim", "middle");
    // 비교와 덧셈
    o += L.poly([[180, 72], [180, 226]], "fg-line fg-line-va", "va");
    o += L.diamond(180, 250, 22, "fg-hw") + L.text(180, 256, "<", "fg-t fg-t-b fg-t-big", "middle");
    o += L.poly([[352, 216], [352, 250], [204, 250]], "fg-line", "ink") + L.text(290, 244, "size", "fg-t fg-t-dim", "middle");
    o += L.poly([[180, 272], [180, 318]], "fg-line fg-line-pa", "pa") + L.text(190, 298, "yes", "fg-t fg-t-dim", "start");
    o += L.circle(180, 338, 18, "fg-hw") + L.text(180, 344, "+", "fg-t fg-t-b fg-t-big", "middle");
    o += L.poly([[420, 216], [420, 338], [200, 338]], "fg-line", "ink") + L.text(300, 332, "base", "fg-t fg-t-dim", "middle");
    o += L.poly([[180, 356], [180, 386]], "fg-line fg-line-pa", "pa");
    o += L.rect(120, 388, 120, 36, "fg-pa", 6) + L.text(180, 411, "물리 주소", "fg-t fg-t-b fg-t-pa", "middle");
    o += L.poly([[158, 250], [112, 250]], "fg-line fg-line-exc", "exc") + L.text(136, 242, "no", "fg-t fg-t-dim", "middle");
    o += L.rect(12, 226, 98, 50, "fg-exc", 6) + L.lines(61, 246, ["segmentation", "fault!"], "fg-t fg-t-b fg-t-exc", "middle", 18);
    o += L.text(W / 2, 462, "PA = base + offset   (단, offset < size)", "fg-t fg-t-calc", "middle");
    return L.svg(W, 476, o, "segmentation 의 주소 변환 흐름");
  }
  F["str-core"] = {
    title: "segment 주소 변환의 흐름 (p.9)",
    legend: LEGEND.slice(0, 4),
    scenes: [{ id: "0", caption: "위 비트(Seg)로 segment 표의 행을 고르고, offset 을 그 행의 size 와 비교한 뒤, 통과하면 base 를 더한다. 범위를 벗어나면 segmentation fault 다.", svg: core() }]
  };

  // ── 예측하며 따라 하기 전용 그림. 문제 장면(q)은 묻는 값을 ? 로 가린다.
  var X = [
    { id: "1", va: 100, q: { segHL: true, row: null, calc: "segment 비트 00 → ?" }, a: { segHL: true, showSeg: true, row: "code", calc: "00 → code" },
      qc: "VA 100 의 위 2비트는 00 이다. segment 표에서 00 은 어느 segment 일까?", ac: "00 은 code segment 다 (p.7)." },
    { id: "2", va: 100, q: { showSeg: true, showOff: true, row: "code", cmp: "100 < 2048 → 통과", add: "32768 + 100 = ?", calc: "PA = ?" },
      a: { showSeg: true, showOff: true, row: "code", cmp: "100 < 2048 → 통과", add: "32768 + 100 = 32868", addHL: true, pa: 32868, phl: [32, 34], calc: "PA = 32868" },
      qc: "offset 100 은 size 2048 보다 작다. code 의 base 32K 를 더하면 물리 주소는?", ac: "100 + 32768 = 32868 이다 (p.10)." },
    { id: "3", va: 4200, q: { segHL: true, offHL: true, showSeg: true, row: "heap", calc: "offset = ?" }, a: { segHL: true, offHL: true, showSeg: true, showOff: true, row: "heap", calc: "offset = 0x068 = 104" },
      qc: "VA 4200 의 위 2비트 01 은 heap 이다. 아래 12비트, 곧 offset 은 얼마일까?", ac: "아래 12비트 0000 0110 1000 = 0x068 = 104 다. 4200 − 4096 과 같다 (p.8)." },
    { id: "4", va: 4200, q: { showSeg: true, showOff: true, row: "heap", cmp: "104 < 2048 → 통과", add: "base + offset = ?", calc: "PA = ?" },
      a: { showSeg: true, showOff: true, row: "heap", cmp: "104 < 2048 → 통과", add: "34816 + 104 = 34920", addHL: true, pa: 34920, phl: [34, 36], calc: "PA = 34920" },
      qc: "heap 의 base 는 34K 다. VA 4200 의 물리 주소는?", ac: "base 34K(34816)에 offset 104 를 더해 34920 이다 (p.11)." },
    { id: "5", va: 5000, q: { row: null, calc: "VA 5000 → PA = ?" },
      a: { showSeg: true, showOff: true, row: "heap", cmp: "904 < 2048 → 통과", add: "34816 + 904 = 35720", addHL: true, pa: 35720, phl: [34, 36], calc: "PA = 35720" },
      qc: "이번에는 VA 5000 이다. segment 를 고르고 offset 을 구해 물리 주소를 계산한다.", ac: "5000 은 01 0011 1000 1000 이다. heap 이고 offset 은 5000 − 4096 = 904, PA = 34816 + 904 = 35720 이다." },
    { id: "6", va: 7168, q: { vaLabel: "7KB (7168)", row: null, calc: "VA 7KB → ?" },
      a: { vaLabel: "7KB (7168)", showSeg: true, showOff: true, row: "heap", cmp: "3072 < 2048 → 거짓", fault: true, calc: "segmentation fault" },
      qc: "VA 7KB(7168)를 읽으려 한다. 어떻게 될까?", ac: "heap 이고 offset 은 3072 다. size 2048 이상이라 덧셈 없이 segmentation fault 가 난다 (OSTEP 16장)." }
  ];
  var x = { title: "segment 와 offset 으로 바꿔 본다", legend: LEGEND, scenes: [] };
  X.forEach(function (t) {
    x.scenes.push({ id: "q" + t.id, caption: t.qc, svg: draw(t.va, t.q) });
    x.scenes.push({ id: "a" + t.id, caption: t.ac, svg: draw(t.va, t.a) });
  });
  F["str-x"] = x;

  P["str-x"] = {
    fig: "str-x",
    placeholder: "예: 12345",
    formatHint: "10진수로 적는다 (예: 12345).",
    steps: [
      { id: "1", answer: "code", choices: ["code", "heap", "stack"],
        text: "VA 100 은 어느 segment 의 주소인가?",
        ok: "맞다. 위 2비트가 00 이라 code segment 다 (p.7).",
        no: "아니다. 정답은 code 다. 위 2비트 00 이 code 를 가리킨다." },
      { id: "2", answer: 32868,
        text: "VA 100 의 물리 주소는? (code: base 32K, size 2K)",
        ok: "맞다. offset 100 < 2048 이라 통과하고, 32768 + 100 = 32868 이다 (p.10).",
        no: "아니다. 정답은 32868 이다. code 의 base 32K(32768)에 offset 100 을 더한다.",
        hints: [[132, "KB 와 바이트를 섞었다. 32K 는 32 × 1024 = 32768 이다."]] },
      { id: "3", answer: 104,
        text: "VA 4200 의 offset 은?",
        ok: "맞다. 아래 12비트 0000 0110 1000 = 0x068 = 104 다. heap 이 4096 에서 시작하므로 4200 − 4096 과 같다 (p.8).",
        no: "아니다. 정답은 104 다. 위 2비트(01)를 뺀 아래 12비트만 읽는다.",
        hints: [[4200, "VA 전체를 적었다. offset 은 아래 12비트만이다."]] },
      { id: "4", answer: 34920,
        text: "VA 4200 의 물리 주소는? (heap: base 34K, size 2K)",
        ok: "맞다. 34816 + 104 = 34920 이다 (p.11).",
        no: "아니다. 정답은 34920 이다. heap 의 base 34K(34816)에 offset 104 를 더한다.",
        hints: [[39016, "VA 전체(4200)에 base 를 더했다. p.11 의 경고처럼 offset(104)만 더한다."]] },
      { id: "5", answer: 35720,
        text: "VA 5000 의 물리 주소는?",
        ok: "맞다. 5000 은 heap(01)이고 offset 은 5000 − 4096 = 904 다. 34816 + 904 = 35720 이다.",
        no: "아니다. 정답은 35720 이다. heap 이고 offset 은 904 다.",
        hints: [[39816, "VA 전체(5000)에 base 를 더했다. offset(904)만 더한다."], [33672, "code 의 base 를 더했다. 위 2비트가 01 이라 heap 이다."]] },
      { id: "6", answer: "segmentation fault", choices: ["segmentation fault", "37888", "41984"],
        text: "VA 7KB(7168)를 읽으면 어떻게 되나?",
        ok: "맞다. heap 의 offset 3072 가 size 2048 이상이라, 덧셈 없이 segmentation fault 가 난다 (OSTEP 16장).",
        no: "아니다. 정답은 segmentation fault 다. offset 3072 를 size 2048 과 먼저 비교한다. 37888 은 검사를 건너뛴 값, 41984 는 VA 전체에 base 를 더한 값이다." }
    ],
    summary: "위 2비트로 segment 를 고르고, 아래 12비트 offset 을 size 와 비교한 뒤, 통과하면 그 segment 의 base 에 offset 을 더한다. VA 전체에 base 를 더하면 틀린다."
  };
})(typeof window !== "undefined" ? window : globalThis);
