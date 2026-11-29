/* 13-6 OS 가 할 일과 남는 문제 (13강 p.50~55).
 * 물리 메모리 64KB 를 16KB 칸 넷으로 본다: OS 0~16KB, 나머지 16KB · 32KB · 48KB 칸이 처음에는 비어 있다(p.51).
 * A 는 32KB 칸, B 는 48KB 칸에 올라간다(p.52, p.54). */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  var LEGEND = [["pa", "물리 메모리"], ["os", "OS 가 관리하는 것"], ["hw", "CPU 레지스터"], ["hl", "지금 바뀐 것"]];
  var MEM = { x: 300, y: 50, w: 110, h: 400 };      // 0~64KB

  // s: free(남은 칸 목록, "?" 이면 가림), freeHL(강조할 칸), A/B(그 칸에 프로세스가 있나), memHL(강조할 메모리 칸 시작 KB),
  //    regs({base, bounds, hl}), pcbA/pcbB({base, bounds, hl}), arrow, calc
  function draw(s) {
    var o = "";
    o += L.text(MEM.x + MEM.w / 2, 30, "물리 메모리", "fg-t fg-t-b", "middle");
    var regions = [{ from: 0, to: 16, cls: "fg-os", label: "OS", lcls: "fg-t fg-t-os fg-t-b" }];
    [16, 32, 48].forEach(function (k) {
      var who = s.A === k ? "A" : s.B === k ? "B" : null;
      regions.push({ from: k, to: k + 16, cls: who ? "fg-pa" : "fg-free", label: who ? "프로세스 " + who : "비어 있음", lcls: who ? "fg-t fg-t-pa fg-t-b" : "fg-t fg-t-dim" });
    });
    var mm = L.memmap({ x: MEM.x, y: MEM.y, w: MEM.w, h: MEM.h, start: 0, end: 64, regions: regions, side: "right",
      ticks: [[0, "0KB"], [16, "16KB"], [32, "32KB"], [48, "48KB"], [64, "64KB"]],
      hl: s.memHL !== undefined ? [s.memHL, s.memHL + 16] : null });
    o += mm.svg;

    // free list (p.51: "A list of the range of the physical memory which are not in use")
    o += L.text(16, 30, "free list (OS)", "fg-t fg-t-b", "start");
    o += L.rect(12, 42, 150, 150, "fg-os", 10);
    if (s.free === "?") o += L.text(87, 124, "?", "fg-t fg-t-b fg-t-big", "middle");
    else {
      (s.free || []).forEach(function (k, i) {
        var hl = (s.freeHL || []).indexOf(k) >= 0;
        o += L.rect(26, 56 + i * 42, 122, 32, hl ? "fg-reg fg-hlfill" : "fg-reg", 6) + L.text(87, 77 + i * 42, k + "KB 칸", "fg-t fg-t-mono", "middle");
      });
      if (!(s.free || []).length) o += L.text(87, 120, "(비어 있음)", "fg-t fg-t-dim", "middle");
    }

    // CPU 레지스터
    o += L.text(16, 224, "CPU 레지스터", "fg-t fg-t-b", "start");
    o += L.rect(12, 236, 150, 74, s.regs && s.regs.hl ? "fg-hw fg-hl" : "fg-hw", 10);
    var r = s.regs || {};
    o += L.text(24, 263, "base", "fg-t", "start") + L.text(150, 263, r.base || "-", "fg-t fg-t-mono fg-t-b", "end");
    o += L.text(24, 292, "bounds", "fg-t", "start") + L.text(150, 292, r.bounds || "-", "fg-t fg-t-mono fg-t-b", "end");

    // PCB (p.54)
    [["pcbA", "A 의 PCB", 342], ["pcbB", "B 의 PCB", 424]].forEach(function (p) {
      var v = s[p[0]];
      o += L.text(16, p[2] - 8, p[1], "fg-t fg-t-b", "start");
      o += L.rect(12, p[2], 150, 54, v && v.hl ? "fg-os fg-hlfill" : "fg-os", 8);
      o += L.text(24, p[2] + 22, "base", "fg-t", "start") + L.text(150, p[2] + 22, v ? v.base : "-", "fg-t fg-t-mono", "end");
      o += L.text(24, p[2] + 44, "bounds", "fg-t", "start") + L.text(150, p[2] + 44, v ? v.bounds : "-", "fg-t fg-t-mono", "end");
    });
    if (s.arrow) o += s.arrow;
    if (s.calc) o += L.text(W / 2, H - 10, s.calc, "fg-t fg-t-calc", "middle");
    return L.svg(W, H, o, s.aria || "");
  }
  // 레지스터 → A 의 PCB 로 저장, B 의 PCB → 레지스터로 복원하는 화살표
  var SAVE = L.poly([[170, 286], [200, 286], [200, 369], [170, 369]], "fg-line fg-line-os", "os") + L.text(206, 332, "저장", "fg-t fg-t-os", "start");
  var RESTORE = L.poly([[170, 451], [240, 451], [240, 262], [170, 262]], "fg-line fg-line-os", "os") + L.text(246, 400, "복원", "fg-t fg-t-os", "start");
  var SWITCH = SAVE + RESTORE;

  F["os-main"] = {
    title: "OS 는 언제 무엇을 하나?",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "시작: 빈 칸 찾기",
        caption: "① 프로세스 A 를 시작할 때, OS 는 free list 에서 비어 있는 칸(16KB · 32KB · 48KB)을 찾는다.",
        svg: draw({ free: [16, 32, 48], freeHL: [16, 32, 48], calc: "free list = 쓰지 않는 물리 메모리 구간의 목록" }) },
      { id: "2", label: "②", short: "올리고 설정",
        caption: "② 32KB 칸에 A 를 올리고 free list 에서 뺀다. 레지스터에는 base 32KB, bounds 16KB 를 넣는다.",
        svg: draw({ free: [16, 48], A: 32, memHL: 32, regs: { base: "32KB", bounds: "16KB", hl: true }, calc: "A 실행: base = 32KB, bounds = 16KB" }) },
      { id: "3", label: "③", short: "context switch",
        caption: "③ A 에서 B 로 바꿀 때, OS 는 A 의 base · bounds 를 A 의 PCB 에 저장하고, B 의 값을 PCB 에서 꺼내 레지스터에 넣는다.",
        svg: draw({ free: [16], A: 32, B: 48, memHL: 48, regs: { base: "48KB", bounds: "16KB", hl: true }, pcbA: { base: "32KB", bounds: "16KB", hl: true }, pcbB: { base: "48KB", bounds: "16KB" }, arrow: SWITCH, calc: "레지스터는 한 쌍뿐 → 나머지는 PCB 에" }) },
      { id: "4", label: "④", short: "종료: 반납",
        caption: "④ A 가 끝나면 OS 는 A 가 쓰던 32KB 칸을 free list 에 되돌린다. 다음 프로세스가 그 칸을 쓸 수 있다.",
        svg: draw({ free: [16, 32], freeHL: [32], B: 48, memHL: 32, regs: { base: "48KB", bounds: "16KB" }, pcbB: { base: "48KB", bounds: "16KB" }, calc: "종료 = 메모리를 free list 에 반납" }) }
    ]
  };

  // ⑤ 한계: 64비트 리눅스의 실제 주소 공간 (p.55)
  function limit() {
    var o = L.text(110, 30, "실제 주소 공간 (64비트 리눅스)", "fg-t fg-t-b", "middle");
    var mm = L.memmap({ x: 50, y: 50, w: 120, h: 400, start: 0, end: 100, side: "left",
      regions: [{ from: 0, to: 8, cls: "fg-va", label: "code" }, { from: 8, to: 14, cls: "fg-va", label: "data" }, { from: 14, to: 20, cls: "fg-va", label: "heap" },
        { from: 20, to: 90, cls: "fg-free", label: "(free)", lcls: "fg-t fg-t-dim" }, { from: 90, to: 100, cls: "fg-va", label: "stack" }],
      ticks: [] });
    o += mm.svg;
    o += L.poly([[178, mm.y(20)], [190, mm.y(20)], [190, mm.y(90)], [178, mm.y(90)]], "fg-line fg-line-exc", null) + L.tag(232, mm.y(55), "128 TB", "fg-tag-exc");
    o += L.text(380, 30, "물리 메모리", "fg-t fg-t-b", "middle");
    o += L.rect(330, 50, 100, 120, "fg-pa", 6) + L.lines(380, 100, ["주소 공간보다", "훨씬 작다"], "fg-t fg-t-pa fg-t-b", "middle", 20);
    o += L.lines(380, 220, ["base and bounds 는", "주소 공간을", "통째로 올린다"], "fg-t", "middle", 20);
    o += L.lines(380, 310, ["빈 칸(free)까지", "물리 메모리를", "차지한다"], "fg-t fg-t-exc fg-t-b", "middle", 20);
    o += L.text(W / 2, H - 10, "빈 공간까지 물리 메모리를 차지한다 (p.55)", "fg-t fg-t-calc", "middle");
    return L.svg(W, H, o, "64비트 주소 공간의 빈 공간이 물리 메모리를 차지하는 문제");
  }
  F["os-main"].scenes.push({ id: "5", label: "⑤", short: "한계",
    caption: "⑤ 실제 주소 공간은 매우 크다. 가운데 128 TB 의 빈 공간까지 통째로 올려야 하므로 base and bounds 로는 감당할 수 없다.",
    svg: limit() });

  F["os-core"] = {
    title: "OS 가 관리하는 것: free list 와 PCB",
    legend: LEGEND.slice(0, 3),
    scenes: [{ id: "0", caption: "OS 는 free list 로 빈 칸을 관리하고, 지금 실행 중이 아닌 프로세스의 base · bounds 는 PCB 에 보관한다.",
      svg: draw({ free: [16], A: 32, B: 48, regs: { base: "48KB", bounds: "16KB" }, pcbA: { base: "32KB", bounds: "16KB" }, pcbB: { base: "48KB", bounds: "16KB" }, calc: "B 실행 중, A 의 값은 PCB 에" }) }]
  };

  // ── 예측하며 따라 하기 전용 그림. 문제 장면(q)은 묻는 값을 ? 로 가리고, 판정 뒤 장면(a)에서 보여 준다.
  var Q = "?", K16 = "16KB";
  var x = { title: "A 와 B 를 번갈아 실행하면?", legend: LEGEND, scenes: [] };
  function both(id, q, a) {
    x.scenes.push({ id: "q" + id, caption: q.caption, svg: draw(q) });
    x.scenes.push({ id: "a" + id, caption: a.caption, svg: draw(a) });
  }
  both("1",
    { caption: "OS 가 free list 의 32KB 칸을 골라 A 를 올렸다. A 를 실행하려면 레지스터에 무엇을 넣어야 할까?",
      free: [16, 32, 48], freeHL: [32], A: 32, memHL: 32, regs: { base: Q, bounds: K16, hl: true }, calc: "A 의 base = ?" },
    { caption: "base 는 A 가 올라간 칸의 시작 주소 32KB(32768)다. bounds 는 칸의 길이 16KB 다.",
      free: [16, 32, 48], freeHL: [32], A: 32, memHL: 32, regs: { base: "32KB", bounds: K16, hl: true }, calc: "base = 32KB = 32768" });
  both("2",
    { caption: "A 가 32KB 칸을 차지했다. 이제 free list 에는 어떤 칸이 남을까?",
      free: Q, A: 32, regs: { base: "32KB", bounds: K16 }, calc: "free list = ?" },
    { caption: "쓴 칸(32KB)은 free list 에서 빠진다. 16KB 칸과 48KB 칸이 남는다 (p.52).",
      free: [16, 48], A: 32, regs: { base: "32KB", bounds: K16 }, calc: "free list = 16KB, 48KB" });
  // context switch 는 A 저장 → B 복원 순서다 (p.54, OSTEP 그림 15.6)
  both("3",
    { caption: "B 가 48KB 칸에 올라가 있다. A 에서 B 로 바꾸려 한다. 레지스터의 A 값(32KB)은 곧 덮어써진다. 그 전에 어디에 둘까?",
      free: [16], A: 32, B: 48, regs: { base: "32KB", bounds: K16, hl: true }, pcbB: { base: "48KB", bounds: K16 }, calc: "A 의 base 32KB 는 어디에?" },
    { caption: "레지스터는 한 쌍뿐이라, 먼저 A 의 base · bounds 를 A 의 PCB 에 저장한다 (p.54).",
      free: [16], A: 32, B: 48, regs: { base: "32KB", bounds: K16 }, pcbA: { base: "32KB", bounds: K16, hl: true }, pcbB: { base: "48KB", bounds: K16 }, arrow: SAVE, calc: "① A 의 PCB 에 저장" });
  both("4",
    { caption: "이제 B 를 실행한다. B 의 PCB 에서 값을 꺼내 레지스터에 넣으면 base 는 얼마가 될까?",
      free: [16], A: 32, B: 48, memHL: 48, regs: { base: Q, bounds: Q, hl: true }, pcbA: { base: "32KB", bounds: K16 }, pcbB: { base: "48KB", bounds: K16 }, calc: "복원 직후 base = ?" },
    { caption: "B 의 PCB 에 있던 base 48KB(49152)를 레지스터로 복원한다. 이제 B 의 주소는 이 값으로 바뀐다 (p.54).",
      free: [16], A: 32, B: 48, memHL: 48, regs: { base: "48KB", bounds: K16, hl: true }, pcbA: { base: "32KB", bounds: K16 }, pcbB: { base: "48KB", bounds: K16, hl: true }, arrow: RESTORE, calc: "② 복원: base = 48KB = 49152" });
  both("5",
    { caption: "B 가 실행 중이다. B 가 가상 주소 1000 을 읽으면 MMU 는 지금 레지스터의 값으로 바꾼다.",
      free: [16], A: 32, B: 48, regs: { base: "48KB", bounds: K16, hl: true }, pcbA: { base: "32KB", bounds: K16 }, pcbB: { base: "48KB", bounds: K16 }, calc: "VA 1000 → PA = ?" },
    { caption: "1000 < 16384 이라 통과하고, 지금 base 인 49152 를 더해 50152 가 된다. B 의 칸(48KB~64KB) 안이다.",
      free: [16], A: 32, B: 48, memHL: 48, regs: { base: "48KB", bounds: K16, hl: true }, pcbA: { base: "32KB", bounds: K16 }, pcbB: { base: "48KB", bounds: K16 }, calc: "1000 + 49152 = 50152" });
  both("6",
    { caption: "이제 A 가 종료된다. OS 는 A 가 쓰던 칸을 어떻게 할까? 종료 뒤의 free list 를 생각한다.",
      free: Q, A: 32, B: 48, memHL: 32, regs: { base: "48KB", bounds: K16 }, pcbB: { base: "48KB", bounds: K16 }, calc: "A 종료 뒤 free list = ?" },
    { caption: "A 가 쓰던 32KB 칸만 free list 로 되돌린다. 48KB 칸은 B 가 아직 쓰고 있다 (p.53).",
      free: [16, 32], freeHL: [32], B: 48, memHL: 32, regs: { base: "48KB", bounds: K16 }, pcbB: { base: "48KB", bounds: K16 }, calc: "free list = 16KB, 32KB" });
  F["os-x"] = x;

  // ── 예측하며 따라 하기
  P["os-x"] = {
    fig: "os-x",
    placeholder: "예: 20KB 또는 20480",
    formatHint: "숫자나 KB 로 적는다 (예: 20KB, 20480).",
    steps: [
      { id: "1", answer: 32 * 1024,
        text: "free list 가 16KB · 32KB · 48KB 칸이고, OS 가 A 를 32KB 칸에 올렸다. A 를 실행할 때 base 레지스터의 값은?",
        ok: "맞다. base 는 A 가 올라간 물리 구간의 시작 주소 32KB(32768)다.",
        no: "아니다. 정답은 32KB(32768)다. base 는 올라간 칸의 시작 주소다.",
        hints: [[16 * 1024, "16KB 는 bounds(길이)다. base 는 시작 주소다."], [48 * 1024, "48KB 는 그 칸의 끝 주소다. base 는 시작 주소다."]] },
      { id: "2", answer: "16KB, 48KB", choices: ["16KB, 48KB", "16KB, 32KB, 48KB", "32KB"],
        text: "A 를 올린 뒤 free list 에 남는 칸은?",
        ok: "맞다. 32KB 칸을 썼으므로 free list 에서 빠지고 16KB · 48KB 칸이 남는다 (p.52).",
        no: "아니다. 정답은 16KB, 48KB 다. 쓴 칸(32KB)은 free list 에서 뺀다." },
      { id: "3", answer: "A 의 PCB", choices: ["A 의 PCB", "B 의 PCB", "free list", "물리 메모리 0번지"],
        text: "B 가 48KB 칸에 올라가 있다. A 에서 B 로 context switch 할 때, OS 는 먼저 A 의 base 값(32KB)을 어디에 저장하나?",
        ok: "맞다. 레지스터는 한 쌍뿐이라 실행 중이 아닌 A 의 값은 A 의 PCB 에 보관한다 (p.54).",
        no: "아니다. 정답은 A 의 PCB 다. 프로세스마다 자기 PCB 에 base · bounds 를 저장한다." },
      { id: "4", answer: 48 * 1024,
        text: "그다음 B 의 PCB 에서 값을 복원한 직후, base 레지스터의 값은?",
        ok: "맞다. B 의 PCB 에 있던 base 48KB(49152)를 레지스터에 넣는다 (p.54).",
        no: "아니다. 정답은 48KB(49152)다. 이제 B 가 실행되므로 B 의 값을 레지스터에 넣는다.",
        hints: [[32 * 1024, "32KB 는 A 의 base 다. 이 값은 방금 A 의 PCB 에 저장했다."]] },
      { id: "5", answer: 48 * 1024 + 1000,
        text: "B 가 실행 중일 때 B 의 가상 주소 1000 의 물리 주소는?",
        ok: "맞다. 1000 < 16384 이므로 통과하고, 49152 + 1000 = 50152 다.",
        no: "아니다. 정답은 50152 다. B 의 base 48KB(49152)에 1000 을 더한다.",
        hints: [[32 * 1024 + 1000, "A 의 base 를 더했다. 지금 레지스터에는 B 의 값이 들어 있다."], [1000, "base 를 더하기 전의 가상 주소다."]] },
      { id: "6", answer: "16KB, 32KB", choices: ["16KB", "16KB, 32KB", "32KB, 48KB"],
        text: "이제 A 가 종료된다. 종료 뒤 free list 는?",
        ok: "맞다. A 가 쓰던 32KB 칸을 되돌려 16KB · 32KB 칸이 된다. 48KB 칸은 B 가 쓰고 있다 (p.53).",
        no: "아니다. 정답은 16KB, 32KB 다. 종료한 A 의 칸(32KB)만 되돌린다. 48KB 칸은 B 가 아직 쓴다." }
    ],
    summary: "시작 때는 free list 에서 칸을 찾아 빼고, context switch 때는 base · bounds 를 PCB 에 저장 · 복원하고, 종료 때는 칸을 free list 에 되돌린다."
  };
})(typeof window !== "undefined" ? window : globalThis);
