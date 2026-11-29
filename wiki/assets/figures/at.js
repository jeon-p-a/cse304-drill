/* 13-4 주소는 언제, 누가 바꾸나: compile time · load time · execution time (13강 p.28~38).
 * 숫자는 슬라이드와 같다. P1 의 swap 0x10052d · main 0x100559 · call 10052d, P2 의 test 0x100320 · call 100320.
 * load · execution time 에서 P1 은 물리 0x200000(+0x100000), P2 는 0x300000(+0x200000) 에 올라간다.
 * 물리 메모리 칸의 왼쪽 주소는 그 명령이 놓인 물리 주소다. execution time 에서는 위치는 0x20052d 인데
 * 명령 안의 주소는 call 10052d 그대로다 (p.35~36). */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 540;
  var LEGEND = [["va", "실행 파일의 주소(가상)"], ["pa", "물리 메모리"], ["hw", "하드웨어(MMU)"], ["exc", "문제"], ["hl", "지금 바뀐 것"]];
  var EXE = { x: 12, w: 176 };                       // 왼쪽 실행 파일 상자
  var P1Y = 44, P2Y = 300, EH = 112;                 // 상자 위쪽 y, 높이
  var PM = { x: 300, w: 150, top: 44, slot: 98 };     // 오른쪽 물리 메모리, 칸 하나 = 0x100000
  var SLOTS = ["0x000000", "0x100000", "0x200000", "0x300000"];
  function slotY(i) { return PM.top + i * PM.slot; }

  function exeBox(y, name, lines, dim) {
    var o = '<g class="' + (dim ? "fg-off" : "") + '">';
    o += L.rect(EXE.x, y, EXE.w, EH, "fg-va", 8);
    o += L.text(EXE.x + 10, y + 22, name, "fg-t fg-t-b", "start");
    o += L.lines(EXE.x + 10, y + 46, lines, "fg-t fg-t-mono", "start", 21);
    return o + "</g>";
  }
  // 물리 메모리 칸. content[i]: {lines, cls(fg-pa | fg-exc), hl}. slots 를 주면 칸 이름을 바꾼다.
  function memory(content, slots) {
    var o = "";
    (slots || SLOTS).forEach(function (lab, i) {
      var c = content[i];
      o += L.rect(PM.x, slotY(i), PM.w, PM.slot, c ? (c.cls || "fg-pa") : "fg-free");
      o += L.text(PM.x + 8, slotY(i) + 17, lab, "fg-t fg-t-mono fg-t-dim", "start");
      if (c) {
        if (c.hl) o += L.rect(PM.x + 3, slotY(i) + 25, PM.w - 6, 66, "fg-hlfill", 4);
        o += L.lines(PM.x + 10, slotY(i) + 42, c.lines, "fg-t fg-t-mono", "start", 20);
      }
    });
    o += L.rect(PM.x, slotY(4), PM.w, 30, "fg-free") + L.text(PM.x + PM.w / 2, slotY(4) + 20, "…", "fg-t fg-t-dim", "middle");
    return o;
  }
  var P1 = ["0x10052d swap:", "0x100559 main:", "  call 10052d"];
  var P2 = ["0x100320 test:", "0x100559 main:", "  call 100320"];
  // 물리 메모리에 놓인 모습 (왼쪽 주소 = 물리 주소)
  var M = {
    compile: P1,
    load1: ["0x20052d swap:", "0x200559 main:", "  call 20052d"],
    load2: ["0x300320 test:", "0x300559 main:", "  call 300320"],
    load5: ["0x50052d swap:", "0x500559 main:", "  call 50052d"],
    exec1: ["0x20052d swap:", "0x200559 main:", "  call 10052d"],
    exec2: ["0x300320 test:", "0x300559 main:", "  call 100320"],
    unknown1: ["0x?????? swap:", "0x?????? main:", "  call ??????"],
    unknown2: ["0x?????? test:", "0x?????? main:", "  call ??????"]
  };
  function arrow(fromY, toSlot, cls, color, label, ly) {
    var ty = slotY(toSlot) + 58;
    var o = L.poly([[EXE.x + EXE.w, fromY], [244, fromY], [244, ty], [PM.x - 2, ty]], cls, color);
    if (label) o += L.tag(244, ly || (fromY + ty) / 2, label, color === "exc" ? "fg-tag-exc" : "fg-tag-va");
    return o;
  }

  // s: p2dim(P2 흐리게) / mem(칸 내용) / slots(칸 이름) / arrows / mmu("box" | "hl" | "q") / calc
  function draw(s) {
    var o = "";
    o += L.text(EXE.x + EXE.w / 2, 24, "실행 파일", "fg-t fg-t-b", "middle");
    o += L.text(PM.x + PM.w / 2, 24, "물리 메모리", "fg-t fg-t-b", "middle");
    o += exeBox(P1Y, "P1", P1, false);
    o += exeBox(P2Y, "P2", P2, s.p2dim);
    o += memory(s.mem || {}, s.slots);
    o += s.arrows || "";
    if (s.mmu) {
      var hl = s.mmu === "hl";
      o += L.rect(196, 176, 96, 74, hl ? "fg-hw fg-hl" : "fg-hw", 8);
      o += L.text(244, 198, hl ? "MMU" : s.mmu === "q" ? "?" : "CPU 안", "fg-t fg-t-b", "middle");
      o += L.text(244, 219, "실행 중에", "fg-t", "middle");
      o += L.text(244, 239, "주소를 바꿈", "fg-t", "middle");
    }
    if (s.calc) o += L.text(W / 2, H - 12, s.calc, "fg-t fg-t-calc", "middle");
    return L.svg(W, H, o, s.aria || "");
  }

  var P1RIGHT = P1Y + 56, P2RIGHT = P2Y + 56;
  var VA = "fg-line fg-line-va";

  F["at-main"] = {
    title: "주소는 언제, 누가 바꾸나?",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "compile time",
        caption: "① compile time: 컴파일러가 만든 주소를 그대로 물리 주소로 쓴다. P1 은 0x100000 자리에 그대로 올라간다.",
        svg: draw({ p2dim: true, mem: { 1: { lines: M.compile, hl: true } }, arrows: arrow(P1RIGHT, 1, VA, "va", "그대로"), calc: "가상 주소 = 물리 주소" }) },
      { id: "2", label: "②", short: "그 문제",
        caption: "② 문제: P2 도 0x100000 부터 쓰도록 컴파일되었다. 같은 자리를 두 프로그램이 쓸 수 없어 함께 올리지 못한다.",
        svg: draw({ mem: { 1: { lines: M.compile, cls: "fg-exc" } },
          arrows: arrow(P1RIGHT, 1, VA, "va", "그대로") + arrow(P2RIGHT, 1, "fg-line fg-line-exc", "exc", "같은 자리!", 290),
          calc: "P1 과 P2 가 같은 0x100000 을 원한다" }) },
      { id: "3", label: "③", short: "load time",
        caption: "③ load time: 올리면서 주소를 고쳐 쓴다. P1 은 +0x100000, P2 는 +0x200000 이라 놓이는 자리와 call 주소가 함께 바뀐다.",
        svg: draw({ mem: { 2: { lines: M.load1, hl: true }, 3: { lines: M.load2, hl: true } },
          arrows: arrow(P1RIGHT, 2, VA, "va", "+0x100000", 150) + arrow(P2RIGHT, 3, VA, "va", "+0x200000", 330),
          calc: "올릴 때 한 번, 주소를 고쳐 쓴다" }) },
      { id: "4", label: "④", short: "그 문제",
        caption: "④ 문제: 여러 프로그램을 함께 올릴 수는 있다. 그런데 P1 이 P2 의 메모리를 건드려도 막을 장치가 없다.",
        svg: draw({ mem: { 2: { lines: M.load1 }, 3: { lines: M.load2, cls: "fg-exc" } },
          arrows: arrow(P1RIGHT, 2, VA, "va", "+0x100000", 150) + arrow(P2RIGHT, 3, VA, "va", "+0x200000", 330) +
            L.poly([[PM.x + PM.w - 10, slotY(2) + 86], [PM.x + PM.w - 10, slotY(3) + 24]], "fg-line fg-line-exc", "exc"),
          calc: "P1 이 P2 를 건드려도 막지 못한다" }) },
      { id: "5", label: "⑤", short: "execution time",
        caption: "⑤ execution time: 실행 파일을 고쳐 쓰지 않고 그대로 올린다. 물리 0x20052d 자리의 명령도 call 10052d 그대로이고, 실행 중에 CPU 안의 장치가 매번 +0x100000 처럼 바꾼다.",
        svg: draw({ mem: { 2: { lines: M.exec1, hl: true }, 3: { lines: M.exec2, hl: true } }, mmu: "box",
          arrows: arrow(P1RIGHT, 2, VA, "va") + arrow(P2RIGHT, 3, VA, "va"),
          calc: "파일은 그대로, 실행 중에 매번 바꾼다" }) },
      { id: "6", label: "⑥", short: "MMU",
        caption: "⑥ 실행 중에 주소를 바꾸는 CPU 안의 하드웨어가 MMU (memory management unit) 다.",
        svg: draw({ mem: { 2: { lines: M.exec1 }, 3: { lines: M.exec2 } }, mmu: "hl", arrows: arrow(P1RIGHT, 2, VA, "va") + arrow(P2RIGHT, 3, VA, "va"),
          calc: "이 장치 = MMU (memory management unit)" }) }
    ]
  };

  // 페이지 위쪽 핵심 그림: 세 시점을 한 장에 나란히
  function lane(y, title, exeLine, how, memHead, memLine, extra) {
    var o = L.text(12, y + 18, title, "fg-t fg-t-b", "start");
    o += L.rect(12, y + 30, 150, 54, "fg-va", 8) + L.text(22, y + 50, "실행 파일", "fg-t fg-t-dim", "start") + L.text(22, y + 72, exeLine, "fg-t fg-t-mono", "start");
    o += L.poly([[162, y + 57], [298, y + 57]], "fg-line fg-line-va", "va") + L.text(230, y + 49, how, "fg-t", "middle");
    o += L.rect(300, y + 30, 148, 54, "fg-pa", 8) + L.text(310, y + 50, memHead, "fg-t fg-t-mono fg-t-dim", "start") + L.text(310, y + 72, memLine, "fg-t fg-t-mono", "start");
    return o + (extra || "");
  }
  var core = "";
  core += lane(10, "① compile time", "call 10052d", "그대로 올림", "물리 0x100000", "call 10052d");
  core += lane(130, "② load time", "call 10052d", "고쳐 써서 올림", "물리 0x200000", "call 20052d");
  core += lane(250, "③ execution time", "call 10052d", "그대로 올림", "물리 0x200000", "call 10052d",
    L.rect(176, 250 + 64, 108, 26, "fg-hw", 6) + L.text(230, 250 + 82, "MMU 가 매번 +", "fg-t fg-t-b", "middle"));
  core += L.text(W / 2, 384, "차이는 '주소를 언제, 누가 고치나'다", "fg-t fg-t-calc", "middle");
  F["at-core"] = {
    title: "주소를 바꾸는 세 시점",
    legend: LEGEND.slice(0, 3),
    scenes: [{ id: "0", caption: "compile time 은 바꾸지 않고, load time 은 올릴 때 고쳐 쓰고, execution time 은 실행 중에 MMU 가 바꾼다.",
      svg: L.svg(W, 396, core, "세 가지 주소 변환 시점 비교") }]
  };

  // ── 예측하며 따라 하기 전용 그림. 문제 장면(q)은 답을 ? 로 가리고, 판정 뒤 장면(a)에서 보여 준다.
  var HI = ["0x200000", "0x300000", "0x400000", "0x500000"];   // 3번 문제: P1 을 0x500000 에 올린다
  // 범례도 문제 장면과 함께 보이므로, 6번의 답(MMU)을 적지 않는다
  var x = { title: "주소를 고쳐 쓰면 어디로 가나?", legend: [["va", "실행 파일의 주소"], ["pa", "물리 메모리"], ["hw", "CPU 안의 장치"], ["hl", "지금 바뀐 것"]], scenes: [] };
  function both(id, q, a) {
    x.scenes.push({ id: "q" + id, caption: q.caption, svg: draw(q) });
    x.scenes.push({ id: "a" + id, caption: a.caption, svg: draw(a) });
  }
  both("1",
    { caption: "load time: P1 을 물리 0x200000 에 올린다. 실행 파일은 0x100000 부터라서, 옮긴 거리를 먼저 구한다.", p2dim: true,
      mem: { 2: { lines: M.unknown1, hl: true } }, arrows: arrow(P1RIGHT, 2, VA, "va", "+ ?", 150), calc: "swap 0x10052d 는 어디로?" },
    { caption: "옮긴 거리는 0x200000 − 0x100000 = 0x100000 이다. swap 은 0x20052d 로, call 주소도 20052d 로 고쳐진다.", p2dim: true,
      mem: { 2: { lines: M.load1, hl: true } }, arrows: arrow(P1RIGHT, 2, VA, "va", "+0x100000", 150), calc: "0x10052d + 0x100000 = 0x20052d" });
  both("2",
    { caption: "load time: P2 를 물리 0x300000 에 올린다. main 안의 call 100320 도 고쳐 써야 한다.",
      mem: { 2: { lines: M.load1 }, 3: { lines: M.unknown2, hl: true } }, arrows: arrow(P1RIGHT, 2, VA, "va", "+0x100000", 150) + arrow(P2RIGHT, 3, VA, "va", "+ ?", 330), calc: "call 100320 은 무엇으로?" },
    { caption: "옮긴 거리는 0x300000 − 0x100000 = 0x200000 이다. call 100320 은 call 300320 이 된다.",
      mem: { 2: { lines: M.load1 }, 3: { lines: M.load2, hl: true } }, arrows: arrow(P1RIGHT, 2, VA, "va", "+0x100000", 150) + arrow(P2RIGHT, 3, VA, "va", "+0x200000", 330), calc: "0x100320 + 0x200000 = 0x300320" });
  both("3",
    { caption: "같은 load time 방식으로 P1 을 이번에는 물리 0x500000 에 올린다. 오른쪽 칸 이름이 0x200000~0x500000 으로 바뀌었다.", p2dim: true, slots: HI,
      mem: { 3: { lines: M.unknown1, hl: true } }, arrows: arrow(P1RIGHT, 3, VA, "va", "+ ?", 250), calc: "main 0x100559 는 어디로?" },
    { caption: "옮긴 거리는 0x500000 − 0x100000 = 0x400000 이다. main 은 0x500559 로 간다.", p2dim: true, slots: HI,
      mem: { 3: { lines: M.load5, hl: true } }, arrows: arrow(P1RIGHT, 3, VA, "va", "+0x400000", 250), calc: "0x100559 + 0x400000 = 0x500559" });
  both("4",
    { caption: "execution time: P1 을 물리 0x200000 에 올렸다. 이때 메모리 안의 call 명령에 적힌 주소는 무엇일까?", p2dim: true, mmu: "box",
      mem: { 2: { lines: ["0x200559 main:", "  call ??????"], hl: true } }, arrows: arrow(P1RIGHT, 2, VA, "va", "그대로?", 150), calc: "물리 메모리 안의 call 은?" },
    { caption: "execution time 방식은 실행 파일을 고쳐 쓰지 않는다. 물리 메모리에 올라간 main 안의 call 도 10052d 그대로다.", p2dim: true, mmu: "box",
      mem: { 2: { lines: ["0x200559 main:", "  call 10052d"], hl: true } }, arrows: arrow(P1RIGHT, 2, VA, "va", "그대로", 150), calc: "파일 그대로 → call 10052d" });
  both("5",
    { caption: "실행 중에 CPU 가 VA 0x10052d 로 점프한다. 이 주소는 실제로 물리 메모리의 어디일까?", p2dim: true, mmu: "box",
      mem: { 2: { lines: ["0x200559 main:", "  call 10052d"], hl: true } }, arrows: arrow(P1RIGHT, 2, VA, "va", "VA 0x10052d", 150), calc: "실제로 접근하는 물리 주소는?" },
    { caption: "CPU 안의 장치가 실행 중에 +0x100000 을 해서 물리 0x20052d 로 보낸다. load time 과 같은 결과를 매 접근마다 만든다.", p2dim: true, mmu: "box",
      mem: { 2: { lines: M.exec1, hl: true } }, arrows: arrow(P1RIGHT, 2, VA, "va", "VA 0x10052d", 150), calc: "0x10052d + 0x100000 = 0x20052d" });
  both("6",
    { caption: "execution time 방식에서는 메모리에 접근할 때마다 주소를 바꾼다. 이 일을 맡는 주체는 누구일까?", mmu: "q",
      mem: { 2: { lines: M.exec1 }, 3: { lines: M.exec2 } }, arrows: arrow(P1RIGHT, 2, VA, "va") + arrow(P2RIGHT, 3, VA, "va"), calc: "매 접근마다 주소를 바꾸는 것은?" },
    { caption: "매 접근마다 바꿔야 하므로 소프트웨어로는 너무 느리다. CPU 안의 하드웨어인 MMU 가 한다 (p.38).", mmu: "hl",
      mem: { 2: { lines: M.exec1 }, 3: { lines: M.exec2 } }, arrows: arrow(P1RIGHT, 2, VA, "va") + arrow(P2RIGHT, 3, VA, "va"), calc: "MMU (memory management unit)" });
  F["at-x"] = x;

  // ── 예측하며 따라 하기 (16진수로 답한다)
  P["at-x"] = {
    fig: "at-x",
    input: "hex",
    placeholder: "예: 0x1234ab",
    formatHint: "16진수로 적는다 (예: 0x1234ab).",
    steps: [
      { id: "1", answer: 0x20052d,
        text: "load time 방식으로 P1 을 물리 0x200000 에 올린다(실행 파일은 0x100000 부터). <code>swap</code> 의 주소 0x10052d 는 무엇으로 고쳐지나?",
        ok: "맞다. 0x200000 − 0x100000 = 0x100000 만큼 옮겼으므로 0x10052d + 0x100000 = 0x20052d 다.",
        no: "아니다. 정답은 0x20052d 다. 옮긴 거리 0x100000 을 더한다: 0x10052d + 0x100000 = 0x20052d.",
        hints: [[0x10052d, "load time 은 주소를 고쳐 쓴다. 그대로 두는 것은 execution time 이다."], [0x30052d, "물리 시작 주소(0x200000)를 통째로 더한 것이다. 실행 파일이 0x100000 부터라서 옮긴 거리는 0x100000 이다."]] },
      { id: "2", answer: 0x300320,
        text: "같은 방식으로 P2 를 물리 0x300000 에 올린다. main 안의 <code>call 100320</code> 은 무엇으로 고쳐지나?",
        ok: "맞다. 옮긴 거리 0x200000 을 더해 call 300320 이 된다. 명령 안에 적힌 주소도 고쳐 쓴다는 점이 load time 의 핵심이다.",
        no: "아니다. 정답은 0x300320 이다. 0x300000 − 0x100000 = 0x200000 을 더한다.",
        hints: [[0x100320, "load time 은 call 안의 주소까지 고쳐 쓴다."], [0x400320, "물리 시작 주소(0x300000)를 통째로 더한 것이다. 옮긴 거리는 0x200000 이다."]] },
      { id: "3", answer: 0x500559,
        text: "load time 방식으로 P1 을 이번에는 물리 0x500000 에 올린다면, main 의 주소 0x100559 는?",
        ok: "맞다. 옮긴 거리는 0x500000 − 0x100000 = 0x400000 이고, 0x100559 + 0x400000 = 0x500559 다.",
        no: "아니다. 정답은 0x500559 다. 옮긴 거리 0x400000 을 더한다.",
        hints: [[0x600559, "실행 파일이 0x100000 부터 시작하므로 옮긴 거리는 0x500000 이 아니라 0x400000 이다."]] },
      { id: "4", answer: 0x10052d, given: "왼쪽 실행 파일의 call 10052d 는 문제의 전제라서 가리지 않는다",
        text: "이번에는 execution time 방식으로 P1 을 물리 0x200000 에 올렸다. 물리 메모리에 들어 있는 <code>call</code> 명령에 적힌 주소는?",
        ok: "맞다. execution time 방식은 실행 파일을 고쳐 쓰지 않는다. 메모리 안의 명령은 여전히 call 10052d 다.",
        no: "아니다. 정답은 0x10052d 다. execution time 방식은 파일을 고쳐 쓰지 않고 그대로 올린다.",
        hints: [[0x20052d, "그것은 load time 의 답이다. execution time 은 실행할 때 바꾸지, 올릴 때 바꾸지 않는다."]] },
      { id: "5", answer: 0x20052d,
        text: "실행 중에 CPU 가 VA 0x10052d 로 점프한다. 실제로 접근하는 물리 주소는?",
        ok: "맞다. 실행 중에 +0x100000 을 해서 0x20052d 로 간다. 같은 결과를 load time 은 올릴 때, execution time 은 매번 만든다.",
        no: "아니다. 정답은 0x20052d 다. 실행 중에 0x100000 을 더한다.",
        hints: [[0x10052d, "그것은 변환 전의 가상 주소다. 실행 중에 여기에 0x100000 을 더한다."]] },
      { id: "6", answer: "MMU (하드웨어)", choices: ["컴파일러", "OS 의 로더", "MMU (하드웨어)"],
        text: "execution time 방식에서 메모리에 접근할 때마다 주소를 바꾸는 주체는?",
        ok: "맞다. 매 접근마다 바꿔야 하므로 소프트웨어로는 너무 느리다. CPU 안의 하드웨어인 MMU 가 한다(p.38).",
        no: "아니다. 정답은 MMU (하드웨어) 다. 주소를 고쳐 쓰는 로더는 load time 방식의 주체다." }
    ],
    summary: "load time 은 올릴 때 한 번 주소를 고쳐 쓰고, execution time 은 파일을 그대로 두고 MMU 가 매 접근마다 바꾼다. 결과로 나오는 물리 주소(0x20052d)는 같다."
  };
})(typeof window !== "undefined" ? window : globalThis);
