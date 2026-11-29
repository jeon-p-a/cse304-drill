/* 16-3 multi-level page table 과 page directory (16강 p.17~20).
 * p.18 linear page table 을 page 크기로 자르고, PTE 가 모두 invalid 인 조각은 할당하지 않는다. 조각의 유무는 page directory 로 기록한다
 * p.19 (OSTEP 그림 20.3) PTE 16개, page 하나에 PTE 4개. linear: PTBR 201, PFN 201~204 의 4 page.
 *      multi-level: PDBR 200, page directory(PFN 200)의 PDE 4개 = [1 → 201], [0], [0], [1 → 204]. page 1 · 2 는 할당하지 않는다
 * p.20 장점: 쓰는 만큼만 할당, page table 조각을 아무 곳에나 둔다(indirection). 단점: TLB miss 때 메모리를 두 번 읽는다(+ 데이터), 복잡하다 */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  var LEGEND = [["hw", "register · page directory"], ["cell", "page table 조각"], ["pa", "valid PTE"], ["exc", "모두 invalid · 추가 접근"], ["hl", "지금 보는 것"]];
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }
  // p.19 의 PTE 16개: [valid, prot, PFN]
  var PT = [[1, "rx", 12], [1, "rx", 13], [0], [1, "rw", 100], [0], [0], [0], [0], [0], [0], [0], [0], [0], [0], [1, "rw", 86], [1, "rw", 15]];
  var PER = 4, PAGES = PT.length / PER;
  var chunkValid = function (k) { return PT.slice(k * PER, k * PER + PER).some(function (e) { return e[0]; }); };
  var PD = [0, 1, 2, 3].map(function (k) { return chunkValid(k) ? [1, 201 + k] : [0]; });   // [1,201],[0],[0],[1,204]

  // PTE 행 하나. x 에서 시작, 폭 112 (valid 24 | prot 32 | PFN 56)
  function pteRow(x, y, e, rh, cls) {
    var o = L.rect(x, y, 112, rh, cls || (e[0] ? "fg-pa" : "fg-cell"), 0);
    o += L.text(x + 12, y + rh - 5, String(e[0]), "fg-t fg-t-sm fg-t-mono", "middle");
    o += L.text(x + 40, y + rh - 5, e[0] ? e[1] : "-", "fg-t fg-t-sm fg-t-mono", "middle");
    o += L.text(x + 84, y + rh - 5, e[0] ? String(e[2]) : "-", "fg-t fg-t-sm fg-t-mono", "middle");
    return o;
  }
  function head(x, y) {
    return L.text(x + 12, y, "valid", "fg-t fg-t-sm fg-t-dim", "middle") + L.text(x + 40, y, "prot", "fg-t fg-t-sm fg-t-dim", "middle") + L.text(x + 84, y, "PFN", "fg-t fg-t-sm fg-t-dim", "middle");
  }
  // linear page table. o2: { x, y, rh, split(조각 경계와 PFN 표시), bad(모두 invalid 인 조각 강조), noPFN }
  function linear(o2) {
    var x = o2.x, y = o2.y, rh = o2.rh || 18, gap = o2.split ? 6 : 0, o = "";
    o += L.rect(x, y, 56, 24, "fg-hw", 4) + L.text(x + 28, y + 17, "PTBR", "fg-t fg-t-sm fg-t-b", "middle");
    o += L.text(x + 64, y + 17, o2.split ? "→ 201" : "", "fg-t fg-t-sm fg-t-mono", "start");
    var ty = y + 52;
    o += head(x, ty - 6);
    for (var k = 0; k < PAGES; k++) {
      var y0 = ty + k * (PER * rh + gap), dead = o2.bad && !chunkValid(k);
      for (var i = 0; i < PER; i++) o += pteRow(x, y0 + i * rh, PT[k * PER + i], rh, dead ? "fg-exc" : null);
      if (o2.split) {
        o += L.rect(x - 2, y0 - 2, 116, PER * rh + 4, "fg-line", 2);
        o += L.text(x + 120, y0 + PER * rh / 2 + 5, "PFN " + (201 + k), "fg-t fg-t-sm fg-t-mono" + (dead ? " fg-t-exc" : ""), "start");
      }
    }
    return o;
  }
  // multi-level: PDBR → page directory(PFN 200) → page table 조각. o2: { x, y, rh, hidePD, hideNA, pieces(보일 조각 PFN 목록), hl }
  function multi(o2) {
    var x = o2.x, y = o2.y, rh = o2.rh || 18, o = "";
    o += L.rect(x, y, 56, 24, "fg-hw", 4) + L.text(x + 28, y + 17, "PDBR", "fg-t fg-t-sm fg-t-b", "middle") + L.text(x + 64, y + 17, "→ 200", "fg-t fg-t-sm fg-t-mono", "start");
    var ty = y + 52, px = x;
    o += L.text(px + 12, ty - 6, "valid", "fg-t fg-t-sm fg-t-dim", "middle") + L.text(px + 46, ty - 6, "PFN", "fg-t fg-t-sm fg-t-dim", "middle");
    if (o2.noPD) {   // 칸 수를 보이지 않는다 (예측 문제: PDE 수를 묻는 장면)
      o += L.rect(px, ty, 70, PER * rh, "fg-hw", 0) + L.lines(px + 35, ty + PER * rh / 2 - 2, ["PDE", "? 개"], "fg-t fg-t-sm fg-t-b", "middle", 16);
    } else PD.forEach(function (d, i) {
      var hide = o2.hidePD;
      o += L.rect(px, ty + i * rh, 70, rh, o2.hl === "pd" ? "fg-hw fg-hl" : "fg-hw", 0);
      o += L.text(px + 12, ty + (i + 1) * rh - 5, hide ? "?" : String(d[0]), "fg-t fg-t-sm fg-t-mono", "middle");
      o += L.text(px + 46, ty + (i + 1) * rh - 5, hide ? "?" : d[0] ? String(d[1]) : "-", "fg-t fg-t-sm fg-t-mono", "middle");
    });
    o += L.text(px + 35, ty + PER * rh + 16, "page directory", "fg-t fg-t-sm fg-t-b", "middle") + L.text(px + 35, ty + PER * rh + 32, "(PFN 200)", "fg-t fg-t-sm fg-t-dim fg-t-mono", "middle");
    // 조각: 오른쪽에 세로로 4칸 자리. 있는 조각은 표, 없는 조각은 'Not Allocated'
    var qx = x + 104, slot = PER * rh + 26;
    o += head(qx, ty - 6);
    for (var k = 0; k < PAGES; k++) {
      var y0 = ty + k * slot, show = (o2.pieces || [201, 204]).indexOf(201 + k) >= 0;
      if (PD[k][0] && show) {
        for (var i = 0; i < PER; i++) o += pteRow(qx, y0 + i * rh, PT[k * PER + i], rh);
        o += L.text(qx + 56, y0 + PER * rh + 13, "PFN " + (201 + k) + " (page " + k + ")", "fg-t fg-t-sm fg-t-mono", "middle");
        if (!o2.hidePD) o += L.poly([[px + 70, ty + k * rh + rh / 2], [qx - 14, ty + k * rh + rh / 2], [qx - 14, y0 + rh / 2], [qx - 2, y0 + rh / 2]], "fg-line", "ink");
      } else if (!PD[k][0] && !o2.hideNA) {
        o += L.rect(qx, y0 + rh, 112, PER * rh - 2 * rh, "fg-free", 3) + L.lines(qx + 56, y0 + rh * 2 - 2, ["page " + k + " of PT", "할당하지 않음"], "fg-t fg-t-sm fg-t-dim", "middle", 15);
      }
    }
    return o;
  }
  function notes(arr, x, y) { return L.lines(x, y, arr, "fg-t fg-t-sm", "start", 22); }

  // p.20 장점: 물리 메모리에서 조각의 위치
  function placement() {
    var o = L.text(16, 30, "page table 을 어디에 두나 (p.20)", "fg-t fg-t-b", "start");
    var row = function (y, title, cells) {
      var s = L.text(16, y - 8, title, "fg-t fg-t-sm fg-t-b", "start");
      cells.forEach(function (c, i) { s += L.rect(16 + i * 42, y, 40, 34, c[1], 3) + L.text(36 + i * 42, y + 22, c[0], "fg-t fg-t-sm fg-t-mono", "middle"); });
      return s;
    };
    var F_ = "fg-free", T = "fg-cell", D = "fg-hw";
    o += row(80, "linear: page table 4 page 가 이어져 있어야 한다", [["", F_], ["PT0", T], ["PT1", T], ["PT2", T], ["PT3", T], ["", F_], ["", F_], ["", F_], ["", F_], ["", F_]]);
    o += row(170, "multi-level: 조각을 빈 frame 아무 곳에나 둔다", [["PT3", T], ["", F_], ["", F_], ["PD", D], ["", F_], ["", F_], ["PT0", T], ["", F_], ["", F_], ["", F_]]);
    o += notes(["• linear page table 은 VPN 으로 찾는 배열이라 이어진", "   공간에 있어야 한다", "• multi-level 은 page directory 가 조각의 PFN 을 적는다.", "   한 단계를 거치므로(indirection) 조각이 흩어져도 된다", "• 쓰는 주소 공간에 비례해서만 page table 을 할당한다", "", "그림의 frame 위치는 설명용이다"], 16, 260);
    return o;
  }
  // p.20 단점: TLB miss 때 메모리 접근
  function loads(o2) {
    o2 = o2 || {};
    var o = L.text(16, 30, "TLB miss 때 메모리를 몇 번 읽나 (p.20)", "fg-t fg-t-b", "start");
    var chain = function (y, title, items) {
      var s = L.text(16, y - 10, title, "fg-t fg-t-sm fg-t-b", "start"), x = 16;
      items.forEach(function (it, i) {
        s += L.rect(x, y, 112, 40, it[1], 6) + L.text(x + 56, y + 25, it[0], "fg-t fg-t-sm fg-t-b", "middle");
        if (i < items.length - 1) s += L.poly([[x + 112, y + 20], [x + 130, y + 20]], "fg-line", "ink");
        x += 132;
      });
      return s;
    };
    o += chain(80, "linear page table", [["① PTE 읽기", "fg-cell"], ["② 데이터", "fg-pa"]]);
    o += chain(180, "2단계 page table", o2.hideMulti ? [["?", "fg-cell"], ["?", "fg-cell"], ["?", "fg-cell"]] : [["① PDE 읽기", "fg-exc"], ["② PTE 읽기", "fg-cell"], ["③ 데이터", "fg-pa"]]);
    if (!o2.hideMulti) o += notes(["• 단계가 하나 늘 때마다 TLB miss 때 메모리 접근이 하나 는다", "• 공간(page table 크기)을 줄이고 시간(miss 처리)을 더 쓴다:", "   time-space trade-off", "• TLB hit 면 이 비용이 없다. 그래서 TLB 가 중요하다", "• 표가 둘 이상이라 OS 와 하드웨어가 더 복잡해진다"], 16, 280);
    return o;
  }

  F["ml-main"] = {
    title: "page table 을 page 크기로 자르면?",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "자른다",
        caption: "① linear page table 을 page 크기로 자른다. p.19 의 그림은 PTE 16개이고 page 하나에 PTE 4개가 들어가서, page table 은 PFN 201~204 의 4 page 다 (p.18~19).",
        svg: L.svg(W, H, linear({ x: 40, y: 50, split: true }) + notes(["• page 하나 = PTE 4개", "  (p.19 의 그림)", "• PTE 16개 → 4 page", "• PTBR 은 첫 page", "  (PFN 201)를 가리킨다"], 270, 120) + calc("16 PTE ÷ 4 = page table 4 page")) },
      { id: "2", label: "②", short: "invalid 조각",
        caption: "② PFN 202 와 203 의 page 는 PTE 가 모두 invalid 다. 이렇게 통째로 invalid 인 page 는 할당하지 않는다 (p.18).",
        svg: L.svg(W, H, linear({ x: 40, y: 50, split: true, bad: true }) + notes(["• PFN 202 · 203 은", "  PTE 4개가 모두 invalid", "• 이런 page 는", "  아예 할당하지 않는다", "• 그러면 조각의 유무를", "  어딘가에 적어야 한다"], 270, 120) + calc("통째로 invalid 인 page 2개")) },
      { id: "3", label: "③", short: "page directory",
        caption: "③ 조각의 유무와 위치를 page directory 에 적는다. PDE 하나가 page table 의 page 하나를 맡고, valid 면 그 조각의 PFN 을 담는다. PDBR 이 page directory(PFN 200)를 가리킨다 (p.18~19).",
        svg: L.svg(W, H, multi({ x: 60, y: 50, hl: "pd" }) + calc("PDE = valid + 조각의 PFN")) },
      { id: "4", label: "④", short: "비교",
        caption: "④ linear 는 page table 에 4 page 를 쓴다. multi-level 은 page directory 1 page 와 조각 2 page, 모두 3 page 다. 주소 공간이 크고 드문드문 쓸수록 차이가 커진다 (p.19).",
        svg: L.svg(W, H, L.text(16, 30, "linear", "fg-t fg-t-b", "start") + L.text(176, 30, "multi-level", "fg-t fg-t-b", "start") + linear({ x: 16, y: 44, rh: 18 }) + multi({ x: 176, y: 44, rh: 16 }) + calc("page table: 4 page → 3 page")) },
      { id: "5", label: "⑤", short: "장점",
        caption: "⑤ 장점: 쓰는 주소 공간에 비례해서만 page table 을 할당한다. 그리고 page directory 를 한 번 거치므로 조각을 물리 메모리의 아무 frame 에나 둘 수 있다 (p.20).",
        svg: L.svg(W, H, placement() + calc("이어진 공간이 필요 없다")) },
      { id: "6", label: "⑥", short: "단점",
        caption: "⑥ 단점: TLB miss 가 나면 PDE 와 PTE 를 읽느라 메모리를 두 번 읽고, 그다음 데이터를 읽는다. 공간을 아끼는 대신 시간을 쓰는 time-space trade-off 다. 표가 여럿이라 복잡하기도 하다 (p.20).",
        svg: L.svg(W, H, loads() + calc("TLB miss: 메모리 2번 + 데이터")) }
    ]
  };

  F["ml-core"] = {
    title: "linear page table 과 multi-level page table",
    legend: LEGEND.slice(0, 4),
    scenes: [{ id: "0", caption: "p.19 의 그림이다. linear 는 4 page 를 모두 두지만, multi-level 은 page directory 가 쓰는 조각(PFN 201, 204)만 가리킨다.", svg: L.svg(W, H, L.text(16, 30, "linear (PTBR)", "fg-t fg-t-b", "start") + L.text(176, 30, "multi-level (PDBR)", "fg-t fg-t-b", "start") + linear({ x: 16, y: 44, rh: 18 }) + multi({ x: 176, y: 44, rh: 16 }) + calc("통째로 invalid 인 조각은 두지 않는다")) }]
  };

  // ── 예측하며 따라 하기
  var X = [
    { id: "1", q: L.svg(W, H, linear({ x: 40, y: 50 }) + notes(["• PTE 16개", "• page 하나에 PTE 4개", "", "page table 은 몇 page?"], 270, 120) + calc("page table = ? page")), qc: "PTE 가 16개이고, page 하나에 PTE 가 4개 들어간다. page table 은 몇 page 를 차지할까?",
      a: L.svg(W, H, linear({ x: 40, y: 50, split: true }) + calc("16 ÷ 4 = 4 page")), ac: "16 ÷ 4 = 4 page 다. PFN 201~204 에 있다 (p.19)." },
    { id: "2", q: L.svg(W, H, linear({ x: 40, y: 50, split: true }) + notes(["PTE 가 모두 invalid 인", "page 는 몇 개?"], 270, 140) + calc("모두 invalid 인 page = ?")), qc: "네 page 가운데 PTE 가 모두 invalid 인 page 는 몇 개일까?",
      a: L.svg(W, H, linear({ x: 40, y: 50, split: true, bad: true }) + calc("PFN 202 · 203 → 2개")), ac: "PFN 202 와 203 이다. 이 둘은 할당하지 않아도 된다 (p.18)." },
    { id: "3", q: L.svg(W, H, multi({ x: 60, y: 50, noPD: true, hidePD: true, hideNA: true, pieces: [] }) + calc("PDE 수 = ?")), qc: "page directory 에는 page table 의 page 하나마다 PDE 가 하나 있다. PDE 는 몇 개일까?",
      a: L.svg(W, H, multi({ x: 60, y: 50, hl: "pd" }) + calc("page table 4 page → PDE 4개")), ac: "page table 이 4 page 라서 PDE 도 4개다. 둘은 valid, 둘은 invalid 다 (p.19)." },
    { id: "4", q: L.svg(W, H, L.text(16, 30, "multi-level 이 page table 에 쓰는 page 수", "fg-t fg-t-b", "start") + notes(["• page directory: PFN 200", "• PDE 4개 중 valid 는 PFN 201, 204 를 가리킨다", "• 나머지 두 조각은 할당하지 않는다", "", "page directory 까지 넣으면 모두 몇 page?"], 16, 80) + calc("PD + 조각 = ? page")), qc: "page directory 까지 넣어서, multi-level page table 은 모두 몇 page 를 쓸까?",
      a: L.svg(W, H, L.text(16, 30, "linear", "fg-t fg-t-b", "start") + L.text(176, 30, "multi-level", "fg-t fg-t-b", "start") + linear({ x: 16, y: 44, rh: 18 }) + multi({ x: 176, y: 44, rh: 16 }) + calc("PD 1 + 조각 2 = 3 page")), ac: "page directory 1 page 와 조각 2 page 로 3 page 다. linear 는 4 page 였다." },
    { id: "5", q: L.svg(W, H, loads({ hideMulti: true }) + calc("2단계: 데이터 전에 메모리 ? 번")), qc: "TLB miss 가 났다. 2단계 page table 에서 데이터를 읽기 전에 메모리를 몇 번 읽을까?",
      a: L.svg(W, H, loads() + calc("PDE 1 + PTE 1 = 2번")), ac: "PDE 를 한 번, PTE 를 한 번 읽는다. 그다음에 데이터를 읽는다 (p.20)." },
    { id: "6", q: L.svg(W, H, L.text(16, 30, "page table 조각은 어디에 둘 수 있나", "fg-t fg-t-b", "start") + notes(["• linear page table 은 VPN 으로 찾는 배열이다", "• multi-level 은 page directory 가 조각의 PFN 을 적는다", "", "조각은 물리 메모리의 어디에 둘 수 있을까?"], 16, 80) + calc("조각의 자리 = ?")), qc: "multi-level page table 의 조각은 물리 메모리의 어디에 둘 수 있을까?",
      a: L.svg(W, H, placement() + calc("아무 빈 frame")), ac: "page directory 가 PFN 을 적으므로 아무 빈 frame 에나 둔다 (p.20)." }
  ];
  var x = { title: "page table 을 잘라 page directory 로 잇는다", legend: LEGEND, scenes: [] };
  X.forEach(function (t) {
    x.scenes.push({ id: "q" + t.id, caption: t.qc, svg: t.q });
    x.scenes.push({ id: "a" + t.id, caption: t.ac, svg: t.a });
  });
  F["ml-x"] = x;

  var deadCount = [0, 1, 2, 3].filter(function (k) { return !chunkValid(k); }).length;
  P["ml-x"] = {
    fig: "ml-x",
    placeholder: "예: 9",
    formatHint: "값은 10진수로 적는다. 고르는 문제는 버튼을 누른다.",
    steps: [
      { id: "1", answer: PAGES, meta: { ptes: PT.length, per: PER }, text: "PTE 16개, page 하나에 PTE 4개다. page table 은 몇 page 인가?",
        ok: "맞다. 16 ÷ 4 = 4 page 다.", no: "아니다. 정답은 4 다. PTE 16개를 4개씩 나눈다." },
      { id: "2", answer: deadCount, text: "PTE 가 모두 invalid 인 page 는 몇 개인가?",
        ok: "맞다. PFN 202 · 203 의 두 page 다.", no: "아니다. 정답은 2 다. PFN 202 와 203 의 PTE 가 모두 invalid 다." },
      { id: "3", answer: PAGES, text: "page directory 의 PDE 는 몇 개인가?",
        ok: "맞다. page table 의 page 하나마다 PDE 하나라서 4개다.", no: "아니다. 정답은 4 다. 할당하지 않은 조각에도 PDE 는 있다(valid 0).",
        hints: [[PAGES - deadCount, "valid 인 PDE 만 셌다. invalid PDE 도 page directory 의 칸이다."]] },
      { id: "4", answer: 1 + PAGES - deadCount, text: "page directory 까지 넣으면 multi-level page table 은 모두 몇 page 를 쓰는가?",
        ok: "맞다. 1 + 2 = 3 page 다.", no: "아니다. 정답은 3 이다. page directory 1 page 와 valid 조각 2 page 다.",
        hints: [[PAGES - deadCount, "page directory 자신도 page 하나를 쓴다."]] },
      { id: "5", answer: 2, text: "TLB miss 때 2단계 page table 에서 데이터를 읽기 전에 메모리를 몇 번 읽는가?",
        ok: "맞다. PDE 한 번, PTE 한 번이다.", no: "아니다. 정답은 2 다. PDE 와 PTE 를 하나씩 읽는다 (p.20).",
        hints: [[3, "데이터 읽기까지 셌다. 데이터 전까지만 센다."]] },
      { id: "6", answer: "아무 빈 frame", choices: ["아무 빈 frame", "이어진 frame", "page directory 바로 뒤"], text: "multi-level page table 의 조각은 물리 메모리의 어디에 둘 수 있나?",
        ok: "맞다. page directory 가 PFN 을 적으므로 흩어져도 된다 (p.20).", no: "아니다. 정답은 '아무 빈 frame' 이다. 이어져 있어야 하는 것은 linear page table 이다." }
    ],
    summary: "page table 을 page 크기로 자르고, 통째로 invalid 인 조각은 두지 않는다. page directory 가 조각의 유무와 PFN 을 적는다. 공간은 줄지만 TLB miss 때 메모리를 한 번 더 읽는다."
  };
})(typeof window !== "undefined" ? window : globalThis);
