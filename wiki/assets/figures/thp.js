/* 16-7 huge page 와 THP: promotion, compaction, demotion (16강 p.37~45).
 * p.38 메모리가 GB 단위라 page 가 수백만 개다 → TLB 압박(miss 마다 비싼 walk), multi-level 이어도 page table 이 크다.
 *      4 KB 보다 큰 page 가 필요하다. 여러 page 크기를 지원한다(보통 4 KB, 2 MB, 1 GB). stack 은 보통 4 KB
 * p.39 누가 크기를 정하나: 사용자(explicit huge page, hugetlbfs, mmap) 또는 시스템(THP, 자동)
 * p.40 THP: 1990년대 하드웨어 지원, 2000년대 OS 연구, 2011년 Linux 에 들어감. 목표: TLB miss ↓, page table 크기 · walk 지연 ↓, 투명하게 성능 ↑
 * p.41 promotion: 가상 · 물리 모두 이어진 page 를 huge page 로 합친다 (그림: level 1 PDT 의 칸이 huge page 를 바로 가리킨다)
 * p.42 · p.43 compaction: 가상으로는 이어졌지만 물리로는 흩어진 page 를 옮겨 linear mapping 을 만든다
 * p.44 demotion(슬라이드에 정의 문장은 없다): huge page 안에서 쓰지 않는 page 를 돌려줄 수 없다(internal fragmentation)
 * p.45 한계: 메모리 사용 증가, tail latency(예측할 수 없는 지연), external fragmentation. DB 는 THP 를 끄라고 권한다
 * 그림의 page 8개 = huge page 하나는 설명용 축소다. 실제 2 MB huge page 는 4 KB page 512개다 */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  var LEGEND = [["hw", "page directory (PDT)"], ["pa", "쓰는 page"], ["va", "huge page"], ["exc", "옮김 · 낭비 · 한계"], ["hl", "지금 보는 것"]];
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }
  function notes(arr, x, y, gap) { return L.lines(x, y, arr, "fg-t fg-t-sm", "start", gap || 22); }
  var BEFORE = [1, 2, 6, 4, 9, 0, 7, 3], AFTER = [1, 2, 3, 4, 5, 6, 7, 8];
  // p.41~44 의 그림: level 0 PDT → level 1 PDT → page table(8칸) → 물리 frame 10개
  // o2: { map(칸 → frame), huge(huge page 로 합침), moves(옮길 칸 표시), unused(쓰지 않는 칸 번호), dimPT }
  function tree(o2) {
    var o = "", rh = 14, fy = 70, fh = 30, fx = 280;
    var col = function (x, title, rows, cls, n) {
      var s = L.text(x + 25, 100, title, "fg-t fg-t-sm fg-t-b", "middle");
      for (var i = 0; i < n; i++) s += L.rect(x, 110 + i * rh, 50, rh, rows.indexOf(i) >= 0 ? cls : "fg-cell", 0);
      return s;
    };
    o += col(16, "level 0 PDT", [0, 2], "fg-hw", 8) + col(96, "level 1 PDT", [0, 2], "fg-hw", 8);
    var used = [0, 1, 2, 3, 4, 5, 6, 7].filter(function (i) { return i !== o2.unused; });
    o += col(176, "page table", used, o2.dimPT ? "fg-free" : "fg-pa", 8);
    o += L.poly([[66, 117], [94, 117]], "fg-line", "ink");
    if (!o2.huge) o += L.poly([[146, 117], [174, 117]], "fg-line", "ink");
    for (var f = 0; f < 10; f++) {
      var who = (o2.map || []).indexOf(f), cls = "fg-cell";
      if (who >= 0) cls = who === o2.unused ? "fg-exc" : o2.huge ? "fg-va" : "fg-pa";
      o += L.rect(fx, fy + f * fh, 90, fh, cls, 0) + L.text(fx + 45, fy + f * fh + 20, who >= 0 ? (who === o2.unused ? "p" + who + " (안 씀)" : "p" + who) : "", "fg-t fg-t-sm fg-t-mono", "middle");
      o += L.text(fx + 5, fy + f * fh + 20, String(f), "fg-t fg-t-sm fg-t-mono fg-t-dim", "start");
    }
    o += L.text(fx + 45, fy - 8, "물리 frame 0~9", "fg-t fg-t-sm fg-t-b", "middle");
    (o2.map || []).forEach(function (f, i) {
      if (o2.huge) return;
      o += L.poly([[226, 110 + i * rh + rh / 2], [fx - 2, fy + f * fh + fh / 2]], i === o2.unused ? "fg-line fg-line-faint" : "fg-line", i === o2.unused ? null : "ink");
    });
    if (o2.huge) {
      var top = fy + o2.map[0] * fh, bot = fy + (o2.map[7] + 1) * fh;
      o += L.rect(fx - 4, top - 3, 98, bot - top + 6, "fg-hl", 4);
      o += L.poly([[146, 117], [160, 117], [160, 90], [262, 90], [262, (top + bot) / 2], [fx - 6, (top + bot) / 2]], "fg-line fg-line-va", "va");
      o += L.text(16, 252, "파란 화살표: PDE 가 huge page 를 바로 가리킨다", "fg-t fg-t-sm fg-t-b", "start");
    }
    (o2.moves || []).forEach(function (m, k) {
      var y1 = fy + m[0] * fh + fh / 2 - 4, y2 = fy + m[1] * fh + fh / 2 + 4, xr = fx + 108 + k * 10;
      o += L.poly([[fx + 92, y1], [xr, y1], [xr, y2], [fx + 94, y2]], "fg-line fg-line-exc", "exc");
    });
    return o;
  }
  var MOVES = [];
  BEFORE.forEach(function (b, i) { if (b !== AFTER[i]) MOVES.push([b, AFTER[i]]); });

  function why() {
    var o = L.text(16, 30, "page 가 너무 많다 (p.38)", "fg-t fg-t-b", "start");
    o += notes(["메모리 64 GB 를 4 KB page 로 자르면", "   2³⁶ ÷ 2¹² = 2²⁴ ≈ 1600만 page", "", "• TLB 압박: TLB 는 칸이 적다. miss 마다 page table 을 걷는다", "• page table 의 메모리: multi-level 이어도 page table 이", "   수천 개다 (page table 하나가 512칸 = 2 MB 를 덮으면 32768개)", "", "그래서 4 KB 보다 큰 page 가 필요하다"], 16, 66, 24);
    o += L.text(16, 290, "TLB 하나가 덮는 범위 (TLB 칸 1024개라면, 이 위키의 예)", "fg-t fg-t-sm fg-t-b", "start");
    var bar = function (y, label, w, txt, cls) { return L.text(16, y + 17, label, "fg-t fg-t-sm fg-t-mono", "start") + L.rect(110, y, w, 24, cls, 0) + L.text(118 + w, y + 17, txt, "fg-t fg-t-sm fg-t-mono fg-t-b", "start"); };
    o += bar(304, "4 KB page", 4, "1024 × 4 KB = 4 MB", "fg-pa") + bar(340, "2 MB page", 150, "1024 × 2 MB = 2 GB", "fg-va") + L.text(16, 384, "(막대 길이는 실제 비율이 아니다. 실제로는 512배다)", "fg-t fg-t-sm fg-t-dim", "start");
    o += L.text(16, 414, "64 GB 를 쓰는 프로그램이라면 4 MB 로는 거의 늘 miss 다.", "fg-t fg-t-sm", "start");
    return o;
  }
  function sizes() {
    var o = L.text(16, 30, "page 크기를 여러 가지로 (p.38)", "fg-t fg-t-b", "start");
    [["4 KB", "보통 page. stack 은 보통 4 KB", "fg-pa", 30], ["2 MB", "4 KB page 512개 분량", "fg-va", 110], ["1 GB", "2 MB page 512개 분량", "fg-va", 190]].forEach(function (r, i) {
      var y = 60 + i * 70;
      o += L.rect(16, y, r[3], 44, r[2], 4) + L.text(16 + r[3] + 10, y + 20, r[0], "fg-t fg-t-b fg-t-mono", "start") + L.text(16 + r[3] + 10, y + 38, r[1], "fg-t fg-t-sm", "start");
    });
    o += notes(["• 큰 page 를 쓰면 TLB 칸 하나가 넓은 주소를 덮고,", "   page table 의 단계도 하나 덜 걷는다 (p.41 의 그림)", "• 대신 internal fragmentation 이 생길 수 있다 (16-1)", "• 그래서 한 크기로 정하지 않고 여러 크기를 섞어 쓴다", "", "• 4 KB · 2 MB · 1 GB 는 x86-64 의 크기다 (16-8)"], 16, 290, 22);
    return o;
  }
  function who() {
    var o = L.text(16, 30, "누가 page 크기를 정하나 (p.39~40)", "fg-t fg-t-b", "start");
    o += L.rect(16, 50, 210, 196, "fg-hw", 8) + L.text(28, 74, "사용자: explicit huge page", "fg-t fg-t-sm fg-t-b", "start");
    o += notes(["• OS 가 huge page 를 미리", "   떼어 둔다(reserve)", "• 프로세스가 mmap 으로", "   그 huge page 를 받아 쓴다", "• 리눅스: hugetlbfs", "   (슬라이드는 'Hugetblfs')"], 28, 100, 22);
    o += L.rect(234, 50, 210, 196, "fg-va", 8) + L.text(246, 74, "시스템: THP", "fg-t fg-t-sm fg-t-b", "start");
    o += notes(["• Transparent Huge Page", "• 커널이 page 크기를", "   자동으로 관리한다", "• 프로그램은 바꿀 것이", "   없다(transparent)"], 246, 100, 22);
    o += L.text(16, 280, "THP 의 역사와 목표 (p.40)", "fg-t fg-t-sm fg-t-b", "start");
    o += notes(["~1990년대  하드웨어가 huge page 를 지원한다", "2000년대   huge page 에 관한 OS 연구가 나온다", "2011년     Linux 커널이 THP(자동 promotion)를 넣는다", "", "목표: TLB miss ↓, page table 크기 · walk 지연 ↓, 투명하게 성능 ↑"], 16, 306, 22);
    return o;
  }
  function limits() {
    var o = L.text(16, 30, "THP 의 한계 (p.45)", "fg-t fg-t-b", "start");
    var box = function (y, t, lines) { return L.rect(16, y, 428, 30 + lines.length * 20, "fg-exc", 6) + L.text(28, y + 20, t, "fg-t fg-t-sm fg-t-b", "start") + L.lines(28, y + 40, lines, "fg-t fg-t-sm", "start", 20); };
    o += box(46, "메모리 사용 증가", ["• THP 를 공격적으로 쓰면 internal fragmentation 이 는다"]);
    o += box(118, "tail latency", ["• 커널이 알아서 promotion · demotion 을 한다", "• 사용자는 예측할 수 없는 지연(latency spike)을 겪는다"]);
    o += box(210, "external fragmentation", ["• explicit huge page 는 정해진 곳에 huge page 를 미리 떼어 둔다", "• THP 는 물리 메모리에 여러 크기의 page 를 섞는다"]);
    o += L.text(16, 336, "그래서 데이터베이스는 보통 THP 를 끄라고 권한다.", "fg-t fg-t-sm fg-t-b", "start");
    return o;
  }

  F["thp-main"] = {
    title: "page 를 크게 쓰면?",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "page 가 많다",
        caption: "① 메모리가 GB 단위라 page 가 수백만 개다. TLB 가 감당하지 못해 miss 마다 비싼 walk 를 하고, multi-level 이어도 page table 이 수천 개다 (p.38). 숫자는 이 위키의 예다.",
        svg: L.svg(W, H, why() + calc("4 KB 보다 큰 page 가 필요하다")) },
      { id: "2", label: "②", short: "여러 크기",
        caption: "② 큰 page 만 쓰면 internal fragmentation 이 생기고, stack 은 보통 4 KB 면 된다. 그래서 여러 page 크기를 함께 지원한다. 보통 4 KB, 2 MB, 1 GB 다 (p.38).",
        svg: L.svg(W, H, sizes() + calc("4 KB · 2 MB · 1 GB")) },
      { id: "3", label: "③", short: "누가 정하나",
        caption: "③ 사용자가 정하면 explicit huge page(hugetlbfs, mmap), 시스템이 정하면 THP 다. THP 는 2011년 Linux 에 들어갔고, TLB miss 와 page table 을 줄여 성능을 투명하게 높이는 것이 목표다 (p.39~40).",
        svg: L.svg(W, H, who() + calc("explicit huge page vs THP")) },
      { id: "4", label: "④", short: "promotion",
        caption: "④ promotion: 이어진 page 들을 huge page 하나로 합친다. 가상으로도 물리로도 이어져 있어야 한다. 합치면 level 1 PDT 의 칸이 huge page 를 바로 가리키고, page table 칸은 필요 없다 (p.41).",
        svg: L.svg(W, H, L.text(16, 30, "promotion: 이어진 page 를 합친다 (p.41)", "fg-t fg-t-b", "start") + tree({ map: AFTER, huge: true, dimPT: true }) + notes(["• 조건: 가상으로도, 물리로도 이어진 page", "• page table 칸 8개 → PDE 칸 하나"], 16, 420) + calc("가상 · 물리 모두 연속 → huge page")) },
      { id: "5", label: "⑤", short: "흩어짐",
        caption: "⑤ 가상으로는 이어졌지만 물리 frame 은 흩어져 있으면 합칠 수 없다. 그래서 page 를 옮겨 linear mapping 을 만든다. 이것이 compaction 이다. 빨간 화살표가 옮기는 page 다 (p.42).",
        svg: L.svg(W, H, L.text(16, 30, "compaction 전: 물리로 흩어져 있다 (p.42)", "fg-t fg-t-b", "start") + tree({ map: BEFORE, moves: MOVES }) + notes(["• 가상으로는 p0~p7 이 이어져 있다", "• 물리 frame 은 흩어져 있어서 그대로는 합칠 수 없다"], 16, 420) + calc("page 를 옮겨 frame 을 잇는다")) },
      { id: "6", label: "⑥", short: "이어짐",
        caption: "⑥ compaction 을 마치면 p0~p7 이 frame 1~8 에 차례로 놓인다(linear mapping). 이제 promotion 할 수 있다 (p.43).",
        svg: L.svg(W, H, L.text(16, 30, "compaction 후: linear mapping (p.43)", "fg-t fg-t-b", "start") + tree({ map: AFTER }) + notes(["• p0~p7 이 frame 1~8 에 차례로 있다", "• 이제 ④ 의 promotion 을 할 수 있다"], 16, 420) + calc("가상 연속 + 물리 연속")) },
      { id: "7", label: "⑦", short: "demotion",
        caption: "⑦ huge page 안의 page 하나(p7)를 더 쓰지 않아도, huge page 의 일부라서 그 page 만 돌려줄 수 없다. internal fragmentation 이다. 그래서 huge page 를 작은 page 로 되돌린다(demotion). 슬라이드는 제목과 문제만 적었고, 정의 문장은 이 위키가 썼다 (p.44).",
        svg: L.svg(W, H, L.text(16, 30, "demotion: 쓰지 않는 page 를 돌려주려면 (p.44)", "fg-t fg-t-b", "start") + tree({ map: AFTER, huge: true, dimPT: true, unused: 7 }) + notes(["• p7 은 쓰지 않지만 huge page 의 일부라 돌려줄 수 없다", "• huge page 를 작은 page 로 쪼개면 frame 8 을 돌려줄 수 있다"], 16, 420) + calc("internal fragmentation → 작은 page 로")) },
      { id: "8", label: "⑧", short: "한계",
        caption: "⑧ THP 의 한계: 메모리를 더 쓰고, 커널이 알아서 promotion · demotion 을 하느라 지연이 튀고(tail latency), 물리 메모리에 크기가 다른 page 가 섞여 external fragmentation 이 생긴다. DB 는 보통 THP 를 끄라고 권한다 (p.45).",
        svg: L.svg(W, H, limits() + calc("메모리 · tail latency · external fragmentation")) }
    ]
  };

  F["thp-core"] = {
    title: "THP 의 세 동작",
    legend: LEGEND.slice(0, 4),
    scenes: [{ id: "0", caption: "compaction 으로 물리 frame 을 잇고(p.42~43), promotion 으로 huge page 하나로 합치고(p.41), 안 쓰는 page 가 생기면 demotion 으로 되돌린다(p.44).", svg: L.svg(W, H, L.text(16, 30, "compaction → promotion → demotion", "fg-t fg-t-b", "start") + tree({ map: AFTER, huge: true, dimPT: true }) + notes(["• compaction: 흩어진 frame 을 옮겨 잇는다", "• promotion: 이어진 page 를 huge page 로 합친다", "• demotion: huge page 를 작은 page 로 되돌린다"], 16, 420) + calc("그림의 8개 = huge page 하나 (설명용)")) }]
  };

  // ── 예측하며 따라 하기
  function sheet(title, lines) { return L.text(16, 30, title, "fg-t fg-t-b", "start") + L.lines(16, 76, lines, "fg-t fg-t-mono", "start", 30); }
  var X = [
    { q: sheet("2 MB huge page 하나", ["2 MB = 2²¹ B", "4 KB = 2¹² B", "", "4 KB page ? 개 분량"]), c1: "4 KB page ? 개",
      a: sheet("2 MB huge page 하나", ["2 MB = 2²¹ B", "4 KB = 2¹² B", "", "2²¹ ÷ 2¹² = 2⁹ 개 분량"]), c2: "2⁹ 개",
      qc: "2 MB huge page 하나는 4 KB page 몇 개 분량일까?", ac: "2²¹ ÷ 2¹² = 2⁹ = 512 개다. PTE 512칸이 PDE 칸 하나로 준다." },
    { q: sheet("TLB 가 덮는 범위 (1)", ["TLB 칸 1024개 (이 위키의 값)", "칸마다 4 KB page", "", "덮는 범위 = ? MB"]), c1: "? MB",
      a: sheet("TLB 가 덮는 범위 (1)", ["TLB 칸 1024개 (이 위키의 값)", "칸마다 4 KB page", "", "1024 × 4 KB = 4 MB"]), c2: "4 MB",
      qc: "TLB 칸이 1024개이고 칸마다 4 KB page 를 담는다. TLB 가 한 번에 덮는 주소 범위는 몇 MB 일까?", ac: "1024 × 4 KB = 4 MB 다. 그보다 넓은 주소를 오가면 miss 가 난다." },
    { q: sheet("TLB 가 덮는 범위 (2)", ["TLB 칸 1024개", "칸마다 2 MB page", "", "덮는 범위 = ? MB"]), c1: "? MB",
      a: sheet("TLB 가 덮는 범위 (2)", ["TLB 칸 1024개", "칸마다 2 MB page", "", "1024 × 2 MB = 2 GB"]), c2: "2 GB",
      qc: "같은 TLB 가 2 MB page 를 담으면 몇 MB 를 덮을까?", ac: "1024 × 2 MB = 2 GB 다. 같은 TLB 로 512배 넓게 덮는다. THP 의 목표 'Reduce TLB misses' 다 (p.40)." },
    { q: L.text(16, 30, "이 page 들을 huge page 로 합칠 수 있나?", "fg-t fg-t-b", "start") + tree({ map: AFTER }) + notes(["• 합치려면 무엇이 이어져 있어야 할까?"], 16, 420), c1: "합치는 조건 = ?",
      a: L.text(16, 30, "합칠 수 있다", "fg-t fg-t-b", "start") + tree({ map: AFTER, huge: true, dimPT: true }), c2: "가상 · 물리 모두 연속",
      qc: "page 8개를 huge page 하나로 합치려면 어떤 조건이 필요할까?", ac: "가상으로도 물리로도 이어져 있어야 한다 (p.41 'Condition: Virtually- and physically-contiguous pages')." },
    { q: L.text(16, 30, "가상으로는 이어졌는데 물리로는 흩어졌다", "fg-t fg-t-b", "start") + tree({ map: BEFORE }) + notes(["• 그대로는 합칠 수 없다. THP 는 먼저 무엇을 할까?"], 16, 420), c1: "먼저 할 일 = ?",
      a: L.text(16, 30, "page 를 옮겨 frame 을 잇는다", "fg-t fg-t-b", "start") + tree({ map: BEFORE, moves: MOVES }), c2: "compaction",
      qc: "가상으로는 이어졌지만 물리 frame 이 흩어져 있다. huge page 로 합치기 전에 THP 는 무엇을 할까?", ac: "compaction 이다. page 를 옮겨 linear mapping 을 만든다 (p.42~43)." },
    { q: L.text(16, 30, "huge page 안에 쓰지 않는 page 가 생겼다", "fg-t fg-t-b", "start") + tree({ map: AFTER, huge: true, dimPT: true, unused: 7 }) + notes(["• p7 의 frame 만 돌려주려면 무엇을 해야 할까?"], 16, 420), c1: "할 일 = ?",
      a: L.text(16, 30, "huge page 를 작은 page 로 되돌린다", "fg-t fg-t-b", "start") + tree({ map: AFTER, unused: 7 }), c2: "demotion",
      qc: "huge page 안에서 p7 을 더 쓰지 않는다. p7 의 frame 만 돌려주려면 무엇을 해야 할까?", ac: "demotion 이다. huge page 를 작은 page 로 되돌리면 p7 의 frame 을 돌려줄 수 있다 (p.44 의 문제)." },
    { q: sheet("THP 의 한계 가운데 사용자가 겪는 것", ["커널이 알아서 promotion · demotion 을 한다", "", "사용자는 무엇을 겪나?"]), c1: "사용자가 겪는 것 = ?",
      a: limits(), c2: "예측할 수 없는 latency spike",
      qc: "커널이 알아서 promotion 과 demotion 을 하면 사용자는 무엇을 겪을까?", ac: "예측할 수 없는 지연(latency spike), 곧 tail latency 다 (p.45)." },
    { q: sheet("aggressive THP 의 낭비", ["2 MB 영역에서 4 KB page 하나만 쓴다", "그런데 huge page 로 잡았다", "", "낭비 = ? KB"]), c1: "낭비 = ? KB",
      a: sheet("aggressive THP 의 낭비", ["2 MB 영역에서 4 KB page 하나만 쓴다", "그런데 huge page 로 잡았다", "", "2 MB − 4 KB = 2048 − 4 KB"]), c2: "internal fragmentation",
      qc: "2 MB 영역에서 4 KB page 하나만 쓰는데 THP 가 huge page 로 잡았다. internal fragmentation 으로 낭비되는 메모리는 몇 KB 일까?", ac: "2048 − 4 = 2044 KB 다. p.45 의 'Increased memory usage' 다." }
  ];
  var x = { title: "huge page 와 THP 를 따라간다", legend: LEGEND, scenes: [] };
  X.forEach(function (t, i) {
    x.scenes.push({ id: "q" + (i + 1), caption: t.qc, svg: L.svg(W, H, t.q + calc(t.c1)) });
    x.scenes.push({ id: "a" + (i + 1), caption: t.ac, svg: L.svg(W, H, t.a + calc(t.c2)) });
  });
  F["thp-x"] = x;

  P["thp-x"] = {
    fig: "thp-x",
    placeholder: "예: 77",
    formatHint: "값은 10진수로 적는다. 고르는 문제는 버튼을 누른다.",
    steps: [
      { id: "1", answer: Math.pow(2, 21 - 12), meta: { huge: 21, page: 12 }, text: "2 MB huge page 하나는 4 KB page 몇 개 분량인가?",
        ok: "맞다. 2²¹ ÷ 2¹² = 512 다.", no: "아니다. 정답은 512 다. 2 MB ÷ 4 KB 다." },
      { id: "2", answer: 1024 * 4 / 1024, meta: { tlb: 1024, kb: 4 }, text: "TLB 칸 1024개, 칸마다 4 KB page 면 TLB 가 덮는 범위는 몇 MB 인가?",
        ok: "맞다. 1024 × 4 KB = 4 MB 다.", no: "아니다. 정답은 4 다. 1024 × 4 KB = 4096 KB = 4 MB 다.",
        hints: [[4096, "KB 로 적었다. MB 로 바꾼다."]] },
      { id: "3", answer: 1024 * 2, meta: { tlb: 1024, mb: 2 }, text: "같은 TLB 가 2 MB page 를 담으면 몇 MB 를 덮나?",
        ok: "맞다. 1024 × 2 MB = 2048 MB = 2 GB 다.", no: "아니다. 정답은 2048 이다. 1024 × 2 MB 다.",
        hints: [[2, "GB 로 적었다. MB 로 적는다."]] },
      { id: "4", answer: "가상 · 물리 모두 연속", choices: ["가상 · 물리 모두 연속", "가상만 연속", "물리만 연속"], text: "page 를 huge page 로 합치는(promotion) 조건은?",
        ok: "맞다. 둘 다 이어져 있어야 PDE 칸 하나로 가리킬 수 있다.", no: "아니다. 정답은 '가상 · 물리 모두 연속' 이다 (p.41)." },
      { id: "5", answer: "compaction", choices: ["compaction", "demotion", "swapping"], text: "가상으로는 이어졌지만 물리로는 흩어졌다. 합치기 전에 THP 가 하는 일은?",
        ok: "맞다. page 를 옮겨 linear mapping 을 만든다.", no: "아니다. 정답은 compaction 이다 (p.42)." },
      { id: "6", answer: "demotion", choices: ["demotion", "promotion", "compaction"], text: "huge page 안의 쓰지 않는 page 만 돌려주려면?",
        ok: "맞다. huge page 를 작은 page 로 되돌린다.", no: "아니다. 정답은 demotion 이다. huge page 를 작은 page 로 쪼갠다." },
      { id: "7", answer: "예측할 수 없는 latency spike", choices: ["예측할 수 없는 latency spike", "TLB miss 증가", "page table 이 커진다"], text: "커널이 자동으로 promotion · demotion 을 할 때 사용자가 겪는 문제는?",
        ok: "맞다. tail latency 다 (p.45).", no: "아니다. 정답은 '예측할 수 없는 latency spike' 다. 나머지 둘은 THP 가 줄이려는 것이다." },
      { id: "8", answer: 2048 - 4, meta: { mb: 2, used: 4 }, text: "2 MB 영역에서 4 KB 하나만 쓰는데 huge page 로 잡았다. 낭비는 몇 KB 인가?",
        ok: "맞다. 2048 − 4 = 2044 KB 다.", no: "아니다. 정답은 2044 다. 2 MB = 2048 KB 에서 쓰는 4 KB 를 뺀다." }
    ],
    summary: "huge page 는 TLB 칸 하나가 넓은 주소를 덮게 하고 page table 을 줄인다. THP 는 compaction 으로 물리 frame 을 잇고, 가상 · 물리 모두 이어진 page 를 promotion 하고, 안 쓰는 page 가 생기면 demotion 한다. 대신 메모리 낭비, tail latency, external fragmentation 이 생긴다."
  };
})(typeof window !== "undefined" ? window : globalThis);
