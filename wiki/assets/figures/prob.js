/* 15-5 paging 의 문제 세 가지 (15강 p.26~30).
 * ① internal fragmentation: code · heap · stack 이 page(2KB)보다 작으면 page 안이 남는다 (p.27~28). 해결: 작은 page (p.28).
 * ② 성능: 접근 하나에 메모리를 두 번 읽는다(PTE, 데이터) (p.29). 해결: TLB.
 * ③ 큰 page table: 32비트 · 4KB · PTE 4B → 4MB, 프로세스 100개면 400MB. 16KB page 면 1MB 지만 internal fragmentation 이 커진다 (p.30).
 * 예측 문제의 문제 장면(q)에는 그 단계의 답도, 뒤 단계의 답도 그리지 않는다. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  var LEGEND = [["pa", "쓰는 부분"], ["exc", "남는 칸 · 문제"], ["hw", "메모리"], ["hl", "지금 보는 것"]];
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }

  function three(hl) {
    var o = L.text(16, 30, "paging 의 문제 세 가지 (p.26)", "fg-t fg-t-b", "start");
    [["① internal fragmentation", "데이터가 page 보다 작으면 page 안이 남는다", "해결: 작은 page"], ["② 성능 저하", "접근 하나에 메모리를 두 번 읽는다", "해결: TLB (15-6)"],
      ["③ 큰 page table", "segment 3개 대신 PTE 가 아주 많다", "해결: hybrid · multi-level (16강)"]].forEach(function (r, i) {
      var y = 50 + i * 130, on = hl === i;
      o += L.rect(16, y, 428, 112, on ? "fg-reg fg-hlfill" : "fg-reg", 10) + L.text(32, y + 32, r[0], "fg-t fg-t-b", "start") + L.text(32, y + 62, r[1], "fg-t", "start") + L.text(32, y + 90, r[2], "fg-t fg-t-sm fg-t-dim", "start");
    });
    return o;
  }
  // p.28: 데이터를 page 에 담는다. 쓰는 부분(초록)과 남는 칸(붉은색). hide 면 남는 칸의 값을 ? 로 둔다.
  // 주소 공간 16KB(p.28)의 PTE 수도 함께 적는다.
  function pages(page, items, title, hide) {
    var o = L.text(16, 30, title, "fg-t fg-t-b", "start"), x = 30, hpx = 300 * page / 2048, used = 0, left = 0;
    items.forEach(function (it) {
      var n = Math.ceil(it[1] / page), rest = n * page - it[1];
      o += L.text(x + 55, 64, it[0] + " (" + it[1] + " B)", "fg-t fg-t-sm fg-t-b", "middle");
      for (var k = 0; k < n; k++) {
        var y = 76 + k * (hpx + 6), u = Math.min(page, it[1] - k * page), uh = hpx * u / page;
        o += L.rect(x, y, 110, uh, "fg-pa");
        if (hpx - uh > 0.5) o += L.rect(x, y + uh, 110, hpx - uh, "fg-exc");
      }
      o += L.text(x + 55, 76 + n * (hpx + 6) + 14, "남는 칸 " + (hide ? "?" : rest) + " B", "fg-t fg-t-sm fg-t-exc", "middle");
      used += n; left += rest; x += 140;
    });
    if (items.length > 1) o += L.lines(16, 440, ["쓰는 page " + used + "개 · 남는 칸 합 " + left + " B", "16KB 주소 공간의 PTE 수: " + (16384 / page) + "개"], "fg-t fg-t-sm", "start", 22);
    return o;
  }
  // p.29: load 하나 = PTE 읽기 + 데이터 읽기. ask 면 화살표와 설명을 빼고 묻기만 한다.
  function twice(ask) {
    var o = L.text(16, 30, "load 하나가 데이터를 읽는 과정 (p.29)", "fg-t fg-t-b", "start");
    o += L.rect(30, 150, 100, 56, "fg-reg", 8) + L.lines(80, 174, ["CPU", "load 명령"], "fg-t fg-t-sm fg-t-b", "middle", 18);
    o += L.rect(290, 56, 150, 300, "fg-hw", 8) + L.text(365, 76, "메모리", "fg-t fg-t-b", "middle");
    o += L.rect(305, 92, 120, 70, "fg-cell", 4) + L.lines(365, 122, ["page table", "(PTE 가 여기에)"], "fg-t fg-t-sm", "middle", 18);
    o += L.rect(305, 250, 120, 70, "fg-pa", 4) + L.lines(365, 280, ["데이터 page", "(읽으려는 값)"], "fg-t fg-t-sm", "middle", 18);
    if (ask) return o + L.lines(16, 400, ["• page table 은 CPU 안이 아니라 메모리에 있다", "• TLB 가 없다고 하자"], "fg-t", "start", 28);
    o += L.poly([[130, 168], [303, 127]], "fg-line fg-line-exc", "exc") + L.text(200, 132, "① PTE 읽기", "fg-t fg-t-sm fg-t-exc fg-t-b", "middle");
    o += L.poly([[130, 192], [303, 285]], "fg-line fg-line-pa", "pa") + L.text(205, 262, "② 데이터 읽기", "fg-t fg-t-sm fg-t-pa fg-t-b", "middle");
    o += L.lines(16, 390, ["• PTE 를 먼저 읽어야 PFN 을 알고, 그다음에 데이터를 읽는다", "• 명령어 fetch 도, load · store 도 모두 그렇다", "• 메모리 접근이 늘어 프로세스가 크게 느려진다 (OSTEP 18장)", "해결: 변환 결과를 담아 두는 TLB (15-6)"], "fg-t fg-t-sm", "start", 24);
    return o;
  }
  // p.30: 큰 page table. h1~h3 은 값을 ? 로, noNote 는 아래 설명을 뺀다.
  function huge(o2) {
    o2 = o2 || {};
    var o = L.text(16, 30, "page table 크기 (32비트 주소, PTE 4 B, p.30)", "fg-t fg-t-b", "start");
    var rows = [["4KB page", "VPN 20비트", "2²⁰ × 4 B", o2.h1 ? "?" : "4MB"], ["× 100 프로세스", "", "", o2.h2 ? "?" : "400MB"], ["16KB page", "VPN 18비트", "2¹⁸ × 4 B", o2.h3 ? "?" : "1MB"]];
    rows.forEach(function (r, i) {
      var y = 60 + i * 70;
      o += L.rect(16, y, 428, 56, i === 1 ? "fg-exc" : "fg-reg", 8);
      o += L.text(30, y + 34, r[0], "fg-t fg-t-b", "start") + L.text(160, y + 34, r[1], "fg-t fg-t-sm", "start") + L.text(260, y + 34, r[2], "fg-t fg-t-sm fg-t-mono", "start") + L.text(430, y + 34, r[3], "fg-t fg-t-b fg-t-mono", "end");
    });
    if (o2.ask) o += L.lines(16, 300, ["• page 를 4KB 에서 16KB 로 키우면 page table 은 작아진다", "• 대신 나빠지는 것은 무엇일까?"], "fg-t", "start", 26);
    else if (!o2.noNote) o += L.lines(16, 300, ["• page 를 키우면 page table 은 작아진다", "• 대신 page 안의 남는 칸(internal fragmentation)이 커진다", "", "해결: hybrid 나 multi-level paging (16강)"], "fg-t", "start", 26);
    return o;
  }

  F["prob-main"] = {
    title: "paging 은 무엇이 아쉬운가?",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "세 문제",
        caption: "① paging 에도 문제가 셋 있다. page 안의 낭비(internal fragmentation), 접근마다 메모리를 두 번 읽는 성능 저하, 너무 큰 page table 이다 (p.26).",
        svg: L.svg(W, H, three(null) + calc("낭비 · 느림 · 큰 표")) },
      { id: "2", label: "②", short: "internal",
        caption: "② code · heap · stack 이 page(2KB)보다 작으면 page 의 나머지는 쓰지 않는다. 할당 단위 안이 남는 internal fragmentation 이다 (p.27~28). 바이트 값은 설명용 예시다.",
        svg: L.svg(W, H, pages(2048, [["code", 1500], ["heap", 900], ["stack", 300]], "2KB page 에 담으면 (크기는 예시)") + calc("page 안의 남는 칸 = internal fragmentation")) },
      { id: "3", label: "③", short: "작은 page",
        caption: "③ page 를 1KB 로 줄이면 남는 칸이 줄어든다 (p.28). 대신 같은 16KB 주소 공간에 PTE 가 8개에서 16개로 늘어난다.",
        svg: L.svg(W, H, pages(1024, [["code", 1500], ["heap", 900], ["stack", 300]], "1KB page 에 담으면") + calc("남는 칸은 줄고, PTE 수는 늘어난다")) },
      { id: "4", label: "④", short: "두 번 접근",
        caption: "④ page table 이 메모리에 있으니, 메모리 접근 하나마다 PTE 를 먼저 읽고 그다음에 데이터를 읽는다. 접근이 두 번이 된다 (p.29).",
        svg: L.svg(W, H, twice(false) + calc("접근 1번 → 메모리 접근 2번")) },
      { id: "5", label: "⑤", short: "큰 page table",
        caption: "⑤ 32비트 · 4KB page 면 프로세스마다 4MB, 100개면 400MB 다. 16KB page 로 키우면 1MB 로 줄지만 internal fragmentation 이 심해진다 (p.30).",
        svg: L.svg(W, H, huge() + calc("4MB × 100 = 400MB")) }
    ]
  };

  F["prob-core"] = {
    title: "paging 의 문제 세 가지 (p.26)",
    legend: LEGEND.slice(0, 2),
    scenes: [{ id: "0", caption: "paging 은 external fragmentation 을 없앴지만, page 안의 낭비, 두 번의 메모리 접근, 큰 page table 이라는 문제가 남는다. 15강은 두 번째를, 16강은 세 번째를 푼다.", svg: L.svg(W, H, three(null) + calc("15강 TLB · 16강 작은 page table")) }]
  };

  // ── 예측하며 따라 하기
  var X = [
    { id: "1", q: L.svg(W, H, pages(2048, [["code", 900]], "2KB page 에 900 B code", true) + calc("남는 칸 = ?")), qc: "900바이트 code 를 2KB(2048바이트) page 에 담으면 page 안에 몇 바이트가 남을까?",
      a: L.svg(W, H, pages(2048, [["code", 900]], "2KB page 에 900 B code") + calc("2048 − 900 = 1148")), ac: "2048 − 900 = 1148 바이트가 남는다. internal fragmentation 이다." },
    { id: "2", q: L.svg(W, H, pages(1024, [["code", 900]], "1KB page 에 900 B code", true) + calc("남는 칸 = ?")), qc: "page 를 1KB(1024바이트)로 줄이면 몇 바이트가 남을까?",
      a: L.svg(W, H, pages(1024, [["code", 900]], "1KB page 에 900 B code") + calc("1024 − 900 = 124")), ac: "1024 − 900 = 124 바이트다. page 가 작을수록 남는 칸이 줄어든다 (p.28)." },
    { id: "3", q: L.svg(W, H, twice(true) + calc("메모리 접근 = ?")), qc: "TLB 가 없으면 load 명령 하나가 데이터를 읽을 때 메모리 접근은 몇 번일까? (명령어 fetch 는 빼고 센다)",
      a: L.svg(W, H, twice(false) + calc("PTE 1번 + 데이터 1번")), ac: "PTE 를 읽는 데 한 번, 데이터를 읽는 데 한 번, 모두 2번이다 (p.29)." },
    { id: "4", q: L.svg(W, H, huge({ h2: true, h3: true, noNote: true }) + calc("4MB × 100 = ?")), qc: "프로세스가 100개면 page table 은 모두 몇 MB 일까?",
      a: L.svg(W, H, huge({ h3: true, noNote: true }) + calc("4MB × 100 = 400MB")), ac: "4MB × 100 = 400MB 다 (p.30)." },
    { id: "5", q: L.svg(W, H, huge({ h3: true, noNote: true }) + calc("16KB page → ? MB")), qc: "page 를 16KB 로 키우면 page table 하나는 몇 MB 일까?",
      a: L.svg(W, H, huge({ noNote: true }) + calc("2¹⁸ × 4 B = 1MB")), ac: "offset 이 14비트라 VPN 은 18비트다. 2¹⁸ × 4 = 1MB 다 (p.30)." },
    { id: "6", q: L.svg(W, H, huge({ ask: true }) + calc("page 를 키우면 나빠지는 것은?")), qc: "page 를 크게 하면 page table 은 작아진다. 대신 무엇이 나빠질까?",
      a: L.svg(W, H, huge() + calc("page 안의 남는 칸이 커진다")), ac: "page 안의 남는 칸, 곧 internal fragmentation 이 심해진다 (p.30)." }
  ];
  var x = { title: "paging 의 문제를 계산한다", legend: LEGEND, scenes: [] };
  X.forEach(function (t) {
    x.scenes.push({ id: "q" + t.id, caption: t.qc, svg: t.q });
    x.scenes.push({ id: "a" + t.id, caption: t.ac, svg: t.a });
  });
  F["prob-x"] = x;

  P["prob-x"] = {
    fig: "prob-x",
    placeholder: "예: 12",
    formatHint: "10진수로 적는다 (예: 12).",
    steps: [
      { id: "1", answer: 2048 - 900, meta: { page: 2048, size: 900 }, text: "900바이트 code 를 2KB(2048바이트) page 하나에 담으면 page 안에 몇 바이트가 남나?",
        ok: "맞다. 2048 − 900 = 1148 바이트다.", no: "아니다. 정답은 1148 이다. 2048 − 900 을 계산한다." },
      { id: "2", answer: 1024 - 900, meta: { page: 1024, size: 900 }, text: "page 를 1KB(1024바이트)로 바꾸면 몇 바이트가 남나?",
        ok: "맞다. 1024 − 900 = 124 바이트다. 작은 page 가 낭비를 줄인다 (p.28).", no: "아니다. 정답은 124 다. 900 바이트는 1KB page 하나에 들어간다." },
      { id: "3", answer: 2, text: "TLB 가 없을 때, load 명령이 데이터를 읽는 데 드는 메모리 접근은 몇 번인가? (명령어 fetch 는 빼고 센다)",
        ok: "맞다. PTE 한 번, 데이터 한 번이다 (p.29).", no: "아니다. 정답은 2 다. page table 이 메모리에 있어 PTE 를 먼저 읽는다." },
      { id: "4", answer: 400, meta: { bits: 32, page: 4096, pte: 4, procs: 100 }, text: "32비트 주소, 4KB page, PTE 4바이트일 때, 프로세스 100개의 page table 은 모두 몇 MB 인가? (숫자만)",
        ok: "맞다. 4MB × 100 = 400MB 다 (p.30).", no: "아니다. 정답은 400 이다. 프로세스 하나에 4MB 다.",
        hints: [[4, "프로세스 하나의 크기다. 100 을 곱한다."]] },
      { id: "5", answer: 1, meta: { bits: 32, page: 16384, pte: 4, procs: 1 }, text: "page 를 16KB 로 키우면 page table 하나는 몇 MB 인가? (숫자만)",
        ok: "맞다. VPN 18비트, 2¹⁸ × 4 = 1MB 다 (p.30).", no: "아니다. 정답은 1 이다. offset 14비트, VPN 18비트, 2¹⁸ × 4 바이트다." },
      { id: "6", answer: "internal fragmentation", choices: ["internal fragmentation", "external fragmentation", "TLB miss"], text: "page 를 크게 하면 page table 은 작아진다. 대신 심해지는 것은?",
        ok: "맞다. page 안의 남는 칸이 커진다 (p.30).", no: "아니다. 정답은 internal fragmentation 이다. paging 에는 external fragmentation 이 없다." }
    ],
    summary: "page 가 크면 page table 은 작지만 page 안의 낭비가 크고, page 가 작으면 그 반대다. 그리고 page table 이 메모리에 있어 접근마다 메모리를 두 번 읽는다."
  };
})(typeof window !== "undefined" ? window : globalThis);
