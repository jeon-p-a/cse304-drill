/* 22-7, p.31~34: circular log. 슬롯 하나는 같은 크기의 transaction 하나다.
 * oldest/next/used 는 교육용 모형이며 ext3/4 의 실제 superblock 필드명이 아니다. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  var LEG = [["disk", "유효 transaction"], ["free", "재사용 가능"], ["os", "journal superblock"], ["hl", "이번 변화"]];
  function txt(x, y, s, cls, anchor) { return L.text(x, y, s, cls || "fg-t", anchor || "start"); }
  function title(s) { return txt(20, 30, s, "fg-t fg-t-b"); }
  function note(y, arr) { return L.lines(26, y, arr, "fg-t", "start", 24); }
  function state(n, oldest, next, cells) { return { n: n, oldest: oldest, next: next, cells: cells.slice(), used: cells.filter(Boolean).length }; }
  function clone(s) { return state(s.n, s.oldest, s.next, s.cells); }
  function append(s, name) { var t = clone(s); t.cells[t.next] = name; t.next = (t.next + 1) % t.n; t.used++; return t; }
  function free(s, k) { var t = clone(s); for (var i = 0; i < k; i++) { t.cells[t.oldest] = null; t.oldest = (t.oldest + 1) % t.n; t.used--; } return t; }
  var INIT = state(6, 4, 0, [null, null, null, null, "Tx1", "Tx2"]);
  var ADDED = append(INIT, "Tx3"), FREED = free(ADDED, 1);
  // 0→1→2→3→4→5→0. 선은 상자 사이의 빈 공간을 지난다.
  var POS = [[38, 94], [182, 94], [326, 94], [326, 218], [182, 218], [38, 218]];
  function ring(s, hl) {
    var o = "";
    o += L.poly([[136, 123], [180, 123]], "fg-line", "ink");
    o += L.poly([[280, 123], [324, 123]], "fg-line", "ink");
    o += L.poly([[374, 154], [374, 216]], "fg-line", "ink");
    o += L.poly([[326, 247], [282, 247]], "fg-line", "ink");
    o += L.poly([[182, 247], [138, 247]], "fg-line", "ink");
    o += L.poly([[86, 218], [86, 156]], "fg-line", "ink");
    POS.forEach(function (p, i) {
      o += L.rect(p[0], p[1], 96, 60, hl === i ? "fg-hlfill" : s.cells[i] ? "fg-disk" : "fg-free", 5);
      o += txt(p[0] + 48, p[1] + 22, "slot " + i, "fg-t fg-t-mono", "middle");
      o += txt(p[0] + 48, p[1] + 46, s.cells[i] || "빈칸", "fg-t fg-t-b", "middle");
    });
    // 가운데 설명은 좌우의 순환 화살표와 떨어뜨린다.
    o += txt(230, 190, "끝 → 처음", "fg-t fg-t-dim", "middle");
    o += L.rect(38, 308, 384, 76, "fg-os", 5);
    o += txt(54, 333, "journal superblock (예제 모형)", "fg-t fg-t-b");
    o += txt(54, 362, "oldest " + s.oldest + "   next " + s.next + "   used " + s.used, "fg-t fg-t-mono");
    return o;
  }
  function core() {
    var o = title("복구 사본은 언제 버릴 수 있나");
    var boxes = [
      [66, "journal", "commit 된 갱신 내용", "fg-disk"],
      [208, "checkpoint 완료", "최종 위치 쓰기가 모두 끝남", "fg-reg"],
      [350, "free", "superblock 갱신 → 공간 해제", "fg-os"]
    ];
    boxes.forEach(function (b) {
      o += L.rect(42, b[0], 340, 74, b[3], 5);
      o += txt(212, b[0] + 29, b[1], "fg-t fg-t-b", "middle");
      o += txt(212, b[0] + 55, b[2], "fg-t", "middle");
    });
    o += L.poly([[212, 142], [212, 206]], "fg-line", "ink");
    o += L.poly([[212, 284], [212, 348]], "fg-line", "ink");
    o += L.poly([[384, 387], [426, 387], [426, 103], [384, 103]], "fg-line fg-line-disk", "disk");
    o += note(463, ["해제된 공간에 뒤 transaction 을 기록한다.", "순환해도 유효 기록은 덮어쓰지 않는다."]);
    return o;
  }
  var full = state(6, 0, 0, ["Tx1", "Tx2", "Tx3", "Tx4", "Tx5", "Tx6"]);
  var main = [
    ["유한 log 의 두 문제", full, null, ["기록이 쌓이면 recovery 가 길어진다.", "빈칸이 없으면 다음 commit 이 막힌다."], "가득 참"],
    ["원형 log 와 유효 범위", INIT, null, ["Tx1 · Tx2 가 유효 범위에 있다.", "새 기록 경계 next 는 0번 칸이다."], "원형 경계"],
    ["Journal write: Tx3 기록", ADDED, 0, ["0번 칸: TxB · data · metadata 기록 완료", "TxE 는 아직 없다. commit 전이다."], "journal write"],
    ["Journal commit: TxE 기록", ADDED, 0, ["Tx3 의 TxE 기록도 완료되었다.", "commit 만으로 공간을 해제하지 않는다."], "commit"],
    ["Checkpoint: Tx1 최종 위치", ADDED, 4, ["Tx1 의 최종 위치 쓰기 모두 완료", "free 전이므로 유효 범위는 그대로다."], "checkpoint"],
    ["Free: Tx1 의 log 공간 해제", FREED, 4, ["Tx1 checkpoint 뒤 superblock 갱신", "oldest 가 옮겨 가고 4번 칸이 비었다."], "free"]
  ];
  F["clog-main"] = { title: "circular log 는 언제 공간을 다시 쓰나", legend: LEG, steps: true, scenes: main.map(function (m, i) {
    return { id: String(i + 1), label: ["①", "②", "③", "④", "⑤", "⑥"][i], short: m[4], caption: m[3].join(". ") + ".", svg: L.svg(W, H, title(m[0]) + ring(m[1], m[2]) + note(430, m[3]), m[0]) };
  }) };
  F["clog-core"] = { title: "checkpoint → free → 재사용", legend: LEG, scenes: [{ id: "0", caption: "최종 위치 쓰기가 모두 완료된 뒤 journal superblock 을 갱신하여 log 공간을 재사용한다.", svg: L.svg(W, H, core(), "checkpoint 와 free 의 순서") }] };

  var X0 = state(6, 4, 1, ["Tx3", null, null, null, "Tx1", "Tx2"]);
  var X1 = free(X0, 1), X2 = append(X1, "Tx4"), X3 = free(X2, 2);
  // q 에는 현재 상태만, a 에는 연산 뒤 상태를 보여 준다.
  var asks = [
    { before: X0, after: X0, qko: "현재 재사용 가능한 빈칸 수는?", given: ["6칸 log, 같은 크기 transaction", "Tx1 · Tx2 · Tx3 은 commit 완료"], result: "빈칸 = 6 − 3 = 3칸", answer: 6 - X0.used, text: "초기 상태에서 재사용 가능한 빈칸은 몇 칸인가?" },
    { before: X0, after: X0, qko: "4번 칸에 지금 덮어쓸 수 있나?", given: ["Tx1 checkpoint 완료, free 는 미수행", "journal superblock 은 아직 그대로다."], result: "불가능: 아직 유효 log 범위 안이다.", answer: "불가능", choices: ["가능", "불가능"], text: "Tx1 의 checkpoint 만 끝났다. free 갱신 전에 4번 칸을 재사용할 수 있나?" },
    { before: X0, after: X1, qko: "Tx1 free 후 oldest 는?", given: ["Tx1 checkpoint 는 완료된 상태", "이제 Tx1 의 free 갱신을 완료한다."], result: "oldest = (4 + 1) mod 6 = 5", answer: X1.oldest, text: "Tx1 을 free 한 직후 oldest 의 칸 번호는?" },
    { before: X1, after: X2, qko: "Tx4 append 후 next 는?", given: ["현재 next 칸에 Tx4 를 기록 · commit", "Tx4 는 한 칸을 차지한다."], result: "next = (1 + 1) mod 6 = 2", answer: X2.next, text: "Tx4 를 append · commit 한 직후 next 의 칸 번호는?" },
    { before: X2, after: X3, qko: "두 transaction 해제 후 빈칸은?", given: ["Tx2 · Tx3 을 순서대로 checkpoint", "두 transaction 의 free 도 완료한다."], result: "빈칸 = 6 − 1 = 5칸", answer: 6 - X3.used, text: "이어 Tx2 · Tx3 의 checkpoint 와 free 를 차례로 완료했다. 재사용 가능한 빈칸은 몇 칸인가?" }
  ];
  var scenes = [];
  asks.forEach(function (a, i) {
    var id = String(i + 1);
    scenes.push({ id: "q" + id, caption: a.given.join(" "), svg: L.svg(W, H, title(a.qko) + ring(a.before) + note(426, a.given), a.qko) });
    scenes.push({ id: "a" + id, caption: a.result, svg: L.svg(W, H, title("판정 후 상태") + ring(a.after) + note(426, [a.result]), a.result) });
  });
  F["clog-x"] = { title: "log 경계와 해제 추적", legend: LEG, scenes: scenes };
  P["clog-x"] = {
    fig: "clog-x", placeholder: "정수", formatHint: "칸 수 · 칸 번호는 정수로 입력한다. 선택 단계는 보기를 누른다.",
    meta: { capacity: 6, oldest: 4, next: 1, used: 3, transactions: [["Tx1", 4], ["Tx2", 5], ["Tx3", 0]] },
    steps: asks.map(function (a, i) { var s = { id: String(i + 1), text: a.text, answer: a.answer, ok: a.result, no: a.result }; if (a.choices) s.choices = a.choices; return s; }),
    summary: "checkpoint 완료와 free 는 다르다. free 가 기록되어야 빈칸이 늘고 oldest 가 움직인다. append 는 next 를 움직인다."
  };
})(typeof window !== "undefined" ? window : globalThis);
