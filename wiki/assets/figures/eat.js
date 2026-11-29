/* 17-3 page fault 는 얼마나 비싼가: EAT (17강 p.24~26).
 * p.24 disk 는 DRAM 보다 약 10,000배 느리다(슬라이드의 말). p.25 의 가정으로는 8 ms ÷ 200 ns = 40,000배다
 * p.25 EAT = (1 − p) × 200 + p × 8,000,000 = 200 + 7,999,800 p (ns). ⚠️ 슬라이드는 799800 이라 적었다(오타)
 * p.26 p = 0.001 → 0.999 × 200 + 8,000 = 8,199.8 ns ≈ 8.2 µs. 200 ns 의 41.0배(슬라이드는 "factor of 40")
 *      10% 이내(EAT < 220) → 20 > 7,999,800 p → p < 0.0000025 (정확히는 20 ÷ 7,999,800 = 0.0000025000625)
 *      → 399,990번에 한 번(슬라이드는 반올림해 400,000번) */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  var MEM = 200, FAULT = 8000000, COEF = FAULT - MEM;
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }
  function title(s) { return L.text(16, 30, s, "fg-t fg-t-b", "start"); }
  var LEGEND = [["pa", "메모리에 있다 (hit)"], ["disk", "page fault (disk)"], ["hl", "지금 계산하는 값"]];

  // 확률 가지 그림. hl: "hit" | "fault"
  function tree(hl) {
    var o = L.rect(20, 120, 120, 60, "fg-reg", 6) + L.lines(80, 145, ["메모리 접근", "한 번"], "fg-t fg-t-sm fg-t-b", "middle", 18);
    o += L.poly([[140, 140], [198, 96]], "fg-line fg-line-pa", "pa") + L.poly([[140, 160], [198, 204]], "fg-line fg-line-disk", "disk");
    o += L.text(150, 104, "1 − p", "fg-t fg-t-sm fg-t-b fg-t-pa", "start") + L.text(156, 206, "p", "fg-t fg-t-sm fg-t-b fg-t-disk", "start");
    o += L.rect(200, 70, 240, 52, "fg-pa", 6) + L.text(320, 92, "page 가 메모리에 있다", "fg-t fg-t-sm", "middle") + L.text(320, 112, "200 ns", "fg-t fg-t-mono fg-t-b", "middle");
    o += L.rect(200, 178, 240, 52, "fg-disk", 6) + L.text(320, 200, "page fault (disk 에서 가져온다)", "fg-t fg-t-sm", "middle") + L.text(320, 220, "8 ms = 8,000,000 ns", "fg-t fg-t-mono fg-t-b", "middle");
    if (hl === "hit") o += L.rect(196, 66, 248, 60, "fg-hl", 8);
    if (hl === "fault") o += L.rect(196, 174, 248, 60, "fg-hl", 8);
    return o;
  }
  function lines(y, arr, cls) { return L.lines(20, y, arr, cls || "fg-t", "start", 26); }

  function scene1() {
    var o = title("disk 는 DRAM 보다 아주 느리다 (p.24~25)");
    o += L.rect(20, 70, 6, 34, "fg-pa", 1) + L.text(36, 93, "메모리 접근 200 ns", "fg-t fg-t-sm", "start");
    o += L.rect(20, 120, 420, 34, "fg-disk", 2) + L.text(230, 142, "page fault 8 ms = 8,000,000 ns", "fg-t fg-t-sm fg-t-b", "middle");
    o += L.text(440, 172, "(실제 비율로 그리면 왼쪽 막대는 0.01 px 이다)", "fg-t fg-t-sm fg-t-dim", "end");
    o += lines(220, [
      "• 8,000,000 ÷ 200 = 40,000배다",
      "• 200 ns 를 1초로 늘리면 page fault 는 11시간이다",
      "• p.24 는 \"about 10,000x slower\" 라고 적었다.",
      "  p.25 의 가정(200 ns, 8 ms)으로 계산하면 40,000배다",
      "• 그래서 내보낼 page 를 잘 골라 page fault 를",
      "  줄이는 것이 중요하다. 정책은 복잡해서 하드웨어가",
      "  아니라 OS 가 맡는다 (p.24)"
    ]);
    return o;
  }
  function formula(stage) {
    var o = title("EAT: 평균 메모리 접근 시간 (p.25)") + tree(stage === 1 ? "fault" : null);
    var t = ["EAT = (1 − p) × 메모리 접근 + p × page fault 시간"];
    if (stage >= 1) t.push("    = (1 − p) × 200 + p × 8,000,000");
    if (stage >= 2) t.push("    = 200 − 200p + 8,000,000p", "    = 200 + 7,999,800 × p   (ns)");
    o += lines(272, t, "fg-t fg-t-mono");
    o += lines(272 + t.length * 26 + 14, stage >= 2 ? ["• ⚠️ p.25 는 \"200 + 799800 x p\" 라고 적었다. 9 가 하나", "  빠진 오타다. 8,000,000 − 200 = 7,999,800 이다", "• p 는 page fault 비율이다. 0 이면 fault 가 없고,", "  1 이면 모든 참조가 fault 다"] : ["• p: page fault 비율 (0 ≤ p ≤ 1)", "• 메모리 접근 200 ns, page fault 8 ms 로 가정한다"], "fg-t fg-t-sm");
    return o;
  }
  function slow() {
    var o = title("1,000번에 한 번만 fault 가 나도 (p.26)") + tree("fault");
    o += lines(272, ["EAT = 0.999 × 200 + 0.001 × 8,000,000", "    = 199.8 + 8,000", "    = 8,199.8 ns  ≈ 8.2 µs"], "fg-t fg-t-mono");
    o += lines(370, ["• 8,199.8 ÷ 200 = 41.0. 41배 느려진다", "• 슬라이드는 \"a factor of 40\" 이라고 적었다", "  (8,000 ÷ 200 = 40 으로 어림한 값이다)"], "fg-t fg-t-sm");
    return o;
  }
  function bound(stage) {
    var o = title("10% 까지만 느려지려면? (p.26)");
    var t = ["EAT < 200 × 1.1 = 220"];
    if (stage >= 1) t.push("220 > 200 + 7,999,800 × p", " 20 > 7,999,800 × p", "  p < 20 ÷ 7,999,800 ≈ 0.0000025");
    if (stage >= 2) t.push("1 ÷ p = 7,999,800 ÷ 20 = 399,990");
    o += lines(80, t, "fg-t fg-t-mono");
    o += L.poly([[20, 262], [440, 262]], "fg-line fg-line-faint");
    o += lines(300, stage >= 2 ? [
      "• 약 400,000번의 메모리 접근에 page fault 가",
      "  한 번보다 적어야 한다 (슬라이드는 400,000 으로 반올림)",
      "• page fault 는 거의 없어야 한다. 그래서",
      "  locality 와 좋은 교체 정책이 필요하다 (17-4~17-7)"
    ] : ["• 메모리만 쓸 때의 200 ns 보다 10% 더 느린 것까지", "  허용한다는 뜻이다"], "fg-t fg-t-sm");
    return o;
  }

  F["eat-main"] = {
    title: "page fault 비율 p 가 평균 접근 시간을 정한다",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "40,000배", caption: "① 메모리 접근은 200 ns, page fault 는 8 ms 다. 40,000배 차이라서 page fault 가 아주 드물어야 한다 (p.24~25).", svg: L.svg(W, H, scene1() + calc("8 ms ÷ 200 ns = 40,000")) },
      { id: "2", label: "②", short: "EAT 식", caption: "② 접근 한 번이 확률 1 − p 로 200 ns, 확률 p 로 8 ms 걸린다. 두 가지의 평균이 EAT 다 (p.25).", svg: L.svg(W, H, formula(1) + calc("EAT = (1 − p) × 200 + p × 8,000,000")) },
      { id: "3", label: "③", short: "전개", caption: "③ 전개하면 EAT = 200 + 7,999,800p (ns)다. ⚠️ p.25 의 799800 은 9 가 하나 빠진 오타다.", svg: L.svg(W, H, formula(2) + calc("EAT = 200 + 7,999,800 p")) },
      { id: "4", label: "④", short: "p = 0.001", caption: "④ 1,000번에 한 번 fault 가 나면 EAT 는 8,199.8 ns ≈ 8.2 µs 다. 200 ns 의 41배다. 슬라이드는 40배라고 어림했다 (p.26).", svg: L.svg(W, H, slow() + calc("8,199.8 ns ≈ 8.2 µs (41배)")) },
      { id: "5", label: "⑤", short: "10% 조건", caption: "⑤ 10% 까지만 느려지려면 EAT < 220 이어야 한다. 그러면 p < 20 ÷ 7,999,800 ≈ 0.0000025 다 (p.26).", svg: L.svg(W, H, bound(1) + calc("p < 0.0000025")) },
      { id: "6", label: "⑥", short: "40만 번에 한 번", caption: "⑥ 1 ÷ p 는 399,990 이다. 약 400,000번의 접근에 fault 가 한 번보다 적어야 한다. 그래서 교체 정책이 중요하다 (p.26).", svg: L.svg(W, H, bound(2) + calc("≈ 400,000번에 한 번")) }
    ]
  };
  F["eat-core"] = {
    title: "EAT 는 두 가지의 가중 평균이다",
    legend: LEGEND.slice(0, 2),
    scenes: [{ id: "0", caption: "EAT = (1 − p) × 200 + p × 8,000,000 = 200 + 7,999,800p (ns). p 는 page fault 비율이다 (p.25).", svg: L.svg(W, H, formula(2) + calc("EAT = 200 + 7,999,800 p")) }]
  };

  // ── 예측
  var X = [
    { id: "1", q: title("EAT 식을 전개한다 (p.25)") + tree() + lines(272, ["EAT = (1 − p) × 200 + p × 8,000,000", "    = 200 − 200p + 8,000,000p", "    = 200 + □ × p"], "fg-t fg-t-mono") + calc("□ = ?"), qc: "EAT = 200 + □ × p 로 정리하면 □ 는 얼마일까?",
      a: formula(2) + calc("8,000,000 − 200"), ac: "8,000,000 − 200 = 7,999,800 이다. p.25 의 799800 은 9 가 하나 빠진 오타다." },
    { id: "2", q: title("1,000번에 한 번 fault (p.26)") + tree("fault") + lines(272, ["p = 0.001", "EAT = 0.999 × 200 + 0.001 × 8,000,000", "    = ?"], "fg-t fg-t-mono") + calc("EAT (ns) = ?"), qc: "p = 0.001 이면 EAT 는 몇 ns 일까?",
      a: title("1,000번에 한 번 fault (p.26)") + tree("fault") + lines(272, ["EAT = 0.999 × 200 + 0.001 × 8,000,000", "    = 199.8 + 8,000", "    = 8,199.8 ns  ≈ 8.2 µs"], "fg-t fg-t-mono") + calc("8,199.8 ns"), ac: "199.8 + 8,000 = 8,199.8 ns 다. 약 8.2 µs 다." },
    { id: "3", q: title("몇 배 느려졌나") + tree() + lines(272, ["fault 가 없으면 200 ns", "p = 0.001 이면 8,199.8 ns", "8,199.8 ÷ 200 = ?"], "fg-t fg-t-mono") + calc("배수 = ?"), qc: "fault 가 없을 때(200 ns)보다 몇 배 느려졌을까? (정수로 반올림)",
      a: slow() + calc("41배 (슬라이드: 40배)"), ac: "8,199.8 ÷ 200 = 40.999, 약 41배다. 슬라이드의 \"factor of 40\" 은 8,000 ÷ 200 으로 어림한 값이다." },
    { id: "4", q: title("10% 까지만 느려지려면? (p.26)") + lines(80, ["fault 가 없을 때 200 ns", "10% 더 느린 것까지 허용한다", "EAT < ?"], "fg-t fg-t-mono") + calc("EAT 의 상한 = ?"), qc: "성능 저하를 10% 미만으로 하려면 EAT 는 몇 ns 보다 작아야 할까?",
      a: bound(0) + calc("200 × 1.1"), ac: "200 × 1.1 = 220 ns 다." },
    { id: "5", q: bound(0) + lines(140, ["220 > 200 + 7,999,800 × p", " 20 > 7,999,800 × p", "  p < ?"], "fg-t fg-t-mono") + calc("p 의 상한 = ?"), qc: "p 는 얼마보다 작아야 할까? (소수로)",
      a: bound(1) + calc("20 ÷ 7,999,800"), ac: "20 ÷ 7,999,800 = 0.0000025000… 이다. 슬라이드는 0.0000025 로 적었다." },
    { id: "6", q: bound(1) + calc("몇 번에 한 번?"), qc: "그렇다면 메모리 접근 몇 번에 page fault 가 한 번꼴이어야 할까? (1 ÷ p)",
      a: bound(2) + calc("≈ 400,000번에 한 번"), ac: "7,999,800 ÷ 20 = 399,990 이다. 슬라이드는 반올림해 400,000번이라고 적었다." }
  ];
  var x = { title: "EAT 를 직접 계산한다", legend: LEGEND, scenes: [] };
  X.forEach(function (t) { x.scenes.push({ id: "q" + t.id, caption: t.qc, svg: L.svg(W, H, t.q) }); x.scenes.push({ id: "a" + t.id, caption: t.ac, svg: L.svg(W, H, t.a) }); });
  F["eat-x"] = x;
  var p001 = 0.001, eat001 = (1 - p001) * MEM + p001 * FAULT, pmax = (MEM * 0.1) / COEF;
  P["eat-x"] = {
    fig: "eat-x",
    placeholder: "숫자",
    formatHint: "숫자만 적는다. 소수는 0.5 처럼 적고, 지수 표기(1e-6)는 쓰지 않는다.",
    steps: [
      { id: "1", answer: COEF, meta: { mem: MEM, fault: FAULT }, text: "EAT = 200 + □ × p 로 정리하면 □ 는?",
        ok: "맞다. 8,000,000 − 200 = 7,999,800 이다.", no: "아니다. 정답은 7,999,800 이다. p 가 붙은 항은 −200p 와 8,000,000p 다.",
        hints: [[799800, "슬라이드 p.25 의 숫자다. 9 가 하나 빠진 오타다."], [8000000, "−200p 항을 빠뜨렸다."]] },
      { id: "2", answer: eat001, tol: 0.001, meta: { p: p001 }, text: "p = 0.001 이면 EAT 는 몇 ns 인가?",
        ok: "맞다. 199.8 + 8,000 = 8,199.8 ns(약 8.2 µs)다.", no: "아니다. 정답은 8,199.8 ns 다. 0.999 × 200 + 0.001 × 8,000,000 이다.",
        hints: [[8000, "fault 가 아닌 999번의 200 ns 도 더한다."], [8200.2, "0.999 × 200 = 199.8 이다."]] },
      { id: "3", answer: Math.round(eat001 / MEM), meta: { ratio: eat001 / MEM }, text: "그 EAT 는 200 ns 의 몇 배인가? (정수로 반올림)",
        ok: "맞다. 40.999 ≈ 41배다. 슬라이드는 40배라고 어림했다.", no: "아니다. 정답은 41 이다. 8,199.8 ÷ 200 = 40.999 다.",
        hints: [[40, "슬라이드의 \"factor of 40\" 이다. 8,199.8 ÷ 200 을 실제로 나누면 41 에 가깝다."]] },
      { id: "4", answer: MEM + MEM / 10, text: "성능 저하를 10% 미만으로 하려면 EAT 는 몇 ns 보다 작아야 하나?",
        ok: "맞다. 200 × 1.1 = 220 이다.", no: "아니다. 정답은 220 이다. 200 ns 의 110% 다." },
      { id: "5", answer: pmax, tol: 0.001, alt: [0.0000025], meta: { exact: pmax }, text: "그러면 p 는 얼마보다 작아야 하나? (소수로)",
        ok: "맞다. 20 ÷ 7,999,800 ≈ 0.0000025 다.", no: "아니다. 정답은 약 0.0000025 다. 220 > 200 + 7,999,800p 를 p 에 대해 푼다.",
        hints: [[0.000025, "자릿수를 하나 틀렸다. 20 ÷ 8,000,000 = 0.0000025 다."]] },
      { id: "6", answer: 400000, alt: [Math.round(1 / pmax)], meta: { exact: 1 / pmax }, text: "메모리 접근 몇 번에 page fault 가 한 번꼴인가? (1 ÷ p, 슬라이드처럼 반올림해도 된다)",
        ok: "맞다. 정확히는 7,999,800 ÷ 20 = 399,990 이고, 슬라이드는 400,000 으로 적었다.", no: "아니다. 정답은 약 400,000번이다. 1 ÷ 0.0000025 다." }
    ],
    summary: "EAT = (1 − p) × 200 + p × 8,000,000 = 200 + 7,999,800p (ns). p = 0.001 이면 8.2 µs 로 41배 느려지고, 10% 이내로 두려면 p < 0.0000025, 곧 약 400,000번에 한 번보다 드물어야 한다."
  };
})(typeof window !== "undefined" ? window : globalThis);
