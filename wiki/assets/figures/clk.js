/* 17-7 LRU 를 싸게 흉내 낸다: Clock (17강 p.46~49).
 * p.46 reference bit(use bit): 참조하면 하드웨어가 1 로 켠다. 지우는 것은 OS 다. 원형 목록과 hand
 * p.47 시계 방향 A0 B1 C0 D1 E1 F0 G0 H1, hand 는 B. fault 가 나면 B 를 0 으로 지우고 C 를 내보낸다
 * p.48 (a) bit 0 0 1 1 0 … 1 1, hand 는 세 번째 칸 → (b) 0 0 0 0 0 … 1 1, hand 는 다섯 번째 칸(victim 자리)
 * p.49 80-20 workload 의 Clock 곡선. 직접 시뮬레이션한 값이다(lru.js 와 같은 참조열, hand 방식).
 *   OSTEP 그림 22.9 는 hand 대신 무작위로 page 를 살펴보는 변형이다
 * 이 위키의 규칙: 새 page 는 방금 접근했으므로 use bit 가 1 이다. 교체 뒤 hand 는 다음 칸으로 간다.
 *   예측 문제의 victim(J → F, K → G, L → B, A 를 참조하지 않으면 L → A)은 hand 를 바꾼 자리에 두어도 같다 */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }
  function title(s) { return L.text(16, 30, s, "fg-t fg-t-b", "start"); }
  function lines(y, arr, cls, gap) { return L.lines(20, y, arr, cls || "fg-t fg-t-sm", "start", gap || 24); }
  var LEGEND = [["exc", "victim · 내보낸다"], ["hl", "지금 보는 곳 · 바뀐 bit"], ["pa", "새로 들어온 page"], ["os", "Clock 곡선"]];

  // ── Clock 의 상태: page 이름, use bit, hand(가리키는 칸 번호). 칸 0 이 맨 위, 시계 방향으로 번호가 는다
  var INIT = { pg: "ABCDEFGH".split(""), b: [0, 1, 0, 1, 1, 0, 0, 1], h: 1 };
  function copy(s) { return { pg: s.pg.slice(), b: s.b.slice(), h: s.h }; }
  function ref(s, p) { var t = copy(s); t.b[t.pg.indexOf(p)] = 1; return t; }
  function fault(s, np) {
    var t = copy(s), cl = [], h = t.h;
    while (t.b[h] === 1) { t.b[h] = 0; cl.push(h); h = (h + 1) % 8; }
    var vp = t.pg[h], mid = copy(t); mid.h = h;
    t.pg[h] = np; t.b[h] = 1; t.h = (h + 1) % 8;
    return { cleared: cl, v: h, vp: vp, mid: mid, after: t };
  }
  var F1 = fault(INIT, "I"), S1 = ref(F1.after, "A");
  var F2 = fault(S1, "J"), S2 = F2.after;
  var F3 = fault(S2, "K"), S3 = F3.after;
  var F4 = fault(S3, "L");
  var S3cf = copy(S3); S3cf.b[0] = 0;            // A 를 참조하지 않았다면
  var F4cf = fault(S3cf, "L");

  // ── 시계 그리기
  var CX = 230, CY = 200, R = 92, RB = 138;
  function pos(i, r) { var a = (-90 + 45 * i) * Math.PI / 180; return [Math.round(CX + r * Math.cos(a)), Math.round(CY + r * Math.sin(a))]; }
  // o: { hand, faint(이전 hand), cleared:[칸], refd:칸, victim:칸, fresh:칸, show:상태(글자를 이 상태로) }
  function clock(st, o) {
    o = o || {};
    var out = L.circle(CX, CY, R, "fg-line fg-line-faint");
    if (o.faint != null) { var f = pos(o.faint, R - 22); out += L.poly([[CX, CY], f], "fg-line fg-line-faint"); }
    var hp = pos(o.hand, R - 22), back = pos((o.hand + 4) % 8, 20);
    out += L.poly([[CX, CY], hp], "fg-line", "ink") + L.circle(CX, CY, 4, "fg-reg") + L.text(back[0], back[1] + 4, "hand", "fg-t fg-t-sm fg-t-b", "middle");
    for (var i = 0; i < 8; i++) {
      var p = pos(i, R), q = pos(i, RB);
      var cls = o.victim === i ? "fg-exc" : o.fresh === i ? "fg-pa" : "fg-cell";
      out += L.rect(p[0] - 20, p[1] - 15, 40, 30, cls, 4) + L.text(p[0], p[1] + 6, st.pg[i], "fg-t fg-t-b", "middle");
      var cl = (o.cleared || []).indexOf(i) >= 0, rf = o.refd === i;
      if (cl || rf) out += L.rect(q[0] - 22, q[1] - 11, 44, 22, "fg-hlfill", 3) + L.text(q[0], q[1] + 5, cl ? "1→0" : "0→1", "fg-t fg-t-sm fg-t-mono fg-t-b", "middle");
      else out += L.rect(q[0] - 13, q[1] - 11, 26, 22, "fg-reg", 3) + L.text(q[0], q[1] + 5, String(st.b[i]), "fg-t fg-t-sm fg-t-mono", "middle");
    }
    return out;
  }
  function rules(y) {
    var o = L.rect(60, y, 100, 26, "fg-reg", 0) + L.text(110, y + 18, "use bit", "fg-t fg-t-sm fg-t-b", "middle") + L.rect(160, y, 240, 26, "fg-reg", 0) + L.text(280, y + 18, "hand 가 하는 일", "fg-t fg-t-sm fg-t-b", "middle");
    [["0", "그 page 를 내보낸다"], ["1", "0 으로 지우고 다음 칸으로 간다"]].forEach(function (r, k) {
      var yy = y + 26 + k * 28;
      o += L.rect(60, yy, 100, 28, "fg-cell", 0) + L.rect(160, yy, 240, 28, "fg-cell", 0);
      o += L.text(110, yy + 19, r[0], "fg-t fg-t-mono fg-t-b", "middle") + L.text(280, yy + 19, r[1], "fg-t fg-t-sm", "middle");
    });
    return o;
  }

  // ── p.49 의 그래프 (80-20)
  var WS = [1, 5, 10, 15, 20, 25, 30, 35, 40, 45, 49, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100];
  var WL = {
    OPT: [3.3, 40.2, 60.1, 72.2, 80, 84.6, 87.3, 89.4, 91, 92.2, 93.1, 93.4, 94.3, 95.1, 95.9, 96.5, 97.1, 97.6, 98.1, 98.5, 98.8, 99],
    LRU: [3.3, 16, 31.2, 45.4, 57.6, 68.2, 75.8, 80.7, 83.7, 85.6, 86.7, 86.9, 88.2, 89.4, 90.6, 91.8, 93, 94.2, 95.3, 96.7, 98, 99],
    CLOCK: [3.3, 15.9, 30.5, 43.7, 55.3, 64.9, 72.4, 78.1, 82, 84.7, 86.1, 86.6, 88.1, 89.2, 90.5, 91.8, 92.8, 94, 95.4, 96.7, 98, 99],
    FIFO: [3.3, 15.9, 30.4, 42.4, 51.9, 59.7, 66.1, 70.9, 74.5, 77.7, 80.2, 80.7, 83.2, 85.4, 87.2, 89.4, 91.3, 93, 94.6, 96.1, 97.5, 99],
    RAND: [3.3, 16, 30.5, 41.8, 52.2, 59.9, 65.9, 70.8, 74.7, 77.6, 80.1, 80.5, 83.4, 84.8, 87.9, 89.2, 91.3, 93.1, 94.5, 96.5, 97.5, 99]
  };
  var SER = [["OPT", "OPT", "fg-line fg-line-exc"], ["LRU", "LRU", "fg-line fg-line-va"], ["CLOCK", "Clock", "fg-line fg-line-os"], ["FIFO", "FIFO", "fg-line fg-line-disk"], ["RAND", "RAND", "fg-line fg-line-pa"]];
  function cx(s) { return 60 + s * 3.6; }
  function cy(v) { return 330 - v * 2.4; }
  function chart(hide) {
    var o = "";
    SER.forEach(function (s, k) { var x = 50 + k * 80; o += L.poly([[x, 56], [x + 20, 56]], s[2]) + L.text(x + 26, 61, s[1], "fg-t fg-t-sm fg-t-b", "start"); });
    o += L.poly([[60, 330], [60, 80]], "fg-line", "ink") + L.poly([[60, 330], [432, 330]], "fg-line", "ink");
    [20, 40, 60, 80, 100].forEach(function (v) { o += L.poly([[56, cy(v)], [60, cy(v)]], "fg-line") + L.text(52, cy(v) + 4, v + "%", "fg-t fg-t-sm fg-t-dim", "end"); });
    [20, 40, 60, 80, 100].forEach(function (s) { o += L.poly([[cx(s), 330], [cx(s), 334]], "fg-line") + L.text(cx(s), 348, String(s), "fg-t fg-t-sm fg-t-dim", "middle"); });
    o += L.text(68, 84, "hit rate", "fg-t fg-t-sm fg-t-b", "start") + L.text(240, 370, "cache 크기 (frame 수)", "fg-t fg-t-sm fg-t-b", "middle");
    SER.slice().reverse().forEach(function (s) { if (hide === s[0]) return; o += L.poly(WS.map(function (n, i) { return [cx(n), cy(WL[s[0]][i])]; }), s[2]); });
    return o;
  }

  // ── 본문 장면
  function sBit() {
    var o = title("reference bit: 하드웨어가 켜고 OS 가 지운다 (p.46)");
    var row = function (y, a, b, cls) {
      return L.rect(20, y, 180, 50, cls, 6) + L.text(110, y + 31, a, "fg-t fg-t-sm fg-t-b", "middle") +
        L.poly([[204, y + 25], [252, y + 25]], "fg-line", "ink") + L.rect(256, y, 184, 50, cls, 6) + L.text(348, y + 31, b, "fg-t fg-t-sm fg-t-b", "middle");
    };
    o += L.text(20, 66, "하드웨어", "fg-t fg-t-sm fg-t-dim", "start") + row(74, "page 를 참조한다", "use bit = 1", "fg-va");
    o += L.text(20, 156, "OS (교체할 page 를 찾을 때)", "fg-t fg-t-sm fg-t-dim", "start") + row(164, "hand 가 page 를 본다", "1 이면 0 으로 지운다", "fg-os");
    o += lines(270, [
      "• reference bit 를 use bit 라고도 한다. p.51 의 PTE flag",
      "  Reference bit (Accessed bit) 가 이것이다",
      "• 하드웨어는 bit 를 켜기만 한다. 지우는 것은 OS 의 몫이다",
      "• 1 이면 hand 가 지난번에 지나간 뒤 쓰였다는 뜻이다",
      "• 정확한 시각 대신 bit 하나만 둔다. 그래서 LRU 보다 싸다"
    ]);
    return o + calc("bit 하나로 \"최근에 쓰였나\" 만 기록한다");
  }
  function sCircle() {
    var o = title("원형 목록과 hand (p.46~47)") + clock(INIT, { hand: INIT.h });
    o += rules(382);
    return o + calc("fault 가 나면 hand 가 가리키는 page 부터 본다");
  }
  function sFault() {
    var o = title("p.47: fault 가 나면") + clock(INIT, { hand: F1.v, faint: INIT.h, cleared: F1.cleared, victim: F1.v });
    o += lines(392, [
      "• hand 는 B 를 가리킨다. B 는 1 이다. 0 으로 지우고 C 로 간다",
      "  B 는 이번에 살아남았다 (second chance)",
      "• C 는 0 이다. 한 바퀴 동안 쓰이지 않았다 → victim"
    ]);
    return o + calc("C 를 내보낸다");
  }
  function sAfter() {
    var o = title("새 page 가 victim 자리에 들어간다") + clock(F1.after, { hand: F1.after.h, fresh: F1.v });
    o += lines(392, [
      "• 새 page I 가 C 자리에 들어간다. 방금 접근했으므로 use bit 는 1",
      "• hand 는 다음 칸 D 로 간다",
      "• ⚠️ 교체 뒤 hand 를 어디에 두는지는 자료마다 다르다.",
      "  p.48 (b) 는 바꾼 자리에 두었다. 문제가 규칙을 주면 따른다"
    ]);
    return o + calc("새 page: use bit 1, hand → D");
  }
  var QA = [0, 0, 1, 1, 0, 1, 1], QB = [0, 0, 0, 0, 0, 1, 1], QY = [84, 120, 156, 192, 228, 300, 336];
  function queue(x, bits, hand, label, o) {
    o = o || {};
    var out = L.text(x + 45, 66, label, "fg-t fg-t-sm fg-t-b", "middle");
    QY.forEach(function (y, k) {
      var ch = (o.changed || []).indexOf(k) >= 0;
      out += L.rect(x, y, 30, 24, ch ? "fg-hlfill" : "fg-reg", 3) + L.text(x + 15, y + 17, String(bits[k]), "fg-t fg-t-sm fg-t-mono" + (ch ? " fg-t-b" : ""), "middle");
      out += L.rect(x + 50, y, 40, 24, o.fresh === k ? "fg-pa" : "fg-cell", 3);
    });
    out += L.text(x + 15, 272, "⋮", "fg-t fg-t-b", "middle") + L.text(x + 70, 272, "⋮", "fg-t fg-t-b", "middle");
    out += L.poly([[x + 90, QY[6] + 12], [x + 108, QY[6] + 12], [x + 108, QY[0] + 12], [x + 94, QY[0] + 12]], "fg-line", "ink");
    out += L.poly([[x - 34, QY[hand] + 12], [x - 4, QY[hand] + 12]], "fg-line", "ink") + L.text(x - 38, QY[hand] + 17, "hand", "fg-t fg-t-sm fg-t-b", "end");
    return out;
  }
  function sQueue() {
    var o = title("p.48: 원형 queue 로 본 Clock");
    o += queue(80, QA, 2, "(a) 교체 전") + queue(290, QB, 4, "(b) 교체 후", { changed: [2, 3], fresh: 4 });
    o += lines(392, [
      "• (a) hand 가 가리킨 칸이 1 이다. 0 으로 지우고 다음 칸으로",
      "• 다음 칸도 1 이라 지운다. 그다음 칸이 0 이라 victim 이다",
      "• (b) 지운 두 칸은 0 이 되었고, victim 자리에 새 page 가",
      "  들어갔다. 그림은 새 page 의 bit 를 0 으로 그렸다"
    ]);
    return o + calc("1 은 한 번 더 기회를 얻는다");
  }
  var ALL1 = { pg: "ABCDEFGH".split(""), b: [1, 1, 1, 1, 1, 1, 1, 1], h: 0 };
  function sAll1() {
    var o = title("use bit 가 모두 1 이면") + clock(ALL1, { hand: 0, cleared: [0, 1, 2, 3, 4, 5, 6, 7], victim: 0 });
    o += lines(392, [
      "• hand 가 한 바퀴를 돌며 모두 0 으로 지운다",
      "• 처음의 A 로 돌아오면 A 도 이미 0 이다(처음에 지웠다) → victim",
      "• 모두 1 이면 bit 로 구별할 수 없어 hand 의 위치만으로",
      "  victim 이 정해진다. 이때 Clock 은 FIFO 에 가까워진다"
    ]);
    return o + calc("최악에는 FIFO, 보통은 LRU 에 가깝다");
  }
  function sChart() {
    var o = title("p.49: 80-20 workload 에서 Clock") + chart();
    o += lines(396, [
      "• 대체로 OPT > LRU > Clock > FIFO ≈ RAND 다",
      "• 완벽한 LRU 만큼은 아니지만 과거를 보지 않는 정책보다 낫다",
      "• 곡선은 p.46 의 hand 방식으로 직접 시뮬레이션했다"
    ]);
    return o + calc("cache 20: LRU 57.6% · Clock 55.3% · FIFO 51.9%");
  }

  F["clk-main"] = {
    title: "Clock: use bit 하나로 LRU 를 근사한다",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "reference bit", caption: "① page 를 참조하면 하드웨어가 reference bit(use bit)를 1 로 켠다. 지우는 것은 OS 다 (p.46).", svg: L.svg(W, H, sBit()) },
      { id: "2", label: "②", short: "원형 목록", caption: "② 모든 page 를 원형 목록에 두고 hand 로 가리킨다. 0 이면 내보내고, 1 이면 지우고 넘어간다 (p.46~47).", svg: L.svg(W, H, sCircle()) },
      { id: "3", label: "③", short: "p.47 의 fault", caption: "③ hand 가 가리킨 B 는 1 이라 0 으로 지우고, 다음 C 는 0 이라 내보낸다 (p.47).", svg: L.svg(W, H, sFault()) },
      { id: "4", label: "④", short: "새 page", caption: "④ 새 page 는 victim 자리에 use bit 1 로 들어가고, hand 는 다음 칸으로 간다(이 위키의 규칙).", svg: L.svg(W, H, sAfter()) },
      { id: "5", label: "⑤", short: "p.48 queue", caption: "⑤ 같은 동작을 원형 queue 로 그리면 p.48 이다. 1 두 개를 지우고 세 번째 칸을 내보낸다.", svg: L.svg(W, H, sQueue()) },
      { id: "6", label: "⑥", short: "모두 1 이면", caption: "⑥ use bit 가 모두 1 이면 한 바퀴를 돌아 처음 page 를 내보낸다. 이때 Clock 은 FIFO 에 가까워진다.", svg: L.svg(W, H, sAll1()) },
      { id: "7", label: "⑦", short: "p.49 workload", caption: "⑦ 80-20 workload 에서 Clock 은 LRU 와 FIFO 사이다 (p.49). 곡선은 직접 시뮬레이션한 값이다.", svg: L.svg(W, H, sChart()) }
    ]
  };
  F["clk-core"] = {
    title: "Clock 은 hand 를 돌리며 use bit 를 본다",
    legend: LEGEND.slice(0, 2),
    scenes: [{ id: "0", caption: "p.47 의 상태다. fault 가 나면 hand 가 가리키는 B 부터 본다.", svg: L.svg(W, H, title("Clock: 1 이면 지우고, 0 이면 내보낸다 (p.47)") + clock(INIT, { hand: INIT.h }) + rules(382) + calc("LRU 를 bit 하나로 근사한다")) }]
  };

  // ── 예측
  var tx = { title: "Clock 을 직접 돌린다", legend: LEGEND, scenes: [] };
  var X = [
    { id: "1", q: title("fault: 새 page J") + clock(S1, { hand: S1.h, refd: 0 }) + lines(392, ["• p.47 의 fault 뒤 C 자리에 I 가 들어왔고 hand 는 D 다", "• 이어서 A 를 참조해 A 의 use bit 가 1 이 되었다", "• 이제 새 page J 때문에 fault 가 난다"]) + calc("victim = ?"),
      qc: "A 를 참조한 뒤 새 page J 때문에 fault 가 난다. hand 는 D 를 가리킨다. victim 은?",
      a: title("fault: 새 page J") + clock(F2.mid, { hand: F2.v, faint: S1.h, cleared: F2.cleared, victim: F2.v }) + lines(392, ["• D 와 E 는 1 이라 0 으로 지우고 지나간다", "• F 는 0 이다 → victim. J 가 F 자리에 들어가고 hand 는 G 로"]) + calc("F 를 내보낸다"),
      ac: "D · E 를 지우고 F 에서 멈춘다. J 는 F 자리에 use bit 1 로 들어간다." },
    { id: "2", q: title("fault: 새 page K") + clock(S2, { hand: S2.h, fresh: F2.v }) + lines(392, ["• J 가 F 자리에 들어왔고 hand 는 G 다", "• 이제 새 page K 때문에 fault 가 난다"]) + calc("victim = ?"),
      qc: "이어서 새 page K 때문에 fault 가 난다. victim 은?",
      a: title("fault: 새 page K") + clock(F3.mid, { hand: F3.v, victim: F3.v }) + lines(392, ["• G 는 0 이다. 지우는 bit 없이 바로 victim 이다", "• K 가 G 자리에 들어가고 hand 는 H 로 간다"]) + calc("G 를 내보낸다"),
      ac: "hand 가 처음 본 G 가 0 이라 바로 내보낸다." },
    { id: "3", q: title("fault: 새 page L") + clock(S3, { hand: S3.h, fresh: F3.v }) + lines(392, ["• K 가 G 자리에 들어왔고 hand 는 H 다", "• 이제 새 page L 때문에 fault 가 난다"]) + calc("victim = ?"),
      qc: "이어서 새 page L 때문에 fault 가 난다. victim 은?",
      a: title("fault: 새 page L") + clock(F4.mid, { hand: F4.v, faint: S3.h, cleared: F4.cleared, victim: F4.v }) + lines(392, ["• H 를 지우고, A 도 지운다. A 는 참조 덕분에 살아남았다", "• B 는 p.47 에서 지워진 뒤 쓰이지 않았다 → victim"]) + calc("B 를 내보낸다"),
      ac: "H · A 를 지우고 B 에서 멈춘다. 중간에 A 를 참조하지 않았다면 결과가 달라진다." },
    { id: "4", q: title("A 를 참조하지 않았다면") + clock(S3cf, { hand: S3cf.h, fresh: F3.v }) + lines(392, ["• 앞의 과정에서 A 를 참조하지 않았다고 해 보자", "• A 의 use bit 는 0 이다. 이제 새 page L 때문에 fault 가 난다"]) + calc("victim = ?"),
      qc: "A 를 참조하지 않았다면 L 이 들어올 때 victim 은?",
      a: title("A 를 참조하지 않았다면") + clock(F4cf.mid, { hand: F4cf.v, faint: S3cf.h, cleared: F4cf.cleared, victim: F4cf.v }) + lines(392, ["• H 를 지우고 A 에서 멈춘다. A 는 0 이다", "• 참조 한 번(use bit 1)이 page 를 한 바퀴 더 지킨다"]) + calc("A 를 내보낸다"),
      ac: "A 가 victim 이 된다. 참조로 켜진 use bit 가 page 에 두 번째 기회를 준다." },
    { id: "5", q: title("hit 할 때 드는 일") + L.rect(20, 70, 420, 70, "fg-va", 6) + L.lines(36, 98, ["LRU (stack, p.45)", "참조할 때마다 page 를 맨 위로 옮긴다. pointer 여러 개를 고친다"], "fg-t fg-t-sm", "start", 24) + L.rect(20, 160, 420, 70, "fg-os", 6) + L.lines(36, 188, ["Clock (p.46)", "참조할 때 무엇을 하나?"], "fg-t fg-t-sm", "start", 24) + calc("Clock 이 hit 때 하는 일 = ?"),
      qc: "page 가 hit 하면 Clock 에서는 무슨 일이 일어날까?",
      a: title("hit 할 때 드는 일") + L.rect(20, 70, 420, 70, "fg-va", 6) + L.lines(36, 98, ["LRU (stack, p.45)", "참조할 때마다 page 를 맨 위로 옮긴다. pointer 여러 개를 고친다"], "fg-t fg-t-sm", "start", 24) + L.rect(20, 160, 420, 70, "fg-os", 6) + L.lines(36, 188, ["Clock (p.46)", "하드웨어가 그 page 의 use bit 를 1 로 켤 뿐이다"], "fg-t fg-t-sm", "start", 24) + lines(270, ["• OS 는 hit 때 아무것도 하지 않는다. 목록의 순서도 그대로다", "• 일은 교체할 때만 한다. hand 를 돌리며 bit 를 본다"]) + calc("참조 때 bit 하나만 켠다"),
      ac: "hit 때는 하드웨어가 use bit 를 켜는 것이 전부다. 그래서 Clock 은 LRU 보다 싸다." },
    { id: "6", q: title("p.49: Clock 의 곡선은 어디에?") + chart("CLOCK") + lines(396, ["• 80-20 workload, Clock 의 곡선은 가렸다"]) + calc("Clock 의 위치 = ?"),
      qc: "80-20 workload 에서 Clock 의 hit rate 곡선은 다른 정책과 비교해 어디에 있을까?",
      a: sChart(), ac: "대체로 LRU 와 FIFO 사이다. LRU 를 근사하므로 LRU 보다 조금 낮고, 과거를 보지 않는 FIFO 보다는 높다." }
  ];
  X.forEach(function (t) { tx.scenes.push({ id: "q" + t.id, caption: t.qc, svg: L.svg(W, H, t.q) }); tx.scenes.push({ id: "a" + t.id, caption: t.ac, svg: L.svg(W, H, t.a) }); });
  F["clk-x"] = tx;
  var C20 = WL.CLOCK[WS.indexOf(20)];
  P["clk-x"] = {
    fig: "clk-x",
    placeholder: "보기에서 고른다",
    formatHint: "보기를 누른다.",
    steps: [
      { id: "1", answer: "page " + F2.vp, choices: ["page D", "page E", "page F"], meta: { cleared: F2.cleared.length }, text: "hand 는 D, A 를 참조한 뒤 새 page J. victim 은?",
        ok: "맞다. D · E 는 1 이라 지우고 지나간다.", no: "아니다. 정답은 page F 다. D · E 는 use bit 가 1 이라 0 으로 지우고 지나간다." },
      { id: "2", answer: "page " + F3.vp, choices: ["page G", "page H", "page A"], meta: { cleared: F3.cleared.length }, text: "이어서 새 page K. victim 은?",
        ok: "맞다. G 는 0 이라 바로 내보낸다.", no: "아니다. 정답은 page G 다. hand 가 처음 본 G 가 0 이다." },
      { id: "3", answer: "page " + F4.vp, choices: ["page H", "page A", "page B"], meta: { cleared: F4.cleared.length }, text: "이어서 새 page L. victim 은?",
        ok: "맞다. A 는 참조 덕분에 살아남았다.", no: "아니다. 정답은 page B 다. H 와 A 는 1 이라 지우고 지나간다. A 는 중간에 참조되었다." },
      { id: "4", answer: "page " + F4cf.vp, choices: ["page H", "page A", "page B"], meta: { cleared: F4cf.cleared.length }, text: "A 를 참조하지 않았다면 L 이 들어올 때 victim 은?",
        ok: "맞다. 참조가 없으면 A 의 use bit 는 0 이다.", no: "아니다. 정답은 page A 다. H 를 지운 뒤 A 를 만나는데, A 는 0 이다." },
      { id: "5", answer: "use bit 만 1 로 켠다", choices: ["use bit 만 1 로 켠다", "page 를 hand 바로 앞으로 옮긴다", "counter 에 시각을 적는다"], meta: {}, text: "page 가 hit 하면 Clock 에서 일어나는 일은?",
        ok: "맞다. 하드웨어가 bit 하나를 켤 뿐이다.", no: "아니다. 정답은 \"use bit 만 1 로 켠다\" 다. 목록의 순서는 바꾸지 않고, 하드웨어가 bit 를 켠다." },
      { id: "6", answer: "LRU 와 FIFO 사이", choices: ["LRU 보다 위", "LRU 와 FIFO 사이", "FIFO 보다 아래"], meta: { clock20: C20 }, text: "80-20 workload 에서 Clock 의 곡선은 대체로 어디에 있나?",
        ok: "맞다. LRU 의 근사라 LRU 보다 조금 낮다.", no: "아니다. 정답은 LRU 와 FIFO 사이다. cache 20 에서 LRU 57.6%, Clock " + C20 + "%, FIFO 51.9% 다." }
    ],
    summary: "Clock 은 hand 를 돌리며 use bit 가 1 이면 0 으로 지우고 지나가고, 0 이면 그 page 를 내보낸다. 중간에 참조된 page 는 bit 가 다시 켜져 한 번 더 살아남는다. hit 때는 하드웨어가 bit 를 켤 뿐이라 LRU 보다 싸고, 성능은 대체로 LRU 와 FIFO 사이다."
  };
})(typeof window !== "undefined" ? window : globalThis);
