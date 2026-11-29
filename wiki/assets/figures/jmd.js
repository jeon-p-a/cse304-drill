/* 22-8 p.35 / OSTEP 42.3: journal · ordered · writeback.
 * block 하나를 위치 하나에 쓰는 논리적 block write 수다. 요청 수/시간은 아니다.
 * superblock 갱신, reads, flush, seek, batching 제외. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  var LEG = [["disk", "journal 쓰기"], ["pa", "최종 위치 쓰기"], ["os", "free 갱신"], ["hl", "commit 조건"]];
  function text(x, y, s, cls, anchor) { return L.text(x, y, s, cls || "fg-t", anchor || "start"); }
  function title(s) { return text(20, 30, s, "fg-t fg-t-b"); }
  function lines(x, y, a) { return L.lines(x, y, a, "fg-t", "start", 24); }
  function box(x, y, w, h, a, cls) {
    return L.rect(x, y, w, h, cls, 5) + L.lines(x + w / 2, y + (h - (a.length - 1) * 23) / 2 + 5, a, "fg-t", "middle", 23);
  }
  function down(x, a, b) { return L.poly([[x, a], [x, b]], "fg-line", "ink"); }
  function writes(mode, m, d) {
    var journalContent = mode === "journal" ? m + d : m;
    return { log: 1 + journalContent, commit: 1, home: m + d, total: 2 + journalContent + m + d };
  }
  function core() {
    var o = title("같은 갱신, 세 가지 모드");
    var modes = [
      ["journal", "M + D 기록", "data 2회"],
      ["ordered", "M 만 기록", "data 1회"],
      ["writeback", "M 만 기록", "data 1회"]
    ];
    modes.forEach(function (m, i) {
      var x = 18 + i * 148;
      o += box(x, 76, 128, 152, [m[0], m[1], m[2]], i ? "fg-reg" : "fg-disk");
    });
    o += box(26, 280, 408, 88, ["ordered: data 완료 → commit", "writeback: data 와 commit 의 순서 독립"], "fg-hlfill");
    o += lines(28, 416, ["M = metadata 내용 블록", "D = user data 내용 블록", "세 모드 모두 metadata journal 순서는 지킨다."]);
    return o;
  }
  function journal() {
    var o = title("journal: data + metadata");
    var b = [
      [64, ["TxB + M + D", "journal write 완료"], "fg-disk"],
      [164, ["TxE: commit 완료"], "fg-hlfill"],
      [264, ["M + D 를 최종 위치에", "checkpoint 완료"], "fg-pa"],
      [364, ["superblock 갱신: free"], "fg-os"]
    ];
    b.forEach(function (a, i) { o += box(54, a[0], 352, 66, a[1], a[2]); if (i < b.length - 1) o += down(230, a[0] + 68, b[i + 1][0] - 2); });
    o += lines(30, 474, ["data 도 log 와 최종 위치에 한 번씩 기록한다."]);
    return o;
  }
  function ordered() {
    var o = title("ordered: 슬라이드의 순차 설명");
    var b = [
      [56, ["D 를 최종 위치에: 완료"], "fg-pa"],
      [140, ["TxB + M: journal write 완료"], "fg-disk"],
      [224, ["TxE: commit 완료"], "fg-hlfill"],
      [308, ["M 최종 위치: checkpoint 완료"], "fg-pa"],
      [392, ["superblock 갱신: free"], "fg-os"]
    ];
    b.forEach(function (a, i) { o += box(40, a[0], 380, 52, a[1], a[2]); if (i < b.length - 1) o += down(230, a[0] + 54, b[i + 1][0] - 2); });
    o += lines(28, 485, ["OSTEP: D 와 log 는 함께 요청할 수도 있다."]);
    return o;
  }
  function writeback() {
    var o = title("writeback: data 의 순서는 독립");
    var b = [[76, "TxB + M", "fg-disk"], [168, "TxE: commit", "fg-hlfill"], [260, "M checkpoint", "fg-pa"], [352, "free", "fg-os"]];
    b.forEach(function (a, i) { o += box(26, a[0], 184, 56, [a[1]], a[2]); if (i < b.length - 1) o += down(118, a[0] + 58, b[i + 1][0] - 2); });
    o += box(252, 76, 182, 80, ["D 최종 위치", "한 번만 기록"], "fg-pa");
    o += lines(250, 214, ["D 와 commit 의", "선후 관계를", "강제하지 않는다."]);
    o += box(242, 326, 192, 82, ["crash 뒤에", "옛 data 가능"], "fg-reg");
    o += lines(28, 464, ["metadata 의 log → commit 순서는 지킨다.", "data 복구용 사본은 log 에 없다."]);
    return o;
  }
  function comparison() {
    var o = title("M = 2, D = 1 의 block write");
    ["journal", "ordered", "writeback"].forEach(function (m, i) {
      var y = 68 + i * 116, r = writes(m, 2, 1);
      o += box(26, y, 408, 90, [m + ": " + r.total + "회", "journal " + r.log + " + TxE " + r.commit + " + 최종 위치 " + r.home], i ? "fg-reg" : "fg-disk");
    });
    o += lines(28, 450, ["data 의 journal 쓰기 한 번만큼의 차이", "ordered 와 writeback 은 순서 보장이 다르다.", "superblock 갱신 등은 세지 않는다."]);
    return o;
  }
  var main = [
    ["①", "journal", "data 와 metadata 를 journal 에 기록하고 commit 뒤 둘 다 checkpoint 한다.", journal],
    ["②", "ordered", "슬라이드의 ordered 는 data 를 먼저 최종 위치에 쓰고 metadata 만 journal 에 기록한다.", ordered],
    ["③", "writeback", "writeback 은 metadata 의 journal 순서를 지키되 data 와 metadata commit 사이의 선후 관계를 강제하지 않는다.", writeback],
    ["④", "비교", "metadata 2블록과 data 1블록이면 journal 은 8회, ordered 와 writeback 은 7회의 block write 다.", comparison]
  ];
  F["jmd-main"] = { title: "무엇을 journal 에 쓰고 언제 commit 하나", legend: LEG, steps: true, scenes: main.map(function (a, i) { return { id: String(i + 1), label: a[0], short: a[1], caption: a[2], svg: L.svg(W, H, a[3](), a[1]) }; }) };
  F["jmd-core"] = { title: "세 모드의 journal 대상과 순서", legend: LEG, scenes: [{ id: "0", caption: "journal 은 data 도 journal 에 쓴다. ordered 와 writeback 은 metadata 만 기록하되 data 의 순서 보장이 다르다.", svg: L.svg(W, H, core(), "세 journaling 모드") }] };

  function question(a, answer) {
    var o = title(a.title);
    o += box(26, 66, 408, 82, a.context, "fg-reg");
    a.rows.forEach(function (r, i) { o += box(38, 188 + i * 84, 384, 58, [r], "fg-reg"); });
    if (answer) o += box(26, 450, 408, 48, [a.result], "fg-hlfill");
    else o += text(230, 482, "판정 전: 결과를 예측한다", "fg-t fg-t-dim", "middle");
    return o;
  }
  var asks = [
    { title: "journal 의 전체 block write 수는?", context: ["metadata M = 2, data D = 1", "TxB · TxE 는 각각 1블록"], rows: ["journal: TxB + M + D", "commit: TxE", "최종 위치: M + D"], answer: writes("journal", 2, 1).total, result: "4 + 1 + 3 = 8회", text: "M = 2, D = 1 이다. journal 모드의 전체 block write 수는?" },
    { title: "ordered 의 전체 block write 수는?", context: ["metadata M = 2, data D = 1", "같은 비용 기준. superblock 갱신 등 제외"], rows: ["journal: TxB + M", "commit: TxE", "최종 위치: M + D"], answer: writes("ordered", 2, 1).total, result: "3 + 1 + 3 = 7회", text: "같은 M = 2, D = 1 에서 ordered 모드의 전체 block write 수는?" },
    { title: "ordered: 지금 C 를 요청해도 되나?", context: ["독립 상태: OSTEP 의 최소 조건", "J_M 은 완료, D_F 는 아직 미완료"], rows: ["J_M 완료", "D_F 미완료", "다음에 C 를 요청하려 한다."], answer: "불가", choices: ["가능", "불가"], result: "불가: D_F 의 완료도 기다린다.", text: "ordered 에서 J_M 만 완료되고 D_F 는 미완료다. 지금 C 를 요청할 수 있나?" },
    { title: "writeback: crash 뒤 data 는?", context: ["독립 상태: 새 block 할당", "J_M · C 완료, D_F 미완료에서 crash"], rows: ["metadata 는 commit 완료", "user data 는 journal 에 없다.", "recovery 때 metadata 를 replay"], answer: "옛 내용 가능", choices: ["새 내용 보장", "옛 내용 가능"], result: "옛 내용 가능: data log 사본이 없다.", text: "writeback 에서 J_M · C 뒤, D_F 전에 crash 가 났다. metadata replay 뒤 새 block 의 옛 내용이 보일 수 있나?" },
    { title: "ordered: 이 병렬 요청은 허용되나?", context: ["독립 상태: OSTEP 의 최소 조건", "D_F 와 J_M 을 함께 요청했다."], rows: ["D_F 완료", "J_M 완료", "둘 다 끝난 뒤 C 를 요청하려 한다."], answer: "가능", choices: ["가능", "불가"], result: "가능: 둘 다 완료된 뒤 C 요청.", text: "ordered 에서 D_F 와 J_M 을 함께 요청하고, 둘 다 완료된 뒤 C 를 요청한다. 허용되나?" }
  ];
  var scenes = [];
  asks.forEach(function (a, i) {
    scenes.push({ id: "q" + (i + 1), caption: a.context.join(" "), svg: L.svg(W, H, question(a, false), a.title) });
    scenes.push({ id: "a" + (i + 1), caption: a.result, svg: L.svg(W, H, question(a, true), a.result) });
  });
  F["jmd-x"] = { title: "모드의 비용과 commit 조건", legend: LEG, scenes: scenes };
  P["jmd-x"] = { fig: "jmd-x", placeholder: "정수", formatHint: "횟수는 정수로 입력한다. 순서 판정은 보기를 누른다.", meta: { metadataBlocks: 2, dataBlocks: 1, beginBlocks: 1, endBlocks: 1, excludeSuperblock: true }, steps: asks.map(function (a, i) { var s = { id: String(i + 1), text: a.text, answer: a.answer, ok: a.result, no: a.result }; if (a.choices) s.choices = a.choices; return s; }), summary: "data 를 journal 에 쓰지 않으면 D회의 쓰기를 줄인다. ordered 는 data 최종 위치 완료 뒤 commit 하며, writeback 은 이 선후 조건을 강제하지 않는다." };
})(typeof window !== "undefined" ? window : globalThis);
