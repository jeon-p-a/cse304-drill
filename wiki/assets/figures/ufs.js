/* 21-1: p.2~4, OSTEP 41.1. q 장면은 결과 배치를 선행해서 그리지 않는다. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  var legend = [["os", "inode · 관리 구조"], ["disk", "기존 data"], ["va", "file E"], ["free", "빈 block"], ["exc", "위치 이동"], ["hl", "계산 결과"]];
  function text(x, y, s, cls, anchor) { return L.text(x, y, s, cls || "fg-t", anchor); }
  function title(s) { return text(20, 30, s, "fg-t fg-t-b"); }
  function lines(y, a) { return L.lines(24, y, a, "fg-t", "start", 26); }
  function row(y, data) {
    var o = "";
    data.forEach(function (s, i) {
      var x = 30 + i * 50, cls = !s ? "fg-free" : s[0] === "E" ? "fg-va" : "fg-disk";
      o += L.rect(x, y, 48, 40, cls, 3);
      if (s) o += text(x + 24, y + 25, s, "fg-t fg-t-mono", "middle");
      o += text(x + 24, y + 63, String(i), "fg-t fg-t-dim", "middle");
    });
    return o;
  }
  var before = ["A1", "A2", "B1", "B2", "C1", "C2", "D1", "D2"];
  var holes = ["A1", "A2", "", "", "C1", "C2", "", ""];
  var after = ["A1", "A2", "E1", "E2", "C1", "C2", "E3", "E4"];
  function core() {
    var o = title("inode 와 data 사이의 거리");
    o += L.rect(28, 74, 180, 56, "fg-os", 4) + text(118, 108, "E 의 inode", null, "middle");
    o += L.rect(28, 206, 180, 64, "fg-va", 4) + text(118, 244, "E1 · E2", null, "middle");
    o += L.rect(252, 206, 180, 64, "fg-va", 4) + text(342, 244, "E3 · E4", null, "middle");
    o += L.poly([[118, 132], [118, 202]], "fg-line fg-line-exc", "exc");
    o += L.poly([[210, 238], [248, 238]], "fg-line fg-line-exc", "exc");
    o += text(138, 174, "먼 data 로 이동", "fg-t fg-t-exc");
    o += lines(328, ["논리적 순서: E1 → E2 → E3 → E4", "E2 와 E3 사이에는 다른 file 이 있다.", "순차 읽기에도 위치를 건너뛴다.", "같은 I/O 수라도 시간이 다를 수 있다."]);
    return o;
  }
  function old() {
    var o = title("old Unix FS 의 단순한 영역 배치");
    var names = ["superblock", "inode bitmap", "data bitmap", "inodes", "data (4 KiB)"];
    names.forEach(function (s, i) {
      var y = 70 + i * 64;
      o += L.rect(80, y, 300, 48, i < 4 ? "fg-os" : "fg-disk", 4);
      o += text(230, y + 29, s, null, "middle");
    });
    return o + lines(420, ["file · directory 를 구현하기는 쉽다.", "영역 사이의 접근 비용은 고려하지 않았다."]);
  }
  function fragment(stage) {
    var o = title(stage === 0 ? "삭제 전 → B 와 D 삭제" : "빈 block 에 E 를 할당");
    o += text(30, 78, stage === 0 ? "삭제 전" : "할당 전");
    o += row(100, stage === 0 ? before : holes);
    o += text(30, 230, stage === 0 ? "삭제 후" : "할당 후");
    o += row(252, stage === 0 ? holes : after);
    return o + lines(380, stage === 0 ? ["빈 block: 2 · 3 · 6 · 7", "총량은 충분해도 한 덩어리가 아니다."] : ["E 의 물리 순서: 2 → 3 → 6 → 7", "E2 → E3 에서 C 의 영역을 건너뛴다."]);
  }
  function cost(block, solved) {
    var o = title("요청 크기를 바꾸면 총시간은?");
    o += L.rect(24, 64, 412, 138, "fg-reg", 4);
    o += L.lines(40, 94, ["file: 8 KiB / cache: 비어 있음", "요청당 positioning: 1 ms", "전송률: 1 KiB/ms", "요청 크기: " + block + " KiB"], "fg-t", "start", 28);
    o += lines(244, ["매 요청마다 위치를 새로 잡는다.", "요청 병합 · read-ahead 는 없다.", "block 하나 읽기 = I/O 한 번"]);
    if (solved) {
      var n = 8 / block;
      o += L.rect(24, 344, 412, 130, "fg-hlfill", 4);
      o += L.lines(40, 374, ["요청 수 = 8 / " + block + " = " + n,
        "전송 시간 = 8 / 1 = 8 ms", "총시간 = " + n + " + 8 = " + (n + 8) + " ms"], "fg-t", "start", 32);
    } else o += text(24, 390, "총시간 = positioning 합계 + 전송 시간");
    return o;
  }
  function bandwidth() {
    var o = title("작은 block 은 고정 비용을 자주 낸다");
    o += lines(78, ["8 KiB file / cache 는 비어 있음", "P = 1 ms/요청 / R = 1 KiB/ms", "매 요청마다 P 를 새로 지불한다."]);
    [["512 B = 0.5 KiB", "16회 요청", "16 + 8 = 24 ms"],
      ["4 KiB", "2회 요청", "2 + 8 = 10 ms"]].forEach(function (a, i) {
      var y = 186 + i * 142;
      o += L.rect(24, y, 412, 112, i ? "fg-va" : "fg-disk", 4);
      o += L.lines(42, y + 28, a, "fg-t", "start", 30);
    });
    return o + text(24, 498, "전송량은 같고 positioning 횟수가 다르다.");
  }
  F["ufs-core"] = { title: "논리적 이웃과 물리적 이웃", legend: legend, scenes: [
    { id: "0", caption: "E 의 data 가 두 구간으로 흩어져 있어 순차 접근에도 위치를 건너뛴다.", svg: L.svg(W, H, core(), "inode 와 흩어진 data") }
  ] };
  var main = [
    ["배치", "단순한 영역 배치만으로는 HDD 의 위치 잡기 비용을 줄이지 못한다.", old()],
    ["위치 잡기", "inode 를 읽고 먼 data 로 이동하면 긴 seek 가 생길 수 있다.", core()],
    ["삭제", "B 와 D 를 삭제하면 두 곳에 빈 공간이 생긴다.", fragment(0)],
    ["분산", "E 의 네 block 을 할당하면 C 를 사이에 둔 두 구간이 된다.", fragment(1)],
    ["작은 block", "요청마다 positioning 을 지불하는 모형에서는 작은 block 의 총시간이 더 길다.", bandwidth()]
  ];
  F["ufs-main"] = { title: "old FS 가 느려지는 과정", legend: legend, steps: true,
    scenes: main.map(function (a, i) { return { id: String(i + 1), label: ["①", "②", "③", "④", "⑤"][i], short: a[0], caption: a[1], svg: L.svg(W, H, a[2], a[0]) }; }) };
  var questions = [
    { text: "B 와 D 를 삭제한 뒤 빈 data block 은 총 몇 개인가?", answer: 4, state: before, prompt: "B · D 삭제 후 빈 block 수 = ?", result: "삭제 후 빈 block 은 4개다.", after: holes },
    { text: "빈 번호부터 E1~E4 를 할당한다. E3 의 물리 block 번호는?", answer: 6, state: holes, prompt: "E3 의 물리 block 번호 = ?", result: "E3 는 물리 block 6 에 놓인다.", after: after },
    { text: "E 의 네 block 이 이루는 연속 구간은 몇 개인가?", answer: 2, state: after, prompt: "E 의 연속 구간 수 = ?", result: "2·3 과 6·7 의 두 구간이다.", after: after },
    { text: "E1 부터 E4 까지 읽을 때 비연속 전환은 몇 번인가? 첫 위치 잡기는 제외한다.", answer: 1, state: after, prompt: "첫 위치 잡기를 뺀 비연속 전환 수 = ?", result: "구간 수에서 하나를 빼면 1회다.", after: after },
    { text: "8 KiB file 을 512 B 요청으로 읽는 총시간은 몇 ms 인가?", answer: 24, block: 0.5, result: "요청마다 위치를 잡으면 총 24 ms 다." },
    { text: "같은 file 을 4 KiB 요청으로 읽는 총시간은 몇 ms 인가?", answer: 10, block: 4, result: "요청마다 위치를 잡으면 총 10 ms 다." }
  ];
  var xs = [];
  questions.forEach(function (q, i) {
    [false, true].forEach(function (solved) {
      var body;
      if (q.block) body = cost(q.block, solved);
      else {
        body = title("삭제 · 할당 · 순차 접근 추적") + text(30, 82, solved ? "결과 상태" : "현재 상태");
        body += row(110, solved ? q.after : q.state);
        body += lines(242, i === 0 ? ["다음 연산: file B 와 D 삭제", "data block 번호는 아래에 표시했다."] : i === 1 ?
          ["다음 연산: 네 block 의 E 생성", "빈 번호가 작은 순서로 할당한다."] : ["file E 를 논리적 순서로 읽는다.", "서로 이웃한 물리 번호는 한 구간이다."]);
        body += lines(350, solved ? [q.result] : [q.prompt]);
      }
      xs.push({ id: (solved ? "a" : "q") + (i + 1), caption: solved ? q.result : "현재 상태와 주어진 규칙으로 다음 값을 예측한다.", svg: L.svg(W, H, body, "배치 및 시간 예측") });
    });
  });
  F["ufs-x"] = { title: "흩어진 block 과 요청 비용", legend: legend, scenes: xs };
  P["ufs-x"] = { fig: "ufs-x", placeholder: "정수", formatHint: "개수 · 번호는 정수로, 시간은 ms 의 수치만 적는다.",
    steps: questions.map(function (q, i) { return { id: String(i + 1), text: q.text, answer: q.answer, ok: q.result, no: q.result }; }),
    meta: { initial: before, deleted: ["B", "D"], allocated: after, positions: [2, 3, 6, 7], fileKiB: 8, positioningMs: 1, rateKiBPerMs: 1, blockKiB: [0.5, 4] },
    summary: "file 의 논리적 순서와 물리 배치를 구별하고, 요청마다 내는 positioning 비용을 전송 시간에 더한다." };
})(typeof window !== "undefined" ? window : globalThis);
