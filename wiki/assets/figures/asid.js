/* 15-8 context switch 와 TLB: flush 와 ASID (15강 p.45~51).
 * p.45~47 A 의 VPN 10 → PFN 100, B 의 VPN 10 → PFN 170. 두 칸이 TLB 에 함께 있으면 어느 프로세스의 것인지 모른다
 * p.48 flush: context switch 때 모든 valid bit 를 0 으로. software-based(특권 flush 명령) / hardware-based(PTBR 이 바뀌면 CPU 가 비움)
 * p.49 ASID: TLB 칸에 주소 공간 식별자를 붙여, 여러 프로세스가 context switch 를 넘어 TLB 를 함께 쓴다
 * OSTEP 19장: 공유 page 는 VPN 이 달라도 같은 PFN 을 가리킬 수 있다 (10 → 101, 50 → 101)
 * p.50~51 실제 CPU 의 TLB (Intel Cove, AMD Zen2) */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  var LEGEND = [["va", "프로세스 A"], ["pa", "프로세스 B"], ["exc", "문제 · miss"], ["hl", "지금 보는 것"]];
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }

  // 왼쪽: 프로세스 A · B. run 은 지금 도는 쪽("A" | "B" | null)
  function procs(run, accA, accB) {
    var o = "";
    [["A", 60, "fg-cell", accA], ["B", 230, "fg-cell", accB]].forEach(function (p) {
      var on = run === p[0];
      o += L.rect(16, p[1], 108, 140, on ? (p[0] === "A" ? "fg-hw fg-hl" : "fg-pa fg-hl") : "fg-free", 8);
      o += L.text(70, p[1] + 22, "Process " + p[0], "fg-t fg-t-b " + (p[0] === "A" ? "fg-t-va" : "fg-t-pa"), "middle");
      ["Page 0", "Page 1", "…", "Page 10", "…"].forEach(function (t, i) { o += L.text(70, p[1] + 48 + i * 20, t, "fg-t fg-t-sm" + (t === "Page 10" && p[3] ? " fg-t-b" : " fg-t-dim"), "middle"); });
      if (p[3]) o += L.text(70, p[1] + 160, p[3], "fg-t fg-t-sm fg-t-b " + (p[0] === "A" ? "fg-t-va" : "fg-t-pa"), "middle");
    });
    return o;
  }
  // 오른쪽: TLB 표. rows = [[VPN, PFN, valid, prot, ASID, who]], who 는 "A" | "B" | null (글자 색)
  function tlb(rows, o2) {
    o2 = o2 || {};
    var asid = !!o2.asid, x = 150, y = o2.y || 92, cols = asid ? [["VPN", 50], ["PFN", 54], ["valid", 50], ["prot", 50], ["ASID", 56]] : [["VPN", 60], ["PFN", 64], ["valid", 60], ["prot", 60]];
    var o = L.text(x, y - 26, o2.title || "TLB", "fg-t fg-t-b", "start"), cx = x;
    cols.forEach(function (c) { o += L.text(cx + c[1] / 2, y - 6, c[0], "fg-t fg-t-sm fg-t-b", "middle"); cx += c[1] + 2; });
    rows.forEach(function (r, i) {
      var ry = y + i * 30, hl = o2.hl && o2.hl.indexOf(i) >= 0;
      cx = x;
      cols.forEach(function (c, k) {
        var v = r[k] === undefined ? "-" : r[k];
        o += L.rect(cx, ry, c[1], 28, hl ? "fg-exc" : r[5] === "A" ? "fg-hw" : r[5] === "B" ? "fg-pa" : "fg-cell", 3) + L.text(cx + c[1] / 2, ry + 19, String(v), "fg-t fg-t-sm fg-t-mono", "middle");
        cx += c[1] + 2;
      });
    });
    return o;
  }
  var E = ["-", "-", "0", "-", "-", null];
  var RA = [10, 100, 1, "rwx", "A", "A"], RB = [10, 170, 1, "rwx", "B", "B"];

  // 접근 순서: A{1,2,3} → B{1,2} → A{1,2,3}. mode = flush | asid, show 가 false 면 ? 로 둔다
  var SEQ = [["A", [1, 2, 3]], ["B", [1, 2]], ["A", [1, 2, 3]]];
  function sim(mode) {
    var t = {}, out = [], last = null;
    SEQ.forEach(function (s) {
      if (last && last !== s[0] && mode === "flush") t = {};
      last = s[0];
      out.push(s[1].map(function (v) { var k = (mode === "asid" ? s[0] : "") + ":" + v, h = !!t[k]; t[k] = 1; return h ? "H" : "M"; }));
    });
    return out;
  }
  function timeline(y, label, mode, show) {
    var r = sim(mode), o = L.text(16, y, label, "fg-t fg-t-b", "start"), x = 16, miss = 0;
    SEQ.forEach(function (s, i) {
      o += L.text(x, y + 24, s[0] + " 실행", "fg-t fg-t-sm fg-t-b " + (s[0] === "A" ? "fg-t-va" : "fg-t-pa"), "start");
      s[1].forEach(function (v, k) {
        var c = r[i][k], cx = x + k * 36;
        if (c === "M") miss++;
        o += L.rect(cx, y + 32, 32, 40, !show ? "fg-cell" : c === "M" ? "fg-exc" : "fg-pa", 4) + L.text(cx + 16, y + 48, String(v), "fg-t fg-t-sm fg-t-dim", "middle") + L.text(cx + 16, y + 66, show ? c : "?", "fg-t fg-t-sm fg-t-b fg-t-mono", "middle");
      });
      x += s[1].length * 36 + 22;
      if (i < SEQ.length - 1) o += L.text(x - 13, y + 56, "⇄", "fg-t fg-t-dim", "middle");
    });
    o += L.text(444, y, show ? "miss " + miss + "번" : "miss ?번", "fg-t fg-t-b fg-t-exc", "end");
    return o;
  }
  var SCEN = ["TLB 는 충분히 커서 빼는 칸이 없다. 처음에는 비어 있다", "A 가 VPN 1 · 2 · 3, B 가 VPN 1 · 2, 다시 A 가 VPN 1 · 2 · 3 을 읽는다", "칸 위의 숫자는 VPN, M = miss, H = hit, ⇄ 는 context switch 다"];

  function realTLB() {
    var o = L.text(16, 30, "실제 CPU 의 TLB (p.50~51)", "fg-t fg-t-b", "start");
    o += L.rect(16, 56, 428, 150, "fg-reg", 8) + L.text(30, 82, "Intel Cove (p.50)", "fg-t fg-t-b", "start");
    o += L.lines(36, 112, ["• L1 data cache 옆에 Data TLB 가 있다", "• L2 cache 옆에 Unified STLB 가 있다 (2단계 TLB)", "• 명령어 · 데이터가 함께 쓰는 두 번째 TLB 다"], "fg-t fg-t-sm", "start", 26);
    o += L.rect(16, 224, 428, 150, "fg-reg", 8) + L.text(30, 250, "AMD Zen 2 (p.51)", "fg-t fg-t-b", "start");
    o += L.lines(36, 280, ["• L0/L1/L2 ITLB: 명령어용 TLB 를 여러 단계로 둔다", "• L1 ITLB 64칸 (모든 page 크기), L2 ITLB 512칸", "• 데이터용 TLB 도 따로 있다"], "fg-t fg-t-sm", "start", 26);
    o += L.lines(16, 410, ["실제 CPU 는 TLB 를 명령어용 · 데이터용으로 나누고,", "작고 빠른 L1 TLB 뒤에 더 큰 L2 TLB 를 둔다."], "fg-t", "start", 26);
    return o;
  }

  F["asid-main"] = {
    title: "context switch 때 TLB 는 어떻게 하나?",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "A 실행",
        caption: "① 프로세스 A 가 VPN 10 에 접근한다. TLB 에 A 의 변환 VPN 10 → PFN 100 이 들어간다 (p.45).",
        svg: L.svg(W, H, procs("A", "Access VPN 10", null) + tlb([RA, E, E, E], { title: "TLB" }) + L.lines(150, 250, ["A 의 page table:", "VPN 10 → PFN 100"], "fg-t fg-t-sm fg-t-va", "start", 20) + calc("A: VPN 10 → PFN 100")) },
      { id: "2", label: "②", short: "B 실행",
        caption: "② context switch 로 B 가 돈다. 슬라이드는 B 의 변환 VPN 10 → PFN 170 도 TLB 에 들어간다고 가정한다 (p.46). 실제로는 flush 도 ASID 도 없으면 B 가 A 의 칸에 hit 한다.",
        svg: L.svg(W, H, procs("B", null, "Access VPN 10") + tlb([RA, E, RB, E], { title: "TLB" }) + L.lines(150, 250, ["B 의 page table:", "VPN 10 → PFN 170"], "fg-t fg-t-sm fg-t-pa", "start", 20) + calc("B: VPN 10 → PFN 170")) },
      { id: "3", label: "③", short: "구별 못 함",
        caption: "③ TLB 에 VPN 10 이 두 칸 있다. 어느 칸이 어느 프로세스의 것인지 구별할 수 없다. B 가 A 의 frame 을 읽을 수도 있다 (p.47).",
        svg: L.svg(W, H, procs(null, null, null) + tlb([RA, E, RB, E], { title: "TLB", hl: [0, 2] }) + L.lines(150, 250, ["VPN 10 → PFN 100 ? 170 ?", "칸에 VPN 만 있고 주인이 없다"], "fg-t fg-t-b fg-t-exc", "start", 24) + calc("어느 프로세스의 칸인지 모른다")) },
      { id: "4", label: "④", short: "flush",
        caption: "④ 가장 쉬운 해법은 context switch 때 TLB 를 비우는(flush) 것이다. 모든 valid bit 를 0 으로 만든다. OS 가 특권 flush 명령을 부르거나(software-based), PTBR 이 바뀔 때 CPU 가 스스로 비운다(hardware-based) (p.48).",
        svg: L.svg(W, H, procs(null, null, null) + tlb([[10, 100, 0, "rwx", "", null], E, [10, 170, 0, "rwx", "", null], E], { title: "TLB (flush 뒤: valid 가 모두 0)" }) + L.lines(150, 250, ["언제 비우나?", "• software-based: OS 가 특권 flush 명령을 부른다", "• hardware-based: PTBR 이 바뀌면 CPU 가 비운다"], "fg-t fg-t-sm", "start", 24) + calc("valid bit 를 모두 0 으로")) },
      { id: "5", label: "⑤", short: "flush 비용",
        caption: "⑤ flush 는 안전하지만, 프로세스가 돌아올 때마다 TLB 가 비어 있어 miss 가 다시 난다 (p.48). 아래 예에서는 miss 가 8번이다.",
        svg: L.svg(W, H, L.text(16, 30, "flush 하면 돌아와도 다시 miss 다", "fg-t fg-t-b", "start") + L.lines(16, 64, SCEN, "fg-t fg-t-sm fg-t-dim", "start", 20) + timeline(150, "context switch 마다 flush", "flush", true) + calc("돌아온 A 도 모두 miss")) },
      { id: "6", label: "⑥", short: "ASID",
        caption: "⑥ 더 나은 해법은 TLB 칸에 ASID(주소 공간 식별자)를 두는 것이다. 하드웨어는 VPN 과 함께 지금 프로세스의 ASID 가 맞는 칸만 hit 로 본다. 그래서 context switch 를 넘어 TLB 를 함께 쓴다 (p.49).",
        svg: L.svg(W, H, procs("B", null, "Access VPN 10") + tlb([RA, E, RB, E], { title: "TLB (ASID 칸이 있다)", asid: true }) + L.lines(150, 250, ["현재 ASID = B", "→ VPN 10 · ASID B 인 칸만 맞는다", "→ PFN 170 (A 의 칸은 그대로 둔다)"], "fg-t fg-t-sm fg-t-b", "start", 22) + calc("VPN + ASID 가 함께 맞아야 hit")) },
      { id: "7", label: "⑦", short: "비교",
        caption: "⑦ 같은 접근에서 flush 는 miss 8번, ASID 는 5번이다. ASID 를 쓰면 돌아온 A 의 변환이 TLB 에 남아 있다. 그래서 TLB hit ratio 가 높다 (p.49).",
        svg: L.svg(W, H, L.text(16, 30, "flush 와 ASID 비교", "fg-t fg-t-b", "start") + L.lines(16, 64, SCEN, "fg-t fg-t-sm fg-t-dim", "start", 20) + timeline(150, "flush", "flush", true) + timeline(270, "ASID", "asid", true) + calc("8번 → 5번")) },
      { id: "8", label: "⑧", short: "공유",
        caption: "⑧ 두 프로세스가 code page 를 공유하면, VPN 과 ASID 가 다른 두 칸이 같은 PFN 을 가리킬 수 있다 (OSTEP 19장).",
        svg: L.svg(W, H, L.text(16, 30, "공유 page 는 PFN 이 같다 (OSTEP 19장)", "fg-t fg-t-b", "start") + tlb([[10, 101, 1, "r-x", 1, "A"], E, [50, 101, 1, "r-x", 2, "B"], E], { title: "TLB", asid: true, y: 100 }) + L.lines(16, 280, ["• ASID 1 의 VPN 10 과 ASID 2 의 VPN 50 이 frame 101 을 함께 쓴다", "• 예: 같은 프로그램의 code, 공유 library", "• 쓰는 물리 frame 의 수가 준다"], "fg-t fg-t-sm", "start", 24) + calc("VPN 은 달라도 PFN 101 은 하나")) },
      { id: "9", label: "⑨", short: "실제 TLB",
        caption: "⑨ 실제 CPU 는 TLB 를 명령어용과 데이터용으로 나누고, 여러 단계로 둔다. Intel Cove 의 Data TLB 와 Unified STLB, AMD Zen 2 의 L1 ITLB 64칸 · L2 ITLB 512칸이 그 예다 (p.50~51).",
        svg: L.svg(W, H, realTLB() + calc("L1 TLB → L2 TLB")) }
    ]
  };

  F["asid-core"] = {
    title: "flush 와 ASID (p.48~49)",
    legend: LEGEND.slice(0, 3),
    scenes: [{ id: "0", caption: "context switch 때 TLB 를 비우면(flush) 안전하지만 miss 가 늘어난다. ASID 를 붙이면 여러 프로세스의 칸이 함께 남는다.", svg: L.svg(W, H, procs("B", null, "Access VPN 10") + tlb([RA, E, RB, E], { title: "TLB (ASID 칸이 있다)", asid: true }) + L.lines(150, 250, ["현재 ASID = B", "→ VPN 10 · ASID B 인 칸만 맞는다"], "fg-t fg-t-sm fg-t-b", "start", 22) + calc("flush 대신 ASID")) }]
  };

  // ── 예측하며 따라 하기
  var X = [
    { id: "1", q: L.svg(W, H, procs("B", null, "Access VPN 10") + tlb([RA, E, E, E], { title: "TLB (flush 도 ASID 도 없다)" }) + L.lines(150, 250, ["A 에서 B 로 막 바뀌었다", "B 의 page table: VPN 10 → PFN 170", "B 가 VPN 10 을 읽으면 TLB 는?"], "fg-t fg-t-sm", "start", 22) + calc("B 의 VPN 10 → ?")), qc: "A 에서 B 로 막 바뀌었다. flush 도 ASID 도 없다. B 가 VPN 10 을 읽으면 TLB 는 어떤 변환을 줄까?",
      a: L.svg(W, H, procs("B", null, "Access VPN 10") + tlb([RA, E, E, E], { title: "TLB (flush 도 ASID 도 없다)", hl: [0] }) + L.lines(150, 250, ["VPN 10 칸이 있으니 hit 로 본다", "→ A 의 frame 100 을 준다", "B 가 A 의 메모리를 읽는다!"], "fg-t fg-t-sm fg-t-b fg-t-exc", "start", 22) + calc("잘못된 hit")), ac: "TLB 에는 VPN 만 있어서 A 의 칸(VPN 10 → 100)을 hit 로 본다. B 가 A 의 frame 을 읽게 된다 (p.47)." },
    { id: "2", q: L.svg(W, H, procs(null, null, null) + tlb([RA, E, RB, E], { title: "TLB (flush 전)" }) + L.lines(150, 250, ["flush 는 모든 칸의 ? 를 0 으로 만든다"], "fg-t fg-t-sm fg-t-b", "start", 22) + calc("flush: ? 를 0 으로")), qc: "flush 는 TLB 의 모든 칸에서 무엇을 0 으로 만들까?",
      a: L.svg(W, H, procs(null, null, null) + tlb([[10, 100, 0, "rwx", "", null], E, [10, 170, 0, "rwx", "", null], E], { title: "TLB (flush 뒤)" }) + L.lines(150, 250, ["모든 칸의 valid bit 가 0 이다", "→ TLB 가 빈 것과 같다"], "fg-t fg-t-sm fg-t-b", "start", 22) + calc("valid bit 를 0 으로")), ac: "모든 valid bit 를 0 으로 만든다. TLB 를 비운 것과 같다 (p.48)." },
    { id: "3", q: L.svg(W, H, L.text(16, 30, "flush 는 언제 하나 (p.48)", "fg-t fg-t-b", "start") + L.rect(16, 60, 428, 160, "fg-reg", 8) + L.lines(32, 92, ["software-based", "• OS 가 특권 TLB-flush 명령을 직접 부른다", "", "hardware-based", "• CPU 가 스스로 오래된 칸을 비운다. 언제?"], "fg-t", "start", 26) + calc("hardware-based 의 계기 = ?")), qc: "hardware-based 방식에서 CPU 는 언제 TLB 를 스스로 비우나?",
      a: L.svg(W, H, L.text(16, 30, "flush 는 언제 하나 (p.48)", "fg-t fg-t-b", "start") + L.rect(16, 60, 428, 160, "fg-reg", 8) + L.lines(32, 92, ["software-based", "• OS 가 특권 TLB-flush 명령을 직접 부른다", "", "hardware-based", "• OS 가 PTBR 을 바꾸면 CPU 가 스스로 비운다"], "fg-t", "start", 26) + calc("PTBR 이 바뀔 때")), ac: "OS 가 PTBR 을 바꿀 때다. context switch 때 OS 는 어차피 PTBR 을 바꾼다 (p.48, OSTEP 19장)." },
    { id: "4", q: L.svg(W, H, L.text(16, 30, "flush 할 때 miss 를 센다", "fg-t fg-t-b", "start") + L.lines(16, 64, SCEN, "fg-t fg-t-sm fg-t-dim", "start", 20) + timeline(150, "context switch 마다 flush", "flush", false) + calc("miss 합계 = ?")), qc: "context switch 마다 flush 하면 TLB miss 는 모두 몇 번일까?",
      a: L.svg(W, H, L.text(16, 30, "flush 할 때 miss 를 센다", "fg-t fg-t-b", "start") + L.lines(16, 64, SCEN, "fg-t fg-t-sm fg-t-dim", "start", 20) + timeline(150, "context switch 마다 flush", "flush", true) + calc("3 + 2 + 3 = 8")), ac: "실행할 때마다 TLB 가 비어 있어 모두 miss 다. 3 + 2 + 3 = 8번이다." },
    { id: "5", q: L.svg(W, H, L.text(16, 30, "ASID 를 쓸 때 miss 를 센다", "fg-t fg-t-b", "start") + L.lines(16, 64, SCEN, "fg-t fg-t-sm fg-t-dim", "start", 20) + timeline(150, "flush", "flush", true) + timeline(270, "ASID (flush 하지 않는다)", "asid", false) + calc("ASID 의 miss 합계 = ?")), qc: "flush 대신 ASID 를 쓰면 TLB miss 는 모두 몇 번일까?",
      a: L.svg(W, H, L.text(16, 30, "ASID 를 쓸 때 miss 를 센다", "fg-t fg-t-b", "start") + L.lines(16, 64, SCEN, "fg-t fg-t-sm fg-t-dim", "start", 20) + timeline(150, "flush", "flush", true) + timeline(270, "ASID (flush 하지 않는다)", "asid", true) + calc("3 + 2 + 0 = 5")), ac: "B 의 VPN 1 · 2 는 ASID 가 달라 miss 다. 돌아온 A 의 칸은 남아 있어 모두 hit 다. 3 + 2 + 0 = 5번이다." },
    { id: "6", q: L.svg(W, H, procs("B", null, null) + tlb([RA, E, RB, E], { title: "TLB (ASID 칸이 있다)", asid: true }) + L.lines(150, 250, ["A 에서 B 로 바뀔 때", "OS 는 TLB 를 비우지 않는다", "대신 무엇을 하나?"], "fg-t fg-t-sm fg-t-b", "start", 22) + calc("context switch 때 OS 가 하는 일 = ?")), qc: "ASID 를 쓰는 시스템에서 A 에서 B 로 바뀔 때, OS 는 TLB 를 비우지 않는다. 대신 무엇을 하나?",
      a: L.svg(W, H, procs("B", null, null) + tlb([RA, E, RB, E], { title: "TLB (ASID 칸이 있다)", asid: true }) + L.lines(150, 250, ["현재 ASID 레지스터를 B 로 바꾼다", "→ 하드웨어는 ASID B 인 칸만 맞춘다"], "fg-t fg-t-sm fg-t-b", "start", 22) + calc("현재 ASID 를 B 로")), ac: "지금 도는 프로세스의 ASID 를 정해진 레지스터에 넣는다. 하드웨어는 그 ASID 와 같은 칸만 hit 로 본다 (OSTEP 19장)." }
  ];
  var x = { title: "context switch 와 TLB 를 따라간다", legend: LEGEND, scenes: [] };
  X.forEach(function (t) {
    x.scenes.push({ id: "q" + t.id, caption: t.qc, svg: t.q });
    x.scenes.push({ id: "a" + t.id, caption: t.ac, svg: t.a });
  });
  F["asid-x"] = x;

  var fl = sim("flush"), as = sim("asid"), cnt = function (r) { return r.reduce(function (a, s) { return a + s.filter(function (c) { return c === "M"; }).length; }, 0); };
  P["asid-x"] = {
    fig: "asid-x",
    placeholder: "예: 12",
    formatHint: "값은 10진수로 적는다 (예: 12). 고르는 문제는 버튼을 누른다.",
    steps: [
      { id: "1", answer: "A 의 frame 100", choices: ["A 의 frame 100", "B 의 frame 170", "TLB miss 가 난다"], text: "A 에서 B 로 막 바뀌었다. flush 도 ASID 도 없다. B 가 VPN 10 을 읽으면 TLB 는 무엇을 주나?",
        ok: "맞다. TLB 에는 VPN 만 있어서 A 의 칸을 hit 로 본다. 그래서 문제다 (p.47).", no: "아니다. 정답은 'A 의 frame 100' 이다. TLB 는 칸의 주인을 모른다." },
      { id: "2", answer: "valid bit", choices: ["valid bit", "PFN", "VPN"], text: "flush 는 TLB 의 모든 칸에서 무엇을 0 으로 만드나?",
        ok: "맞다. 모든 valid bit 를 0 으로 해서 TLB 를 비운다 (p.48).", no: "아니다. 정답은 valid bit 다. 칸의 값은 두고 '쓸 수 없음' 으로 표시한다." },
      { id: "3", answer: "OS 가 PTBR 을 바꿀 때", choices: ["OS 가 PTBR 을 바꿀 때", "TLB miss 가 날 때", "system call 이 끝날 때"], text: "hardware-based 방식에서 CPU 는 언제 TLB 를 스스로 비우나?",
        ok: "맞다. context switch 때 OS 가 PTBR 을 바꾸면 CPU 가 비운다 (p.48).", no: "아니다. 정답은 'OS 가 PTBR 을 바꿀 때' 다." },
      { id: "4", answer: cnt(fl), text: "context switch 마다 flush 하면 TLB miss 는 모두 몇 번인가?",
        ok: "맞다. 3 + 2 + 3 = 8번이다.", no: "아니다. 정답은 8 이다. 돌아온 A 도 TLB 가 비어 있어 다시 miss 다." },
      { id: "5", answer: cnt(as), text: "flush 대신 ASID 를 쓰면 TLB miss 는 모두 몇 번인가?",
        ok: "맞다. 3 + 2 + 0 = 5번이다. 돌아온 A 는 모두 hit 다.", no: "아니다. 정답은 5 다. B 는 ASID 가 달라 miss 지만, 돌아온 A 의 칸은 남아 있다." },
      { id: "6", answer: "현재 ASID 레지스터를 바꾼다", choices: ["현재 ASID 레지스터를 바꾼다", "TLB 를 모두 비운다", "B 의 PTE 를 TLB 에 모두 넣는다"], text: "ASID 를 쓰는 시스템에서 A 에서 B 로 바뀔 때, OS 는 TLB 를 비우지 않는다. 대신 무엇을 하나?",
        ok: "맞다. 하드웨어가 지금 프로세스를 알아야 맞는 칸을 고른다 (OSTEP 19장).", no: "아니다. 정답은 '현재 ASID 레지스터를 바꾼다' 다. TLB 를 비우지 않는 것이 ASID 의 요점이다." }
    ],
    summary: "TLB 칸에는 VPN 만 있어서 프로세스를 구별하지 못한다. flush 는 안전하지만 돌아올 때마다 miss 가 나고, ASID 는 칸에 주인을 적어 context switch 를 넘어 TLB 를 함께 쓴다."
  };
})(typeof window !== "undefined" ? window : globalThis);
