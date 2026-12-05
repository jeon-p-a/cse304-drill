/* 21-4 · p.13~14. path distance 는 file 에서 공통 조상까지 올라가는 깊이로 읽는다.
 * 이 그림의 예제는 두 file 의 깊이가 같다. 실제 disk block 거리나 I/O 수가 아니다. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 680;
  var legend = [["os", "directory"], ["va", "file"], ["hl", "이번에 찾은 공통 조상 · 계산"], ["free", "누적 막대의 100% 범위"], ["reg", "예측할 open 목록"]];
  function txt(y, a) { return L.lines(24, y, a, "fg-t", "start", 25); }
  function box(x, y, w, s, cls) {
    return L.rect(x, y, w, 38, cls, 4) + L.text(x + w / 2, y + 25, s, "fg-t fg-t-mono", "middle");
  }
  function tree(kind, result, leftName, noTitle) {
    var o = noTitle ? "" : L.text(24, 30, "directory tree 에서의 거리", "fg-t fg-t-b");
    o += L.poly([[230, 96], [230, 118], [120, 118], [120, 146]], "fg-line");
    o += L.poly([[230, 118], [340, 118], [340, 146]], "fg-line");
    o += L.poly([[120, 184], [120, 244]], "fg-line");
    o += L.poly([[340, 184], [340, 244]], "fg-line");
    o += box(170, 58, 120, "proc", kind === 2 && result ? "fg-hlfill" : "fg-os");
    o += box(60, 146, 120, "src", kind === 1 && result ? "fg-hlfill" : "fg-os");
    o += box(280, 146, 120, "obj", "fg-os");
    if (kind === 1) {
      o += L.poly([[120, 216], [242, 216], [242, 244]], "fg-line");
      o += box(190, 244, 104, "b.c", "fg-va");
    }
    o += box(68, 244, 104, leftName || "a.c", kind === 0 && result ? "fg-hlfill" : "fg-va");
    o += box(310, 244, 104, "b.o", "fg-va");
    return o;
  }

  function explain(change, reading, result) {
    return L.rect(20, 480, 420, 174, "fg-free", 5) +
      L.text(32, 505, "이번 변화  " + change, "fg-t fg-t-b") +
      L.lines(32, 535, reading, "fg-t", "start", 24) +
      L.text(32, 634, "결과  " + result, "fg-t fg-t-b");
  }

  function pathArrows(kind) {
    var o = "";
    if (kind >= 1) {
      o += L.poly([[54, 258], [42, 258], [42, 166], [56, 166]], "fg-line", "ink");
      o += L.text(24, 214, "1", "fg-t fg-t-b");
    }
    if (kind === 2) {
      o += L.poly([[54, 164], [28, 164], [28, 76], [166, 76]], "fg-line", "ink");
      o += L.text(40, 67, "2", "fg-t fg-t-b");
    }
    return o;
  }
  function sceneBody(kind, showCount) {
    var paths = kind === 0 ? ["proc/src/a.c", "proc/src/a.c"] : kind === 1 ? ["proc/src/a.c", "proc/src/b.c"] : ["proc/src/a.c", "proc/obj/b.o"];
    return tree(kind, true) + (showCount ? pathArrows(kind) : "") + txt(330,
      ["앞 open: " + paths[0], "다음 open: " + paths[1],
       kind === 0 ? "같은 file / 부모로 올라갈 필요 없음" : kind === 1 ? "가장 가까운 공통 조상: src" : "가장 가까운 공통 조상: proc",
       showCount ? "한쪽 file 에서 올라간 수 = " + kind : "먼저 두 경로가 처음 만나는 항목을 찾는다."]);
  }
  function observation(active) {
    var o = L.text(24, 30, "SEER trace 의 누적 빈도", "fg-t fg-t-b");
    [["d = 0", 7], ["d ≤ 1", 40], ["d ≤ 2", 65]].forEach(function (v, i) {
      var y = 84 + i * 88;
      o += L.text(24, y, v[0], "fg-t fg-t-mono");
      o += L.rect(110, y - 20, 260, 30, "fg-free", 3);
      o += L.rect(110, y - 20, 2.6 * v[1], 30, "fg-va", 3);
      o += L.text(432, y + 1, "약 " + v[1] + "%", "fg-t fg-t-b", "end");
      if (active === i) o += L.rect(106, y - 24, 268, 38, "fg-hl", 4);
    });
    o += txt(328, ["d = path distance / 막대의 전체 범위 = 100%", "전이 = 앞 open 에서 다음 open 으로 가는 한 쌍",
      "Trace = 실제 접근 순서 / Random = 무작위 비교", "누적값은 더 작은 거리의 전이도 포함한다."]);
    return o;
  }
  function differences() {
    var o = L.text(24, 30, "누적 비율에서 한 거리만 꺼낸다", "fg-t fg-t-b");
    o += L.rect(24, 60, 412, 76, "fg-va", 4) + L.lines(40, 89, ["d = path distance / SEER trace 의 둥근 누적값", "d=0 약 7% / d≤1 약 40% / d≤2 약 65%"], "fg-t", "start", 28);
    [[174, "정확히 d=1", "40% − 7% = 약 33%"], [296, "정확히 d=2", "65% − 40% = 약 25%"]].forEach(function (v) {
      o += L.rect(24, v[0], 412, 94, "fg-hlfill", 4) + L.lines(40, v[0] + 31, [v[1], v[2]], "fg-t", "start", 32);
    });
    o += L.text(24, 440, "앞의 누적값을 빼 이미 센 작은 거리를 제외한다.", "fg-t");
    return o;
  }
  F["seer-core"] = { title: "이름 공간에서 가까운 file", legend: legend, scenes: [{ id: "0", caption: "두 file 의 부모를 따라 가장 가까운 공통 조상 proc 을 찾는 구조를 펼쳤다. ① a.c 에서 ② src 를 거쳐 ③ proc 까지 올라간 두 단계를 읽고 b.o 쪽도 같은 항목에 닿는지 확인한다.",
    svg: L.svg(W, H, tree(2, true) + pathArrows(2) + txt(330, ["① a.c = file / ② src = 부모 directory", "③ proc = 두 경로가 처음 만나는 공통 조상", "비교: proc/src/a.c 와 proc/obj/b.o", "보라색 = directory / 파란색 = file"]) + explain("두 경로가 만나는 proc 을 찾는다", ["읽는 법  file 에서 부모 방향으로 선을 따라 올라간다.", "proc · src · obj 는 이 예의 directory 이름이다.", "한쪽의 2단계를 세며 왕복 연결선 수를 더하지 않는다."], "path distance 2 / disk 위치나 I/O 수가 아님")) }] };
  var main = [
    ["같은 file", "같은 경로 a.c 를 연달아 여는 경우를 먼저 표시했다. 앞 open 과 다음 open 의 문자열을 비교하고 노란 a.c 에서 이미 만났으므로 부모로 올라갈 단계가 0 인지 확인한다.", sceneBody(0, true), "같은 file 을 바로 다시 연다", ["읽는 법  / 는 경로 안에서 이름을 나누는 구분자다.", "proc · src 는 directory / a.c 는 그 안의 file 이다.", "같은 항목이므로 위로 올라가는 화살표가 필요 없다."], "distance 0 / disk I/O 0회라는 뜻은 아님"],
    ["같은 부모", "다음 file 을 src 안의 b.c 로 바꾸고 부모 src 를 강조했다. a.c 에서 1 이 붙은 화살표를 따라 노란 src 까지 올라가면 가장 가까운 공통 조상까지의 distance 1 을 읽을 수 있다.", sceneBody(1, true), "다른 file 이지만 같은 부모에서 만난다", ["읽는 법  src 아래의 a.c 와 b.c 를 비교한다.", "한쪽 file → 부모 src 까지만 올라가 센다.", "a.c → src → b.c 의 양쪽 선을 더하지 않는다."], "distance 1 / 같은 directory 의 다른 file"],
    ["조상 찾기", "다음 file 을 obj 안의 b.o 로 바꾸고 두 경로가 만나는 proc 을 골랐다. 서로 다른 부모 src · obj 에서 한 단계 더 올라가 처음 공유하는 항목을 찾는 데 집중한다.", sceneBody(2, false), "부모가 다르므로 proc 까지 확인한다", ["읽는 법  a.c 의 부모는 src / b.o 의 부모는 obj 다.", "src 와 obj 의 부모는 모두 proc 이다.", "file 확장자 대신 tree 의 부모 관계를 비교한다."], "가장 가까운 공통 조상은 proc"],
    ["거리 2", "앞에서 찾은 proc 까지 올라가는 두 단계에 번호를 붙였다. a.c 에서 src 로 가는 1 과 src 에서 proc 으로 가는 2 를 순서대로 읽고 한쪽 경로의 단계만 세는지 확인한다.", sceneBody(2, true), "정해 둔 공통 조상까지 단계를 센다", ["읽는 법  1 은 a.c → src / 2 는 src → proc 이다.", "두 file 의 깊이가 같고 link 는 없다는 조건이다.", "반대쪽 b.o 경로의 두 단계를 다시 더하지 않는다."], "distance 2 / 형제 directory 의 file"],
    ["1 이하", "경로 비교에서 실제 SEER trace 의 누적 막대로 넘어왔다. 노란 d≤1 막대의 약 40% 안에 d=0 의 약 7% 도 포함되는지 보며 같은 file 과 같은 부모의 다른 file 을 함께 센다.", observation(1), "거리 1 이하인 전이를 모아 센다", ["읽는 법  파란 길이는 조건에 든 전이의 비율이다.", "d=0 은 약 7% / d≤1 은 약 40% 다.", "약 40% 전부가 정확히 거리 1 인 것은 아니다."], "d≤1 약 40% / d=0 의 약 7% 포함"],
    ["2 이하", "누적 범위를 형제 directory 관계인 거리 2 까지 넓혔다. 노란 d≤2 막대의 약 65% 에 앞의 약 40% 가 이미 들어 있으므로 각 막대를 더하지 않고 포함 관계로 읽는다.", observation(2), "형제 directory 관계까지 누적한다", ["읽는 법  d≤2 는 d=0 · d=1 · d=2 를 함께 센다.", "약 65% 에는 앞의 약 40% 가 이미 포함된다.", "Random 도 root 를 공유해 locality 가 완전히 없지 않다."], "d≤2 약 65% / 모두 같은 directory 라는 뜻 아님"],
    ["한 거리만", "누적값에서 앞 누적값을 빼 정확히 한 거리인 비율을 꺼냈다. 첫 노란 상자의 40%−7% 와 둘째 상자의 65%−40% 를 따로 읽고 각각 거리 1 과 거리 2 의 전이만 남기는지 확인한다.", differences(), "누적값의 차이로 겹친 접근을 뺀다", ["읽는 법  넓은 누적 범위에서 앞 범위를 뺀다.", "정확히 d=1 과 정확히 d=2 를 따로 구한다.", "이 값은 SEER 의 측정이며 모든 workload 의 보장 아님"], "정확히 거리 1 약 33% / 거리 2 약 25%"]
  ];
  F["seer-main"] = { title: "SEER: 배치 정책을 뒷받침하는 측정", legend: legend, steps: true,
    scenes: main.map(function (a, i) { return { id: String(i + 1), label: "①②③④⑤⑥⑦"[i], short: a[0], caption: a[1], svg: L.svg(W, H, a[2] + explain(a[3], a[4], a[5])) }; }) };
  var access = ["proc/src/a.c", "proc/src/a.c", "proc/src/b.c", "proc/obj/b.o", "proc/obj/c.o"];
  var answers = [0, 1, 2, 75];
  var qCaptions = ["현재 두 경로는 앞 open 과 바로 다음 open 이 가리키는 file 을 보여 준다. 경로 이름을 차례로 비교해 같은 항목에서 만나는지 부모를 찾아야 하는지 판단하고 한쪽에서 올라가는 단계를 센다.", "앞 open 과 다음 open 의 마지막 이름은 다르며 tree 에 두 file 을 표시했다. 각 file 의 부모 관계를 확인해 처음 만나는 항목에서 멈추고 양쪽 연결선의 합 대신 한쪽에서 올라간 수를 센다.", "두 open 의 file 이 서로 다른 부모 아래에 있는 현재 tree 를 살펴본다. 부모에서 더 올라가 처음 공유하는 항목을 찾고 그 공통 조상까지 한쪽 file 에서 올라간 단계를 예측한다.", "현재 목록은 여러 open 을 시간 순서대로 나열했고 각 전이를 같은 가중치로 센다. 이웃한 두 open 을 한 쌍씩 묶어 거리를 구한 뒤 조건에 드는 쌍을 전체 전이 수로 나눈다."];
  var aCaptions = ["같은 file 을 바로 다시 열었으므로 공통 항목까지 올라갈 필요가 없어 distance 는 0 이다. 두 경로가 같은지 확인하고 결과를 tree 의 단계로 읽으며 disk 접근 횟수로 바꾸지 않는다.", "두 file 은 부모를 공유하므로 처음 만나는 항목까지 올라간 distance 는 1 이다. tree 에서 한쪽 file 의 부모를 찾아 멈추고 반대쪽 file 까지 내려가는 선은 다시 더하지 않는다.", "서로 다른 부모에서 한 단계 더 올라가 공통 조상을 만나므로 distance 는 2 다. 한쪽 file 에서 부모를 거쳐 만나는 항목까지 세고 두 file 사이의 전체 연결선 수와 구별한다.", "전체 전이의 거리는 0 · 1 · 2 · 1 이고 그중 세 쌍이 조건에 들어 비율은 75% 다. 첫 open 에는 앞선 쌍이 없으므로 open 횟수가 아니라 이웃한 전이 수를 분모로 삼은 계산을 읽는다."];
  var x = { title: "연속 open 의 path distance", legend: legend, scenes: [] };
  answers.forEach(function (v, i) {
    var base = L.text(24, 30, i < 3 ? "다음 두 open 사이의 거리?" : "거리 1 이하인 전이의 비율?", "fg-t fg-t-b");
    if (i < 3) {
      base += tree(i, false, i === 2 ? "b.c" : "a.c", true);
      base += txt(342, ["앞: " + access[i], "뒤: " + access[i + 1]]);
    } else {
      base += L.rect(24, 64, 412, 206, "fg-reg", 4);
      base += L.lines(36, 96, access.map(function (s) { return "open " + s; }), "fg-t", "start", 25);
      base += txt(312, ["전이는 이웃한 open 두 개의 쌍이다.", "첫 open 자체에는 전이가 없다.", "각 전이를 같은 가중치로 센다."]);
    }
    x.scenes.push({ id: "q" + (i + 1), caption: qCaptions[i], svg: L.svg(W, H, base + txt(466, ["결과 = ?"]) + txt(554, ["읽는 법  / 로 나눈 이름을 부모 · 자식 관계로 읽는다.", "보라색은 directory / 파란색은 file 이다.", "경로의 깊이는 같고 link 는 없다고 가정한다."])) });
    x.scenes.push({ id: "a" + (i + 1), caption: aCaptions[i], svg: L.svg(W, H, base + txt(434, i < 3 ? ["distance = " + v] : ["3 ÷ 4 = 0.75", "0.75 × 100 = 75%"]) + txt(554, ["읽는 법  path distance 는 한쪽에서 공통 조상까지 센다.", "누적 비율의 분모는 전체 전이 수다."])) });
  });
  F["seer-x"] = x;
  P["seer-x"] = { fig: "seer-x", placeholder: "숫자", formatHint: "거리는 정수, 비율은 % 기호 없이 적는다.",
    meta: { accesses: access }, steps: answers.map(function (v, i) { return { id: String(i + 1), answer: v,
      text: i < 3 ? access[i] + " 다음 " + access[i + 1] + " 을 연다. path distance 는?" : "그림의 다섯 open 에서 distance ≤ 1 인 전이의 비율(%)은?",
      ok: i < 3 ? "맞다. 공통 조상까지 올라가는 깊이를 센다." : "맞다. 거리 0, 1, 2, 1 중 세 전이이므로 75%다.",
      no: i < 3 ? "같은 file 은 0, 같은 directory 는 1, 형제 directory 는 2 다. 왕복 edge 수를 세지 않는다." : "open 다섯 번의 이웃 쌍은 네 개다. 거리 2 인 전이 하나를 제외한다." }; }),
    summary: "path distance 는 namespace 관계다. 누적 빈도는 정해진 거리 이하인 전이의 비율이다." };
})(typeof window !== "undefined" ? window : globalThis);
// 그림 아래의 빈 공간을 잘라 패널 · 본문에서 덜 줄어들게 한다(2026-12-05, Chrome 으로 잰 내용의 아래 끝 + 여백)
(function (g) {
  var T = {"seer-x": 630};
  Object.keys(T).forEach(function (k) { g.FIGS[k].scenes.forEach(function (s) { s.svg = s.svg.replace(/viewBox="0 0 (\d+) \d+"/, 'viewBox="0 0 $1 ' + T[k] + '"'); }); });
})(typeof window !== "undefined" ? window : globalThis);
