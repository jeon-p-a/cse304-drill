/* 13-2 왜 메모리를 가상화해야 하나 (13강 p.11~18).
 * p.13: OS 0~64KB, 프로그램 하나. p.14: OS, free, C(128~192KB), B(192~256KB), free, A(320~384KB), free, free (0~512KB).
 * p.13 과 p.14 는 둘 다 슬라이드 오른쪽 위에 "No virtualization" 이라고 적혀 있다. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  var LEGEND = [["va", "가상 주소 공간"], ["pa", "물리 메모리의 프로세스"], ["os", "OS"], ["exc", "문제"], ["hl", "지금 보는 것"]];
  var PM = { x: 300, y: 44, w: 110, h: 416 };

  function pm(regions, ticks, hl) {
    var o = L.text(PM.x + PM.w / 2, 26, "물리 메모리", "fg-t fg-t-b", "middle");
    var m = L.memmap({ x: PM.x, y: PM.y, w: PM.w, h: PM.h, start: 0, end: 512, side: "right", regions: regions, ticks: ticks, hl: hl });
    return { svg: o + m.svg, y: m.y };
  }
  var T512 = [[0, "0KB"], [64, "64KB"], [128, "128KB"], [192, "192KB"], [256, "256KB"], [320, "320KB"], [384, "384KB"], [448, "448KB"], [512, "512KB"]];
  var MULTI = [
    { from: 0, to: 64, cls: "fg-os", label: "OS", lcls: "fg-t fg-t-os fg-t-b" },
    { from: 64, to: 128, cls: "fg-free", label: "free", lcls: "fg-t fg-t-dim" },
    { from: 128, to: 192, cls: "fg-pa", label: "프로세스 C", lcls: "fg-t fg-t-pa fg-t-b" },
    { from: 192, to: 256, cls: "fg-pa", label: "프로세스 B", lcls: "fg-t fg-t-pa fg-t-b" },
    { from: 256, to: 320, cls: "fg-free", label: "free", lcls: "fg-t fg-t-dim" },
    { from: 320, to: 384, cls: "fg-pa", label: "프로세스 A", lcls: "fg-t fg-t-pa fg-t-b" },
    { from: 384, to: 448, cls: "fg-free", label: "free", lcls: "fg-t fg-t-dim" },
    { from: 448, to: 512, cls: "fg-free", label: "free", lcls: "fg-t fg-t-dim" }];
  function note(lines, y, cls) {
    return L.rect(16, y, 250, 24 + lines.length * 22, "fg-reg", 10) + L.lines(30, y + 28, lines, cls || "fg-t", "start", 22);
  }
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }

  // ① 가상화 없이 하나만 (p.13). problems 가 거짓이면 문제 칸을 ? 로 가린다.
  function s1(problems) {
    var m = pm([{ from: 0, to: 64, cls: "fg-os", label: "OS", lcls: "fg-t fg-t-os fg-t-b" }, { from: 64, to: 512, cls: "fg-pa", label: "지금 프로그램 하나", lcls: "fg-t fg-t-pa fg-t-b" }],
      [[0, "0KB"], [64, "64KB"], [512, "max"]], [64, 512]);
    return m.svg + note(["단일 프로그램 (p.13)", "가상화 없이 하나만 올린다", "초기 OS · 임베디드 시스템"], 60) +
      (problems ? note(["문제 두 가지", "• CPU 활용도가 낮다", "  (입출력을 기다리면 CPU 가 논다)", "• 메모리 공간이 낭비된다"], 220, "fg-t fg-t-exc")
                : note(["문제는 무엇일까?", "", "?"], 220, "fg-t fg-t-exc"));
  }
  // ② multiprogramming (p.14)
  function s2(hl, ask) {
    var m = pm(MULTI, T512, hl);
    return m.svg + note(["multiprogramming (p.14)", "가상화 없이 여럿을 올린다", "하나씩 잠깐 실행하고 바꾼다", ask ? "→ 무엇이 문제가 될까?" : "→ CPU · 메모리 효율이 오른다"], 60);
  }
  // ③ 문제 (p.14)
  function s3() {
    var m = pm(MULTI.map(function (r) { return r.label === "프로세스 A" ? Object.assign({}, r, { cls: "fg-exc", lcls: "fg-t fg-t-exc fg-t-b" }) : r; }), T512);
    var o = m.svg;
    o += L.poly([[PM.x - 6, m.y(160)], [270, m.y(160)], [270, m.y(352)], [PM.x - 2, m.y(352)]], "fg-line fg-line-exc", "exc");
    o += L.tag(270, m.y(256), "잘못된 접근", "fg-tag-exc");
    o += note(["문제 두 가지 (p.14)", "• C 가 A 의 메모리를 건드린다", "   → protection 문제", "• 올릴 때마다 주소가 바뀐다", "   → 관리가 어렵다"], 60, "fg-t");
    return o;
  }
  // ④ 해결 (p.15~17): 프로세스마다 private 주소 공간. named 가 거짓이면 "address translation" 이름표를 ? 로 가린다.
  function s4(named) {
    var m = pm(MULTI, T512);
    var o = m.svg;
    [["A", 70, 352], ["B", 250, 224], ["C", 410, 160]].forEach(function (p, i) {
      var y = p[1];
      o += L.rect(30, y, 110, 70, "fg-va", 8);
      o += L.text(85, y + 22, "프로세스 " + p[0], "fg-t fg-t-b", "middle");
      o += L.text(85, y + 44, "0KB ~ 16KB", "fg-t fg-t-mono", "middle");
      o += L.text(85, y + 62, named ? "(자기만의 공간)" : "( ? )", "fg-t fg-t-dim", "middle");
      var vx = 172 + i * 34;   // 화살표마다 세로선 위치를 달리해 겹치지 않게 한다
      o += L.poly([[140, y + 35], [vx, y + 35], [vx, m.y(p[2])], [PM.x - 2, m.y(p[2])]], "fg-line fg-line-va", "va");
    });
    o += L.tag(200, 40, named ? "address translation" : "?", "fg-tag-va");
    return o;
  }
  // p.18 의 이점 세 가지
  function benefits(show) {
    var o = L.text(W / 2, 28, "메모리 가상화의 이점 (p.18)", "fg-t fg-t-b", "middle");
    var B = [["memory efficiency", "여러 애플리케이션이 물리 메모리를", "나눠 쓰며 동시에 돈다"],
      ["protection", "프로세스와 OS 를 서로 격리하고", "다른 프로세스의 잘못된 접근을 막는다"],
      ["ease of programming", "프로세스마다 똑같은 모양의", "선형 주소 공간을 받는다"]];
    B.forEach(function (b, i) {
      var y = 50 + i * 112;
      o += L.rect(30, y, 400, 96, "fg-reg", 10);
      o += L.text(48, y + 30, (i + 1) + ". " + (show ? b[0] : "?"), "fg-t fg-t-b", "start");
      if (show) o += L.lines(48, y + 56, [b[1], b[2]], "fg-t", "start", 22);
    });
    if (show) o += L.rect(30, 392, 400, 44, "fg-free", 10) + L.text(W / 2, 420, "\"메모리 접근이 더 빨라진다\" 는 목록에 없다", "fg-t fg-t-exc fg-t-b", "middle");
    return o;
  }

  F["vm-main"] = {
    title: "메모리를 왜 가상화하나?",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "하나만",
        caption: "① 가상화가 없는 가장 단순한 방식은 OS 와 프로그램 하나만 올리는 것이다. 그 프로그램이 입출력을 기다리면 CPU 가 놀고, 남는 메모리도 쓰지 못한다 (p.13).",
        svg: L.svg(W, H, s1(true) + calc("하나만 올리면 CPU · 메모리가 낭비된다")) },
      { id: "2", label: "②", short: "여럿을 함께",
        caption: "② multiprogramming: 여러 프로세스를 물리 메모리에 함께 올리고, 하나씩 잠깐 실행하며 바꾼다. 아직 가상화는 없다 (p.14).",
        svg: L.svg(W, H, s2([128, 384]) + calc("여럿을 올려 CPU · 메모리 효율을 높인다")) },
      { id: "3", label: "③", short: "그 문제",
        caption: "③ 문제: 한 프로세스가 다른 프로세스의 메모리를 건드릴 수 있다(protection). 또 올릴 때마다 위치가 바뀌어 관리하기 어렵다.",
        svg: L.svg(W, H, s3() + calc("서로 침범한다 + 위치가 계속 바뀐다")) },
      { id: "4", label: "④", short: "가상화",
        caption: "④ 해결: 프로세스마다 0번지부터 시작하는 자기만의 주소 공간을 주고, OS 가 그것을 물리 메모리에 대응시킨다.",
        svg: L.svg(W, H, s4(true) + calc("가상 메모리 = 가상 주소 공간 + 주소 변환")) }
    ]
  };

  // 핵심 그림: CPU 는 시간으로, 메모리는 공간으로 나눈다
  function core() {
    var o = L.text(W / 2, 26, "자원을 나누는 두 방법", "fg-t fg-t-b", "middle");
    o += L.text(16, 70, "CPU: 시간으로 나눈다", "fg-t fg-t-b", "start");
    var seq = ["A", "B", "C", "A", "B", "C", "A"];
    seq.forEach(function (p, i) {
      o += L.rect(16 + i * 58, 84, 56, 40, "fg-pa", 4) + L.text(44 + i * 58, 110, p, "fg-t fg-t-pa fg-t-b", "middle");
    });
    o += L.poly([[16, 140], [420, 140]], "fg-line", "ink") + L.text(424, 145, "시간", "fg-t fg-t-dim", "start");
    o += L.text(16, 190, "메모리: 공간으로 나눈다", "fg-t fg-t-b", "start");
    var regs = [["OS", "fg-os", "fg-t fg-t-os fg-t-b"], ["A", "fg-pa", "fg-t fg-t-pa fg-t-b"], ["B", "fg-pa", "fg-t fg-t-pa fg-t-b"], ["C", "fg-pa", "fg-t fg-t-pa fg-t-b"], ["free", "fg-free", "fg-t fg-t-dim"]];
    regs.forEach(function (r, i) {
      o += L.rect(16 + i * 82, 204, 80, 60, r[1], 4) + L.text(56 + i * 82, 240, r[0], r[2], "middle");
    });
    o += L.poly([[16, 280], [420, 280]], "fg-line", "ink") + L.text(424, 285, "주소", "fg-t fg-t-dim", "start");
    o += L.lines(16, 330, ["메모리는 한 번에 여러 프로세스가 나눠 갖는다.", "그래서 서로의 칸을 침범하지 못하게 막고,", "각자 0번지부터 쓰는 것처럼 보이게 해야 한다."], "fg-t", "start", 24);
    o += L.text(W / 2, 430, "→ 메모리 가상화", "fg-t fg-t-calc", "middle");
    return L.svg(W, 445, o, "CPU 는 시간으로, 메모리는 공간으로 나누는 그림");
  }
  F["vm-core"] = {
    title: "CPU 는 시간으로, 메모리는 공간으로 나눈다",
    legend: [["pa", "프로세스"], ["os", "OS"]],
    scenes: [{ id: "0", caption: "CPU 는 프로세스들이 시간을 번갈아 쓰고, 메모리는 여러 프로세스가 동시에 칸을 나눠 갖는다 (수업 설명, 운체위키 기록).", svg: core() }]
  };

  // ── 예측하며 따라 하기 전용 그림. 문제 장면(q)은 답을 가리고, 판정 뒤 장면(a)에서 보여 준다.
  // 범례도 문제 장면과 함께 보이므로, 3번의 답(virtual address space)을 적지 않는다
  F["vm-x"] = {
    title: "무엇이 문제이고 무엇이 답인가?",
    legend: [["va", "프로세스마다 받은 공간"], ["pa", "물리 메모리의 프로세스"], ["os", "OS"], ["exc", "문제"], ["hl", "지금 보는 것"]],
    scenes: [
      { id: "q1", caption: "가상화 없이 프로그램 하나만 올렸다. 이 방식의 문제는 무엇일까?", svg: L.svg(W, H, s1(false) + calc("하나만 올리면 무엇이 문제일까?")) },
      { id: "a1", caption: "프로그램이 입출력을 기다리는 동안 대신 실행할 프로그램이 없어 CPU 가 논다. 남는 메모리도 쓰지 못한다 (p.13).", svg: L.svg(W, H, s1(true) + calc("CPU 활용도가 낮고, 메모리가 낭비된다")) },
      { id: "q2", caption: "가상화 없이 여러 프로세스를 함께 올렸다. 효율은 올랐는데, 무엇이 새로 문제가 될까?", svg: L.svg(W, H, s2(null, true) + calc("여럿을 그대로 올리면 무엇이 문제일까?")) },
      { id: "a2", caption: "한 프로세스의 잘못된 접근이 다른 프로세스의 메모리를 건드린다. 중요한 protection 문제다 (p.14).", svg: L.svg(W, H, s3() + calc("protection 문제 + 위치가 계속 바뀐다")) },
      { id: "q3", caption: "프로세스마다 0번지부터 시작하는 공간을 주고, OS 가 물리 메모리에 대응시킨다. 두 부분의 이름은 무엇일까?", svg: L.svg(W, H, s4(false) + calc("가상 메모리 = ① ? + ② ?")) },
      { id: "a3", caption: "① 은 프로세스마다 private 한 virtual address space, ② 는 그것을 물리 메모리에 대응시키는 address translation 이다 (p.16).", svg: L.svg(W, H, s4(true) + calc("가상 메모리 = 가상 주소 공간 + 주소 변환")) },
      { id: "q4", caption: "p.18 은 메모리 가상화의 이점을 세 가지 꼽는다. 무엇일까?", svg: L.svg(W, H, benefits(false) + calc("이점 세 가지는?")) },
      { id: "a4", caption: "이점은 memory efficiency, protection, ease of programming 셋이다. 접근 속도가 빨라진다는 말은 없다 (p.18).", svg: L.svg(W, H, benefits(true) + calc("efficiency · protection · ease of programming")) }
    ]
  };

  P["vm-x"] = {
    fig: "vm-x",
    steps: [
      { id: "1", answer: "CPU 활용도가 낮고 메모리가 낭비된다",
        choices: ["CPU 활용도가 낮고 메모리가 낭비된다", "프로세스끼리 서로 침범한다", "주소 변환이 너무 느리다"],
        text: "물리 메모리에 프로그램 하나만 올리는 방식(p.13)의 문제는?",
        ok: "맞다. p.13 의 두 문제는 poor CPU utilization 과 memory space waste 다. 그 프로그램이 입출력을 기다리면 CPU 가 논다.",
        no: "아니다. p.13 의 문제는 CPU 활용도가 낮고 메모리가 낭비된다는 것이다. 사용자 프로그램이 하나뿐이라 프로세스끼리 침범하는 일은 없다." },
      { id: "2", answer: "protection 문제", choices: ["protection 문제", "CPU 가 놀게 된다", "메모리가 모자라 하나도 못 올린다"],
        text: "가상화 없이 여러 프로세스를 물리 메모리에 함께 올리면 생기는 중요한 문제는?",
        ok: "맞다. 다른 프로세스의 잘못된 접근(errant access)을 막지 못하는 protection 문제다 (p.14).",
        no: "아니다. 정답은 protection 문제다. 여럿을 올리면 CPU 활용도는 오히려 오른다 (p.14)." },
      { id: "3", answer: "virtual address space + address translation",
        choices: ["virtual address space + address translation", "physical memory + free list", "CPU + MMU"],
        text: "슬라이드의 식 Virtual Memory = ① + ② 에서 ①과 ②는?",
        ok: "맞다. 프로세스마다 private 한 virtual address space 와, 그것을 물리 메모리에 대응시키는 address translation 이다 (p.16).",
        no: "아니다. 정답은 virtual address space + address translation 이다 (p.16)." },
      { id: "4", answer: "메모리 접근이 더 빨라진다",
        choices: ["memory efficiency", "protection", "ease of programming", "메모리 접근이 더 빨라진다"],
        text: "메모리 가상화의 이점(p.18)이 아닌 것은?",
        ok: "맞다. p.18 의 이점은 memory efficiency, protection, ease of programming 셋이다. 접근 속도가 빨라지는 것은 이점 목록에 없다.",
        no: "아니다. p.18 의 이점은 memory efficiency, protection, ease of programming 이다. 정답은 '메모리 접근이 더 빨라진다'이다." }
    ],
    summary: "하나만 올리면 낭비, 여럿을 그대로 올리면 침범이 문제다. 둘 다 가상화가 없는 방식이다. 그래서 프로세스마다 자기 주소 공간을 주고 OS 가 물리 메모리에 대응시킨다."
  };
})(typeof window !== "undefined" ? window : globalThis);
