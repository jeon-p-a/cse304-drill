/* 13-5 base and bounds 의 그림 세 개와 예측 문제 데이터.
 * 숫자는 슬라이드 p.41~49 와 같다: 주소 공간 16KB, base 32KB, bounds 16KB, %ebx = 15KB, x = 3000. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 530;
  var AS = { x: 52, y: 44, w: 80, h: 420 };   // 가상 주소 공간 0~16KB (1KB = 26.25px)
  var PM = { x: 310, y: 44, w: 80, h: 420 };  // 물리 메모리 0~64KB (1KB = 6.5625px)
  var MMU = { x: 156, y: 156, w: 130, h: 190 };
  var CMP = { x: 191, y: 262, r: 18 };          // 비교기 "<"
  var ADD = { x: 253, y: 262, r: 16 };          // 덧셈기 "+"
  var EXC = { x: 156, y: 392, w: 104, h: 50 };
  var VX = 142;                                 // 입력선이 내려가는 세로 위치 (주소 공간과 exception 상자 사이)
  var BASE = 32 * 1024, BOUNDS = 16 * 1024;

  function asY(kb) { return AS.y + (kb * AS.h) / 16; }
  function pmY(kb) { return PM.y + (kb * PM.h) / 64; }
  var ROWS = { 128: 54, 132: 70, 135: 86 };     // 코드 칸 안 명령어 줄의 세로 가운데
  var XMID = asY(15);                           // x 가 놓인 15KB

  var LEGEND = [["va", "가상 주소"], ["pa", "물리 주소"], ["os", "OS 가 하는 일"], ["hw", "하드웨어(MMU)"], ["exc", "예외"], ["hl", "지금 바뀐 것"]];

  // s: 장면 상태. 켜진 항목만 그린다.
  //   asHL 주소 공간 강조 / rows 명령어 줄 표시 / src 강조할 출처(128·132·135·"x")
  //   regs "empty" | "set" | "hl" / placed 물리 메모리에 올라갔나 / placeHL 올라간 자리 강조 / osSet OS 가 레지스터를 채우는 화살표
  //   va {y, label, exc} 입력 화살표 / cmp "hl" | "fail" / add true 이면 덧셈과 출력 / pa {kb, tag} / exc 예외 경로 / mmuOff MMU 흐리게 / note MMU 안 메모
  //   calc 맨 아래 계산 줄 / xval 변수 x 의 값 (store 뒤에는 3003)
  function draw(s) {
    var o = "";
    o += L.text(AS.x + AS.w / 2, 24, "가상 주소 공간", "fg-t fg-t-b", "middle");
    o += L.text(MMU.x + MMU.w / 2, 24, "MMU", "fg-t fg-t-b", "middle");
    o += L.text(PM.x + PM.w / 2, 24, "물리 메모리", "fg-t fg-t-b", "middle");

    // ── 가상 주소 공간 (p.46 배치: code 0~2KB, heap 2~4KB, free 4~14KB, stack 14~16KB)
    o += L.rect(AS.x, asY(0), AS.w, asY(2) - asY(0), "fg-va");
    o += L.rect(AS.x, asY(2), AS.w, asY(4) - asY(2), "fg-va");
    o += L.rect(AS.x, asY(4), AS.w, asY(14) - asY(4), "fg-free");
    o += L.rect(AS.x, asY(14), AS.w, asY(16) - asY(14), "fg-va");
    if (s.rows) {
      [128, 132, 135].forEach(function (a) {
        var hl = s.src === a;
        if (hl) o += L.rect(AS.x + 2, ROWS[a] - 8, AS.w - 4, 16, "fg-hlfill", 3);
        o += L.text(AS.x + 6, ROWS[a] + 5, a + (a === 132 ? " addl" : " movl"), "fg-t fg-t-mono" + (hl ? " fg-t-b" : ""), "start");
      });
    } else {
      o += L.text(AS.x + AS.w / 2, (asY(0) + asY(2)) / 2 + 5, "code", "fg-t", "middle");
    }
    o += L.text(AS.x + AS.w / 2, (asY(2) + asY(4)) / 2 + 5, "heap", "fg-t", "middle");
    o += L.text(AS.x + AS.w / 2, (asY(4) + asY(14)) / 2 + 5, "(free)", "fg-t fg-t-dim", "middle");
    if (s.rows) {
      var xhl = s.src === "x";
      o += L.rect(AS.x + 4, XMID - 9, AS.w - 8, 18, xhl ? "fg-hlfill" : "fg-cell", 3);
      o += L.text(AS.x + AS.w / 2, XMID + 5, "x=" + (s.xval || 3000), "fg-t fg-t-mono" + (xhl ? " fg-t-b" : ""), "middle");
    } else {
      o += L.text(AS.x + AS.w / 2, XMID + 5, "stack", "fg-t", "middle");
    }
    if (s.asHL) o += L.rect(AS.x - 3, AS.y - 3, AS.w + 6, AS.h + 6, "fg-hl", 4);
    [[0, "0KB"], [2, "2KB"], [4, "4KB"], [14, "14KB"], [16, "16KB"]].forEach(function (t) {
      o += L.text(AS.x - 6, asY(t[0]) + 5, t[1], "fg-t fg-t-dim", "end");
    });

    // ── 물리 메모리 (p.41: OS 0~16KB, 16~32KB 비어 있음, 프로세스 32~48KB, 48~64KB 비어 있음)
    o += L.rect(PM.x, pmY(0), PM.w, pmY(16) - pmY(0), "fg-os");
    o += L.text(PM.x + PM.w / 2, (pmY(0) + pmY(16)) / 2 + 5, "OS", "fg-t fg-t-os fg-t-b", "middle");
    o += L.rect(PM.x, pmY(16), PM.w, pmY(32) - pmY(16), "fg-free");
    o += L.text(PM.x + PM.w / 2, (pmY(16) + pmY(32)) / 2 + 5, "비어 있음", "fg-t fg-t-dim", "middle");
    if (s.placed) {
      o += L.rect(PM.x, pmY(32), PM.w, pmY(34) - pmY(32), "fg-pa");
      o += L.rect(PM.x, pmY(34), PM.w, pmY(36) - pmY(34), "fg-pa");
      o += L.rect(PM.x, pmY(36), PM.w, pmY(46) - pmY(36), "fg-pa-free");
      o += L.rect(PM.x, pmY(46), PM.w, pmY(48) - pmY(46), "fg-pa");
      o += L.text(PM.x + PM.w / 2, (pmY(36) + pmY(46)) / 2 + 5, "프로세스", "fg-t fg-t-pa fg-t-b", "middle");
      if (s.placeHL) o += L.rect(PM.x - 3, pmY(32) - 3, PM.w + 6, pmY(48) - pmY(32) + 6, "fg-hl", 4);
    } else {
      o += L.rect(PM.x, pmY(32), PM.w, pmY(48) - pmY(32), "fg-free");
      o += L.text(PM.x + PM.w / 2, (pmY(32) + pmY(48)) / 2 + 5, "비어 있음", "fg-t fg-t-dim", "middle");
    }
    o += L.rect(PM.x, pmY(48), PM.w, pmY(64) - pmY(48), "fg-free");
    o += L.text(PM.x + PM.w / 2, (pmY(48) + pmY(64)) / 2 + 5, "비어 있음", "fg-t fg-t-dim", "middle");
    [[0, "0KB"], [16, "16KB"], [32, "32KB"], [48, "48KB"], [64, "64KB"]].forEach(function (t) {
      o += L.text(PM.x + PM.w + 6, pmY(t[0]) + 5, t[1], "fg-t fg-t-dim", "start");
    });

    // ── MMU
    var off = s.mmuOff ? " fg-off" : "";
    o += '<g class="' + off.trim() + '">';
    o += L.rect(MMU.x, MMU.y, MMU.w, MMU.h, "fg-hw", 8);
    var regCls = s.regs === "hl" ? "fg-reg fg-hlfill" : "fg-reg";
    o += L.rect(164, 168, 54, 46, regCls, 4) + L.text(191, 186, "bounds", "fg-t", "middle");
    o += L.rect(226, 168, 54, 46, regCls, 4) + L.text(253, 186, "base", "fg-t", "middle");
    var vb = s.regs === "empty" ? "?" : "16KB", vs = s.regs === "empty" ? "?" : "32KB";
    o += L.text(191, 207, vb, "fg-t fg-t-mono fg-t-b", "middle") + L.text(253, 207, vs, "fg-t fg-t-mono fg-t-b", "middle");
    o += L.poly([[191, 214], [191, 242]], "fg-line", "ink");
    o += L.poly([[253, 214], [253, 244]], "fg-line", "ink");
    var cmpCls = s.cmp === "hl" ? "fg-hw fg-hl" : s.cmp === "fail" ? "fg-exc fg-hl-exc" : "fg-hw";
    o += L.diamond(CMP.x, CMP.y, CMP.r, cmpCls) + L.text(CMP.x, CMP.y + 6, "<", "fg-t fg-t-b fg-t-big", "middle");
    o += L.circle(ADD.x, ADD.y, ADD.r, s.add ? "fg-hw fg-hl" : "fg-hw") + L.text(ADD.x, ADD.y + 6, "+", "fg-t fg-t-b fg-t-big", "middle");
    o += L.poly([[209, 262], [235, 262]], s.add ? "fg-line fg-line-pa" : "fg-line fg-line-faint", s.add ? "pa" : "ink");
    o += L.text(222, 253, "yes", "fg-t fg-t-dim", "middle");
    o += L.text(199, 300, "no", "fg-t fg-t-dim", "start");
    if (s.note) o += L.text(MMU.x + MMU.w / 2, 330, s.note, "fg-t fg-t-b", "middle");
    o += "</g>";

    // ── 예외 경로
    var excOn = !!s.exc;
    o += L.poly([[191, 280], [191, EXC.y - 2]], excOn ? "fg-line fg-line-exc" : "fg-line fg-line-faint", excOn ? "exc" : "ink");
    o += L.rect(EXC.x, EXC.y, EXC.w, EXC.h, excOn ? "fg-exc fg-hl-exc" : "fg-free", 6);
    o += L.text(EXC.x + EXC.w / 2, EXC.y + 21, "exception", "fg-t" + (excOn ? " fg-t-exc fg-t-b" : " fg-t-dim"), "middle");
    o += L.text(EXC.x + EXC.w / 2, EXC.y + 40, "OS 가 처리", "fg-t" + (excOn ? " fg-t-exc" : " fg-t-dim"), "middle");

    // ── 입력 화살표 (가상 주소)
    if (s.va) {
      var cls = s.va.exc ? "fg-line fg-line-exc" : "fg-line fg-line-va";
      o += L.poly([[AS.x + AS.w + (s.va.fromTag ? -10 : 0), s.va.y], [VX, s.va.y], [VX, CMP.y], [CMP.x - CMP.r - 2, CMP.y]], cls, s.va.exc ? "exc" : "va");
      if (s.va.label) o += L.tag(s.va.lx || 200, s.va.ly || 140, s.va.label, s.va.exc ? "fg-tag-exc" : "fg-tag-va");
    }
    // ── 출력 화살표 (물리 주소)
    if (s.add && s.pa) {
      var py = pmY(s.pa.kb);
      o += L.poly([[ADD.x + ADD.r, ADD.y], [296, ADD.y], [296, py], [PM.x - 2, py]], "fg-line fg-line-pa", "pa");
      o += L.tag(PM.x + PM.w / 2, py + 6, s.pa.tag, "fg-tag-pa");
    }
    // ── 범위 밖 주소 꼬리표 (주소 공간 아래)
    if (s.outTag) o += L.tag(AS.x + AS.w / 2 - 6, 492, s.outTag, "fg-tag-exc");
    // ── OS 가 레지스터를 채운다
    if (s.osSet) {
      o += L.rect(171, 104, 100, 26, "fg-os", 13) + L.text(221, 122, "OS 가 설정", "fg-t fg-t-os fg-t-b", "middle");
      o += L.poly([[200, 130], [191, 165]], "fg-line fg-line-os", "os");
      o += L.poly([[242, 130], [253, 165]], "fg-line fg-line-os", "os");
    }
    // ── 계산 줄
    if (s.calc) o += L.text(W / 2, H - 10, s.calc, "fg-t fg-t-mono fg-t-calc", "middle");
    return L.svg(W, H, o, s.aria || "");
  }

  // ① ~ ⑤ : 본문 '어떻게 동작하나' 의 단계와 번호가 같다.
  F["bb-main"] = {
    title: "주소 128 은 어느 물리 주소로 가는가?",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "0번지 가정",
        caption: "① 프로그램은 0번지에서 시작한다고 믿는다. 이 프로세스에게 허용되는 가상 주소는 0KB~16KB 다.",
        svg: draw({ asHL: true, regs: "empty", calc: "허용되는 가상 주소: 0 ~ 16383" }) },
      { id: "2", label: "②", short: "OS 의 설정",
        caption: "② OS 가 빈 32KB~48KB 에 주소 공간을 통째로 올리고, base = 32KB, bounds = 16KB 를 넣는다.",
        svg: draw({ regs: "hl", placed: true, placeHL: true, osSet: true, calc: "base = 32KB = 32768,  bounds = 16KB = 16384" }) },
      { id: "3", label: "③", short: "bounds 와 비교",
        caption: "③ VA 128 이 들어오면 먼저 bounds 와 비교한다. 128 < 16384 라서 통과한다.",
        svg: draw({ regs: "set", placed: true, va: { y: ROWS[128], label: "VA 128", lx: 200, ly: 140 }, cmp: "hl", calc: "128 < 16384  →  통과" }) },
      { id: "4", label: "④", short: "base 더하기",
        caption: "④ 통과한 주소에만 base 를 더한다. 128 + 32768 = 32896 이 물리 주소다.",
        svg: draw({ regs: "set", placed: true, va: { y: ROWS[128], label: "VA 128", lx: 200, ly: 140 }, add: true, pa: { kb: 32 + 128 / 1024, tag: "32896" }, calc: "128 + 32768 = 32896" }) },
      { id: "5", label: "⑤", short: "예외",
        caption: "⑤ 예외 사례다. VA 20KB 는 bounds 이상이라 덧셈 없이 exception 이 나고, OS 가 처리한다.",
        svg: draw({ regs: "set", placed: true, va: { y: 488, fromTag: true, exc: true }, outTag: "VA 20KB", cmp: "fail", exc: true, calc: "20480 < 16384 → 거짓 → exception" }) }
    ]
  };

  // 본문 '핵심 그림': 정지 그림 한 장. 강조 없이 전체 구조만 보인다.
  F["bb-core"] = {
    title: "주소 공간, MMU, 물리 메모리",
    legend: LEGEND.slice(0, 4),
    scenes: [
      { id: "0", caption: "프로세스의 주소(왼쪽)는 MMU(가운데)를 지나야 물리 메모리(오른쪽)에 닿는다.",
        svg: draw({ regs: "set", placed: true, va: { y: ROWS[128] }, add: true, pa: { kb: 32 + 128 / 1024, tag: "PA" }, calc: "PA = VA + base   (단, 0 ≤ VA < bounds)", aria: "가상 주소 공간에서 MMU 를 거쳐 물리 메모리로 가는 그림" }) }
    ]
  };

  // ── 예측하며 따라 하기: x = x + 3 (p.44~49)
  var STEPS = [
    { id: "1", src: 128, va: 128, kind: "fetch", text: "128 번지의 명령어 <code>movl 0x0(%ebx), %eax</code> 를 가져온다 (fetch)" },
    { id: "2", src: "x", va: 15 * 1024, kind: "load", text: "그 명령어를 실행한다. <code>%ebx</code> 가 가리키는 x 를 메모리에서 읽는다 (load)" },
    { id: "3", src: 132, va: 132, kind: "fetch", text: "132 번지의 명령어 <code>addl $0x03, %eax</code> 를 가져온다 (fetch)" },
    { id: "4", src: null, va: null, kind: "none", text: "그 명령어를 실행한다. <code>%eax</code> 에 3 을 더한다" },
    { id: "5", src: 135, va: 135, kind: "fetch", text: "135 번지의 명령어 <code>movl %eax, 0x0(%ebx)</code> 를 가져온다 (fetch)" },
    { id: "6", src: "x", va: 15 * 1024, kind: "store", text: "그 명령어를 실행한다. 결과를 x 에 쓴다 (store)" }
  ];
  var x3 = { title: "x = x + 3 은 MMU 를 몇 번 지나는가?", legend: LEGEND, scenes: [] };
  STEPS.forEach(function (st) {
    var vy = st.src === "x" ? XMID : ROWS[st.src];
    var lab = st.va === null ? null : "VA " + (st.src === "x" ? "15KB" : st.va);
    var base = { regs: "set", placed: true, rows: true, src: st.src };
    if (st.kind === "none") {
      var none = Object.assign({}, base, { mmuOff: true, note: "참조 없음", calc: "%eax = %eax + 3  (CPU 안에서 끝난다)" });
      x3.scenes.push({ id: "q" + st.id, caption: "레지스터끼리 더하는 단계다. 이때 MMU 를 지나는 주소가 있을까?", svg: draw(Object.assign({}, base, { calc: "이 단계의 메모리 참조는?" })) });
      x3.scenes.push({ id: "a" + st.id, caption: "addl 은 레지스터 %eax 에 3 을 더할 뿐이라 메모리를 읽지도 쓰지도 않는다. MMU 를 지나지 않는다.", svg: draw(none) });
      return;
    }
    var pa = st.va + BASE;
    var paTag = st.src === "x" ? "47KB" : String(pa);
    x3.scenes.push({ id: "q" + st.id, caption: "VA " + (st.src === "x" ? "15KB(15360)" : st.va) + " 이 MMU 로 들어간다. 물리 주소는 얼마일까?",
      svg: draw(Object.assign({}, base, { va: { y: vy, label: lab, lx: 200, ly: 140 }, cmp: "hl", calc: (st.src === "x" ? "15360" : st.va) + " < 16384 → 통과, PA = ?" })) });
    // store 가 끝나면 x 는 3000 + 3 = 3003 이 된다
    var after = st.kind === "store" ? { xval: 3003 } : {};
    x3.scenes.push({ id: "a" + st.id, caption: (st.src === "x" ? "15360 + 32768 = 48128 = 47KB. x 는 물리 메모리에서 프로세스의 stack 칸에 있다." : st.va + " + 32768 = " + pa + ". 프로세스의 code 칸이다.") + (st.kind === "store" ? " store 가 끝나면 x 는 3003 이다." : ""),
      svg: draw(Object.assign({}, base, after, { va: { y: vy, label: lab, lx: 200, ly: 140 }, add: true, pa: { kb: pa / 1024, tag: paTag }, calc: (st.src === "x" ? "15360" : st.va) + " + 32768 = " + pa })) });
  });
  F["bb-x3"] = x3;

  // 판정 문구는 같은 계산 규칙(VA < bounds 이면 VA + base)에서 만든다
  P["bb-x3"] = {
    fig: "bb-x3",
    base: BASE,
    bounds: BOUNDS,
    placeholder: "예: 20480 또는 20KB",
    noneLabel: "참조 없음",
    formatHint: "숫자나 KB 로 적는다 (예: 20480, 20KB).",
    steps: STEPS.map(function (st) {
      if (st.kind === "none") {
        return { id: st.id, kind: st.kind, va: null, text: st.text, answer: "none",
          ok: "맞다. addl 은 레지스터 %eax 에 3 을 더할 뿐이라 메모리를 읽지도 쓰지도 않는다.",
          no: "아니다. 이 단계는 메모리 참조가 없다. addl 은 레지스터끼리 더하므로 MMU 를 지나지 않는다." };
      }
      var pa = st.va + BASE, vaTxt = st.src === "x" ? "15KB(15360)" : String(st.va);
      return { id: st.id, kind: st.kind, va: st.va, text: st.text, answer: pa,
        ok: "맞다. " + vaTxt + " < 16384 이므로 통과하고, " + st.va + " + 32768 = " + pa + " 이다.",
        no: "아니다. 정답은 " + pa + (pa === 48128 ? " (= 47KB)" : "") + " 이다. " + vaTxt + " < 16384 → " + st.va + " + 32768 = " + pa + ".",
        noneMsg: "아니다. " + (st.kind === "fetch" ? "명령어를 가져오는 fetch 도 가상 주소라서 MMU 를 지난다." : "x 를 메모리에서 " + (st.kind === "load" ? "읽으므로" : "쓰므로") + " MMU 를 지난다.") + " 정답은 " + pa + " 이다.",
        hints: [[st.va, "입력한 값은 base 를 더하기 전의 가상 주소다."], [st.va + BOUNDS, "bounds 가 아니라 base 를 더한다."], [st.va + 32, "KB 와 바이트를 섞지 않았는지 본다."]] };
    }),
    summary: "MMU 를 지난 주소는 모두 5번이다. 명령어 fetch 3번(128 · 132 · 135), 데이터 load 1번, store 1번이다. addl 단계에는 메모리 참조가 없다."
  };
})(typeof window !== "undefined" ? window : globalThis);
