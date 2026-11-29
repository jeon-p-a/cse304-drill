/* 22-5 · p.22–27: data journaling 의 구성, checkpoint, TxE 선행 위험. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  var legend = [["os", "journal 의 갱신 내용"], ["hw", "TxB · TxE"], ["disk", "원래 위치"], ["exc", "빠진 블록"]];
  function title(t) { return L.text(22, 30, t, "fg-t fg-t-b"); }
  function box(x, y, w, h, a, cls) { return L.rect(x, y, w, h, cls || "fg-reg", 4) + L.lines(x + w / 2, y + 26, a, "fg-t", "middle", 24); }
  var names = ["TxB", "I[v2]", "B[v2]", "Db", "TxE"];
  function journal(y, missing, tids) {
    var o = L.text(24, y - 14, "Journal · transaction 하나", "fg-t fg-t-b");
    names.forEach(function (n, i) {
      var a = [missing && i === 3 ? "??" : n];
      if (tids && (i === 0 || i === 4)) a.push("id=1");
      o += box(24 + i * 84, y, 76, tids ? 76 : 52, a, missing && i === 3 ? "fg-exc" : i === 0 || i === 4 ? "fg-hw" : "fg-os");
    });
    return o;
  }
  function homes(y, old) {
    var o = L.text(24, y - 14, "Home locations · 최종 위치", "fg-t fg-t-b");
    (old ? ["I[v1]", "B[v1]", "옛 내용"] : ["I[v2]", "B[v2]", "Db"]).forEach(function (n, i) { o += box(24 + i * 144, y, 124, 54, [n], "fg-disk"); });
    return o;
  }
  function down(y1, y2) { return L.poly([[230, y1], [230, y2]], "fg-line", "ink"); }
  function overview(old) {
    var o = title(old ? "갱신 내용은 journal 에 먼저" : "기록한 새 내용을 최종 위치로");
    o += journal(92, false, false);
    o += down(158, 233);
    o += homes(278, old);
    o += L.lines(24, 388, old ? ["원래 위치는 아직 옛 상태다.", "갱신할 내용은 가운데 세 블록이다.", "TxB · TxE 는 기록의 경계를 표시한다."] : ["checkpoint: 가운데 세 블록을 반영", "TxB · TxE 는 최종 위치에 복사하지 않는다.", "전제: journal 기록이 안전하게 끝났다."], "fg-t", "start", 30);
    return L.svg(W, H, o, "journal 과 home location 의 블록");
  }
  // 첫 화면은 제어 블록 둘·payload 묶음·home 묶음의 네 요소로 단순화한다.
  function core() {
    var o = title("journal 기록과 원래 위치");
    o += L.text(24, 74, "Journal · transaction 하나", "fg-t fg-t-b");
    o += box(24, 90, 76, 76, ["TxB"], "fg-hw");
    o += box(112, 90, 236, 76, ["I[v2] · B[v2] · Db", "새 블록 내용"], "fg-os");
    o += box(360, 90, 76, 76, ["TxE"], "fg-hw");
    o += down(180, 248);
    o += box(56, 270, 348, 82, ["Home locations", "I[v2] · B[v2] · Db"], "fg-disk");
    o += L.lines(24, 410, ["checkpoint 는 새 블록 내용을 반영한다.", "TxB · TxE 는 journal 에만 쓴다.", "전제: journal 기록이 안전하게 끝났다."], "fg-t", "start", 29);
    return L.svg(W, H, o, "네 요소로 보는 data journaling");
  }
  function structure() {
    var o = title("시작과 끝은 같은 TID");
    o += journal(92, false, true);
    o += box(24, 210, 412, 78, ["가운데: I[v2] · B[v2] · Db", "블록의 정확한 내용을 저장"], "fg-os");
    o += box(24, 320, 412, 78, ["physical logging", "명령만 저장하는 방식과 구별"], "fg-reg");
    o += L.text(24, 462, "보충: TxB 는 최종 위치 정보도 담는다.", "fg-t");
    return L.svg(W, H, o, "TxB, payload, TxE 의 역할");
  }
  function initial() {
    var o = title("p.25 의 초기 두 단계");
    o += box(40, 72, 380, 100, ["1. Journal write", "TxB · payload · TxE", "모두 기록될 때까지 기다린다"], "fg-os");
    o += down(184, 224);
    o += box(40, 238, 380, 78, ["2. Checkpoint", "payload 를 최종 위치에 쓴다"], "fg-disk");
    o += L.lines(24, 390, ["점검할 부분: 첫 단계 도중의 crash", "TxE 가 다른 블록을 앞지를 수 있다.", "해법은 TxE 를 별도 단계로 분리한다."], "fg-t", "start", 30);
    return L.svg(W, H, o, "초기 절차에서 아직 해결하지 못한 문제");
  }
  function serial() {
    var o = title("하나씩 기록하고 기다리기 (p.26)");
    names.forEach(function (n, i) {
      var y = 62 + i * 77;
      o += box(28, y, 130, 49, [n], i === 0 || i === 4 ? "fg-hw" : "fg-os");
      o += L.poly([[170, y + 25], [220, y + 25]], "fg-line", "ink");
      o += L.text(238, y + 29, "영속 완료 대기", "fg-t");
      if (i < 4) o += L.poly([[94, y + 53], [94, y + 72]], "fg-line", "ink");
    });
    o += L.text(24, 492, "transaction 하나 · 블록 다섯 개", "fg-t fg-t-b");
    return L.svg(W, H, o, "다섯 블록을 하나씩 쓰는 순서");
  }
  function unsafe() {
    var o = title("한꺼번에 요청한 뒤 crash (p.27)");
    o += journal(90, true, true);
    o += L.lines(24, 222, ["영속: TxB · I[v2] · B[v2] · TxE", "미완료: Db", "요청 순서와 영속 완료 순서는 다르다."], "fg-t", "start", 29);
    o += box(24, 336, 412, 100, ["시작과 끝은 있지만 내용은 불완전", "이 기록을 적용하면 garbage 를 복사한다", "TxE 가 앞서지 못하게 해야 한다"], "fg-hw");
    return L.svg(W, H, o, "TxE 가 남고 Db 가 빠진 잘못된 기록");
  }
  F["jwr-main"] = { title: "data journaling 의 블록과 순서", legend: legend, steps: true, scenes: [
    { id: "1", label: "①", short: "먼저 복사", caption: "inode · bitmap · data 의 새 내용을 journal 에 먼저 기록한다.", svg: overview(true) },
    { id: "2", label: "②", short: "기록 구성", caption: "TxB 와 TxE 는 같은 TID 를 담고 가운데 세 블록은 실제 갱신 내용이다. 보충(OSTEP 42.3 / 한국어판 45.3): TxB 의 최종 위치 정보.", svg: structure() },
    { id: "3", label: "③", short: "최종 반영", caption: "checkpoint 는 새 블록 내용을 원래 위치에 반영한다.", svg: overview(false) },
    { id: "4", label: "④", short: "초기 절차", caption: "초기 절차는 journal 쓰기 도중 TxE 가 앞서는 문제를 아직 해결하지 못했다.", svg: initial() },
    { id: "5", label: "⑤", short: "하나씩 대기", caption: "다섯 블록을 하나씩 쓰며 매번 영속 완료를 기다리면 순서는 지키지만 느리다.", svg: serial() },
    { id: "6", label: "⑥", short: "앞선 TxE", caption: "함께 요청하면 TxE 는 남고 Db 는 빠져 완료된 transaction 처럼 보일 수 있다.", svg: unsafe() }
  ] };
  F["jwr-core"] = { title: "journal 다섯 칸 → 최종 위치 세 곳", legend: legend, scenes: [{ id: "0", caption: "세 갱신 블록은 journal 과 원래 위치에 쓰지만 TxB · TxE 는 journal 에만 쓴다.", svg: core() }] };
  var tasks = [
    { ask: "journal 에 쓰는 블록 수는?", given: ["갱신: inode · bitmap · data", "시작 표시: 한 블록", "끝 표시: 한 블록"], answer: 5, explain: ["갱신 블록 N = 3", "J = 1 + 3 + 1 = 5회"], meta: { payload: 3, begin: 1, end: 1, count: "journal" } },
    { ask: "checkpoint 의 블록 쓰기 수는?", given: ["갱신: inode · bitmap · data", "안전한 journal 기록은 끝났다.", "이제 최종 위치를 갱신한다."], answer: 3, explain: ["최종 위치에는 갱신 내용만 반영한다.", "C = 3회", "TxB · TxE 는 복사하지 않는다."], meta: { payload: 3, count: "checkpoint" } },
    { ask: "총 블록 쓰기 수는?", given: ["갱신 블록: 세 개", "journal 과 checkpoint 를 합친다.", "읽기 · barrier · 공간 해제는 제외"], answer: 8, explain: ["J = 5회", "C = 3회", "W = 5 + 3 = 8회"], meta: { payload: 3, begin: 1, end: 1, count: "total" } },
    { ask: "이 완료 집합은 안전한가?", given: ["다섯 블록을 함께 요청했다.", "TxB · inode · bitmap · TxE 는 영속.", "Db 쓰기는 아직 완료되지 않았다."], answer: "안전하지 않음", choices: ["안전함", "안전하지 않음"], explain: ["TxE 가 갱신 내용보다 앞섰다.", "완료처럼 보이지만 내용이 빠져 있다."], meta: { durable: ["TxB", "I", "B", "TxE"], required: ["TxB", "I", "B", "Db"] } },
    { ask: "이 기록 방식의 full term 은?", given: ["journal 의 가운데 칸에", "최종 위치에 쓸 새 블록 내용 자체를", "그대로 저장한다."], answer: "physical logging", choices: ["physical logging", "logical logging"], explain: ["physical logging", "명령 대신 블록의 정확한 내용을 쓴다."], meta: { stores: "block images" } }
  ];
  var scenes = [];
  tasks.forEach(function (t, i) {
    [false, true].forEach(function (after) {
      var o = title("블록과 완료 순서 · " + (i + 1));
      o += box(24, 66, 412, 126, t.given, "fg-reg");
      o += L.text(24, 244, t.ask, "fg-t fg-t-b");
      o += box(24, 280, 412, 62, [after ? String(t.answer) : "판정 = ?"], after ? "fg-hlfill" : "fg-free");
      if (after) o += L.lines(24, 398, t.explain, "fg-t", "start", 28);
      scenes.push({ id: (after ? "a" : "q") + (i + 1), caption: after ? t.explain.join(" ") : "세는 위치와 완료 상태를 읽고 질문에 답한다.", svg: L.svg(W, H, o, t.ask) });
    });
  });
  F["jwr-x"] = { title: "블록 쓰기와 기록 형식 판정", legend: legend, scenes: scenes };
  P["jwr-x"] = { fig: "jwr-x", placeholder: "정수", formatHint: "횟수는 정수로 적고, 판정은 보기에서 고른다.", steps: tasks.map(function (t, i) { return { id: String(i + 1), text: t.ask, answer: t.answer, choices: t.choices, meta: t.meta, ok: t.explain.join(" "), no: t.explain.join(" ") }; }), summary: "블록 쓰기 수는 journal 과 checkpoint 를 따로 센다. TxE 는 앞선 journal 내용의 영속 완료 뒤에 써야 한다." };
})(typeof window !== "undefined" ? window : globalThis);
