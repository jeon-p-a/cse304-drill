/* 21-3 p.9~12: directory 선택의 동률 규칙은 원고에 밝힌 연습용 규칙이다. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  var legend = [["os", "inode"], ["disk", "data block"], ["hl", "이번 할당"], ["free", "- 는 빈 자리"]];
  function t(x, y, s, cls, a) { return L.text(x, y, s, cls || "fg-t", a); }
  function title(s) { return t(20, 30, s, "fg-t fg-t-b"); }
  function lines(y, a) { return L.lines(24, y, a, "fg-t", "start", 28); }
  function empty() { return [{ ino: "/", data: "/", dirs: 1 }, { ino: "", data: "", dirs: 0 }, { ino: "", data: "", dirs: 0 }]; }
  function clone(a) { return a.map(function (r) { return { ino: r.ino, data: r.data, dirs: r.dirs }; }); }
  function add(a, group, name, directory) {
    var n = clone(a), r = n[group];
    r.ino += name; r.data += directory ? name : name + name; if (directory) r.dirs++;
    return n;
  }
  function pad(s) { return (s + "----------").slice(0, 10); }
  function table(a, highlight, compact) {
    var o = t(159, 78, "inodes", "fg-t fg-t-b", "middle") + t(344, 78, "data", "fg-t fg-t-b", "middle");
    a.forEach(function (r, i) {
      var y = 100 + i * (compact ? 48 : 100), h = compact ? 36 : 44;
      o += t(24, y + 27, "G" + i, "fg-t fg-t-b");
      o += L.rect(84, y, 150, h, highlight === i ? "fg-hlfill" : "fg-os", 3);
      o += L.rect(252, y, 184, h, highlight === i ? "fg-hlfill" : "fg-disk", 3);
      o += t(159, y + 26, pad(r.ino), "fg-t fg-t-mono", "middle");
      o += t(344, y + 26, pad(r.data), "fg-t fg-t-mono", "middle");
      if (!compact) o += t(84, y + 70, "dirs=" + r.dirs + " / free inodes=" + (10 - r.ino.length));
    });
    return o;
  }
  function core() {
    var o = title("/a/c 생성: 같은 group 에 모은다");
    o += L.rect(30, 74, 400, 328, "fg-free", 5);
    o += t(50, 106, "G1 · /a 의 group", "fg-t fg-t-b");
    o += L.rect(60, 138, 340, 58, "fg-disk", 4) + t(230, 174, "부모 directory /a", null, "middle");
    o += L.poly([[230, 200], [230, 236]], "fg-line", "ink");
    o += L.rect(60, 242, 340, 54, "fg-os", 4) + t(230, 275, "/a/c 의 inode", null, "middle");
    o += L.poly([[230, 300], [230, 326]], "fg-line", "ink");
    o += L.rect(60, 332, 340, 50, "fg-disk", 4) + t(230, 362, "/a/c 의 data block 두 개", null, "middle");
    return o + lines(446, ["같은 directory 의 file 을 가까이 둔다.", "file 의 inode 와 data 도 가까이 둔다."]);
  }
  var states = [empty()];
  var ops = [[1, "a", true], [2, "b", true], [1, "c", false], [1, "d", false], [1, "e", false], [2, "f", false]];
  ops.forEach(function (op) { states.push(add(states[states.length - 1], op[0], op[1], op[2])); });
  var contrast = ["/", "a", "b", "c", "d", "e", "f"].map(function (s, i) { return { ino: s, data: i < 3 ? s : s + s, dirs: i < 3 ? 1 : 0 }; });
  F["cgp-core"] = { title: "관련 항목의 두 관계", legend: legend, scenes: [{ id: "0", caption: "보통 file 은 부모 directory 와 같은 group 에 inode 와 data 를 둔다.", svg: L.svg(W, H, core(), "같은 group 에 배치한 부모와 file") }] };
  var main = [
    ["directory", "directory 는 수가 적고 빈 inode 가 많은 group 으로 분산한다.", title("/ 는 G0 / a 는 G1 / b 는 G2") + table(states[2], null, false) + lines(420, ["D 최소 → free inode 최대 → G 번호 최소", "directory inode 와 data 를 함께 놓는다."])],
    ["file", "c 는 부모 a 가 있는 G1 에 inode 하나와 data 두 block 을 쓴다.", title("/a/c 를 부모의 G1 에 둔다") + table(states[3], 1, false) + lines(420, ["c 는 inode 하나, cc 는 data 두 block", "다른 group 의 자원은 그대로다."])],
    ["완성", "c · d · e 는 G1 에 모이고 f 는 b 가 있는 G2 에 놓인다.", title("FFS 배치: 관련 file 을 모은다") + table(states[6], null, false) + lines(420, ["G1: free inode 6 / free data 3", "G2: free inode 8 / free data 7"])],
    ["대조", "inode 를 골고루 흩으면 c · d · e 가 서로 다른 group 에 놓인다.", title("대조 배치: inode 만 고르게 분산") + table(contrast, null, true) + lines(468, ["c · d · e 는 G3 · G4 · G5 로 흩어진다."])]
  ];
  F["cgp-main"] = { title: "group 선택에서 최종 배치까지", legend: legend, steps: true,
    scenes: main.map(function (a, i) { return { id: String(i + 1), label: ["①", "②", "③", "④"][i], short: a[0], caption: a[1], svg: L.svg(W, H, a[2], a[0]) }; }) };
  var asks = [
    ["mkdir /a → group = ?", "새 directory /a 의 group 은?", "G1", "D 가 적은 후보 중 번호가 작은 G1 이다."],
    ["mkdir /b → group = ?", "이제 새 directory /b 의 group 은?", "G2", "G0 · G1 에는 directory 가 있으므로 G2 다."],
    ["create /a/c → group = ?", "일반 file /a/c 의 inode 와 data 를 어느 group 에 놓는가?", "G1", "부모 a 가 있는 G1 에 c 와 cc 를 둔다."],
    ["create /a/d → group = ?", "다음 일반 file /a/d 의 group 은?", "G1", "같은 부모 a 의 G1 에 d 와 dd 를 둔다."],
    ["create /a/e → free data = ?", "일반 file /a/e 를 만든 뒤 G1 의 빈 data block 수는?", 3, "G1 에 data 7개가 있어 10 − 7 = 3개가 빈다."],
    ["create /b/f → group = ?", "마지막 일반 file /b/f 의 group 은?", "G2", "부모 b 가 있는 G2 에 f 와 ff 를 둔다."]
  ];
  var xs = [];
  asks.forEach(function (a, i) {
    [false, true].forEach(function (solved) {
      var state = states[solved ? i + 1 : i], group = solved ? ops[i][0] : null;
      var body = title(a[0]) + table(state, group, false);
      if (solved) body += lines(420, i === 4 ? ["data = a + cc + dd + ee", "남은 data = 10 − 7 = 3 blocks"] : [a[3]]);
      else body += lines(420, i < 2 ? ["directory: D 최소 → free inode 최대", "동률이면 G 번호가 작은 곳을 고른다."] : ["일반 file: 부모 directory 의 group", "inode 하나와 data 두 block 을 할당한다."]);
      xs.push({ id: (solved ? "a" : "q") + (i + 1), caption: solved ? a[3] : "현재 상태에서 다음 생성의 배치 또는 남을 자원을 예측한다.", svg: L.svg(W, H, body, "FFS 배치 예측") });
    });
  });
  F["cgp-x"] = { title: "directory 와 file 을 차례로 배치", legend: legend, scenes: xs };
  P["cgp-x"] = { fig: "cgp-x", placeholder: "답", formatHint: "group 은 G 와 번호를 붙이고, 빈 block 수는 정수로 적는다.",
    steps: asks.map(function (a, i) { return { id: String(i + 1), text: a[1], answer: a[2], ok: a[3], no: a[3] }; }),
    meta: { inodeCapacity: 10, dataCapacity: 10, order: ["/a", "/b", "/a/c", "/a/d", "/a/e", "/b/f"], final: states[6], contrast: contrast },
    summary: "directory 는 분산하고, 같은 directory 의 일반 file 과 각 file 의 inode · data 는 함께 둔다." };
})(typeof window !== "undefined" ? window : globalThis);
