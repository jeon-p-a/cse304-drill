/* 14-7 어느 빈칸을 줄까: best · worst · first · next fit (14강 p.37~39).
 * p.39: head → 10 → 30 → 20 → NULL 에 15 를 요청. best → 10 → 30 → 5, worst → 10 → 15 → 20.
 * first fit 은 처음 맞는 30 을 쓰므로 10 → 15 → 20 (OSTEP 17장). next fit 은 cursor 위치에서 찾기 시작한다(p.38). */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  var LEGEND = [["free", "빈칸"], ["hw", "살펴본 칸"], ["hl", "고른 칸"], ["va", "남은 조각"]];
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }

  // 리스트 한 줄. sizes: 칸 크기들, mark: { i: "seen" | "pick" | "rest" | "cursor" }
  function row(y, label, sizes, mark) {
    var o = L.text(16, y + 28, label, "fg-t fg-t-b", "start");
    o += L.rect(80, y + 10, 46, 28, "fg-reg", 6) + L.text(103, y + 29, "head", "fg-t fg-t-mono", "middle");
    var x = 140;
    sizes.forEach(function (s, i) {
      var m = (mark || {})[i];
      var cls = m === "pick" ? "fg-reg fg-hlfill" : m === "rest" ? "fg-va fg-hlfill" : m === "seen" ? "fg-hw" : "fg-free";
      o += L.poly([[x - 12, y + 24], [x - 2, y + 24]], "fg-line", "ink");
      o += L.rect(x, y, 60, 48, cls, 6) + L.text(x + 30, y + 30, String(s), "fg-t fg-t-b fg-t-mono", "middle");
      if (m === "cursor" || (mark || {}).cursor === i) o += L.text(x + 30, y - 8, "cursor ▾", "fg-t fg-t-sm fg-t-va", "middle");
      x += 74;
    });
    o += L.poly([[x - 12, y + 24], [x - 2, y + 24]], "fg-line", "ink") + L.text(x + 1, y + 29, "NULL", "fg-t fg-t-sm fg-t-mono fg-t-dim", "start");
    return o;
  }
  // 한 장면: 요청, 전략, 고르기 전 리스트(살펴본 칸 표시), 고른 뒤 리스트, 설명
  function scene(s) {
    var o = L.text(16, 30, s.title, "fg-t fg-t-b", "start");
    o += L.rect(330, 12, 114, 30, "fg-va", 6) + L.text(387, 32, "요청 " + s.req, "fg-t fg-t-b", "middle");
    o += row(70, "전", s.before, s.seen);
    if (s.after) o += L.poly([[230, 132], [230, 168]], "fg-line fg-line-va", "va") + L.text(240, 154, s.how || "", "fg-t fg-t-sm", "start") + row(180, "후", s.after, s.rest);
    else if (s.ask) o += L.rect(16, 180, 428, 48, "fg-reg", 8) + L.text(30, 210, s.ask, "fg-t fg-t-b", "start");
    if (s.notes) o += L.lines(16, 280, s.notes, "fg-t", "start", 22);
    return L.svg(W, H, o + (s.calc ? calc(s.calc) : ""), s.aria || "");
  }
  var B = [10, 30, 20];

  F["fit-main"] = {
    title: "요청 15 를 어느 빈칸에서 떼어 줄까?",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "문제",
        caption: "① free list 가 10 → 30 → 20 이고 15바이트 요청이 왔다. 15 이상인 칸은 30 과 20 둘이다. 어느 칸을 쪼갤지가 정책이다 (p.39).",
        svg: scene({ title: "p.39 의 예", req: 15, before: B, seen: { 1: "seen", 2: "seen" }, ask: "15 를 채울 수 있는 칸: 30, 20 → 어느 칸을?", notes: ["• 10 은 15 보다 작아서 쓸 수 없다", "• 고른 칸을 쪼개 15 를 주고, 나머지를 리스트에 남긴다", "  (14-6 의 splitting)"], calc: "후보: 30 과 20" }) },
      { id: "2", label: "②", short: "best fit",
        caption: "② best fit: 요청 이상인 칸들 가운데 가장 작은 칸을 고른다. 20 에서 15 를 떼어 주고 5 가 남는다. 가장 작은 칸을 알려면 리스트 전체를 살펴봐야 한다 (p.37, p.39).",
        svg: scene({ title: "best fit", req: 15, before: B, seen: { 0: "seen", 1: "seen", 2: "pick" }, after: [10, 30, 5], rest: { 2: "rest" }, how: "가장 작은 후보 20 을 쪼갬", notes: ["• 15 이상인 칸 가운데 가장 작은 것 = 20", "• 남는 조각: 20 − 15 = 5", "• 전체를 살펴봐야 한다 (full search)"], calc: "10 → 30 → 5" }) },
      { id: "3", label: "③", short: "worst fit",
        caption: "③ worst fit: 가장 큰 칸을 골라 요청만큼 떼어 주고 나머지를 리스트에 남긴다. 30 에서 15 를 떼어 15 가 남는다. 역시 전체를 살펴봐야 한다 (p.37, p.39).",
        svg: scene({ title: "worst fit", req: 15, before: B, seen: { 0: "seen", 1: "pick", 2: "seen" }, after: [10, 15, 20], rest: { 1: "rest" }, how: "가장 큰 30 을 쪼갬", notes: ["• 가장 큰 칸 = 30", "• 남는 조각: 30 − 15 = 15 (큰 조각을 남긴다)", "• 전체를 살펴봐야 한다 (full search)"], calc: "10 → 15 → 20" }) },
      { id: "4", label: "④", short: "first fit",
        caption: "④ first fit: 앞에서부터 처음 맞는 칸을 고른다. 10 은 작고, 두 번째 30 이 처음 맞는다. 30 에서 15 를 떼어 15 가 남는다. 거기서 멈추므로 항상 전체를 볼 필요는 없다 (p.38).",
        svg: scene({ title: "first fit", req: 15, before: B, seen: { 0: "seen", 1: "pick" }, after: [10, 15, 20], rest: { 1: "rest" }, how: "처음 맞는 30 에서 멈춤", notes: ["• 10 (작다) → 30 (맞다) → 여기서 멈춘다", "• 남는 조각: 30 − 15 = 15", "• 항상 전체를 볼 필요는 없다 (no exhaustive search)"], calc: "10 → 15 → 20 (이 예에서는 worst fit 과 같다)" }) },
      { id: "5", label: "⑤", short: "next fit",
        caption: "⑤ next fit: first fit 과 같지만, 리스트 맨 앞이 아니라 지난번에 찾던 자리(cursor)에서 찾기 시작한다. cursor 가 세 번째 칸(20)에 있으면 20 을 쪼개 5 가 남는다 (p.38).",
        svg: scene({ title: "next fit (cursor 가 세 번째 칸)", req: 15, before: B, seen: { 2: "pick", cursor: 2 }, after: [10, 30, 5], rest: { 2: "rest" }, how: "cursor 의 20 부터 찾음", notes: ["• 탐색이 리스트 앞쪽에만 몰리지 않고 고르게 퍼진다", "• first fit 처럼 항상 전체를 볼 필요는 없다", "• 결과는 cursor 위치에 따라 달라진다"], calc: "10 → 30 → 5 (cursor 가 20 일 때)" }) }
    ]
  };

  // 핵심 그림: 네 전략 비교
  // hideRange 이면 "살펴보는 범위" 열을 ? 로 가린다 (예측 5번의 질문 장면)
  function core(hideRange) {
    var o = L.text(16, 28, "요청 15 · free list 10 → 30 → 20 (p.39)", "fg-t fg-t-b", "start");
    var rows = [["전략", "고르는 칸", "살펴보는 범위", "결과"], ["best fit", "맞는 칸 중 가장 작은 칸", "전체", "10 → 30 → 5"], ["worst fit", "가장 큰 칸", "전체", "10 → 15 → 20"], ["first fit", "앞에서 처음 맞는 칸", "맞을 때까지", "10 → 15 → 20"], ["next fit", "cursor 부터 처음 맞는 칸", "맞을 때까지", "cursor 에 따라"]];
    rows.forEach(function (r, i) {
      var y = 60 + i * 56;
      if (i === 0) o += L.rect(12, y - 20, 436, 30, "fg-reg", 4);
      o += L.text(20, y, r[0], "fg-t fg-t-b", "start") + L.text(108, y, r[1], "fg-t fg-t-sm", "start") + L.text(268, y, hideRange && i > 0 ? "?" : r[2], "fg-t fg-t-sm" + (hideRange && i > 0 ? " fg-t-b" : ""), "start") + L.text(354, y, r[3], "fg-t fg-t-sm fg-t-mono", "start");
      if (i > 0) o += L.poly([[12, y + 22], [448, y + 22]], "fg-line fg-line-faint", null);
    });
    o += L.lines(16, 360, hideRange ? ["• 가장 작은 칸이나 가장 큰 칸을 알려면 어디까지 봐야 할까?"] : ["• best fit 은 꼭 맞는 칸을 써서 낭비를 줄이려 하지만, 작은 조각을 남긴다.", "• worst fit 은 큰 조각을 남기려 한다.", "• first · next fit 은 맞는 칸에서 멈춘다. 항상 전체를 볼 필요는 없다."], "fg-t fg-t-sm", "start", 24);
    return L.svg(W, 460, o, "네 가지 fit 전략 비교");
  }
  F["fit-core"] = {
    title: "어느 칸을, 얼마나 살펴서 고르나",
    legend: [["free", "빈칸"]],
    scenes: [{ id: "0", caption: "best · worst fit 은 리스트 전체를 살펴 가장 작은 칸이나 가장 큰 칸을 고른다. first · next fit 은 처음 맞는 칸에서 멈춘다. next fit 은 지난번 자리에서 시작한다.", svg: core() }]
  };

  // ── 예측하며 따라 하기
  var X = [
    { id: "1", title: "best fit", req: 15, before: B, after: [10, 30, 5], pick: 2, ans: "10 → 30 → 5", why: "15 이상 가운데 가장 작은 20 을 쪼개 5 가 남는다 (p.39)." },
    { id: "2", title: "worst fit", req: 15, before: B, after: [10, 15, 20], pick: 1, ans: "10 → 15 → 20", why: "가장 큰 30 을 쪼개 15 가 남는다 (p.39)." },
    { id: "3", title: "first fit", req: 15, before: B, after: [10, 15, 20], pick: 1, ans: "10 → 15 → 20", why: "앞에서 처음 맞는 칸은 30 이다. 30 을 쪼개 15 가 남는다." },
    { id: "6", title: "first fit", req: 8, before: [10, 15, 20], after: [2, 15, 20], pick: 0, ans: "2 → 15 → 20", why: "맨 앞 10 이 이미 8 이상이다. 10 을 쪼개 2 가 남는다." },
    { id: "7", title: "next fit (cursor 가 세 번째 칸)", req: 8, before: [10, 15, 20], after: [10, 15, 12], pick: 2, cursor: 2, ans: "10 → 15 → 12", why: "cursor 가 가리키는 20 부터 찾는다. 20 이 맞으므로 쪼개 12 가 남는다." }
  ];
  var x = { title: "fit 전략을 적용해 본다", legend: LEGEND, scenes: [] };
  X.forEach(function (t) {
    var seenQ = t.cursor !== undefined ? { cursor: t.cursor } : {};
    x.scenes.push({ id: "q" + t.id, caption: t.title + " 으로 " + t.req + " 를 할당하면 리스트는 어떻게 될까?", svg: scene({ title: t.title, req: t.req, before: t.before, seen: seenQ, ask: "할당한 뒤의 free list 는?", calc: "결과 = ?" }) });
    var seenA = {}; seenA[t.pick] = "pick"; if (t.cursor !== undefined) seenA.cursor = t.cursor;
    var rest = {}; rest[t.pick] = "rest";
    x.scenes.push({ id: "a" + t.id, caption: t.why, svg: scene({ title: t.title, req: t.req, before: t.before, seen: seenA, after: t.after, rest: rest, how: t.before[t.pick] + " − " + t.req + " = " + t.after[t.pick], calc: t.ans }) });
  });
  // 4 · 5: 개념 문제
  x.scenes.push({ id: "q4", caption: "best fit 이 남긴 5 같은 작은 조각이 리스트에 쌓이면 무엇이 생길까?", svg: scene({ title: "best fit 이 남긴 조각", req: 15, before: [10, 30, 5], seen: { 2: "rest" }, ask: "작은 조각이 쌓이면?", calc: "?" }) });
  x.scenes.push({ id: "a4", caption: "쓰기 어려운 작은 빈칸이 흩어진다. external fragmentation 이다. worst fit 은 이것을 피하려고 큰 조각을 남긴다 (OSTEP 17장).", svg: scene({ title: "best fit 이 남긴 조각", req: 15, before: [10, 30, 5], seen: { 2: "rest" }, ask: "작은 빈칸이 흩어진다 = external fragmentation", calc: "external fragmentation" }) });
  x.scenes.push({ id: "q5", caption: "리스트 전체를 살펴봐야 하는 전략은 무엇일까?", svg: core(true) });
  x.scenes.push({ id: "a5", caption: "best fit 과 worst fit 은 가장 작은 칸이나 가장 큰 칸을 찾아야 해서 전체를 살펴본다. first · next fit 은 맞는 칸에서 멈춘다 (p.37~38).", svg: core() });
  F["fit-x"] = x;

  var LISTS = ["10 → 30 → 5", "10 → 15 → 20", "10 → 30 → 20"];
  P["fit-x"] = {
    fig: "fit-x",
    steps: [
      { id: "1", answer: "10 → 30 → 5", choices: LISTS, text: "free list 10 → 30 → 20 에서 <b>best fit</b> 으로 15 를 할당하면?",
        ok: "맞다. 15 이상 가운데 가장 작은 20 을 쪼개 5 가 남는다 (p.39).", no: "아니다. 정답은 10 → 30 → 5 다. best fit 은 맞는 칸 가운데 가장 작은 칸(20)을 고른다." },
      { id: "2", answer: "10 → 15 → 20", choices: LISTS, text: "같은 리스트에서 <b>worst fit</b> 으로 15 를 할당하면?",
        ok: "맞다. 가장 큰 30 을 쪼개 15 가 남는다 (p.39).", no: "아니다. 정답은 10 → 15 → 20 이다. worst fit 은 가장 큰 칸(30)을 고른다." },
      { id: "3", answer: "10 → 15 → 20", choices: LISTS, text: "같은 리스트에서 <b>first fit</b> 으로 15 를 할당하면?",
        ok: "맞다. 앞에서 처음 맞는 칸은 30 이다. 이 예에서는 worst fit 과 결과가 같다.", no: "아니다. 정답은 10 → 15 → 20 이다. 10 은 작고, 두 번째 칸 30 이 처음 맞는다." },
      { id: "4", answer: "external fragmentation", choices: ["external fragmentation", "internal fragmentation", "compaction"], text: "best fit 이 남긴 5 같은 작은 조각이 리스트에 쌓이면 무엇이 생기나?",
        ok: "맞다. 쓰기 어려운 작은 빈칸이 흩어지는 external fragmentation 이다. worst fit 은 큰 조각을 남겨 이것을 피하려 한다 (OSTEP 17장).", no: "아니다. 정답은 external fragmentation 이다. 할당 단위들 사이에 작은 빈칸이 흩어진다." },
      { id: "5", answer: "best fit 과 worst fit", choices: ["best fit 과 worst fit", "first fit 과 next fit", "네 전략 모두"], text: "리스트 전체를 살펴봐야(full search) 하는 전략은?",
        ok: "맞다. 가장 작은 칸이나 가장 큰 칸은 끝까지 봐야 알 수 있다 (p.37). first · next fit 은 맞는 칸에서 멈춘다 (p.38).", no: "아니다. 정답은 best fit 과 worst fit 이다. first · next fit 은 처음 맞는 칸에서 멈춘다 (p.38)." },
      { id: "6", answer: "2 → 15 → 20", choices: ["2 → 15 → 20", "10 → 7 → 20", "10 → 15 → 12"], text: "free list 10 → 15 → 20 에서 <b>first fit</b> 으로 8 을 할당하면?",
        ok: "맞다. 맨 앞 10 이 이미 8 이상이라 10 을 쪼개 2 가 남는다.", no: "아니다. 정답은 2 → 15 → 20 이다. first fit 은 맨 앞에서부터 처음 맞는 칸(10)을 쓴다." },
      { id: "7", answer: "10 → 15 → 12", choices: ["2 → 15 → 20", "10 → 7 → 20", "10 → 15 → 12"], text: "같은 리스트 10 → 15 → 20 에서 <b>next fit</b> 으로 8 을 할당한다. cursor 는 세 번째 칸(20)을 가리킨다. 결과는?",
        ok: "맞다. cursor 의 20 부터 찾아 20 을 쪼개고 12 가 남는다. first fit 과 결과가 다르다.", no: "아니다. 정답은 10 → 15 → 12 다. next fit 은 맨 앞이 아니라 cursor 위치에서 찾기 시작한다 (p.38)." }
    ],
    summary: "best fit 은 맞는 칸 중 가장 작은 칸, worst fit 은 가장 큰 칸, first fit 은 앞에서 처음 맞는 칸, next fit 은 cursor 부터 처음 맞는 칸을 쓴다. 앞의 둘은 전체를 살펴봐야 한다."
  };
})(typeof window !== "undefined" ? window : globalThis);
