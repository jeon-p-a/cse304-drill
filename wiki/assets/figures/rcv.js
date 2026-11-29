/* 22-6 · p.28–30: TxE 영속 완료를 경계로 skip / redo replay. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  var legend = [["os", "영속 journal 기록"], ["disk", "home location"], ["hl", "새 내용"], ["free", "미완료"]];
  function title(t) { return L.text(22, 30, t, "fg-t fg-t-b"); }
  function box(x, y, w, h, a, cls) { return L.rect(x, y, w, h, cls || "fg-reg", 4) + L.lines(x + w / 2, y + 25, a, "fg-t", "middle", 24); }
  function down(y1, y2) { return L.poly([[230, y1], [230, y2]], "fg-line", "ink"); }
  function mask(a) { return "(" + a.join(",") + ")"; }
  function log(y, commit) {
    var o = L.text(24, y - 15, "Journal · id=1", "fg-t fg-t-b");
    ["TxB", "I[v2]", "B[v2]", "Db", "TxE"].forEach(function (n, i) { o += box(24 + i * 84, y, 76, 52, [i === 4 && !commit ? "미완료" : n], i === 4 && !commit ? "fg-free" : "fg-os"); });
    return o;
  }
  function home(y, a) {
    var o = L.text(24, y - 15, "Home mask " + mask(a), "fg-t fg-t-b");
    ["I", "B", "D"].forEach(function (n, i) { o += box(24 + i * 144, y, 124, 60, [n + (a[i] ? " : 새" : " : 옛")], a[i] ? "fg-hlfill" : "fg-disk"); });
    return o;
  }
  function core() {
    var o = title("crash 뒤: commit 확인");
    o += L.diamond(230, 112, 68, "fg-hw");
    o += L.lines(230, 105, ["유효한", "commit?"], "fg-t fg-t-b", "middle", 22);
    o += L.poly([[158, 112], [112, 112], [112, 248]], "fg-line", "ink");
    o += L.poly([[302, 112], [348, 112], [348, 248]], "fg-line", "ink");
    o += L.text(130, 218, "없음", "fg-t");
    o += L.text(366, 218, "있음", "fg-t");
    o += box(24, 260, 184, 85, ["skip", "미완료 기록 제외"], "fg-reg");
    o += box(252, 260, 184, 85, ["replay", "새 블록 내용 복사"], "fg-os");
    o += L.lines(24, 408, ["전제: commit 전에는 원래 위치를 안 쓴다.", "TxE 를 쓰기 전 선행 기록을 완료한다.", "commit 기록은 아직 유효한 log 에 있다."], "fg-t", "start", 29);
    return L.svg(W, H, o, "유효한 commit 유무로 복구 동작 판정");
  }
  function timeline(stage) {
    var o = title("세 단계와 두 영속 완료 경계");
    var parts = [["1. Journal write", "TxB · I[v2] · B[v2] · Db"], ["2. Journal commit", "TxE"], ["3. Checkpoint", "I[v2] · B[v2] · Db → 원래 위치"]];
    parts.forEach(function (p, i) {
      var y = 62 + i * 112;
      o += box(28, y, 404, 74, p, i + 1 === stage ? "fg-hlfill" : i < 2 ? "fg-os" : "fg-disk");
      if (i < 2) {
        o += L.poly([[58, y + 79], [58, y + 106]], "fg-line", "ink");
        o += L.text(80, y + 98, "위 단계의 영속 완료를 기다린다", "fg-t");
      }
    });
    o += L.lines(24, 414, stage === 1 ? ["첫 묶음 내부의 완료 순서는 자유롭다.", "네 블록이 모두 남은 뒤 TxE 를 요청한다."] : stage === 2 ? ["TxE 도 영속 완료되어야 commit 이다.", "끝 표시는 atomic 하게 기록한다고 가정."] : ["commit 뒤에만 원래 위치를 갱신한다.", "checkpoint 내부 순서는 고정하지 않아도 된다."], "fg-t", "start", 29);
    return L.svg(W, H, o, "journal write, commit, checkpoint 순서");
  }
  function crash(committed) {
    var o = title(committed ? "commit 뒤 일부 checkpoint 후 crash" : "선행 기록만 완료한 뒤 crash");
    o += log(90, committed);
    if (committed) {
      o += down(155, 260);
      o += L.text(260, 216, "replay", "fg-t fg-t-b");
    } else o += L.lines(24, 203, ["유효한 TxE 가 없다 → skip", "home location 은 아직 건드리지 않았다."], "fg-t", "start", 29);
    o += home(304, committed ? [1, 0, 0] : [0, 0, 0]);
    o += L.lines(24, 426, committed ? ["세 새 블록을 모두 다시 쓴다.", "완료 후 mask = (1,1,1)"] : ["미완료 갱신은 적용하지 않는다.", "원래 위치의 옛 상태가 유지된다."], "fg-t", "start", 30);
    return L.svg(W, H, o, "commit 전후의 crash 와 home mask");
  }
  function retry() {
    var o = title("복구 도중 다시 crash 가 나도");
    o += box(24, 70, 412, 74, ["첫 replay 에서 I · B 를 썼다", "mask = (1,1,0)"], "fg-disk");
    o += down(153, 194);
    o += box(24, 206, 412, 74, ["다시 boot · 같은 log 를 replay", "I := I[v2], B := B[v2], D := Db"], "fg-os");
    o += down(289, 330);
    o += box(24, 342, 412, 74, ["새 블록 내용은 그대로다", "mask = (1,1,1)"], "fg-hlfill");
    o += L.lines(24, 466, ["append 명령을 중복 실행하는 것이 아니다."], "fg-t", "start", 28);
    return L.svg(W, H, o, "새 블록 내용의 반복 복사로 안전한 재시도");
  }
  F["rcv-main"] = { title: "TxE 를 분리하고 commit 으로 복구 판정", legend: legend, steps: true, scenes: [
    { id: "1", label: "①", short: "선행 기록", caption: "TxE 를 제외한 네 블록의 영속 완료 뒤에만 TxE 를 요청한다.", svg: timeline(1) },
    { id: "2", label: "②", short: "commit", caption: "TxE 의 영속 완료로 commit 을 확정하고 그 뒤 checkpoint 한다.", svg: timeline(2) },
    { id: "3", label: "③", short: "checkpoint", caption: "commit 후에는 완전한 journal 이 있으므로 원래 위치들을 갱신할 수 있다.", svg: timeline(3) },
    { id: "4", label: "④", short: "skip", caption: "TxE 가 없는 미완료 transaction 은 skip 하고 옛 상태를 유지한다.", svg: crash(false) },
    { id: "5", label: "⑤", short: "replay", caption: "commit 뒤 crash 가 나면 log 의 새 블록 내용을 원래 위치에 replay 한다.", svg: crash(true) },
    { id: "6", label: "⑥", short: "재시도", caption: "새 내용을 그대로 복사하므로 replay 를 다시 해도 결과는 같다.", svg: retry() }
  ] };
  F["rcv-core"] = { title: "유효한 commit 이 있는가", legend: legend, scenes: [{ id: "0", caption: "안전한 기록 순서 아래 유효한 commit 이 없으면 skip, 있으면 replay 한다.", svg: core() }] };
  var tasks = [
    { ask: "복구 동작은?", given: ["TxB · I[v2] 만 영속 완료", "B[v2] · Db 는 미완료", "유효한 TxE 없음"], home: [0, 0, 0], answer: "skip", choices: ["skip", "replay"], explain: ["commit 되지 않은 기록이다.", "원래 위치는 옛 상태로 남는다."], meta: { durable: ["TxB", "I"], home: [0, 0, 0], ask: "action" } },
    { ask: "복구 동작은?", given: ["TxB · 모든 갱신 내용 영속 완료", "TxE 는 아직 요청하지 않았다.", "원래 위치는 모두 옛 내용"], home: [0, 0, 0], answer: "skip", choices: ["skip", "replay"], explain: ["모든 갱신 내용이 있어도", "유효한 TxE 가 없으면 commit 이 아니다."], meta: { durable: ["TxB", "I", "B", "D"], home: [0, 0, 0], ask: "action" } },
    { ask: "복구 동작은?", given: ["선행 블록 완료 뒤 TxE 영속 완료", "checkpoint 는 시작 전", "유효한 log 기록 보존"], home: [0, 0, 0], answer: "replay", choices: ["skip", "replay"], explain: ["commit 된 새 블록 내용이 남아 있다.", "기록을 원래 위치에 다시 반영한다."], meta: { durable: ["TxB", "I", "B", "D", "TxE"], home: [0, 0, 0], ask: "action" } },
    { ask: "단순 replay 의 블록 쓰기 수는?", given: ["transaction 은 commit 됐다.", "checkpoint 에서 I 만 쓴 뒤 crash", "갱신 내용 I · B · D 를 전부 다시 쓴다."], home: [1, 0, 0], answer: 3, explain: ["이미 쓴 I 도 다시 기록한다.", "I · B · D = 3회"], meta: { durable: ["TxB", "I", "B", "D", "TxE"], home: [1, 0, 0], payload: ["I", "B", "D"], ask: "writes" } },
    { ask: "전부 다시 반영한 최종 결과는?", given: ["유효한 commit 기록은 남아 있다.", "첫 복구에서 I · B 만 쓴 뒤 또 crash", "다음 복구도 같은 새 내용을 복사한다."], home: [1, 1, 0], answer: "새 상태", choices: ["새 상태", "중복 append", "옛 상태"], explain: ["I · B 는 같은 내용으로 덮어쓴다.", "D 까지 쓰면 정상적인 새 상태다.", "file 크기를 추가로 늘리지 않는다."], meta: { durable: ["TxB", "I", "B", "D", "TxE"], home: [1, 1, 0], payload: ["I", "B", "D"], ask: "result" } },
    { ask: "유효 log 전체를 훑는 복구 동작은?", given: ["checkpoint 는 모든 블록에서 끝났다.", "commit 기록은 아직 유효 log 에 있다.", "공간 해제는 하지 않았다."], home: [1, 1, 1], answer: "replay", choices: ["skip", "replay"], explain: ["유효 log 의 commit 기록은 다시 적용한다.", "이미 새 내용이어도 결과는 같다."], meta: { durable: ["TxB", "I", "B", "D", "TxE"], home: [1, 1, 1], ask: "action" } }
  ];
  var scenes = [];
  tasks.forEach(function (t, i) {
    [false, true].forEach(function (after) {
      var o = title("crash 실험 · " + (i + 1));
      o += box(24, 60, 412, 122, t.given, "fg-reg");
      o += L.text(24, 220, "현재 home mask = " + mask(t.home), "fg-t");
      o += L.text(24, 265, t.ask, "fg-t fg-t-b");
      o += box(24, 294, 412, 60, [after ? String(t.answer) : "판정 = ?"], after ? "fg-hlfill" : "fg-free");
      if (after) o += L.lines(24, 406, t.explain, "fg-t", "start", 28);
      scenes.push({ id: (after ? "a" : "q") + (i + 1), caption: after ? t.explain.join(" ") : "영속 완료 상태와 현재 home mask 만 보고 판정한다.", svg: L.svg(W, H, o, t.ask) });
    });
  });
  F["rcv-x"] = { title: "crash 시점별 복구 예측", legend: legend, scenes: scenes };
  P["rcv-x"] = { fig: "rcv-x", placeholder: "정수", formatHint: "동작·결과는 보기에서 고르고 쓰기 횟수는 정수로 적는다.", steps: tasks.map(function (t, i) { return { id: String(i + 1), text: t.ask, answer: t.answer, choices: t.choices, meta: t.meta, ok: t.explain.join(" "), no: t.explain.join(" ") }; }), summary: "TxE 전에는 skip, commit 후 유효한 log 기록은 replay 한다. 새 내용의 복사는 반복해도 같은 상태가 된다." };
})(typeof window !== "undefined" ? window : globalThis);
