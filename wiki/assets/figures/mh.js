/* 13-1 메모리는 왜 계층으로 나뉘나 (13강 p.2~10).
 * 메모리 종류 표는 p.6, 계층의 층 이름은 p.7, 캐시 단위와 지연은 p.10, 예제 코드는 p.9 와 같다. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  var LEGEND = [["pa", "메모리 계층"], ["va", "참조하는 데이터 · 명령"], ["hl", "지금 보는 것"]];
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }

  // ── p.6 메모리 종류 표. 열 = 메모리, 행 = 성질. hide: 가릴 행 이름 목록
  var KINDS = ["SRAM", "DRAM", "Optane", "Flash"];
  var ROWS = [
    ["접근 시간", ["10 ns", "100 ns", "300 ns", "10 µs"]],
    ["refresh 필요", ["아니오", "예", "아니오", "아니오"]],
    ["전원 꺼져도 유지", ["아니오", "아니오", "예", "예"]],
    ["값 ($/GB)", ["860", "8.6", "4.0", "0.25"]],
    ["쓰임", ["캐시", "주 메모리", "주 메모리", "저장 장치"]]];  // DRAM 은 frame buffer, Optane 은 disk buffer 에도 쓴다(p.6)
  function kinds(hide, hlRow) {
    var o = L.text(W / 2, 28, "메모리의 종류 (p.6)", "fg-t fg-t-b", "middle");
    var x0 = 132, cw = 80, y0 = 56, rh = 50;
    KINDS.forEach(function (k, j) { o += L.rect(x0 + j * cw, y0, cw - 4, 34, "fg-pa", 6) + L.text(x0 + j * cw + (cw - 4) / 2, y0 + 23, k, "fg-t fg-t-b fg-t-pa", "middle"); });
    ROWS.forEach(function (r, i) {
      var y = y0 + 44 + i * rh, hidden = (hide || []).indexOf(r[0]) >= 0;
      if (hlRow === r[0]) o += L.rect(10, y - 4, 440, rh - 6, "fg-hlfill", 6);
      o += L.text(16, y + 24, r[0], "fg-t fg-t-b", "start");
      r[1].forEach(function (v, j) { o += L.text(x0 + j * cw + (cw - 4) / 2, y + 24, hidden ? "?" : v, "fg-t" + (hidden ? " fg-t-b" : ""), "middle"); });
    });
    // 가린 행이 있으면 그 답을 말해 버리는 설명 줄도 숨긴다
    var note = (hide || []).length ? ["빠를수록 비싸서, 빠른 메모리를 크게 만들 수 없다."] : ["SRAM · DRAM 은 전원이 꺼지면 값을 잃는다(volatile).", "빠를수록 비싸서, 빠른 메모리를 크게 만들 수 없다."];
    o += L.lines(16, y0 + 44 + ROWS.length * rh + 22, note, "fg-t fg-t-dim", "start", 22);
    return o;
  }

  // ── p.7 메모리 계층 피라미드. hl: 강조할 층 번호 목록
  var LV = [["L0", "registers"], ["L1", "L1 cache (SRAM)"], ["L2", "L2 cache (SRAM)"], ["L3", "main memory (DRAM)"], ["L4", "far memory (Optane)"], ["L5", "SSD · HDD"]];
  function pyramid(hl) {
    var o = "", top = 48, rowH = 62, cx = 282;
    LV.forEach(function (lv, i) {
      var w = 110 + i * 46, y = top + i * rowH, on = (hl || []).indexOf(i) >= 0;
      o += L.rect(cx - w / 2, y, w, rowH - 8, on ? "fg-pa fg-hlfill" : "fg-pa", 6);
      o += L.text(cx, y + 22, lv[0], "fg-t fg-t-b fg-t-pa", "middle") + L.text(cx, y + 42, lv[1], "fg-t", "middle");
    });
    o += L.poly([[22, 420], [22, 56]], "fg-line", "ink");
    o += L.lines(32, 78, ["작고", "빠르고", "비싸다"], "fg-t fg-t-dim", "start", 20);
    o += L.lines(32, 370, ["크고", "느리고", "싸다"], "fg-t fg-t-dim", "start", 20);
    return o;
  }

  // ── p.10 cache 마다 무엇을, 어디에 담고, 지연이 얼마인가 (앞의 다섯 줄)
  var CACHE = [["registers", "CPU core", "4~8 B word", "0", "컴파일러 · HW"], ["L1 cache", "on-chip L1", "64 B block", "1", "HW"],
    ["L2 cache", "on/off-chip L2", "64 B block", "10", "HW"], ["virtual memory", "main memory", "4 KB page", "100", "HW + OS"],
    ["disk cache", "disk controller", "disk sector", "100,000", "disk firmware"]];
  function caching() {
    var o = L.text(W / 2, 28, "cache 마다 담는 것과 지연 (p.10)", "fg-t fg-t-b", "middle");
    o += L.text(164, 62, "담는 것", "fg-t fg-t-dim", "start") + L.text(276, 62, "지연(cycle)", "fg-t fg-t-dim", "start") + L.text(362, 62, "관리", "fg-t fg-t-dim", "start");
    CACHE.forEach(function (c, i) {
      var y = 76 + i * 64;
      o += L.rect(16, y, 136, 48, "fg-pa", 6) + L.text(84, y + 21, c[0], "fg-t fg-t-b fg-t-pa", "middle") + L.text(84, y + 39, c[1], "fg-t fg-t-sm fg-t-dim", "middle");
      o += L.text(164, y + 29, c[2], "fg-t fg-t-mono", "start") + L.text(276, y + 29, c[3], "fg-t fg-t-mono", "start") + L.text(362, y + 29, c[4], "fg-t", "start");
    });
    o += L.lines(16, 418, ["둘째 줄은 담는 곳이다. 아래로 갈수록 담는 단위가 크고 지연이 길다.", "각 층은 바로 아래 층의 일부를 담아 두는 cache 다 (p.7)."], "fg-t fg-t-dim", "start", 22);
    return o;
  }

  // ── p.9 의 루프가 만드는 참조 흐름 (시간 →). lane: 물어보는 줄("a" | "sum" | "seq" | "loop"), verdict: 맨 아래 판정 칸.
  //    문제 장면(verdict "?")에서는 물어보는 칸만 강조하고, 관계를 설명하는 화살표와 글은 판정 뒤에만 보인다.
  var SLOT = 56, X0 = 104, NB = "\u00a0";
  var PICK = { a: [0, 1, 2, 3, 4, 5], sum: [0, 1, 2, 3, 4, 5], seq: [0, 1, 2], loop: [0, 3] };
  function stream(lane, verdict) {
    var o = L.lines(24, 30, ["sum = 0;", "for (i = 0; i < n; i++)", NB + NB + NB + NB + "sum += a[i];"], "fg-t fg-t-mono", "start", 20);
    o += L.text(X0, 100, "시간 →", "fg-t fg-t-dim", "start");
    function row(y, name, labels, me) {
      var on = me ? PICK[lane] : [], r = '<g class="' + (me ? "" : "fg-off") + '">' + L.text(16, y + 24, name, "fg-t fg-t-b", "start");
      labels.forEach(function (t, i) { r += L.rect(X0 + i * SLOT, y, SLOT - 6, 36, on.indexOf(i) >= 0 ? "fg-va fg-hlfill" : "fg-va", 4) + L.text(X0 + i * SLOT + (SLOT - 6) / 2, y + 23, t, "fg-t fg-t-mono", "middle"); });
      return r + "</g>";
    }
    o += L.text(16, 126, "데이터 참조", "fg-t fg-t-dim", "start");
    o += row(136, "a[i]", ["a[0]", "a[1]", "a[2]", "a[3]", "a[4]", "a[5]"], lane === "a");
    o += row(210, "sum", ["sum", "sum", "sum", "sum", "sum", "sum"], lane === "sum");
    o += L.text(16, 294, "명령어 참조", "fg-t fg-t-dim", "start");
    o += row(304, "루프", ["명령1", "명령2", "명령3", "명령1", "명령2", "명령3"], lane === "seq" || lane === "loop");
    if (verdict && verdict !== "?") {
      var mid = function (i) { return X0 + i * SLOT + 25; }, i;
      if (lane === "a") { for (i = 0; i < 5; i++) o += L.poly([[mid(i), 180], [mid(i + 1), 180]], "fg-line fg-line-va", "va"); o += L.text(X0, 200, "옆 칸을 차례로 (stride-1)", "fg-t fg-t-va", "start"); }
      if (lane === "sum") o += L.text(X0, 266, "같은 sum 칸을 반복마다 다시 쓴다", "fg-t fg-t-va", "start");
      if (lane === "seq") { for (i = 0; i < 2; i++) o += L.poly([[mid(i), 348], [mid(i + 1), 348]], "fg-line fg-line-va", "va"); o += L.text(X0, 372, "다음 명령 = 다음 주소", "fg-t fg-t-va", "start"); }
      if (lane === "loop") o += L.poly([[mid(0), 344], [mid(0), 356], [mid(3), 356], [mid(3), 346]], "fg-line fg-line-va", "va") + L.text(mid(3) + 14, 372, "같은 명령을 다시", "fg-t fg-t-va", "start");
    }
    // 판정 칸
    o += L.rect(16, 388, 428, 82, "fg-reg", 10);
    if (verdict === "?") o += L.text(32, 420, "이 참조는 어떤 locality 일까?", "fg-t fg-t-b", "start") + L.text(32, 452, "?", "fg-t fg-t-b fg-t-big", "start");
    else if (verdict) o += L.text(32, 420, verdict[0], "fg-t fg-t-b", "start") + L.text(32, 448, verdict[1], "fg-t", "start");
    return o;
  }
  var SPATIAL = ["spatial locality (공간 지역성)", "가까운 주소를 곧이어 참조한다"];
  var TEMPORAL = ["temporal locality (시간 지역성)", "최근에 참조한 것을 곧 다시 참조한다"];

  F["mh-main"] = {
    title: "메모리는 왜 층으로 나뉘고, 왜 그것이 통하나?",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "종류",
        caption: "① 메모리는 종류마다 속도와 값이 크게 다르다. SRAM 은 빠르지만 비싸고, Flash 는 싸지만 느리다 (p.4~6).",
        svg: L.svg(W, H, kinds([], "접근 시간") + calc("빠른 것은 비싸고, 싼 것은 느리다")) },
      { id: "2", label: "②", short: "계층",
        caption: "② 그래서 작고 빠른 메모리를 위에, 크고 느린 메모리를 아래에 쌓는다. 이것이 메모리 계층이다 (p.7).",
        svg: L.svg(W, H, pyramid([0, 1, 2]) + calc("위: 작고 빠르다 · 아래: 크고 싸다")) },
      { id: "3", label: "③", short: "캐시",
        caption: "③ 각 층은 바로 아래 층의 일부를 담아 두는 cache 다 (p.7). p.10 은 cache 마다 담는 것, 담는 곳, 지연을 정리했다. 아래로 갈수록 단위가 크고 지연이 길다.",
        svg: L.svg(W, H, caching() + calc("위 층 = 아래 층의 cache")) },
      { id: "4", label: "④", short: "spatial",
        caption: "④ a[0], a[1], a[2] … 를 차례로 읽는다. 가까운 주소를 곧이어 참조하므로 spatial locality 다 (p.9).",
        svg: L.svg(W, H, stream("a", SPATIAL) + calc("옆 칸을 곧이어 → spatial")) },
      { id: "5", label: "⑤", short: "temporal",
        caption: "⑤ 반복마다 같은 sum 을 다시 읽는다. 최근 참조한 것을 곧 다시 참조하므로 temporal locality 다 (p.9).",
        svg: L.svg(W, H, stream("sum", TEMPORAL) + calc("같은 것을 곧 다시 → temporal")) }
    ]
  };

  F["mh-core"] = {
    title: "메모리 계층 (p.7)",
    legend: LEGEND.slice(0, 1),
    scenes: [{ id: "0", caption: "프로그램이 locality 를 보이기 때문에, 작고 빠른 층에 자주 쓰는 것만 두어도 대부분의 접근이 빠르게 끝난다.", svg: L.svg(W, 440, pyramid([])) }]
  };

  // ── 예측하며 따라 하기 전용 그림. 문제 장면(q)은 판정 칸을 비우고, 판정 뒤 장면(a)에서 답을 보인다.
  F["mh-x"] = {
    title: "어떤 locality 이고, 어떤 메모리인가?",
    legend: LEGEND,
    scenes: [
      { id: "q1", caption: "배열 원소 a[0], a[1], a[2] … 를 차례로 참조한다. 어떤 locality 일까?", svg: L.svg(W, H, stream("a", "?") + calc("a[i] 의 참조는?")) },
      { id: "a1", caption: "옆 칸을 차례로 참조하므로 spatial locality 다 (p.9: stride-1 reference pattern).", svg: L.svg(W, H, stream("a", SPATIAL) + calc("가까운 주소 → spatial")) },
      { id: "q2", caption: "변수 sum 을 반복할 때마다 참조한다. 어떤 locality 일까?", svg: L.svg(W, H, stream("sum", "?") + calc("sum 의 참조는?")) },
      { id: "a2", caption: "같은 sum 을 곧 다시 참조하므로 temporal locality 다 (p.9).", svg: L.svg(W, H, stream("sum", TEMPORAL) + calc("같은 것을 다시 → temporal")) },
      { id: "q3", caption: "한 번의 반복 안에서 명령1 → 명령2 → 명령3 을 차례로 가져온다. 어떤 locality 일까?", svg: L.svg(W, H, stream("seq", "?") + calc("명령어를 차례로 가져오면?")) },
      { id: "a3", caption: "명령어도 메모리에 이어져 있어서, 차례로 가져오면 가까운 주소를 곧이어 참조한다. spatial locality 다 (p.9).", svg: L.svg(W, H, stream("seq", SPATIAL) + calc("다음 명령 = 다음 주소 → spatial")) },
      { id: "q4", caption: "루프를 돌 때마다 같은 명령1 · 명령2 · 명령3 을 다시 가져온다. 어떤 locality 일까?", svg: L.svg(W, H, stream("loop", "?") + calc("루프를 반복하면?")) },
      { id: "a4", caption: "같은 명령어를 곧 다시 가져오므로 temporal locality 다 (p.9: cycle through loop repeatedly).", svg: L.svg(W, H, stream("loop", TEMPORAL) + calc("같은 명령을 다시 → temporal")) },
      { id: "q5", caption: "값을 유지하려면 주기적으로 refresh 해야 하는 메모리는 무엇일까?", svg: L.svg(W, H, kinds(["refresh 필요", "전원 꺼져도 유지"], "refresh 필요") + calc("refresh 가 필요한 것은?")) },
      { id: "a5", caption: "DRAM 은 커패시터에 값을 담아서 10~100 ms 마다 refresh 해야 한다. SRAM 은 전원만 있으면 값을 유지한다 (p.4).", svg: L.svg(W, H, kinds(["전원 꺼져도 유지"], "refresh 필요") + calc("DRAM 만 refresh 가 필요하다")) },
      { id: "q6", caption: "전원이 꺼져도 값을 유지하는(nonvolatile) 메모리는 무엇일까?", svg: L.svg(W, H, kinds(["전원 꺼져도 유지"], "전원 꺼져도 유지") + calc("전원이 꺼져도 남는 것은?")) },
      { id: "a6", caption: "SRAM 과 DRAM 은 volatile 이고, Optane 과 NAND Flash 는 nonvolatile 이다 (p.5~6).", svg: L.svg(W, H, kinds([], "전원 꺼져도 유지") + calc("Optane · Flash 는 nonvolatile")) }
    ]
  };

  P["mh-x"] = {
    fig: "mh-x",
    steps: [
      { id: "1", answer: "spatial", choices: ["spatial", "temporal"],
        text: "배열 원소 a[0], a[1], a[2] … 를 차례로 참조한다 (stride-1).",
        ok: "맞다. 가까운 주소를 곧이어 참조하므로 spatial locality 다 (p.9).",
        no: "아니다. 정답은 spatial 이다. 같은 칸이 아니라 옆 칸을 차례로 참조한다." },
      { id: "2", answer: "temporal", choices: ["spatial", "temporal"],
        text: "변수 sum 을 반복할 때마다 참조한다.",
        ok: "맞다. 같은 sum 을 곧 다시 참조하므로 temporal locality 다 (p.9).",
        no: "아니다. 정답은 temporal 이다. 같은 것을 반복해서 참조한다." },
      { id: "3", answer: "spatial", choices: ["spatial", "temporal"],
        text: "한 번의 반복 안에서 명령어를 순서대로 하나씩 가져온다.",
        ok: "맞다. 명령어도 메모리에 이어져 있어서, 순서대로 가져오면 spatial locality 다 (p.9).",
        no: "아니다. 정답은 spatial 이다. 바로 다음 주소의 명령어를 가져온다." },
      { id: "4", answer: "temporal", choices: ["spatial", "temporal"],
        text: "같은 루프를 여러 번 돌며 같은 명령어를 다시 가져온다.",
        ok: "맞다. 루프의 명령어를 반복해서 다시 가져오므로 temporal locality 다 (p.9).",
        no: "아니다. 정답은 temporal 이다. 같은 명령어를 다시 실행한다." },
      { id: "5", answer: "DRAM", choices: ["SRAM", "DRAM"],
        text: "값을 유지하려면 10~100 ms 마다 refresh 해야 하는 메모리는?",
        ok: "맞다. DRAM 은 커패시터에 값을 저장해서 주기적으로 refresh 해야 한다 (p.4).",
        no: "아니다. 정답은 DRAM 이다. SRAM 은 전원만 있으면 값을 계속 유지한다 (p.4)." },
      { id: "6", answer: "NAND Flash", choices: ["SRAM", "DRAM", "NAND Flash"],
        text: "전원이 꺼져도 값을 유지하는(nonvolatile) 메모리는?",
        ok: "맞다. SRAM 과 DRAM 은 volatile 이고, NAND Flash 는 nonvolatile 이다 (p.5).",
        no: "아니다. 정답은 NAND Flash 다. SRAM 과 DRAM 은 전원이 꺼지면 값을 잃는다 (p.5)." }
    ],
    summary: "가까운 주소를 곧이어 쓰면 spatial, 같은 것을 곧 다시 쓰면 temporal 이다. 루프의 명령어는 둘 다 보인다. DRAM 은 refresh 가 필요하고, SRAM · DRAM 은 전원이 꺼지면 값을 잃는다."
  };
})(typeof window !== "undefined" ? window : globalThis);
