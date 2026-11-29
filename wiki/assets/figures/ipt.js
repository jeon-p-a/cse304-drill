/* 16-6 inverted page table 과 hash collision (16강 p.30~36).
 * p.31 프로세스마다 page table 이 있지만, 모든 프로세스의 valid PTE 수는 보통 물리 frame 수와 같다 (그림: 2 + 3 + 3 = 8, frame 8개)
 * p.32 시스템에 page table 하나, 물리 page 마다 칸 하나. VA 를 hash 해 칸을 찾고, 칸의 index 가 곧 PFN 이다. 칸 수 = 물리 page 수
 *      그림: VPN 100 → hash → 500, 500 의 칸은 VPN 200, chain 을 따라 VPN 400, VPN 100 의 칸(PTE)에서 멈춘다
 *      (chain 의 칸 번호 502 · 505 와 PID 는 이 위키가 정한 값이다)
 * p.33 장점: 메모리 효율(물리 메모리 크기에 비례), TLB miss 처리 때 메모리 참조가 적다
 * p.34 단점: hash collision 으로 최악의 접근 시간이 길다, page 공유가 쉽지 않다, swapping 지원이 비효율적이다
 * p.35 칸을 늘리면 collision 이 줄지만 메모리를 더 쓴다
 * p.36 칸이 물리 page 보다 많으면 위치로 PFN 을 알 수 없어 PFN 칸을 더한다. 대신 page 공유 문제가 풀린다
 *      그림: (VPN 200, PID 3, PFN 500), (VPN 100, PID 2, PFN 500) */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  var LEGEND = [["va", "프로세스 · 가상 주소"], ["hw", "inverted page table"], ["pa", "물리 frame · 찾은 칸"], ["exc", "맞지 않는 칸 · 단점"], ["hl", "지금 보는 것"]];
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }
  function notes(arr, x, y, gap) { return L.lines(x, y, arr, "fg-t fg-t-sm", "start", gap || 22); }
  // p.31: 프로세스 셋의 page table (valid 칸 → frame)
  var MAP = [[[0, 3], [2, 6]], [[0, 0], [3, 4], [6, 7]], [[1, 1], [4, 2], [7, 5]]];   // [VPN, PFN]
  function perProcess() {
    var o = L.text(16, 30, "프로세스마다 page table 이 있다 (p.31)", "fg-t fg-t-b", "start");
    var fx = 296, fy = 70, fh = 30;
    for (var f = 0; f < 8; f++) o += L.rect(fx, fy + f * fh, 100, fh, "fg-pa", 0) + L.text(fx + 106, fy + f * fh + 20, "frame " + f, "fg-t fg-t-sm fg-t-mono fg-t-dim", "start");
    o += L.text(fx + 50, fy - 8, "물리 메모리", "fg-t fg-t-sm fg-t-b", "middle");
    MAP.forEach(function (m, p) {
      var y0 = 60 + p * 96;
      o += L.rect(16, y0 + 20, 74, 36, "fg-va", 6) + L.text(53, y0 + 43, "P" + p, "fg-t fg-t-b", "middle");
      o += L.poly([[90, y0 + 38], [120, y0 + 38]], "fg-line", "ink");
      for (var v = 0; v < 8; v++) {
        var hit = m.filter(function (e) { return e[0] === v; })[0];
        o += L.rect(122, y0 + v * 10, 60, 10, hit ? "fg-pa" : "fg-cell", 0);
        if (hit) {
          o += L.poly([[182, y0 + v * 10 + 5], [fx, fy + hit[1] * fh + fh / 2]], "fg-line fg-line-faint", "ink");
          o += L.text(fx + 50, fy + hit[1] * fh + 20, "P" + p + " · VPN " + v, "fg-t fg-t-sm fg-t-mono", "middle");
        }
      }
    });
    o += notes(["• 프로세스마다 page table 이 있고, 대부분은 invalid 다", "• valid PTE 를 모두 세면 2 + 3 + 3 = 8 = frame 수", "• 그렇다면 frame 마다 칸 하나인 표 하나면 되지 않을까?"], 16, 380);
    return o;
  }
  // p.32 발상: frame 마다 칸 하나, index = PFN
  var INV = [[1, 0], [2, 1], [2, 4], [0, 0], [1, 3], [2, 7], [0, 2], [1, 6]];   // index(PFN) → [PID, VPN]
  function inverted(o2) {
    o2 = o2 || {};
    var o = L.text(16, 30, "frame 마다 칸 하나인 표 하나 (p.32)", "fg-t fg-t-b", "start");
    var x = 120, y = 70, rh = 30;
    o += L.text(x - 10, y - 8, "index", "fg-t fg-t-sm fg-t-dim", "end") + L.text(x + 50, y - 8, "PID", "fg-t fg-t-sm fg-t-dim", "middle") + L.text(x + 140, y - 8, "VPN", "fg-t fg-t-sm fg-t-dim", "middle");
    INV.forEach(function (e, i) {
      var on = o2.hl === i;
      o += L.rect(x, y + i * rh, 100, rh, on ? "fg-hw fg-hlfill" : "fg-hw", 0) + L.rect(x + 100, y + i * rh, 80, rh, on ? "fg-hw fg-hlfill" : "fg-hw", 0);
      o += L.text(x - 10, y + i * rh + 20, String(i), "fg-t fg-t-sm fg-t-mono", "end");
      o += L.text(x + 50, y + i * rh + 20, "P" + e[0], "fg-t fg-t-sm fg-t-mono", "middle") + L.text(x + 140, y + i * rh + 20, String(e[1]), "fg-t fg-t-sm fg-t-mono", "middle");
    });
    o += L.text(x - 34, y + 4 * rh + 4, "PFN", "fg-t fg-t-sm fg-t-b fg-t-pa", "end");
    o += L.text(x + 240, y + 40, "칸 수 = frame 수", "fg-t fg-t-sm fg-t-b", "middle") + L.text(x + 240, y + 60, "= 8", "fg-t fg-t-sm fg-t-mono", "middle");
    o += notes(o2.notes || ["• 칸마다 그 frame 을 쓰는 (PID, VPN) 을 적는다", "• 칸의 index 가 곧 PFN 이다. PFN 을 따로 적지 않는다", "• (P2, VPN 4) 를 찾으려면? 처음부터 훑으면 느리다 → hash"], 16, 350);
    return o;
  }
  // p.32 hash: (PID 2, VPN 100) → hash 500 → 500 → 502 → 505
  var CH = [[500, 1, 200, 502], [501, 4, 37, "-"], [502, 3, 400, 505], [503, 1, 9, "-"], [504, 2, 61, "-"], [505, 2, 100, "-"], [506, 5, 12, "-"]];
  // o2: { upto: 몇 번째 칸까지 따라갔나(0~3), hideIdx(찾은 칸의 index 를 가림), pa(PA 를 보임), title }
  function hashWalk(o2) {
    o2 = o2 || {};
    var o = L.text(16, 30, o2.title || "VA 를 hash 해 칸을 찾는다 (p.32)", "fg-t fg-t-b", "start");
    o += L.rect(16, 52, 108, 28, "fg-va", 4) + L.text(70, 71, "PID 2 · VPN 100", "fg-t fg-t-sm fg-t-mono fg-t-b", "middle");
    o += L.rect(124, 52, 56, 28, "fg-va", 4) + L.text(152, 71, "VPO", "fg-t fg-t-sm fg-t-mono", "middle");
    o += L.poly([[70, 80], [70, 104]], "fg-line", "ink") + L.rect(16, 106, 108, 32, "fg-pa", 4) + L.text(70, 127, "hash function", "fg-t fg-t-sm", "middle");
    var tx = 196, ty = 160, rh = 34, idxOf = function (i) { return ty + i * rh; };
    o += L.text(tx + 30, ty - 8, "index", "fg-t fg-t-sm fg-t-dim", "middle") + L.text(tx + 88, ty - 8, "PID", "fg-t fg-t-sm fg-t-dim", "middle") + L.text(tx + 140, ty - 8, "VPN", "fg-t fg-t-sm fg-t-dim", "middle") + L.text(tx + 210, ty - 8, "next", "fg-t fg-t-sm fg-t-dim", "middle");
    var path = [0, 2, 5];
    CH.forEach(function (c, i) {
      var step = path.indexOf(i), seen = step >= 0 && step < (o2.upto || 0), found = i === 5 && (o2.upto || 0) >= 3;
      var cls = found ? "fg-pa fg-hlfill" : seen ? "fg-exc" : "fg-hw";
      o += L.rect(tx, idxOf(i), 60, rh, cls, 0) + L.rect(tx + 60, idxOf(i), 194, rh, cls, 0);
      var idxTxt = i === 5 && o2.hideIdx ? "?" : String(c[0]);
      o += L.text(tx + 30, idxOf(i) + 22, idxTxt, "fg-t fg-t-sm fg-t-mono" + (step >= 0 ? " fg-t-b" : " fg-t-dim"), "middle");
      o += L.text(tx + 88, idxOf(i) + 22, String(c[1]), "fg-t fg-t-sm fg-t-mono" + (step >= 0 ? "" : " fg-t-dim"), "middle") + L.text(tx + 140, idxOf(i) + 22, String(c[2]), "fg-t fg-t-sm fg-t-mono" + (step >= 0 ? "" : " fg-t-dim"), "middle");
      var nx = c[3] === 505 && o2.hideIdx ? "?" : String(c[3]);
      o += L.text(tx + 210, idxOf(i) + 22, nx, "fg-t fg-t-sm fg-t-mono" + (step >= 0 ? "" : " fg-t-dim"), "middle");
    });
    // hash → 500, chain 화살표
    o += L.poly([[70, 138], [70, idxOf(0) + rh / 2], [tx - 2, idxOf(0) + rh / 2]], "fg-line", "ink") + L.text(132, idxOf(0) + rh / 2 - 6, "hash = 500", "fg-t fg-t-sm fg-t-mono", "middle");
    if ((o2.upto || 0) >= 2) o += L.poly([[tx + 254, idxOf(0) + rh / 2], [tx + 262, idxOf(0) + rh / 2], [tx + 262, idxOf(2) + rh / 2], [tx + 256, idxOf(2) + rh / 2]], "fg-line fg-line-exc", "exc");
    if ((o2.upto || 0) >= 3) o += L.poly([[tx + 254, idxOf(2) + rh / 2], [tx + 262, idxOf(2) + rh / 2], [tx + 262, idxOf(5) + rh / 2], [tx + 256, idxOf(5) + rh / 2]], "fg-line fg-line-exc", "exc");
    if (o2.pa) {
      o += L.poly([[tx, idxOf(5) + rh / 2], [156, idxOf(5) + rh / 2], [156, 418]], "fg-line fg-line-pa", "pa");
      o += L.text(120, 438, "PA", "fg-t fg-t-b", "end") + L.rect(126, 420, 60, 26, "fg-pa", 3) + L.text(156, 438, "505", "fg-t fg-t-sm fg-t-mono fg-t-b", "middle") + L.rect(186, 420, 56, 26, "fg-va", 3) + L.text(214, 438, "VPO", "fg-t fg-t-sm fg-t-mono", "middle");
    }
    if (o2.notes) o += notes(o2.notes, 16, 474, 18);
    return o;
  }
  // p.33 장점
  function pros() {
    var o = L.text(16, 30, "장점 (p.33)", "fg-t fg-t-b", "start");
    o += L.text(16, 62, "① 메모리 효율: 물리 메모리 크기에 비례한다", "fg-t fg-t-sm fg-t-b", "start");
    o += L.text(16, 90, "linear, 프로세스 100개 (32비트 · 4 KB page · PTE 4 B)", "fg-t fg-t-sm", "start");
    o += L.rect(16, 98, 400, 24, "fg-exc", 0) + L.text(26, 115, "4 MB × 100 = 400 MB", "fg-t fg-t-sm fg-t-mono fg-t-b", "start");
    o += L.text(16, 146, "inverted, 시스템에 하나 (물리 1 GB · 4 KB page · 칸 8 B)", "fg-t fg-t-sm", "start");
    o += L.rect(16, 154, 2, 24, "fg-pa", 0) + L.text(26, 171, "2¹⁸ 칸 × 8 B = 2 MB", "fg-t fg-t-sm fg-t-mono fg-t-b", "start");
    o += L.text(16, 200, "칸 8 B 와 물리 1 GB 는 이 위키가 정한 예다", "fg-t fg-t-sm fg-t-dim", "start");
    o += L.text(16, 240, "② TLB miss 를 처리할 때 메모리 참조가 적다", "fg-t fg-t-sm fg-t-b", "start");
    o += notes(["• hash 가 한 번에 맞으면 표를 한 번 읽고 끝난다", "• multi-level 은 단계마다 한 번씩 읽는다 (16-5: 3단계면 3번)", "• 단, collision 이 나면 여러 번 읽는다 (p.35)"], 16, 268);
    return o;
  }
  // p.34 단점
  function cons() {
    var o = L.text(16, 30, "단점 (p.34)", "fg-t fg-t-b", "start");
    var box = function (y, t, lines) { return L.rect(16, y, 428, 30 + lines.length * 20, "fg-exc", 6) + L.text(28, y + 20, t, "fg-t fg-t-sm fg-t-b", "start") + L.lines(28, y + 40, lines, "fg-t fg-t-sm", "start", 20); };
    o += box(48, "① hash collision → 최악의 접근 시간이 길다", ["• 같은 hash 값의 칸을 chain 으로 따라가야 한다", "• 몇 번 읽어야 찾을지 정해져 있지 않다 (p.35)"]);
    o += box(148, "② page 공유가 쉽지 않다 (방법은 있다)", ["• 칸 하나 = frame 하나라서 칸에 (PID, VPN) 을 하나만 적는다", "• 두 프로세스가 같은 frame 을 쓰면 적을 자리가 없다"]);
    o += box(248, "③ swapping 을 지원하기에 비효율적이다", ["• 표에는 메모리에 있는 page 의 칸만 있다", "• disk 로 내보낸 page 를 찾으려면 다른 자료 구조가 필요하다"]);
    o += L.text(16, 374, "②③ 의 까닭은 슬라이드에 없어서 이 위키가 풀어 썼다.", "fg-t fg-t-sm fg-t-dim", "start");
    return o;
  }
  // p.35 collision 을 줄이는 법
  function moreSlots() {
    var o = L.text(16, 30, "칸을 늘리면 collision 이 준다 (p.35)", "fg-t fg-t-b", "start");
    var strip = function (y, n, used, title) {
      var s = L.text(16, y - 8, title, "fg-t fg-t-sm fg-t-b", "start"), w = 400 / n;
      for (var i = 0; i < n; i++) s += L.rect(20 + i * w, y, w, 26, used[i] ? (used[i] > 1 ? "fg-exc" : "fg-pa") : "fg-free", 0) + (used[i] > 1 ? L.text(20 + i * w + w / 2, y + 18, "×" + used[i], "fg-t fg-t-sm fg-t-mono fg-t-b", "middle") : "");
      return s;
    };
    o += strip(70, 8, [2, 0, 1, 3, 0, 1, 0, 1], "칸 8개에 page 8개: 한 칸에 hash 값이 몰린다");
    o += strip(150, 16, [1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 2, 0, 1, 0, 0, 0], "칸 16개에 page 8개: 몰림이 준다");
    o += L.text(16, 200, "×n = 같은 hash 값으로 온 page 수 (설명용 그림)", "fg-t fg-t-sm fg-t-dim", "start");
    o += notes(["• collision 때문에 PTE 를 찾는 메모리 참조 수가 정해져 있지 않다", "• 칸 수를 늘리면 collision 이 준다", "• 대신 메모리를 더 쓴다", "• 그리고 칸 수가 frame 수보다 많아진다 → p.36"], 16, 250);
    return o;
  }
  // p.36 PFN 칸을 더한다
  function withPfn(o2) {
    o2 = o2 || {};
    var o = L.text(16, 30, "칸이 frame 보다 많으면 (p.36)", "fg-t fg-t-b", "start");
    var x = 60, y = 70, rh = 30, cols = [["VPN", 70], ["PID", 60], ["PFN", 70], ["Others", 100]];
    var rows = [["…", "…", "…", ""], ["200", "3", "500", ""], ["…", "…", "…", ""], ["100", "2", "500", ""], ["…", "…", "…", ""]];
    var cx = x;
    cols.forEach(function (c) { o += L.text(cx + c[1] / 2, y - 8, c[0] === "PFN" && o2.hidePfn ? "?" : c[0], "fg-t fg-t-sm fg-t-dim" + (c[0] === "PFN" ? " fg-t-b" : ""), "middle"); cx += c[1]; });
    rows.forEach(function (r, i) {
      var on = i === 1 || i === 3;
      cx = x;
      cols.forEach(function (c, j) {
        o += L.rect(cx, y + i * rh, c[1], rh, on ? (j === 2 ? "fg-pa fg-hlfill" : "fg-hw fg-hlfill") : "fg-hw", 0) + L.text(cx + c[1] / 2, y + i * rh + 20, j === 2 && o2.hidePfn && on ? "?" : r[j], "fg-t fg-t-sm fg-t-mono", "middle");
        cx += c[1];
      });
    });
    if (!o2.hidePfn) o += L.poly([[360, y + rh * 1.5], [390, y + rh * 1.5], [390, y + rh * 2.5]], "fg-line fg-line-pa", "pa") + L.poly([[360, y + rh * 3.5], [390, y + rh * 3.5], [390, y + rh * 2.5]], "fg-line fg-line-pa") + L.text(396, y + rh * 2.5 + 5, "frame 500", "fg-t fg-t-sm fg-t-mono fg-t-b", "start");
    o += notes(o2.notes || ["• 칸 수 > frame 수라서 칸의 위치(index)로 PFN 을 알 수 없다", "• 그래서 칸마다 PFN 칸을 더한다 (Larger Inverted Page Table)", "• 대신 page 공유 문제가 풀린다:", "   (PID 3, VPN 200) 과 (PID 2, VPN 100) 이 같은 frame 500 을 가리킨다"], 16, 260);
    return o;
  }

  F["ipt-main"] = {
    title: "page table 을 frame 기준으로 뒤집으면?",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "많은 표",
        caption: "① 프로세스마다 page table 이 있다. 그러나 모든 프로세스의 valid PTE 를 세면 보통 물리 frame 수와 같다. 그림은 2 + 3 + 3 = 8 이고 frame 도 8개다 (p.31).",
        svg: L.svg(W, H, perProcess() + calc("valid PTE 합 ≈ frame 수")) },
      { id: "2", label: "②", short: "frame 마다",
        caption: "② inverted page table 은 시스템에 하나뿐이고, 물리 page(frame)마다 칸이 하나다. 칸에는 그 frame 을 쓰는 (PID, VPN) 을 적고, 칸의 index 가 곧 PFN 이다 (p.32).",
        svg: L.svg(W, H, inverted() + calc("칸 index = PFN, 칸 수 = frame 수")) },
      { id: "3", label: "③", short: "hash",
        caption: "③ (PID 2, VPN 100) 을 hash 하면 500 이다. 500 의 칸은 VPN 200 이라 다음 칸(502, VPN 400)으로, 다시 505 로 간다. 505 가 찾던 칸이라 PFN 은 505 다. 502 · 505 와 PID 는 이 위키가 정한 값이다 (p.32).",
        svg: L.svg(W, H, hashWalk({ upto: 3, pa: true, notes: ["• 칸 500 → 502 → 505: 표를 세 번 읽었다", "• 찾은 칸의 index 505 가 PFN 이다"] }) + calc("hash 500 → 502 → 505 = PFN")) },
      { id: "4", label: "④", short: "장점",
        caption: "④ 장점: 프로세스마다 표를 두지 않으므로 표의 크기가 물리 메모리 크기에 비례한다. TLB miss 때 메모리 참조도 적다 (p.33).",
        svg: L.svg(W, H, pros() + calc("400 MB → 2 MB (이 위키의 예)")) },
      { id: "5", label: "⑤", short: "단점",
        caption: "⑤ 단점: hash collision 때문에 최악의 접근 시간이 길고, page 공유가 쉽지 않으며, swapping 을 지원하기에 비효율적이다 (p.34).",
        svg: L.svg(W, H, cons() + calc("collision · 공유 · swapping")) },
      { id: "6", label: "⑥", short: "collision",
        caption: "⑥ collision 이 나면 PTE 를 찾는 메모리 참조 수가 정해져 있지 않다. 칸을 늘리면 collision 이 줄지만 메모리를 더 쓴다 (p.35).",
        svg: L.svg(W, H, moreSlots() + calc("칸 ↑ → collision ↓, 메모리 ↑")) },
      { id: "7", label: "⑦", short: "PFN 칸",
        caption: "⑦ 칸이 물리 page 보다 많으면 칸의 위치로 PFN 을 알 수 없다. 그래서 칸마다 PFN 을 적는다. 대신 두 (PID, VPN) 이 같은 PFN 500 을 적을 수 있어 page 공유가 풀린다 (p.36).",
        svg: L.svg(W, H, withPfn() + calc("PFN 칸을 더하면 공유가 된다")) }
    ]
  };

  F["ipt-core"] = {
    title: "(PID, VPN) 을 hash 해 frame 의 칸을 찾는다",
    legend: LEGEND.slice(0, 4),
    scenes: [{ id: "0", caption: "inverted page table 은 frame 마다 칸 하나다. (PID, VPN) 을 hash 해 칸을 찾고, 맞지 않으면 chain 을 따라간다. 찾은 칸의 index 가 PFN 이다.", svg: L.svg(W, H, hashWalk({ upto: 3, pa: true, title: "inverted page table 에서 찾기", notes: ["• 칸 수 = frame 수 (p.32), 칸 index = PFN", "• 502 · 505 와 PID 는 이 위키의 값이다"] }) + calc("hash → chain → index = PFN")) }]
  };

  // ── 예측하며 따라 하기
  function sheet(title, lines) { return L.text(16, 30, title, "fg-t fg-t-b", "start") + L.lines(16, 70, lines, "fg-t fg-t-mono", "start", 30); }
  var X = [
    { q: sheet("inverted page table 의 칸 수", ["물리 메모리 1 GB = 2³⁰ B", "page 4 KB = 2¹² B", "", "칸 수 = frame 수 = 2^?"]), c1: "칸 수 = 2^?",
      a: sheet("inverted page table 의 칸 수", ["물리 메모리 1 GB = 2³⁰ B", "page 4 KB = 2¹² B", "", "칸 수 = 2³⁰ ÷ 2¹² = 2¹⁸"]), c2: "2¹⁸ 칸",
      qc: "물리 메모리 1 GB, page 4 KB 다. inverted page table 의 칸은 2 의 몇 제곱 개일까?", ac: "frame 수만큼이라 2³⁰ ÷ 2¹² = 2¹⁸ 칸이다 (p.32 '# of PTEs = # of physical pages')." },
    { q: sheet("inverted page table 의 크기", ["칸 2¹⁸ 개", "칸 하나 8 B (이 위키의 값)", "", "크기 = 2¹⁸ × 8 B = ? MB"]), c1: "크기 = ? MB",
      a: sheet("inverted page table 의 크기", ["칸 2¹⁸ 개", "칸 하나 8 B (이 위키의 값)", "", "크기 = 2²¹ B = 2 MB (시스템 전체)"]), c2: "2 MB",
      qc: "칸 하나가 8 B 라면 표 전체는 몇 MB 일까?", ac: "2¹⁸ × 2³ = 2²¹ B = 2 MB 다. 시스템 전체에 이것 하나다." },
    { q: sheet("linear page table 과 견준다", ["32비트 주소 · 4 KB page · PTE 4 B", "프로세스 하나 = 4 MB (16-1)", "", "프로세스 100개 = ? MB"]), c1: "100개 = ? MB",
      a: sheet("linear page table 과 견준다", ["32비트 주소 · 4 KB page · PTE 4 B", "프로세스 하나 = 4 MB (16-1)", "", "프로세스 100개 = 4 MB × 100"]), c2: "100개 = 4 MB × 100",
      qc: "같은 기계에서 프로세스 100개가 각자 linear page table(32비트 · 4 KB · PTE 4 B)을 쓰면 모두 몇 MB 일까?", ac: "4 MB × 100 이다. inverted page table 은 프로세스 수와 상관없이 2 MB 다 (p.33 의 memory efficiency)." },
    { q: hashWalk({ upto: 1, hideIdx: true }), c1: "칸 500 은 찾는 칸인가?",
      a: hashWalk({ upto: 1, hideIdx: true }), c2: "아니다 → next 로 간다",
      qc: "(PID 2, VPN 100) 을 hash 하니 500 이다. 칸 500 에는 (PID 1, VPN 200) 이 있다. 이 칸이 찾는 칸일까?", ac: "아니다. VPN 이 다르다(hash collision). 이 칸의 next 를 따라 다음 칸으로 간다 (p.32 의 굽은 화살표)." },
    { q: hashWalk({ upto: 2, hideIdx: true }), c1: "PFN = ?",
      a: hashWalk({ upto: 3, pa: true }), c2: "찾은 칸의 index",
      qc: "chain 을 따라가 칸 하나에서 (PID 2, VPN 100) 을 찾았다. PFN 은 무엇일까?", ac: "찾은 칸의 index 505 가 PFN 이다. hash 값 500 이나 VPN 100 이 아니다 (p.32 'The index of the PTE is equal to the page frame number')." },
    { q: hashWalk({ upto: 3, pa: true }), c1: "표를 몇 번 읽었나?",
      a: hashWalk({ upto: 3, pa: true, notes: ["• 500 → 502 → 505: 세 번", "• hash 가 한 번에 맞았다면 한 번이었다"] }), c2: "3번",
      qc: "PTE 를 찾기까지 inverted page table 의 칸을 몇 번 읽었을까?", ac: "500, 502, 505 로 세 번이다. collision 이 없으면 한 번이다. 그래서 최악의 시간이 정해져 있지 않다 (p.35)." },
    { q: withPfn({ hidePfn: true, notes: ["• collision 을 줄이려고 칸을 frame 수보다 많이 두었다", "• 이제 칸의 위치(index)만으로 frame 을 알 수 있을까?"] }), c1: "칸에 더할 것 = ?",
      a: withPfn(), c2: "PFN 칸",
      qc: "collision 을 줄이려고 칸을 frame 수보다 많이 두었다. 이제 칸에 무엇을 더 적어야 할까?", ac: "PFN 이다. 칸이 frame 보다 많으면 칸의 위치로 PFN 을 알 수 없다 (p.36)." },
    { q: withPfn({ notes: ["• 칸마다 frame 번호를 따로 적었다", "• 두 칸 (PID 3, VPN 200) · (PID 2, VPN 100) 이 같은 frame 500 을 적었다", "• 칸 하나 = frame 하나일 때는 할 수 없던 일이다"] }), c1: "푸는 문제 = ?",
      a: withPfn(), c2: "page 공유",
      qc: "두 칸 (PID 3, VPN 200) 과 (PID 2, VPN 100) 이 모두 PFN 500 을 적었다. PFN 칸이 생기면서 풀린 문제는 무엇일까?", ac: "page 공유다. 칸 하나 = frame 하나였을 때는 frame 하나에 (PID, VPN) 을 하나만 적을 수 있었다 (p.34 · p.36)." }
  ];
  var x = { title: "inverted page table 을 따라간다", legend: LEGEND, scenes: [] };
  X.forEach(function (t, i) {
    x.scenes.push({ id: "q" + (i + 1), caption: t.qc, svg: L.svg(W, H, t.q + calc(t.c1)) });
    x.scenes.push({ id: "a" + (i + 1), caption: t.ac, svg: L.svg(W, H, t.a + calc(t.c2)) });
  });
  F["ipt-x"] = x;

  P["ipt-x"] = {
    fig: "ipt-x",
    placeholder: "예: 77",
    formatHint: "값은 10진수로 적는다. 고르는 문제는 버튼을 누른다.",
    steps: [
      { id: "1", answer: 30 - 12, meta: { phys: 30, page: 12 }, text: "물리 메모리 1 GB, page 4 KB 다. 칸 수는 2 의 몇 제곱인가?",
        ok: "맞다. 2³⁰ ÷ 2¹² = 2¹⁸ 이다.", no: "아니다. 정답은 18 이다. frame 수 = 물리 메모리 ÷ page 크기다.",
        hints: [[20, "32비트 가상 주소의 VPN 수(2²⁰)다. inverted 는 물리 메모리로 정한다."]] },
      { id: "2", answer: Math.pow(2, 18) * 8 / Math.pow(2, 20), meta: { slots: 18, ent: 8 }, text: "칸 하나가 8 B 면 표 전체는 몇 MB 인가?",
        ok: "맞다. 2¹⁸ × 8 B = 2 MB 다.", no: "아니다. 정답은 2 다. 2¹⁸ × 2³ = 2²¹ B 다." },
      { id: "3", answer: 4 * 100, meta: { per: 4, n: 100 }, text: "프로세스 100개가 각자 linear page table(32비트 · 4 KB · PTE 4 B)을 쓰면 모두 몇 MB 인가?",
        ok: "맞다. 4 MB × 100 = 400 MB 다.", no: "아니다. 정답은 400 이다. 프로세스 하나에 4 MB 다 (16-1)." },
      { id: "4", answer: "아니다: next 로 간다", choices: ["아니다: next 로 간다", "맞다: PFN 은 500", "맞다: PFN 은 200"], text: "hash 값 500 의 칸에 (PID 1, VPN 200) 이 있다. (PID 2, VPN 100) 을 찾고 있다면?",
        ok: "맞다. VPN 이 달라 다음 칸으로 간다.", no: "아니다. 칸의 (PID, VPN) 이 찾는 값과 같아야 한다. 다르면 chain 을 따라간다." },
      { id: "5", answer: "찾은 칸의 index", choices: ["찾은 칸의 index", "hash 값 500", "VPN 100"], text: "(PID 2, VPN 100) 의 칸을 찾았다. PFN 은 무엇인가?",
        ok: "맞다. 칸의 index 가 곧 PFN 이다. 여기서는 505 다.", no: "아니다. 정답은 '찾은 칸의 index' 다 (p.32)." },
      { id: "6", answer: 3, text: "PTE 를 찾기까지 표의 칸을 몇 번 읽었나?",
        ok: "맞다. 500, 502, 505 로 세 번이다.", no: "아니다. 정답은 3 이다. 500 → 502 → 505 를 하나씩 읽었다.",
        hints: [[1, "collision 이 없을 때의 수다. 여기서는 chain 을 두 번 따라갔다."]] },
      { id: "7", answer: "PFN", choices: ["PFN", "PID", "VPN"], text: "칸을 frame 수보다 많이 두면 칸에 무엇을 더 적어야 하나?",
        ok: "맞다. 위치로 PFN 을 알 수 없으므로 PFN 을 적는다 (p.36).", no: "아니다. 정답은 PFN 이다. PID 와 VPN 은 원래 적혀 있었다." },
      { id: "8", answer: "page 공유", choices: ["page 공유", "hash collision", "swapping"], text: "두 칸이 같은 PFN 500 을 적을 수 있게 되면서 풀린 문제는?",
        ok: "맞다. 두 프로세스가 frame 하나를 함께 쓸 수 있다.", no: "아니다. 정답은 page 공유다 (p.36 'But it solves the page sharing problem')." }
    ],
    summary: "inverted page table 은 frame 마다 칸 하나, 시스템에 표 하나다. (PID, VPN) 을 hash 해 칸을 찾고, 칸의 index 가 PFN 이다. 표가 작고 TLB miss 처리가 빠르지만, collision · 공유 · swapping 이 약점이다. 칸을 늘리면 PFN 칸이 필요하고 대신 공유가 풀린다."
  };
})(typeof window !== "undefined" ? window : globalThis);
