/* 15-1 segmentation 의 문제와 paging 의 발상 (15강 p.2~12).
 * p.7: 빈칸이 흩어져 새 프로세스의 code 가 들어갈 곳이 없다. p.8: heap 이 바로 아래 칸에 막혀 더 자랄 수 없다.
 * p.12: 128바이트 물리 메모리(16바이트 frame 8개), 64바이트 주소 공간(16바이트 page 4개).
 * page 0 → frame 3, page 1 → frame 7, page 2 → frame 5, page 3 → frame 2. frame 0 은 OS, frame 1 · 4 · 6 은 비어 있다. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520, MAP = [3, 7, 5, 2];
  var LEGEND = [["va", "가상 page"], ["pa", "물리 page frame"], ["os", "OS"], ["exc", "문제"], ["hl", "지금 보는 것"]];
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }

  // ── p.7 · p.8: segmentation 의 두 문제
  function segProblem(kind) {
    var o = L.text(16, 28, kind === "frag" ? "① 빈칸이 흩어진다 (p.7)" : "② heap 이 더 자랄 수 없다 (p.8)", "fg-t fg-t-b", "start");
    var regs = [{ from: 0, to: 16, cls: "fg-os", label: "OS", lcls: "fg-t fg-t-os fg-t-b" }, { from: 16, to: 20, cls: "fg-free", label: "", lcls: "fg-t" },
      { from: 20, to: 26, cls: "fg-pa", label: "Code", lcls: "fg-t fg-t-pa" }, { from: 26, to: 32, cls: "fg-free", label: "(free)", lcls: "fg-t fg-t-dim" },
      { from: 32, to: 40, cls: kind === "grow" ? "fg-pa fg-hlfill" : "fg-pa", label: "Heap", lcls: "fg-t fg-t-pa" },
      { from: 40, to: 48, cls: kind === "grow" ? "fg-exc" : "fg-free", label: kind === "grow" ? "Heap 이 더 필요" : "(free)", lcls: kind === "grow" ? "fg-t fg-t-exc" : "fg-t fg-t-dim" },
      { from: 48, to: 56, cls: "fg-pa", label: "Stack", lcls: "fg-t fg-t-pa" }, { from: 56, to: 64, cls: "fg-free", label: "(free)", lcls: "fg-t fg-t-dim" }];
    if (kind === "grow") regs[5] = { from: 40, to: 48, cls: "fg-pa", label: "다른 segment", lcls: "fg-t fg-t-pa" };
    var mm = L.memmap({ x: 60, y: 50, w: 120, h: 400, start: 0, end: 64, side: "left", regions: regs, ticks: [[0, "0KB"], [16, "16KB"], [32, "32KB"], [48, "48KB"], [64, "64KB"]] });
    o += mm.svg;
    if (kind === "frag") {
      o += L.rect(300, 120, 120, 70, "fg-va", 6) + L.lines(360, 150, ["새 프로세스의", "Code"], "fg-t fg-t-b", "middle", 22);
      // p.7 처럼 빈칸 넷 어디에도 들어가지 못한다 (✗)
      [[16, 20], [26, 32], [40, 48], [56, 64]].forEach(function (h) {
        var y = mm.y((h[0] + h[1]) / 2);
        o += L.poly([[298, 160], [184, y]], "fg-line fg-line-exc", "exc") + L.text(241, (160 + y) / 2 + 5, "✗", "fg-t fg-t-b fg-t-exc", "middle");
      });
      o += L.lines(250, 356, ["빈칸이 넷이지만", "어느 칸도 새 Code 를", "담기에 작다", "→ external fragmentation"], "fg-t", "start", 24);
    } else {
      o += L.poly([[200, mm.y(36)], [240, mm.y(36)]], "fg-line fg-line-exc", "exc") + L.text(246, mm.y(36) + 5, "Heap 바로 아래가 막혔다", "fg-t fg-t-exc", "start");
      o += L.lines(220, 300, ["segment 는 이어진 공간이라", "옆이 막히면 더 자랄 수 없다", "→ 옮기려면 compaction (비싸다)"], "fg-t", "start", 24);
    }
    return o;
  }

  // ── p.12: 64바이트 주소 공간(왼쪽)과 128바이트 물리 메모리(오른쪽)
  function space(o2) {
    o2 = o2 || {};
    var o = L.text(90, 30, "주소 공간 (64바이트)", "fg-t fg-t-b", "middle");
    for (var i = 0; i < 4; i++) {
      var y = 50 + i * 60, on = (o2.hlPages || []).indexOf(i) >= 0;
      o += L.rect(40, y, 100, 60, on ? "fg-va fg-hlfill" : "fg-va") + L.text(90, y + 35, "page " + i, "fg-t fg-t-b", "middle");
      o += L.text(34, y + 5, String(i * 16), "fg-t fg-t-sm fg-t-mono fg-t-dim", "end");
    }
    o += L.text(34, 50 + 240 + 5, "64", "fg-t fg-t-sm fg-t-mono fg-t-dim", "end");
    return o;
  }
  function physical(o2) {
    o2 = o2 || {};
    var o = L.text(360, 30, "물리 메모리 (128바이트)", "fg-t fg-t-b", "middle");
    for (var f = 0; f < 8; f++) {
      var y = 46 + f * 52, page = MAP.indexOf(f), shown = page >= 0 && o2.mapped, hide = (o2.hideFrames || []).indexOf(f) >= 0;
      var cls = f === 0 ? "fg-os" : shown && !hide ? ((o2.hlFrames || []).indexOf(f) >= 0 ? "fg-pa fg-hlfill" : "fg-pa") : "fg-free";
      o += L.rect(310, y, 100, 52, cls);
      var lab = f === 0 ? "OS" : shown && !hide ? "page " + page + " 의 내용" : hide ? "?" : "(비어 있음)";
      o += L.text(360, y + 31, lab, "fg-t fg-t-sm" + (f === 0 ? " fg-t-os fg-t-b" : shown ? " fg-t-pa" : " fg-t-dim"), "middle");
      o += L.text(416, y + 31, "frame " + f, "fg-t fg-t-sm fg-t-dim", "start");
      // ticks: false 면 frame 0 의 0 만 적는다(4번 문제의 답 80 을 미리 보이지 않게). qTick 은 그 frame 의 시작을 ? 로
      if (o2.ticks !== false || f === 0) o += L.text(304, y + 5, String(f * 16), "fg-t fg-t-sm fg-t-mono fg-t-dim", "end");
      else if (o2.qTick === f) o += L.text(304, y + 5, "?", "fg-t fg-t-sm fg-t-mono fg-t-b", "end");
    }
    o += L.text(304, 46 + 416 + 5, "128", "fg-t fg-t-sm fg-t-mono fg-t-dim", "end");
    return o;
  }
  function arrows(only) {
    var o = "";
    MAP.forEach(function (f, p) {
      if (only && only.indexOf(p) < 0) return;
      var y1 = 80 + p * 60, y2 = 72 + f * 52, lane = 170 + p * 26;
      o += L.poly([[142, y1], [lane, y1], [lane, y2], [308, y2]], "fg-line fg-line-va", "va");
    });
    return o;
  }

  F["pg-main"] = {
    title: "segment 대신 같은 크기의 조각으로 자르면?",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "흩어진 빈칸",
        caption: "① segmentation 은 크기가 제각각이라 빈칸이 흩어진다. 빈칸을 다 합치면 충분해도, 새 프로세스의 code 가 들어갈 이어진 자리가 없다 (p.7).",
        svg: L.svg(W, H, segProblem("frag") + calc("external fragmentation")) },
      { id: "2", label: "②", short: "못 자람",
        caption: "② heap 이 더 자라야 하는데 바로 아래에 다른 segment 가 있으면 더 자랄 수 없다. 빈 공간 관리(best · worst fit)도 복잡하고, compaction 은 비싸다 (p.7~8).",
        svg: L.svg(W, H, segProblem("grow") + calc("segment 는 옆이 막히면 못 자란다")) },
      { id: "3", label: "③", short: "page",
        caption: "③ paging 은 주소 공간을 고정 크기 단위인 page 로 자른다. 64바이트 주소 공간을 16바이트 page 로 자르면 page 4개다 (p.10, p.12).",
        svg: L.svg(W, H, space({ hlPages: [0, 1, 2, 3] }) + L.lines(200, 160, ["segment: 크기가 제각각", "page: 모두 같은 크기", "", "64 ÷ 16 = 4 page"], "fg-t", "start", 24) + calc("주소 공간 → 같은 크기의 page")) },
      { id: "4", label: "④", short: "page frame",
        caption: "④ 물리 메모리도 같은 크기로 자른다. 이 조각을 page frame 이라 부른다. 128바이트를 16바이트로 자르면 frame 8개다 (p.10, p.12).",
        svg: L.svg(W, H, space() + physical({}) + calc("물리 메모리 → 같은 크기의 page frame")) },
      { id: "5", label: "⑤", short: "page table",
        caption: "⑤ 프로세스마다 page table 이 page 가 어느 frame 에 있는지 적는다. page 0 → 3, 1 → 7, 2 → 5, 3 → 2. 같은 크기라서 아무 빈 frame 이나 쓸 수 있다 (p.10~12).",
        svg: L.svg(W, H, space() + physical({ mapped: true }) + arrows() + calc("page 0→3 · 1→7 · 2→5 · 3→2")) }
    ]
  };

  F["pg-core"] = {
    title: "64바이트 주소 공간을 128바이트 물리 메모리에 (p.12)",
    legend: LEGEND.slice(0, 3),
    scenes: [{ id: "0", caption: "page 와 page frame 은 크기가 같다. 그래서 page 를 아무 빈 frame 에나 둘 수 있고, 이어진 자리를 찾을 필요가 없다. 연결은 page table 이 기록한다.",
      svg: L.svg(W, H, space() + physical({ mapped: true }) + arrows() + calc("page 와 frame 은 같은 크기 (16바이트)")) }]
  };

  // ── 예측하며 따라 하기 전용 그림
  F["pg-x"] = {
    title: "page 와 frame 을 세어 본다",
    legend: LEGEND,
    scenes: [
      { id: "q1", caption: "64바이트 주소 공간을 16바이트 page 로 자르면 page 는 몇 개일까?", svg: L.svg(W, H, L.rect(40, 50, 100, 240, "fg-va") + L.text(90, 175, "64 바이트", "fg-t fg-t-b", "middle") + L.text(90, 30, "주소 공간", "fg-t fg-t-b", "middle") + calc("64 ÷ 16 = ?")) },
      { id: "a1", caption: "64 ÷ 16 = 4 개다 (p.12).", svg: L.svg(W, H, space({ hlPages: [0, 1, 2, 3] }) + calc("64 ÷ 16 = 4")) },
      { id: "q2", caption: "128바이트 물리 메모리를 16바이트 frame 으로 자르면 frame 은 몇 개일까?", svg: L.svg(W, H, space() + L.rect(310, 46, 100, 416, "fg-free") + L.text(360, 260, "128 바이트", "fg-t fg-t-b", "middle") + L.text(360, 30, "물리 메모리", "fg-t fg-t-b", "middle") + calc("128 ÷ 16 = ?")) },
      { id: "a2", caption: "128 ÷ 16 = 8 개다. frame 0 은 OS 가 쓴다 (p.12).", svg: L.svg(W, H, space() + physical({ ticks: false }) + calc("128 ÷ 16 = 8")) },
      { id: "q3", caption: "p.12 에서 page 2 는 어느 frame 에 들어갔을까? 오른쪽의 ? 칸 가운데 하나다.", svg: L.svg(W, H, space({ hlPages: [2] }) + physical({ mapped: true, hideFrames: [1, 4, 5, 6], ticks: false }) + arrows([0, 1, 3]) + calc("page 2 → frame ?")) },
      { id: "a3", caption: "page 2 는 frame 5 에 있다 (p.12, p.15).", svg: L.svg(W, H, space({ hlPages: [2] }) + physical({ mapped: true, hlFrames: [5], ticks: false }) + arrows([2]) + calc("page 2 → frame 5")) },
      { id: "q4", caption: "frame 5 는 물리 주소 몇에서 시작할까? frame 하나는 16바이트다.", svg: L.svg(W, H, space({ hlPages: [2] }) + physical({ mapped: true, hlFrames: [5], ticks: false, qTick: 5 }) + arrows([2]) + calc("5 × 16 = ?")) },
      { id: "a4", caption: "5 × 16 = 80 이다. frame 5 는 물리 주소 80~95 다.", svg: L.svg(W, H, space({ hlPages: [2] }) + physical({ mapped: true, hlFrames: [5] }) + arrows([2]) + calc("5 × 16 = 80")) },
      { id: "q5", caption: "paging 에서는 왜 external fragmentation 이 생기지 않을까?", svg: L.svg(W, H, space() + physical({ mapped: true }) + arrows() + calc("까닭은?")) },
      { id: "a5", caption: "page 와 frame 의 크기가 같아서, 아무 빈 frame 이나 page 하나를 받을 수 있다. 이어진 큰 빈칸을 찾을 필요가 없다 (p.11).", svg: L.svg(W, H, space() + physical({ mapped: true }) + arrows() + calc("같은 크기 → 아무 빈 frame 이나")) }
    ]
  };

  P["pg-x"] = {
    fig: "pg-x",
    placeholder: "예: 12",
    formatHint: "10진수로 적는다 (예: 12).",
    steps: [
      { id: "1", answer: 4, text: "64바이트 주소 공간을 16바이트 page 로 자르면 page 는 몇 개인가?",
        ok: "맞다. 64 ÷ 16 = 4 개다 (p.12).", no: "아니다. 정답은 4 다. 64 ÷ 16 을 계산한다." },
      { id: "2", answer: 8, text: "128바이트 물리 메모리를 16바이트 page frame 으로 자르면 frame 은 몇 개인가?",
        ok: "맞다. 128 ÷ 16 = 8 개다. frame 0 은 OS 가 쓴다 (p.12).", no: "아니다. 정답은 8 이다. 128 ÷ 16 을 계산한다." },
      { id: "3", answer: 5, text: "p.12 의 배치에서 page 2 는 어느 frame 에 있나? (frame 번호)",
        ok: "맞다. page 2 → frame 5 다 (p.12, p.15).", no: "아니다. 정답은 5 다. page table 은 0→3, 1→7, 2→5, 3→2 다." },
      { id: "4", answer: 80, text: "frame 5 는 물리 주소 몇에서 시작하나?",
        ok: "맞다. frame 하나가 16바이트라서 5 × 16 = 80 이다.", no: "아니다. 정답은 80 이다. frame 번호 × frame 크기를 계산한다.",
        hints: [[5, "frame 번호를 적었다. 시작 주소는 번호 × 16 이다."]] },
      { id: "5", answer: "아무 빈 frame 이나 page 하나를 받을 수 있어서", choices: ["아무 빈 frame 이나 page 하나를 받을 수 있어서", "page table 이 커서", "compaction 을 자주 해서"],
        text: "paging 에서 external fragmentation 이 생기지 않는 까닭은?",
        ok: "맞다. page 와 frame 의 크기가 같아서 빈 frame 이면 어느 것이든 쓸 수 있다 (p.11).", no: "아니다. page 와 frame 의 크기가 같아서, 이어진 큰 빈칸을 찾을 필요가 없기 때문이다 (p.11)." }
    ],
    summary: "주소 공간은 page, 물리 메모리는 같은 크기의 page frame 으로 자른다. 크기가 같아서 아무 빈 frame 이나 쓸 수 있고, page table 이 연결을 기록한다."
  };
})(typeof window !== "undefined" ? window : globalThis);
