/* 14-4 나눠 쓰고 지킨다: sharing 과 protection bit (14강 p.13~15).
 * p.13 의 표: code 32K 2K 양 RE, heap 34K 2K 양 RW, stack 28K 2K 음 RW.
 * p.14: 프로세스 A 와 B 의 segment 표가 code 행에 같은 값(size 4KB, base 32KB, RE)을 두어 code 한 벌을 함께 쓴다.
 * p.15: 검사 순서는 offset < size → base 를 더하거나 뺌(+/-) → 권한(RW) 확인. 실패하면 각각 segmentation fault, protection fault. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  var LEGEND = [["pa", "물리 메모리"], ["hw", "하드웨어 검사"], ["os", "OS"], ["exc", "fault"], ["hl", "지금 보는 것"]];
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }

  // ── p.14 code 공유: 가운데 물리 메모리, 양쪽에 두 프로세스의 segment 표 (위치는 그림처럼 개략으로 그린다)
  function share(hlCode, showTables) {
    var o = L.text(W / 2, 26, "물리 메모리 (p.14)", "fg-t fg-t-b", "middle");
    var X = 170, Wd = 120, rows = [["OS", 0, 70, "fg-os"], ["(not in use)", 70, 30, "fg-free"], ["Stack (A)", 100, 24, "fg-pa"], ["(not in use)", 124, 24, "fg-free"],
      ["Code (A & B)", 148, 26, hlCode ? "fg-pa fg-hlfill" : "fg-pa"], ["Heap (A)", 174, 24, "fg-pa"], ["(not in use)", 198, 30, "fg-free"], ["Stack (B)", 228, 24, "fg-pa"],
      ["(not in use)", 252, 50, "fg-free"], ["Heap (B)", 302, 24, "fg-pa"], ["", 326, 14, "fg-free"]];
    rows.forEach(function (r) {
      var y = 40 + r[1];
      o += L.rect(X, y, Wd, r[2], r[3]) + (r[0] ? L.text(X + Wd / 2, y + r[2] / 2 + 5, r[0], "fg-t" + (r[3] === "fg-free" ? " fg-t-dim" : r[3] === "fg-os" ? " fg-t-os fg-t-b" : " fg-t-pa"), "middle") : "");
    });
    [["0KB", 0], ["16KB", 70], ["32KB", 148], ["48KB", 240], ["64KB", 340]].forEach(function (t) { o += L.text(X - 6, 44 + t[1], t[0], "fg-t fg-t-sm fg-t-dim", "end"); });
    if (showTables) {
      [[16, "프로세스 A"], [344, "프로세스 B"]].forEach(function (p, i) {
        var x = p[0];
        o += L.rect(x, 120, 100, 92, "fg-reg", 8) + L.text(x + 50, 140, p[1], "fg-t fg-t-b", "middle") + L.text(x + 50, 156, "의 segment 표", "fg-t fg-t-sm fg-t-dim", "middle");
        o += L.text(x + 10, 178, "size base prot", "fg-t fg-t-sm fg-t-dim", "start");
        o += L.rect(x + 6, 184, 88, 22, hlCode ? "fg-hlfill" : "fg-reg", 4) + L.text(x + 50, 200, "4KB 32KB RE", "fg-t fg-t-sm fg-t-mono", "middle");
        var y = 40 + 148 + 13;
        o += i === 0 ? L.poly([[x + 100, 195], [140, 195], [140, y], [X - 2, y]], "fg-line fg-line-va", "va") : L.poly([[x, 195], [318, 195], [318, y], [X + Wd + 2, y]], "fg-line fg-line-va", "va");
      });
    }
    return o;
  }

  // ── p.13 의 보호 비트가 든 segment 표. row: 강조할 행
  function table(row, x, y) {
    x = x || 16; y = y || 44;
    var o = L.rect(x, y, 428, 118, "fg-reg", 8);
    var cols = [["segment", 12], ["base", 100], ["size", 160], ["방향", 216], ["prot (권한)", 280]];
    cols.forEach(function (c) { o += L.text(x + c[1], y + 22, c[0], "fg-t fg-t-dim", "start"); });
    [["code", "32K", "2K", "양(1)", "Read-Execute"], ["heap", "34K", "2K", "양(1)", "Read-Write"], ["stack", "28K", "2K", "음(0)", "Read-Write"]].forEach(function (r, i) {
      var yy = y + 50 + i * 26;
      if (row === r[0]) o += L.rect(x + 4, yy - 17, 420, 24, "fg-hlfill", 4);
      o += L.text(x + 12, yy, r[0], "fg-t fg-t-b", "start");
      [r[1], r[2], r[3], r[4]].forEach(function (v, j) { o += L.text(x + cols[j + 1][1], yy, v, "fg-t" + (j < 2 ? " fg-t-mono" : ""), "start"); });
    });
    return o;
  }

  // ── p.15 의 검사 흐름. s.access: 접근 설명, s.row: 표에서 강조할 행, s.at: 진행한 단계("bounds" | "add" | "perm" | "ok"),
  //    s.result: "seg" | "prot" | "ok" | "?"
  function flow(s) {
    var o = L.text(16, 26, s.access || "", "fg-t fg-t-b", "start");
    o += table(s.row, 16, 40);
    var Y = 250;
    o += L.rect(16, Y - 18, 68, 36, "fg-va", 4) + L.text(50, Y + 5, "offset", "fg-t fg-t-b", "middle");
    var c1 = s.at && s.at !== "none", c2 = s.at === "add" || s.at === "perm" || s.at === "ok", c3 = s.at === "perm" || s.at === "ok";
    o += L.poly([[84, Y], [104, Y]], c1 ? "fg-line fg-line-va" : "fg-line fg-line-faint", "va");
    o += L.diamond(128, Y, 22, s.result === "seg" ? "fg-exc fg-hl-exc" : c1 ? "fg-hw fg-hl" : "fg-hw") + L.text(128, Y + 6, "<", "fg-t fg-t-b fg-t-big", "middle");
    o += L.text(128, Y - 30, "① size", "fg-t fg-t-sm", "middle");
    o += L.poly([[150, Y], [196, Y]], c2 ? "fg-line fg-line-pa" : "fg-line fg-line-faint", "pa") + L.text(173, Y - 8, "yes", "fg-t fg-t-sm fg-t-dim", "middle");
    o += L.circle(216, Y, 18, c2 ? "fg-hw fg-hl" : "fg-hw") + L.text(216, Y + 5, "+/-", "fg-t fg-t-b", "middle");
    o += L.text(216, Y - 30, "② base", "fg-t fg-t-sm", "middle");
    o += L.poly([[234, Y], [276, Y]], c3 ? "fg-line fg-line-pa" : "fg-line fg-line-faint", "pa");
    o += L.diamond(302, Y, 26, s.result === "prot" ? "fg-exc fg-hl-exc" : c3 ? "fg-hw fg-hl" : "fg-hw") + L.text(302, Y + 5, "권한", "fg-t fg-t-b", "middle");
    o += L.text(302, Y - 34, "③ prot", "fg-t fg-t-sm", "middle");
    o += L.poly([[328, Y], [354, Y]], s.result === "ok" ? "fg-line fg-line-pa" : "fg-line fg-line-faint", "pa") + L.text(341, Y - 8, "yes", "fg-t fg-t-sm fg-t-dim", "middle");
    o += L.rect(356, Y - 20, 88, 40, s.result === "ok" ? "fg-pa fg-hl" : "fg-pa", 6) + L.text(400, Y + 5, "물리 주소", "fg-t fg-t-b fg-t-pa", "middle");
    // fault 갈래
    o += L.poly([[128, Y + 22], [128, Y + 54]], s.result === "seg" ? "fg-line fg-line-exc" : "fg-line fg-line-faint", "exc") + L.text(136, Y + 42, "no", "fg-t fg-t-sm fg-t-dim", "start");
    o += L.rect(64, Y + 56, 128, 40, s.result === "seg" ? "fg-exc fg-hl-exc" : "fg-free", 6) + L.lines(128, Y + 72, ["segmentation", "fault!"], "fg-t fg-t-sm fg-t-b" + (s.result === "seg" ? " fg-t-exc" : " fg-t-dim"), "middle", 15);
    o += L.poly([[302, Y + 26], [302, Y + 54]], s.result === "prot" ? "fg-line fg-line-exc" : "fg-line fg-line-faint", "exc") + L.text(310, Y + 42, "no", "fg-t fg-t-sm fg-t-dim", "start");
    o += L.rect(238, Y + 56, 128, 40, s.result === "prot" ? "fg-exc fg-hl-exc" : "fg-free", 6) + L.lines(302, Y + 72, ["protection", "fault!"], "fg-t fg-t-sm fg-t-b" + (s.result === "prot" ? " fg-t-exc" : " fg-t-dim"), "middle", 15);
    if (s.note) o += L.lines(16, 384, s.note, "fg-t", "start", 22);
    if (s.result === "?") o += L.rect(16, 440, 428, 40, "fg-reg", 8) + L.text(30, 466, "결과는? 정상 접근 · segmentation fault · protection fault", "fg-t fg-t-b", "start");
    return L.svg(W, H, o + (s.calc ? calc(s.calc) : ""), s.aria || "");
  }

  F["prot-main"] = {
    title: "segment 를 함께 쓰면서 어떻게 지키나?",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "code 공유",
        caption: "① 프로세스 A 와 B 가 물리 메모리의 같은 code 를 함께 쓴다. code 를 한 벌만 올리므로 메모리를 아낀다 (p.14).",
        svg: L.svg(W, H, share(true, false) + calc("Code (A & B): 한 벌을 둘이 쓴다")) },
      { id: "2", label: "②", short: "같은 행",
        caption: "② 두 프로세스의 segment 표는 code 행에 같은 base 32KB 를 적는다. 그래서 두 code segment 가 같은 물리 위치로 간다 (p.14).",
        svg: L.svg(W, H, share(true, true) + calc("두 표의 code 행: 4KB · 32KB · RE")) },
      { id: "3", label: "③", short: "보호 비트",
        caption: "③ 공유하려면 하드웨어가 segment 마다 권한 비트(read · write · execute)를 더 가져야 한다. code 는 Read-Execute, heap 과 stack 은 Read-Write 다 (p.13).",
        svg: flow({ access: "segment 마다 권한을 적는다 (p.13)", row: "code", at: "none", note: ["code 는 읽고 실행만 한다(쓰기 금지).", "그래서 여러 프로세스가 안심하고 함께 쓴다."], calc: "protection bit = segment 마다의 권한" }) },
      { id: "4", label: "④", short: "검사 순서",
        caption: "④ 접근마다 하드웨어는 offset < size 를 먼저 보고, base 를 더한(또는 뺀) 뒤, 권한이 맞는지 본다. 앞의 검사에서 걸리면 segmentation fault, 뒤에서 걸리면 protection fault 다 (p.15).",
        svg: flow({ access: "store → heap, offset 100", row: "heap", at: "ok", result: "ok", note: ["100 < 2048 → 통과, base 를 더함", "heap 은 Read-Write → store 허용"], calc: "① 크기 → ② base → ③ 권한" }) },
      { id: "5", label: "⑤", short: "protection fault",
        caption: "⑤ code 에 쓰기(store)를 하면 크기 검사는 통과해도 권한 검사에서 걸린다. code 는 Read-Execute 라 쓰기가 금지이므로 protection fault 다 (p.15).",
        svg: flow({ access: "store → code, offset 100", row: "code", at: "perm", result: "prot", note: ["100 < 2048 → 통과, base 를 더함", "code 는 Read-Execute → 쓰기 금지"], calc: "code 에 store → protection fault" }) }
    ]
  };

  F["prot-core"] = {
    title: "크기 · base · 권한 순서로 검사한다 (p.15)",
    legend: LEGEND.slice(0, 4).concat([["va", "offset"]]),
    scenes: [{ id: "0", caption: "segment 표에 권한(prot)을 더했다. 크기를 넘으면 segmentation fault, 권한이 맞지 않으면 protection fault 다.",
      svg: flow({ access: "store 접근 하나가 지나는 길 (p.15)", row: null, at: "none", note: ["① offset < size ? 아니면 segmentation fault", "② base 를 더하거나 뺀다 (stack 은 빼는 쪽)", "③ 권한(prot)이 이 접근을 허용하나? 아니면 protection fault"] }) }]
  };

  // ── 예측하며 따라 하기: 접근마다 결과를 고른다
  var X = [
    { id: "1", meta: { seg: "heap", op: "store", off: 100 }, access: "store → heap, offset 100", row: "heap", at: "ok", result: "ok", ans: "정상 접근", why: ["100 < 2048 → 통과", "heap 은 Read-Write → 쓰기 허용"] },
    { id: "2", meta: { seg: "code", op: "store", off: 100 }, access: "store → code, offset 100", row: "code", at: "perm", result: "prot", ans: "protection fault", why: ["100 < 2048 → 통과", "code 는 Read-Execute → 쓰기 금지"] },
    { id: "3", meta: { seg: "code", op: "fetch", off: 100 }, access: "명령어 fetch(실행) → code, offset 100", row: "code", at: "ok", result: "ok", ans: "정상 접근", why: ["100 < 2048 → 통과", "code 는 Read-Execute → 실행 허용"] },
    { id: "4", meta: { seg: "heap", op: "load", off: 3000 }, access: "load → heap, offset 3000", row: "heap", at: "bounds", result: "seg", ans: "segmentation fault", why: ["3000 < 2048 → 거짓", "권한을 보기 전에 크기에서 걸린다"] },
    { id: "5", meta: { seg: "code", op: "store", off: 3000 }, access: "store → code, offset 3000", row: "code", at: "bounds", result: "seg", ans: "segmentation fault", why: ["3000 < 2048 → 거짓 → 여기서 끝난다", "쓰기 금지도 위반이지만 크기 검사가 먼저다 (p.15)"] },
    { id: "6", meta: { seg: "stack", op: "fetch", off: 3900 }, access: "명령어 fetch(실행) → stack, offset 3900", row: "stack", at: "perm", result: "prot", ans: "protection fault", why: ["음수 offset 3900 − 4096 = −196, 196 ≤ 2048 → 크기 통과", "stack 은 Read-Write → 실행 권한이 없다"] }
  ];
  var x = { title: "이 접근은 통과할까?", legend: LEGEND, scenes: [] };
  X.forEach(function (t) {
    x.scenes.push({ id: "q" + t.id, caption: t.access + ". 결과는 무엇일까?", svg: flow({ access: t.access, row: t.row, at: "none", result: "?", calc: "결과 = ?" }) });
    x.scenes.push({ id: "a" + t.id, caption: t.ans + ": " + t.why.join(", ") + ".", svg: flow({ access: t.access, row: t.row, at: t.at, result: t.result, note: t.why, calc: t.ans }) });
  });
  F["prot-x"] = x;

  var CH = ["정상 접근", "segmentation fault", "protection fault"];
  P["prot-x"] = {
    fig: "prot-x",
    steps: X.map(function (t) {
      // meta: 검증 스크립트(tools/verify/l14.mjs)가 이 값으로 정답을 다시 계산한다
      return { id: t.id, meta: t.meta, answer: t.ans, choices: CH,
        text: "p.13 의 표(size 모두 2K)에서 <b>" + t.access + "</b> 의 결과는?",
        ok: "맞다. " + t.why.join(". ") + ".",
        no: "아니다. 정답은 " + t.ans + " 다. " + t.why.join(". ") + "." };
    }),
    summary: "크기 → base → 권한 순서로 검사한다. 크기를 넘으면 권한과 상관없이 segmentation fault 이고, 크기 안이지만 권한이 없으면 protection fault 다."
  };
})(typeof window !== "undefined" ? window : globalThis);
