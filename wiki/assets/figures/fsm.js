/* 14-6 빈 공간 관리: free list, splitting, coalescing, header (14강 p.18~36).
 * 30바이트 heap(p.20~25): 빈칸 0~10 · 20~30, 사용 10~20. malloc(1) → 20번지 칸을 1 + 9 로 나눔(p.23). free(10) → 리스트 앞에 넣음(p.24). 합침 → 0~30(p.25).
 * 4KB heap(p.29~36): 가상 주소 16KB 에서 시작, node 크기 8바이트 → 처음 free 4088. malloc(100) 은 header 8 을 더해 108 바이트를 떼어 간다.
 * 세 번 할당 뒤 free 3764 (addr 324). free 는 리스트 앞에 넣는다. next 값은 가상 주소(16384 + addr)다. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520, BASE = 16384;
  var LEGEND = [["pa", "사용 중"], ["free", "빈칸"], ["va", "방금 돌려받은 칸"], ["os", "header"], ["hl", "지금 바뀐 것"]];
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }
  function notes(lines, y) { return L.lines(16, y || 300, lines, "fg-t", "start", 22); }

  // ── free list 한 줄: head → [addr · len] → … → NULL. hide: { i: "addr" | "len" } 로 가릴 칸
  function list(nodes, y, hide, hl) {
    var o = L.text(16, y + 30, "free list", "fg-t fg-t-b", "start");
    o += L.rect(76, y + 12, 46, 28, "fg-reg", 6) + L.text(99, y + 31, "head", "fg-t fg-t-mono", "middle");
    // 칸이 많으면 칸 폭을 줄여 NULL 까지 그림 안에 들어오게 한다
    var x = 136, step = Math.min(92, (W - 136 - 44) / Math.max(1, nodes.length)), nw = step - 12;
    nodes.forEach(function (n, i) {
      var h = (hide || {})[i];
      o += L.poly([[x - 12, y + 26], [x - 2, y + 26]], "fg-line", "ink");
      o += L.rect(x, y, nw, 52, (hl || []).indexOf(i) >= 0 ? "fg-reg fg-hlfill" : "fg-reg", 6);
      o += L.text(x + nw / 2, y + 21, "addr:" + (h === "addr" ? "?" : n[0]), "fg-t fg-t-sm fg-t-mono", "middle") + L.text(x + nw / 2, y + 41, "len:" + (h === "len" ? "?" : n[1]), "fg-t fg-t-sm fg-t-mono", "middle");
      x += step;
    });
    o += L.poly([[x - 12, y + 26], [x - 2, y + 26]], "fg-line", "ink") + L.text(x + 1, y + 31, "NULL", "fg-t fg-t-sm fg-t-mono fg-t-dim", "start");
    return o;
  }

  // ── 30바이트 heap 막대 (p.20~25). regions: [시작, 끝, 종류] 종류 = free | used | new(방금 할당) | freed(방금 돌려받음)
  function heap30(regions, nodes, o2) {
    o2 = o2 || {};
    var X0 = 40, Y0 = 56, SC = 380 / 30, o = L.text(16, 28, "30바이트 heap (p.20~25)", "fg-t fg-t-b", "start");
    var ticks = {};
    regions.forEach(function (r) {
      var cls = r[2] === "used" ? "fg-pa" : r[2] === "new" ? "fg-pa fg-hlfill" : r[2] === "freed" ? "fg-va fg-hlfill" : "fg-free";
      var lab = r[2] === "used" || r[2] === "new" ? "used" : "free";
      o += L.rect(X0 + r[0] * SC, Y0, (r[1] - r[0]) * SC, 44, cls);
      if (r[1] - r[0] >= 3) o += L.text(X0 + (r[0] + r[1]) / 2 * SC, Y0 + 27, lab, "fg-t" + (lab === "free" ? " fg-t-dim" : " fg-t-pa"), "middle");
      ticks[r[0]] = 1; ticks[r[1]] = 1;
    });
    var prev = -99;
    Object.keys(ticks).map(Number).sort(function (a, b) { return a - b; }).forEach(function (k) {
      o += L.text(X0 + k * SC, Y0 + (k - prev < 2 ? 76 : 62), String(k), "fg-t fg-t-sm fg-t-mono", "middle"); prev = k;
    });
    o += list(nodes, 140, o2.hide, o2.hlList);
    if (o2.notes) o += notes(o2.notes, 240);
    return o;
  }
  var S22 = [[0, 10, "free"], [10, 20, "used"], [20, 30, "free"]];

  // ── header (p.26~28): ptr = malloc(20) 의 앞 8바이트에 size 와 magic
  function header() {
    var o = L.text(16, 28, "ptr = malloc(20) 의 모습 (p.26~27)", "fg-t fg-t-b", "start");
    o += L.rect(120, 50, 200, 70, "fg-os", 6) + L.text(220, 78, "size: 20", "fg-t fg-t-mono", "middle") + L.text(220, 102, "magic: 1234567", "fg-t fg-t-mono", "middle");
    o += L.rect(120, 120, 200, 110, "fg-pa", 6) + L.lines(220, 168, ["호출자에게 준", "20 바이트"], "fg-t fg-t-pa", "middle", 22);
    o += L.text(110, 56, "hptr →", "fg-t fg-t-mono fg-t-b", "end") + L.text(110, 126, "ptr →", "fg-t fg-t-mono fg-t-b", "end");
    o += L.lines(332, 78, ["header", "(8 바이트)"], "fg-t fg-t-dim", "start", 20) + L.lines(332, 168, ["malloc 이", "돌려준 곳"], "fg-t fg-t-dim", "start", 20);
    o += notes(["• free(ptr) 는 크기를 받지 않는다 (p.26).", "• 그래서 할당할 때 바로 앞 header 에 size 를 적어 둔다.", "• free 는 hptr = ptr − sizeof(header_t) 로 header 를 찾고,", "  magic 이 1234567 인지 확인한 뒤 size 를 읽는다 (p.28).", "• N 바이트 요청 → N + 8 바이트 빈칸을 찾는다 (p.28)."], 262);
    return o;
  }

  // ── 4KB heap (p.29~36): 세로로 쌓은 칸. chunks: { at, kind(used | freed | free), size, next, hide: "size" | "addr" | "next" 또는 그 배열 }
  function heap4k(chunks, nodes, o2) {
    o2 = o2 || {};
    var o = L.text(16, 28, "4KB heap · 가상 주소 16KB(16384)부터 (p.30~36)", "fg-t fg-t-b", "start");
    var X = 150, Wd = 170, y = 46, used = chunks.filter(function (c) { return c.kind !== "free"; }).length;
    var tail = Math.max(70, 250 - used * 56);
    chunks.forEach(function (c) {
      var hgt = c.kind === "free" ? tail : 56, hd = [].concat(c.hide || []), H = function (f) { return hd.indexOf(f) >= 0; };
      o += L.text(X - 8, y + 16, "addr " + (H("addr") ? "?" : c.at), "fg-t fg-t-sm fg-t-mono", "end");
      var hcls = c.kind === "used" ? "fg-os" : "fg-reg", bcls = c.kind === "used" ? "fg-pa" : c.kind === "freed" ? "fg-va fg-hlfill" : "fg-free";
      o += L.rect(X, y, Wd, 22, hcls) + L.rect(X, y + 22, Wd, hgt - 22, bcls);
      var hdr = c.kind === "used" ? "size " + c.size + " · magic" : "size " + (H("size") ? "?" : c.size) + " · next " + (H("next") ? "?" : c.next);
      o += L.text(X + Wd / 2, y + 16, hdr, "fg-t fg-t-sm fg-t-mono", "middle");
      o += L.text(X + Wd / 2, y + 22 + (hgt - 22) / 2 + 5, c.kind === "used" ? "100 바이트 사용 중" : c.kind === "freed" ? "(돌려받음)" : "free", "fg-t fg-t-sm" + (c.kind === "used" ? " fg-t-pa" : " fg-t-dim"), "middle");
      y += hgt;
    });
    o += L.text(X - 8, y + 4, "4096", "fg-t fg-t-sm fg-t-mono fg-t-dim", "end");
    o += list(nodes, 318, o2.hideList, o2.hlList);
    if (o2.notes) o += notes(o2.notes, 400);
    return o;
  }
  var K31 = [{ at: 0, kind: "free", size: 4088, next: 0 }];
  var K33 = [{ at: 0, kind: "used", size: 100 }, { at: 108, kind: "free", size: 3980, next: 0 }];
  var K34 = [{ at: 0, kind: "used", size: 100 }, { at: 108, kind: "used", size: 100 }, { at: 216, kind: "used", size: 100 }, { at: 324, kind: "free", size: 3764, next: 0 }];
  var K35 = [{ at: 0, kind: "used", size: 100 }, { at: 108, kind: "freed", size: 100, next: BASE + 324 }, { at: 216, kind: "used", size: 100 }, { at: 324, kind: "free", size: 3764, next: 0 }];
  var K36 = [{ at: 0, kind: "freed", size: 100, next: BASE + 108 }, { at: 108, kind: "freed", size: 100, next: BASE + 324 }, { at: 216, kind: "freed", size: 100, next: BASE }, { at: 324, kind: "free", size: 3764, next: 0 }];
  function hide(chunks, i, field) { return chunks.map(function (c, k) { return k === i ? Object.assign({}, c, { hide: field }) : c; }); }

  F["fsm-main"] = {
    title: "빈칸을 어떻게 기록하고, 자르고, 합치나?",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "15바이트 실패",
        caption: "① 30바이트 heap 의 빈칸은 10 + 10 = 20바이트다. 그런데 이어진 칸이 10바이트뿐이라 15바이트 요청은 실패한다 (p.20).",
        svg: L.svg(W, H, heap30(S22, [[0, 10], [20, 10]], { notes: ["• 빈칸 합 20 바이트 ≥ 15 바이트", "• 이어진 빈칸은 최대 10 바이트 → malloc(15) 실패", "• 크기가 제각각인 칸을 다루면 external fragmentation 을", "  피할 수 없다 (p.19)"] }) + calc("합은 충분해도 이어진 칸이 없다")) },
      { id: "2", label: "②", short: "splitting",
        caption: "② malloc(1) 이 오면 요청보다 큰 빈칸을 둘로 나눈다. 20번지 칸에서 앞 1바이트는 호출자에게 주고, 남은 9바이트는 리스트에 남긴다 (p.22~23).",
        svg: L.svg(W, H, heap30([[0, 10, "free"], [10, 20, "used"], [20, 21, "new"], [21, 30, "free"]], [[0, 10], [21, 9]], { hlList: [1], notes: ["• splitting: 요청을 채울 빈칸을 찾아 둘로 나눈다", "• 앞 조각(1 바이트)은 호출자에게 돌려준다", "• 뒤 조각은 addr 21, len 9 로 리스트에 남는다"] }) + calc("addr 20 · len 10 → 1 바이트 할당 + addr 21 · len 9")) },
      { id: "3", label: "③", short: "free(10)",
        caption: "③ ② 와 따로, 처음 배치(0~10 빈칸, 10~20 사용, 20~30 빈칸)로 돌아가서 본다. free(10) 으로 가운데 칸을 돌려받으면 리스트 맨 앞에 넣는다. 빈칸 셋이 따로 놀아서 이어진 칸은 여전히 10바이트다 (p.24).",
        svg: L.svg(W, H, heap30([[0, 10, "free"], [10, 20, "freed"], [20, 30, "free"]], [[10, 10], [0, 10], [20, 10]], { hlList: [0], notes: ["• ② 의 malloc(1) 은 하지 않은 처음 배치에서 시작한다", "• 돌려받은 칸(addr 10)을 리스트 앞에 넣었다", "• heap 전체가 비었는데도 리스트는 10 바이트 칸 셋이다", "• 이대로면 15 바이트 요청은 여전히 실패한다"] }) + calc("다 비었는데 10 바이트 칸 셋으로 쪼개져 있다")) },
      { id: "4", label: "④", short: "coalescing",
        caption: "④ coalescing: 돌려받은 칸과 주소가 붙어 있는 빈칸들을 한 칸으로 합친다. 리스트는 addr 0, len 30 한 칸이 된다 (p.25).",
        svg: L.svg(W, H, heap30([[0, 30, "free"]], [[0, 30]], { hlList: [0], notes: ["• 주소가 붙어 있는(nearby) 빈칸끼리 합친다", "• 리스트에서 이웃인지는 상관없다. 주소가 이어지는지를 본다", "• 이제 30 바이트까지 한 번에 할당할 수 있다"] }) + calc("0~10 · 10~20 · 20~30 → 0~30 한 칸")) },
      { id: "5", label: "⑤", short: "header",
        caption: "⑤ free(ptr) 는 크기를 받지 않는다. 그래서 malloc 은 돌려주는 칸 바로 앞에 header(size, magic)를 두고, free 는 ptr − 8 에서 size 를 읽는다 (p.26~28).",
        svg: L.svg(W, H, header() + calc("hptr = ptr − sizeof(header_t)")) },
      { id: "6", label: "⑥", short: "4KB heap",
        caption: "⑥ free list 를 빈칸 안에 직접 심는다. mmap 으로 4096바이트를 받고, 맨 앞 8바이트를 node(size, next)로 쓴다. size = 4096 − 8 = 4088 이다 (p.29~31).",
        svg: L.svg(W, H, heap4k(K31, [[0, 4088]], { hlList: [0], notes: ["• node_t = { int size; node_t *next; } → 8 바이트 (p.30)", "• head->size = 4096 − 8 = 4088, head->next = NULL(0)"] }) + calc("처음 free chunk: size 4088")) },
      { id: "7", label: "⑦", short: "malloc(100)",
        caption: "⑦ malloc(100) 은 header 8바이트를 더해 108바이트를 떼어 간다. free chunk 는 4088 − 108 = 3980 으로 줄고 addr 108 로 옮겨 간다 (p.32~33).",
        svg: L.svg(W, H, heap4k(K33, [[108, 3980]], { hlList: [0], notes: ["• 요청 100 + header 8 = 108 바이트를 쪼개 준다 (splitting)", "• free chunk: 4088 − 108 = 3980, 시작은 addr 108"] }) + calc("4088 − 108 = 3980")) },
      { id: "8", label: "⑧", short: "조각난 리스트",
        caption: "⑧ 두 번 더 할당하면 free 는 3764(addr 324)다. 그 뒤 세 칸을 모두 free 하면 리스트가 100바이트 칸 셋과 3764 로 쪼개진다. 붙어 있으니 coalescing 이 필요하다 (p.34~36).",
        svg: L.svg(W, H, heap4k(K36, [[216, 100], [0, 100], [108, 100], [324, 3764]], { notes: ["• 다 비었는데 리스트는 네 칸으로 쪼개져 있다", "• 주소가 이어지므로 합치면 다시 한 칸(4088)이 된다"] }) + calc("external fragmentation → coalescing 필요")) }
    ]
  };

  // 핵심 그림: 세 가지 기본 동작
  function core() {
    var o = heap30(S22, [[0, 10], [20, 10]]);
    o += L.rect(16, 236, 428, 200, "fg-reg", 10);
    o += L.lines(32, 266, ["splitting (분할)", "요청보다 큰 빈칸을 둘로 나눠, 앞은 주고 뒤는 남긴다", "", "coalescing (병합)", "돌려받은 칸을 주소가 붙은 빈칸과 한 칸으로 합친다", "", "header (헤더)", "할당한 칸 앞에 size 를 적어, free 가 크기를 알게 한다"], "fg-t", "start", 22);
    return L.svg(W, 460, o, "free list 의 세 가지 기본 동작");
  }
  F["fsm-core"] = {
    title: "free list 와 세 가지 기본 동작",
    legend: [["pa", "사용 중"], ["free", "빈칸"]],
    scenes: [{ id: "0", caption: "allocator 는 빈칸을 free list 로 기록하고, 할당할 때 쪼개고(splitting), 돌려받을 때 합치고(coalescing), 크기는 header 에 적어 둔다.", svg: core() }]
  };

  // ── 예측하며 따라 하기 전용 그림 (4KB heap 추적)
  var X = [
    { id: "1", qcalc: "처음 size = ?", acalc: "4096 − 8 = 4088", q: heap4k(hide(K31, 0, "size"), [[0, "?"]]), qc: "mmap 으로 받은 4096바이트의 맨 앞 8바이트가 node 다. 처음 free chunk 의 size 는?",
      a: heap4k(K31, [[0, 4088]], { hlList: [0] }), ac: "4096 − sizeof(node_t) 8 = 4088 이다 (p.30~31)." },
    { id: "2", qcalc: "free size = ?", acalc: "4088 − 108 = 3980", q: heap4k(hide(K33, 1, ["size", "addr"]), [["?", "?"]]), qc: "malloc(100) 을 한 번 했다. free chunk 의 size 는 얼마로 줄었을까?",
      a: heap4k(hide(K33, 1, "addr"), [["?", 3980]], { hlList: [0] }), ac: "100 + header 8 = 108 바이트를 떼어 갔으므로 4088 − 108 = 3980 이다 (p.33)." },
    { id: "3", qcalc: "free chunk 의 addr = ?", acalc: "0 + 108 = 108", q: heap4k(hide(K33, 1, "addr"), [["?", 3980]]), qc: "그 free chunk 는 heap 시작에서 몇 바이트 떨어진 곳(addr)에서 시작할까?",
      a: heap4k(K33, [[108, 3980]], { hlList: [0] }), ac: "앞의 108 바이트를 내주었으므로 addr 108 이다 (p.33)." },
    { id: "4", qcalc: "free size = ?", acalc: "3980 − 108 × 2 = 3764", q: heap4k(hide(K34, 3, "size"), [[324, "?"]]), qc: "malloc(100) 을 두 번 더 했다. free chunk 의 size 는?",
      a: heap4k(K34, [[324, 3764]], { hlList: [0] }), ac: "3980 − 108 × 2 = 3764 이고, 시작은 addr 324 다 (p.34)." },
    { id: "5", qcalc: "첫 칸의 addr = ?", acalc: "돌려받은 칸이 맨 앞: addr 108", q: heap4k(hide(K35, 1, "next"), [["?", 100], [324, 3764]]), qc: "두 번째 칸(sptr, addr 108)을 free 했다. free list 의 첫 칸은 어디일까?",
      a: heap4k(hide(K35, 1, "next"), [[108, 100], [324, 3764]], { hlList: [0] }), ac: "돌려받은 칸을 리스트 앞에 넣는다. 첫 칸은 addr 108, len 100 이다 (p.35)." },
    { id: "6", qcalc: "next = ?", acalc: "16384 + 324 = 16708", q: heap4k(hide(K35, 1, "next"), [[108, 100], [324, 3764]]), qc: "그 칸의 node 에 적힌 next 는 어떤 값일까? next 는 다음 빈칸의 가상 주소다.",
      a: heap4k(K35, [[108, 100], [324, 3764]], { hlList: [0] }), ac: "다음 빈칸은 addr 324 이므로 가상 주소 16384 + 324 = 16708 이다 (p.35)." },
    { id: "7", qcalc: "합친 size = ?", acalc: "한 칸, node 하나: 4096 − 8 = 4088", q: heap4k(K36, [[216, 100], [0, 100], [108, 100], [324, 3764]]), qc: "남은 두 칸까지 free 해서 리스트가 네 칸이 되었다. 주소가 붙은 칸을 모두 합치면 free chunk 의 size 는?",
      a: heap4k([{ at: 0, kind: "free", size: 4088, next: 0 }], [[0, 4088]], { hlList: [0] }), ac: "다시 한 칸이 되고, node 하나(8 바이트)만 남으므로 4096 − 8 = 4088 이다." }
  ];
  var x = { title: "4KB heap 의 malloc · free 를 따라간다", legend: LEGEND, scenes: [] };
  X.forEach(function (t) {
    x.scenes.push({ id: "q" + t.id, caption: t.qc, svg: L.svg(W, H, t.q + calc(t.qcalc)) });
    x.scenes.push({ id: "a" + t.id, caption: t.ac, svg: L.svg(W, H, t.a + calc(t.acalc)) });
  });
  F["fsm-x"] = x;

  P["fsm-x"] = {
    fig: "fsm-x",
    placeholder: "예: 1234",
    formatHint: "10진수로 적는다 (예: 1234).",
    steps: [
      { id: "1", answer: 4088,
        text: "mmap 으로 4096바이트 heap 을 받고, 맨 앞에 node(size, next: 8바이트)를 둔다. 처음 free chunk 의 size 는?",
        ok: "맞다. 4096 − 8 = 4088 이다 (p.30~31).",
        no: "아니다. 정답은 4088 이다. node 8 바이트를 뺀다.",
        hints: [[4096, "node(header) 8 바이트를 빼야 한다."]] },
      { id: "2", answer: 3980,
        text: "ptr = malloc(100) 뒤 free chunk 의 size 는?",
        ok: "맞다. 100 + header 8 = 108 을 떼어 가서 4088 − 108 = 3980 이다 (p.33).",
        no: "아니다. 정답은 3980 이다. header 8 바이트까지 108 바이트를 뗀다.",
        hints: [[3988, "header 8 바이트를 빼지 않았다. N 바이트 요청은 N + header 를 가져간다 (p.28)."]] },
      { id: "3", answer: 108, earlyOk: { a2: "풀이식 4088 − 108 의 108 은 떼어 간 크기다. 3단계는 그 크기에서 주소를 끌어내는 질문이다" },
        text: "그 free chunk 의 시작 위치(heap 시작에서의 addr)는?",
        ok: "맞다. 앞의 108 바이트를 내주었으므로 addr 108 이다.",
        no: "아니다. 정답은 108 이다. header 8 + 100 바이트 뒤다.",
        hints: [[100, "header 8 바이트를 빠뜨렸다."]] },
      { id: "4", answer: 3764,
        text: "malloc(100) 을 두 번 더 한 뒤 free chunk 의 size 는?",
        ok: "맞다. 3980 − 216 = 3764 이고, 시작은 addr 324 다 (p.34).",
        no: "아니다. 정답은 3764 다. 108 바이트씩 두 번 뺀다.",
        hints: [[3780, "header 를 빼지 않았다. 한 번에 108 바이트씩 줄어든다."]] },
      { id: "5", answer: 108,
        text: "두 번째로 할당한 칸(sptr, addr 108)을 free 한다. 그 뒤 free list 의 첫 칸 addr 은?",
        ok: "맞다. 돌려받은 칸을 리스트 앞에 넣어 head 가 addr 108 을 가리킨다 (p.35).",
        no: "아니다. 정답은 108 이다. 돌려받은 칸이 리스트 맨 앞에 들어간다.",
        hints: [[324, "324 는 원래 있던 큰 빈칸이다. 돌려받은 칸은 리스트 앞에 들어간다."]] },
      { id: "6", answer: BASE + 324,
        text: "그 칸(addr 108)의 node 에 적힌 next 값은? (next 는 다음 빈칸의 가상 주소, heap 은 16KB 에서 시작)",
        ok: "맞다. 다음 빈칸은 addr 324 이므로 16384 + 324 = 16708 이다 (p.35).",
        no: "아니다. 정답은 16708 이다. next 는 가상 주소라서 16KB(16384)를 더한다.",
        hints: [[324, "heap 안의 위치(addr)를 적었다. next 는 가상 주소 16384 + 324 다."]] },
      { id: "7", answer: 4088,
        text: "남은 두 칸까지 모두 free 하고, 주소가 붙은 빈칸을 모두 coalescing 하면 free chunk 의 size 는?",
        ok: "맞다. 한 칸으로 합쳐지고 node 하나만 남아 4096 − 8 = 4088 이다.",
        no: "아니다. 정답은 4088 이다. 합친 한 칸에는 node(8 바이트)가 하나만 있다.",
        hints: [[4064, "node 를 네 개(32 바이트) 남겼다. 합치면 node 는 하나다."], [4096, "node 8 바이트는 남는다."]] }
    ],
    summary: "malloc(N) 은 N + 8(header)을 떼어 가고, free 는 칸을 리스트 앞에 넣는다. 그래서 다 비어도 리스트가 쪼개지고, 주소가 붙은 칸을 합쳐야(coalescing) 다시 큰 칸이 된다."
  };
})(typeof window !== "undefined" ? window : globalThis);
