/* 21-3 p.9~12: directory 선택의 동률 규칙은 원고에 밝힌 연습용 규칙이다. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 680;
  var legend = [["os", "inode"], ["disk", "data block"], ["hl", "추가한 칸의 밑줄 · 비교할 group"], ["free", "- 는 빈 자리"]];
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
  // A single text string keeps the ten-slot notation readable by assistive tools.
  // Explicit textLength fixes each character centre at 9 px for the yellow underline.
  function slotText(x, y, value, previous) {
    var o = "", cw = 9;
    for (var j = 0; j < 10; j++) {
      if (previous !== undefined && value[j] !== previous[j])
        o += L.rect(x + j * cw, y + 6, cw, 4, "fg-hlfill", 0);
    }
    o += '<text x="' + x + '" y="' + y + '" class="fg-t fg-t-mono" textLength="90" lengthAdjust="spacingAndGlyphs">' + L.esc(value) + '</text>';
    return o;
  }
  function table(a, highlight, compact, prior) {
    var o = t(159, 72, "inodes / inode 칸", "fg-t fg-t-b", "middle") + t(344, 72, "data / block 칸", "fg-t fg-t-b", "middle");
    a.forEach(function (r, i) {
      var y = 94 + i * (compact ? 49 : 108), h = compact ? 36 : 44;
      o += t(24, y + 27, "G" + i, "fg-t fg-t-b");
      o += L.rect(76, y, 162, h, "fg-os", 3) + L.rect(252, y, 184, h, "fg-disk", 3);
      o += slotText(112, y + 27, pad(r.ino), prior ? pad(prior[i].ino) : undefined);
      o += slotText(299, y + 27, pad(r.data), prior ? pad(prior[i].data) : undefined);
      if (compact && i >= 3 && i <= 5) o += L.rect(74, y - 2, 364, h + 4, "fg-hl", 3);
      if (!compact) o += t(76, y + 72, "D=" + r.dirs + " / free inode=" + (10 - r.ino.length) + " / free data=" + (10 - r.data.length), "fg-t fg-t-sm");
    });
    return o;
  }
  function core() {
    var o = title("/a/c 생성: 부모와 같은 G1 에 둔다");
    o += L.rect(30, 58, 400, 354, "fg-free", 5);
    o += t(48, 86, "G1 = 부모 /a 가 있는 group", "fg-t fg-t-b");
    [[112, "① 부모 directory /a", "이름으로 자식 file 을 찾는 출발점", "fg-disk"],
     [218, "② /a/c 의 inode", "c 의 크기 · 권한 · data 위치 기록", "fg-os"],
     [324, "③ /a/c 의 data 2 blocks", "c 의 실제 내용을 담는 두 칸", "fg-disk"]].forEach(function (r, i) {
      o += L.rect(50, r[0], 360, 72, r[3], 4);
      o += L.lines(68, r[0] + 27, [r[1], r[2]], "fg-t", "start", 27);
      if (i < 2) o += L.poly([[230, r[0] + 76], [230, r[0] + 102]], "fg-line", "ink");
    });
    return o;
  }
  var states = [empty()];
  var ops = [[1, "a", true], [2, "b", true], [1, "c", false], [1, "d", false], [1, "e", false], [2, "f", false]];
  ops.forEach(function (op) { states.push(add(states[states.length - 1], op[0], op[1], op[2])); });
  var contrast = ["/", "a", "b", "c", "d", "e", "f"].map(function (s, i) { return { ino: s, data: i < 3 ? s : s + s, dirs: i < 3 ? 1 : 0 }; });

  function explain(change, reading, result) {
    return L.rect(20, 480, 420, 174, "fg-free", 5) +
      L.text(32, 505, "이번 변화  " + change, "fg-t fg-t-b") +
      L.lines(32, 535, reading, "fg-t", "start", 24) +
      L.text(32, 634, "결과  " + result, "fg-t fg-t-b");
  }

  function notation() {
    return L.lines(24, 420, ["한 글자 = 칸 하나 / - = 빈 칸 / D = directory 수", "G = group / free = 빈자리 / / = root directory"], "fg-t", "start", 25);
  }
  function finalCounts() {
    return L.lines(24, 420, ["G1: free inode 6 / free data 3", "G2: free inode 8 / free data 7"], "fg-t", "start", 25);
  }
  F["cgp-core"] = { title: "관련 항목의 두 관계", legend: legend, scenes: [{ id: "0", caption: "부모 directory 와 새 file 의 inode · data 를 같은 G1 안에 놓았다. ① 부모에서 ② inode 를 거쳐 ③ 내용으로 화살표를 따라가며 두 종류의 근접성이 함께 생기는지 확인한다.", svg: L.svg(W, H, core() + explain("같은 group 안에 관련 항목을 놓는다", ["읽는 법  ① 부모의 group 을 먼저 확인한다.", "② inode 는 file 정보 / ③ data 는 실제 내용이다.", "c = /a/c / 이 예의 c 는 inode 1개와 data 2 blocks"], "부모 근처에 file / 자기 inode 근처에 data"), "같은 group 에 배치한 부모와 file") }] };
  var titles = ["/a 를 G1 에 생성", "/b 를 G2 에 생성", "/a/c 를 G1 에 생성", "/a/d 를 G1 에 생성", "/a/e 를 G1 에 생성", "/b/f 를 G2 에 생성"];
  var names = ["a", "b", "c", "d", "e", "f"];
  var caps = [
    "root 만 있던 상태에서 directory a 를 G1 에 만들었다. 노란 a 두 칸을 inode 와 directory data 로 나누어 읽고 directory 수, 빈 inode, 빈 data 가 함께 바뀐 G1 을 확인한다.",
    "a 를 만든 뒤의 상태로 directory 수를 다시 비교해 b 를 G2 에 만들었다. 노란 b 두 칸과 G0 · G1 · G2 의 D 를 보면 갱신한 상태에서 가장 적은 directory 수를 고른 과정을 읽을 수 있다.",
    "일반 file c 를 부모 a 의 G1 에 추가했다. 노란 c 한 칸과 cc 두 칸을 세고 ac-------- 와 acc------- 를 비교하면 inode 와 data 가 사용하는 칸 수가 다름을 확인할 수 있다.",
    "같은 부모의 일반 file d 를 G1 에 더하고 a · c 는 그대로 두었다. 이번 노란 d 와 dd 를 읽은 뒤 문자열 전체에서 기존 사용량까지 세면 빈 inode 7개와 빈 data 5 blocks 를 얻는다.",
    "일반 file e 도 부모 a 의 G1 에 더해 c · d · e 를 한 group 에 모았다. 노란 e 와 ee 를 본 뒤 acde 의 4칸과 accddee 의 7칸을 세면 남은 두 자원의 수를 구별할 수 있다.",
    "마지막 file f 를 부모 b 의 G2 에 넣어 전체 배치를 완성했다. 노란 f 와 ff 를 읽고 G1 · G2 의 빈자리 결과를 비교하면 부모가 다른 file 에는 다른 group 을 선택했음을 확인할 수 있다."
  ];
  var rules = [
    ["D 최소 → free inode 최대 → G 번호 최소", "처음 D: G0 은 1 / G1 · G2 는 0 이다.", "a = /a / directory 는 inode 1개와 data 1 block"],
    ["D 최소인 G2 를 고른다 / 앞 상태를 갱신해 비교", "a 를 만든 뒤 G0 · G1 은 D=1 / G2 는 D=0", "b = /b / directory 는 inode 1개와 data 1 block"],
    ["c = /a/c / 부모 a 의 group 을 따른다.", "ac = a 와 c 의 inode / acc = a 1 block + c 2 blocks", "D 는 directory 만 세므로 일반 file 추가로 늘지 않는다."],
    ["d = /a/d / 기존 a · c 를 남기고 추가한다.", "acd = inode 3개 / accdd = data 5 blocks", "D 는 1 / 같은 부모의 c 와 d 가 G1 에 모인다."],
    ["e = /a/e / 부모 a 의 G1 을 따른다.", "acde = inode 4개 / accddee = data 7 blocks", "G1 의 - 는 inode 열 6칸 / data 열 3칸이다."],
    ["f = /b/f / 부모 b 의 G2 를 따른다.", "bf = inode 2개 / bff = data 3 blocks", "G1 은 그대로 / G2 의 - 는 inode 8칸 · data 7칸"]
  ];
  var results = ["G1: D 1 / 빈 inode 9 / 빈 data 9", "G2: D 1 / 빈 inode 9 / 빈 data 9", "G1: D 1 / 빈 inode 8 / 빈 data 7", "G1: D 1 / 빈 inode 7 / 빈 data 5", "G1: D 1 / 빈 inode 6 / 빈 data 3", "G2: D 1 / 빈 inode 8 / 빈 data 7"];
  var main = titles.map(function (name, i) {
    return { id: String(i + 1), label: "①②③④⑤⑥"[i], short: names[i] + " 생성", caption: caps[i],
      svg: L.svg(W, H, title(name) + table(states[i + 1], ops[i][0], false, states[i]) + (i === 5 ? finalCounts() : notation()) +
        explain(names[i] + " 의 칸만 추가한다", ["읽는 법  " + rules[i][0], rules[i][1], rules[i][2]], results[i]), name) };
  });
  main.push({ id: "7", label: "⑦", short: "대조 배치", caption: "동일한 대상을 inode 하나씩 여러 group 에 흩은 대조 배치로 바꿨다. 노란 G3 · G4 · G5 의 c · d · e 를 찾으면 각 file 의 data 는 가깝지만 같은 부모의 file 들은 떨어지는 차이가 보인다.",
    svg: L.svg(W, H, title("대조: inode 를 고르게 흩은 배치") + table(contrast, null, true) +
      L.text(24, 458, "한 글자 = 칸 하나 / - = 빈 칸 / c · d · e 는 /a 의 file", "fg-t") +
      explain("같은 부모의 file 들도 서로 흩어진다", ["읽는 법  / 는 root / a · b 는 directory / f 는 /b/f", "c · d · e 는 G3 · G4 · G5 의 노란 세 행이다.", "각 file 의 data 는 자기 inode 와 같은 행에 있다."], "관련 file 이 걸친 group: FFS 1개 / 대조 3개")) });
  F["cgp-main"] = { title: "group 선택에서 최종 배치까지", legend: legend, steps: true, scenes: main };
  var asks = [
    ["mkdir /a → group = ?", "새 directory /a 의 group 은?", "G1", "D 가 적은 후보 중 번호가 작은 G1 이다."],
    ["mkdir /b → group = ?", "이제 새 directory /b 의 group 은?", "G2", "G0 · G1 에는 directory 가 있으므로 G2 다."],
    ["create /a/c → group = ?", "일반 file /a/c 의 inode 와 data 를 어느 group 에 놓는가?", "G1", "부모 a 가 있는 G1 에 c 와 cc 를 둔다."],
    ["create /a/d → group = ?", "다음 일반 file /a/d 의 group 은?", "G1", "같은 부모 a 의 G1 에 d 와 dd 를 둔다."],
    ["create /a/e → free data = ?", "일반 file /a/e 를 만든 뒤 G1 의 빈 data block 수는?", 3, "G1 에 data 7개가 있어 10 − 7 = 3개가 빈다."],
    ["create /b/f → group = ?", "마지막 일반 file /b/f 의 group 은?", "G2", "부모 b 가 있는 G2 에 f 와 ff 를 둔다."]
  ];
  var qCaptions = ["root 만 있는 현재 상태에서 새 directory /a 를 놓을 group 을 고른다. D 가 가장 적은 후보끼리 빈 inode 를 비교하고 그것도 같으면 낮은 group 번호를 고르는 연습 규칙을 사용한다.", "a 를 넣은 뒤의 현재 상태에서 다음 directory /b 의 group 을 고른다. 각 행의 갱신한 D 와 빈 inode 를 읽어 후보를 비교하며 부모 group 을 그대로 따르는 file 규칙과 구별한다.", "directory 둘을 만든 뒤 일반 file /a/c 를 놓을 group 을 묻는다. 경로에서 부모 a 를 찾고 그 부모가 있는 행을 확인하되 아직 표에 없는 새 file 의 결과 칸을 먼저 채우지는 않는다.", "c 를 넣은 현재 상태에서 다음 일반 file /a/d 의 group 을 묻는다. 같은 부모 a 의 행을 먼저 찾고 inode 하나와 data 두 blocks 를 그 group 에 더할 수 있다는 조건으로 판단한다.", "d 까지 넣은 현재 상태에서 다음 일반 file /a/e 를 만든 뒤의 빈 data 수를 묻는다. 부모 group 의 data 열에서 기존 사용량을 읽고 이번 file 의 요구량을 추가한 뒤 남을 칸을 센다.", "e 까지 만든 상태에서 마지막 일반 file /b/f 의 group 을 묻는다. 앞의 file 들을 놓던 행을 그대로 쓰지 말고 경로에서 부모 b 를 찾아 그 group 을 확인한다."];
  var aCaptions = ["새 directory a 는 directory 수와 빈 inode 수의 동률을 풀어 G1 에 놓였다. 노란 a 칸의 밑줄을 보고 inode 와 data 를 하나씩 쓴 뒤 갱신한 D 와 빈자리 수를 확인한다.", "새 directory b 는 현재 directory 수가 가장 적은 G2 에 놓였다. 노란 b 의 밑줄과 G1 에 남은 a 를 비교하고 선택한 group 의 inode 와 data 만 함께 늘었음을 확인한다.", "일반 file c 의 inode 와 data 는 부모 a 가 있는 G1 에 놓였다. 노란 c 한 칸과 cc 두 칸의 밑줄을 읽고 기존 a 를 남긴 채 서로 다른 두 자원을 추가했음을 확인한다.", "다음 일반 file d 도 부모 a 가 있는 G1 에 놓여 c 와 가까워졌다. 노란 d 와 dd 밑줄을 보고 기존 a · c 를 포함한 전체 사용량과 일반 file 추가에도 유지된 D 를 읽는다.", "일반 file e 를 만든 뒤 G1 의 빈 data 는 3 blocks 가 되었다. a 와 cc · dd · ee 가 쓰는 칸을 세고 전체 data 용량에서 뺀 결과를 문자열의 빈 칸 수와 비교한다.", "마지막 일반 file f 는 부모 b 의 G2 에 inode 와 data 를 함께 쓴다. 노란 f 와 ff 밑줄을 보고 G1 을 바꾸지 않았으며 부모에 따라 선택하는 group 이 달라짐을 확인한다."];
  var xs = [];
  asks.forEach(function (a, i) {
    [false, true].forEach(function (solved) {
      var state = states[solved ? i + 1 : i], group = solved ? ops[i][0] : null;
      var body = title(a[0]) + table(state, group, false, solved ? states[i] : undefined);
      if (solved) body += lines(420, i === 4 ? ["data = a + cc + dd + ee", "남은 data = 10 − 7 = 3 blocks"] : [a[3]]);
      else body += lines(420, i < 2 ? ["directory: D 최소 → free inode 최대", "동률이면 G 번호가 작은 곳을 고른다."] : ["일반 file: 부모 directory 의 group", "inode 하나와 data 두 block 을 할당한다."]);
      xs.push({ id: (solved ? "a" : "q") + (i + 1), caption: solved ? aCaptions[i] : qCaptions[i], svg: L.svg(W, H, body + L.lines(24, 500, ["읽는 법  한 글자 = 칸 하나 / - = 빈 칸", "inode 열 한 칸 = inode 하나 / data 열 한 칸 = block 하나", "/ = root / a · b = directory / c · d · e 는 /a 의 file", "f = /b/f / D = directory 수 / free = 빈자리", "mkdir = directory 생성 / create = 일반 file 생성", "G = group / inode 열과 data 열은 각각 10칸"], "fg-t", "start", 28), "FFS 배치 예측") });
    });
  });
  F["cgp-x"] = { title: "directory 와 file 을 차례로 배치", legend: legend, scenes: xs };
  P["cgp-x"] = { fig: "cgp-x", placeholder: "답", formatHint: "group 은 G 와 번호를 붙이고, 빈 block 수는 정수로 적는다.",
    steps: asks.map(function (a, i) { return { id: String(i + 1), text: a[1], answer: a[2], ok: a[3], no: a[3] }; }),
    meta: { inodeCapacity: 10, dataCapacity: 10, order: ["/a", "/b", "/a/c", "/a/d", "/a/e", "/b/f"], final: states[6], contrast: contrast },
    summary: "directory 는 분산하고, 같은 directory 의 일반 file 과 각 file 의 inode · data 는 함께 둔다." };
})(typeof window !== "undefined" ? window : globalThis);
