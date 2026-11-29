/* 15-4 page 공유와 copy-on-write (15강 p.23~25).
 * 프로세스 A: 16KB 주소 공간, 2KB page. VPN 0 → PFN 5 (RE, code), VPN 2 → PFN 2 (RW, heap), VPN 7 → PFN 7 (RW, stack).
 * p.23: fork() 는 부모의 page 를 가리키는 새 page table 만 만든다. p.24: B 가 page 7 을 바꾸면 복사본(frame 8)을 만들어 거기에 쓴다.
 * p.25: code page 는 RE 라서 MMU 가 수정을 막는다. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  var LEGEND = [["va", "page table"], ["pa", "물리 frame"], ["hw", "공유 중인 frame"], ["exc", "막힘"], ["hl", "지금 바뀐 것"]];
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }
  var A = { 0: [5, "RE"], 2: [2, "RW"], 7: [7, "RW"] };

  // 한 프로세스의 page table. x: 왼쪽 끝, map: {VPN: [PFN, prot]}, o2.hl: 강조할 VPN, o2.hide: ? 로 가릴 VPN
  function table(x, name, map, o2) {
    o2 = o2 || {};
    var o = L.text(x + 65, 30, name, "fg-t fg-t-b", "middle");
    o += L.rect(x, 40, 130, 24, "fg-reg", 4) + L.text(x + 16, 57, "VPN", "fg-t fg-t-sm fg-t-dim", "start") + L.text(x + 60, 57, "PFN", "fg-t fg-t-sm fg-t-dim", "start") + L.text(x + 98, 57, "Prot", "fg-t fg-t-sm fg-t-dim", "start");
    for (var v = 0; v < 8; v++) {
      var y = 64 + v * 30, e = map[v], on = o2.hl === v, hide = o2.hide === v;
      o += L.rect(x, y, 130, 30, e ? (on ? "fg-va fg-hlfill" : "fg-va") : "fg-free");
      o += L.text(x + 22, y + 20, String(v), "fg-t fg-t-sm fg-t-mono", "middle") + L.text(x + 70, y + 20, e ? (hide ? "?" : String(e[0])) : "-", "fg-t fg-t-sm fg-t-mono", "middle") + L.text(x + 110, y + 20, e ? e[1] : "", "fg-t fg-t-sm fg-t-mono", "middle");
    }
    return o;
  }
  // 가운데 물리 frame 0~10. who: {PFN: 글}, shared: 공유 중인 PFN 목록, hl: 강조
  var FX = 175, FY = 46, FH = 34;
  function frames(who, shared, hl) {
    var o = L.text(FX + 55, 30, "물리 메모리", "fg-t fg-t-b", "middle");
    for (var f = 0; f <= 10; f++) {
      var y = FY + f * FH, label = who[f], sh = (shared || []).indexOf(f) >= 0, on = (hl || []).indexOf(f) >= 0;
      o += L.rect(FX, y, 110, FH, label ? (sh ? "fg-hw" : "fg-pa") + (on ? " fg-hlfill" : "") : "fg-free");
      o += L.text(FX + 12, y + 22, String(f), "fg-t fg-t-sm fg-t-mono fg-t-dim", "start") + L.text(FX + 62, y + 22, label || "(free)", "fg-t fg-t-sm" + (label ? "" : " fg-t-dim"), "middle");
    }
    return o;
  }
  function link(fromX, vpn, pfn, side) {
    var y1 = 64 + vpn * 30 + 15, y2 = FY + pfn * FH + 17;
    return side === "L" ? L.poly([[fromX, y1], [158, y1], [158, y2], [FX - 2, y2]], "fg-line fg-line-va", "va")
      : L.poly([[fromX, y1], [302, y1], [302, y2], [FX + 112, y2]], "fg-line fg-line-va", "va");
  }
  function scene(o2) {
    var mapA = o2.A || A;   // A 가 복사본을 받으면 표가 바뀐다
    var o = table(10, "프로세스 A", mapA, { hl: o2.hlA, hide: o2.hideA });
    var who = o2.who || { 2: "page 2 (A)", 5: "page 0 (A)", 7: "page 7 (A)" };
    o += frames(who, o2.shared, o2.hlF);
    Object.keys(mapA).forEach(function (v) { if (o2.hideA !== +v) o += link(140, +v, mapA[v][0], "L"); });
    if (o2.B) {
      o += table(320, "프로세스 B (fork)", o2.B, { hl: o2.hlB, hide: o2.hideB });
      Object.keys(o2.B).forEach(function (v) { if (o2.hideB !== +v) o += link(320, +v, o2.B[v][0], "R"); });
    }
    if (o2.block) o += L.rect(320, 330, 130, 60, "fg-exc fg-hl-exc", 6) + L.lines(385, 354, ["code 에 쓰기", "→ MMU 가 막음"], "fg-t fg-t-sm fg-t-b fg-t-exc", "middle", 18);
    if (o2.notes) o += L.lines(16, 440, o2.notes, "fg-t fg-t-sm", "start", 20);
    return L.svg(W, H, o + (o2.calc ? calc(o2.calc) : ""));
  }
  var SHARED = { 2: "page 2 (A&B)", 5: "page 0 (A&B)", 7: "page 7 (A&B)" };
  var AFTER = { 2: "page 2 (A&B)", 5: "page 0 (A&B)", 7: "page 7 (A)", 8: "page 7 (B)" };
  var B0 = { 0: [5, "RE"], 2: [2, "RW"], 7: [7, "RW"] }, B1 = { 0: [5, "RE"], 2: [2, "RW"], 7: [8, "RW"] };

  F["cow-main"] = {
    title: "fork 한 두 프로세스는 page 를 어떻게 나눠 쓰나?",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "fork 전",
        caption: "① 프로세스 A 의 page table: code(VPN 0) → frame 5, heap(VPN 2) → frame 2, stack(VPN 7) → frame 7 (p.23).",
        svg: scene({ notes: ["• code 는 RE, heap 과 stack 은 RW 다"], calc: "A 혼자 frame 2 · 5 · 7 을 쓴다" }) },
      { id: "2", label: "②", short: "fork",
        caption: "② fork() 는 부모의 page 를 가리키는 새 page table 만 만든다. B 의 표는 A 와 같은 PFN 을 가리키고, frame 은 하나도 늘지 않는다 (p.23).",
        svg: scene({ B: B0, who: SHARED, shared: [2, 5, 7], hlF: [2, 5, 7], notes: ["• page 를 복사하지 않고 page table 만 만든다", "• 세 frame 을 A 와 B 가 함께 쓴다"], calc: "같은 PFN → frame 공유" }) },
      { id: "3", label: "③", short: "copy-on-write",
        caption: "③ B 가 page 7 을 바꾸려 하면, 그 page 의 복사본(frame 8)을 만들고 B 의 PTE 를 새 frame 으로 바꾼 뒤 거기에 쓴다. 쓸 때 복사하므로 copy-on-write 다 (p.24).",
        svg: scene({ B: B1, hlB: 7, who: AFTER, shared: [2, 5], hlF: [8], notes: ["• 복사(Copy)한 새 page 에 쓴다(Write)", "• 아직 쓰지 않은 page 2 · 0 은 계속 공유한다"], calc: "B: VPN 7 → PFN 8 (복사본)" }) },
      { id: "4", label: "④", short: "code 보호",
        caption: "④ code page 는 protection 이 RE 라서, 어느 쪽이 code 를 고치려 해도 MMU 가 막는다. 그래서 code 는 복사 없이 안심하고 공유한다 (p.25).",
        svg: scene({ B: B1, hlB: 0, who: AFTER, shared: [2, 5], hlF: [5], block: true, notes: ["• code(RE)는 쓰기가 금지라 늘 공유해도 안전하다"], calc: "code page: RE → 수정 금지" }) }
    ]
  };

  F["cow-core"] = {
    title: "두 page table 이 같은 frame 을 가리킨다 (p.23)",
    legend: LEGEND.slice(0, 3),
    scenes: [{ id: "0", caption: "fork 한 자식의 page table 은 부모와 같은 PFN 을 가리킨다. 쓰기가 일어나는 page 만 그때 복사한다.", svg: scene({ B: B0, who: SHARED, shared: [2, 5, 7], calc: "공유 → 쓸 때 복사 (copy-on-write)" }) }]
  };

  // ── 예측하며 따라 하기
  var X = [
    { id: "1", q: { B: B0, who: { 2: "page 2", 5: "page 0", 7: "page 7" }, hideB: 2, hlB: 2, calc: "B 의 VPN 2 → PFN ?" }, qc: "fork() 직후 B 의 VPN 2 는 어느 frame 을 가리킬까?",
      a: { B: B0, who: SHARED, shared: [2, 5, 7], hlB: 2, hlF: [2], calc: "부모와 같은 PFN 2" }, ac: "fork 는 부모의 page 를 가리키는 page table 을 만든다. 그래서 PFN 2 다 (p.23)." },
    { id: "2", q: { B: B0, who: SHARED, shared: [2, 5, 7], calc: "page 를 담는 새 frame 수 = ?" }, qc: "fork() 직후, page 를 담는 물리 frame 은 몇 개 더 쓰일까? (page table 은 세지 않는다)",
      a: { B: B0, who: SHARED, shared: [2, 5, 7], hlF: [2, 5, 7], calc: "0 개: page 를 복사하지 않는다" }, ac: "page 를 복사하지 않으므로 0 개다. page table 만 새로 생긴다 (p.23)." },
    { id: "3", q: { B: B0, who: SHARED, shared: [2, 5, 7], hideB: 7, hlB: 7, notes: ["• B 가 page 7 에 쓴다. OS 는 빈 frame 8 을 고른다"], calc: "B 의 VPN 7 → PFN ?" }, qc: "B 가 page 7(stack)에 쓴다. OS 가 빈 frame 8 을 골랐다면, 쓴 뒤 B 의 VPN 7 은 어느 frame 일까?",
      a: { B: B1, hlB: 7, who: AFTER, shared: [2, 5], hlF: [8], calc: "복사본 frame 8" }, ac: "page 7 을 frame 8 로 복사하고, B 의 PTE 를 8 로 바꾼 뒤 쓴다 (p.24)." },
    { id: "4", q: { B: B1, who: { 2: "page 2 (A&B)", 5: "page 0 (A&B)", 7: "page 7", 8: "page 7 (복사본)" }, shared: [2, 5], hideA: 7, hlA: 7, calc: "A 의 VPN 7 → PFN ?" }, qc: "그때 A 의 VPN 7 은 어느 frame 을 가리킬까?",
      a: { B: B1, who: AFTER, shared: [2, 5], hlA: 7, hlF: [7], calc: "A 는 원래 frame 7 그대로" }, ac: "A 의 page table 은 바뀌지 않는다. 원래 frame 7 이다 (p.24)." },
    { id: "5", q: { B: B1, who: AFTER, shared: [2, 5], hlB: 0, calc: "B 가 code 에 쓰면?" }, qc: "B 가 code page(VPN 0)에 쓰려 하면 어떻게 될까?",
      a: { B: B1, who: AFTER, shared: [2, 5], hlB: 0, block: true, calc: "RE → protection fault" }, ac: "code page 는 RE 라서 MMU 가 수정을 막는다. protection fault 다 (p.25)." },
    { id: "6", q: { B: B1, who: AFTER, shared: [2, 5], hlA: 2, calc: "A 가 page 2 에 쓰면?" }, qc: "이번에는 A 가 page 2(heap)에 쓴다. page 2 는 아직 B 와 함께 쓰고 있다. 어떻게 될까?",
      a: { B: B1, A: { 0: [5, "RE"], 2: [9, "RW"], 7: [7, "RW"] }, who: { 2: "page 2 (B)", 5: "page 0 (A&B)", 7: "page 7 (A)", 8: "page 7 (B)", 9: "page 2 (A)" }, shared: [5], hlA: 2, hlF: [9], notes: ["• A 를 위해 빈 frame(여기서는 9)에 복사본을 만들었다", "• 쓰는 쪽이 부모든 자식이든 같다"], calc: "A: VPN 2 → PFN 9 (복사본)" }, ac: "page 2 는 아직 공유 중이라, 쓰는 쪽을 위해 복사본을 만든 뒤 쓴다. copy-on-write 는 A 와 B 모두에게 적용된다." }
  ];
  var x = { title: "fork 와 copy-on-write 를 따라간다", legend: LEGEND, scenes: [] };
  X.forEach(function (t) {
    x.scenes.push({ id: "q" + t.id, caption: t.qc, svg: scene(t.q) });
    x.scenes.push({ id: "a" + t.id, caption: t.ac, svg: scene(t.a) });
  });
  F["cow-x"] = x;

  P["cow-x"] = {
    fig: "cow-x",
    placeholder: "예: 3",
    formatHint: "10진수로 적는다 (예: 3).",
    steps: [
      { id: "1", answer: 2, text: "fork() 직후 B 의 VPN 2 의 PFN 은?",
        ok: "맞다. 부모 A 와 같은 PFN 2 다 (p.23).", no: "아니다. 정답은 2 다. fork 는 부모의 page 를 가리키는 page table 을 만든다." },
      { id: "2", answer: 0, text: "fork() 직후 page 를 담는 물리 frame 은 몇 개 더 쓰이나? page table 은 세지 않는다.",
        ok: "맞다. page 를 복사하지 않으므로 0 개다. page table 만 새로 생긴다.", no: "아니다. 정답은 0 이다. fork 는 page 를 복사하지 않는다 (p.23).",
        hints: [[3, "page 셋을 모두 복사한 경우다. fork 는 복사하지 않고 공유한다."]] },
      { id: "3", answer: 8, text: "B 가 page 7 에 쓴다. OS 가 빈 frame 8 을 고르면, 쓴 뒤 B 의 VPN 7 의 PFN 은?",
        ok: "맞다. 복사본 frame 8 이다 (p.24).", no: "아니다. 정답은 8 이다. 복사본을 만들어 B 의 PTE 를 새 frame 으로 바꾼다.",
        hints: [[7, "그대로 7 이면 A 의 page 를 덮어쓴다. 복사본으로 옮겨야 한다."]] },
      { id: "4", answer: 7, text: "그때 A 의 VPN 7 의 PFN 은?",
        ok: "맞다. A 의 page table 은 그대로 7 이다.", no: "아니다. 정답은 7 이다. 복사본은 쓰는 쪽(B)만 가져간다." },
      { id: "5", answer: "protection fault", choices: ["protection fault", "copy-on-write 로 복사", "그냥 쓴다"], text: "B 가 code page(VPN 0, RE)에 쓰려 하면?",
        ok: "맞다. RE 라서 MMU 가 수정을 막는다 (p.25).", no: "아니다. 정답은 protection fault 다. code 는 RE 라서 아무도 고칠 수 없다 (p.25)." },
      { id: "6", answer: "복사본을 만든 뒤 쓴다", choices: ["복사본을 만든 뒤 쓴다", "공유한 채로 그냥 쓴다", "protection fault"], text: "A 가 아직 공유 중인 page 2(heap, RW)에 쓰면?",
        ok: "맞다. 공유 중인 page 에 쓰면 쓰는 쪽을 위해 복사본을 만든다. 부모 쪽도 마찬가지다.", no: "아니다. 공유한 채 쓰면 B 의 데이터까지 바뀐다. 쓰는 쪽을 위해 복사본을 만든다." }
    ],
    summary: "fork 는 page table 만 만들어 frame 을 공유하고, 공유 중인 page 에 쓸 때 비로소 복사한다(copy-on-write). code 는 RE 라 복사 없이 늘 공유한다."
  };
})(typeof window !== "undefined" ? window : globalThis);
