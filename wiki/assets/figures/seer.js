/* 21-4 · p.13~14. path distance 는 file 에서 공통 조상까지 올라가는 깊이로 읽는다.
 * 이 그림의 예제는 두 file 의 깊이가 같다. 실제 disk block 거리나 I/O 수가 아니다. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  var legend = [["os", "directory"], ["va", "file"], ["hl", "공통 조상 · 결과"]];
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
  function scene(kind) {
    var paths = kind === 0 ? ["proc/src/a.c", "proc/src/a.c"] : kind === 1 ? ["proc/src/a.c", "proc/src/b.c"] : ["proc/src/a.c", "proc/obj/b.o"];
    return L.svg(W, H, tree(kind, true) + txt(334, ["앞 open: " + paths[0], "다음 open: " + paths[1], "공통 조상까지 올라가는 수 = " + kind,
      kind === 2 ? "file → directory → proc" : kind === 1 ? "file → src" : "같은 file 이므로 이동하지 않는다"]), "path distance " + kind);
  }
  var obs = L.text(24, 30, "Trace 의 누적 빈도 (p.14)", "fg-t fg-t-b");
  [["d = 0", 7], ["d ≤ 1", 40], ["d ≤ 2", 65]].forEach(function (v, i) {
    var y = 84 + i * 88;
    obs += L.text(24, y, v[0], "fg-t fg-t-mono");
    obs += L.rect(110, y - 20, 260, 30, "fg-free", 3);
    obs += L.rect(110, y - 20, 2.6 * v[1], 30, "fg-va", 3);
    obs += L.text(420, y + 1, v[1] + "%", "fg-t fg-t-b", "end");
  });
  obs += txt(376, ["누적 빈도는 앞 구간을 포함한다.", "같은 directory 에 모으는 정책의 근거다.", "Random 도 root 를 공유하므로", "locality 가 완전히 사라지지는 않는다."]);
  F["seer-core"] = { title: "이름 공간에서 가까운 file", legend: legend, scenes: [{ id: "0", caption: "file 두 개의 공통 조상이 가까우면 path distance 가 작다. disk 상의 거리를 재는 그림은 아니다.", svg: L.svg(W, H, tree(2, false) + txt(348, ["file 두 개 → 공통 조상 proc", "이름 공간의 관계를 측정한다.", "함께 쓰는 file 을 가까이 둘 근거는?"])) }] };
  F["seer-main"] = { title: "SEER: 배치 정책을 뒷받침하는 측정", legend: legend, steps: true, scenes: [
    { id: "1", label: "①", short: "같은 file", caption: "같은 file 을 바로 다시 열면 distance 는 0 이다.", svg: scene(0) },
    { id: "2", label: "②", short: "같은 directory", caption: "같은 directory 의 다른 file 을 열면 distance 는 1 이다.", svg: scene(1) },
    { id: "3", label: "③", short: "형제 directory", caption: "src 와 obj 의 file 은 공통 조상 proc 까지 각각 두 단계 올라가므로 distance 는 2 이다.", svg: scene(2) },
    { id: "4", label: "④", short: "누적 빈도", caption: "7%, 약 40%, 약 65%는 각각 distance 0 이하, 1 이하, 2 이하의 누적 빈도다.", svg: L.svg(W, H, obs) }
  ] };
  var access = ["proc/src/a.c", "proc/src/a.c", "proc/src/b.c", "proc/obj/b.o", "proc/obj/c.o"];
  var answers = [0, 1, 2, 75];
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
    x.scenes.push({ id: "q" + (i + 1), caption: "경로와 순서만 주어졌다. 공통 조상까지의 거리 또는 누적 비율을 예측한다.", svg: L.svg(W, H, base + txt(466, ["결과 = ?"])) });
    x.scenes.push({ id: "a" + (i + 1), caption: i < 3 ? "공통 조상까지 올라가면 distance 는 " + v + " 이다." : "네 전이의 거리는 0, 1, 2, 1 이다. 그중 셋이 거리 1 이하다.", svg: L.svg(W, H, base + txt(434, i < 3 ? ["distance = " + v] : ["3 ÷ 4 = 0.75", "0.75 × 100 = 75%"])) });
  });
  F["seer-x"] = x;
  P["seer-x"] = { fig: "seer-x", placeholder: "숫자", formatHint: "거리는 정수, 비율은 % 기호 없이 적는다.",
    meta: { accesses: access }, steps: answers.map(function (v, i) { return { id: String(i + 1), answer: v,
      text: i < 3 ? access[i] + " 다음 " + access[i + 1] + " 을 연다. path distance 는?" : "그림의 다섯 open 에서 distance ≤ 1 인 전이의 비율(%)은?",
      ok: i < 3 ? "맞다. 공통 조상까지 올라가는 깊이를 센다." : "맞다. 거리 0, 1, 2, 1 중 세 전이이므로 75%다.",
      no: i < 3 ? "같은 file 은 0, 같은 directory 는 1, 형제 directory 는 2 다. 왕복 edge 수를 세지 않는다." : "open 다섯 번의 이웃 쌍은 네 개다. 거리 2 인 전이 하나를 제외한다." }; }),
    summary: "path distance 는 namespace 관계다. 누적 빈도는 정해진 거리 이하인 전이의 비율이다." };
})(typeof window !== "undefined" ? window : globalThis);
