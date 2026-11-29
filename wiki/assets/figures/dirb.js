/* 20-4: p.18, 보충 OSTEP 40.4. bitmap은 20-1 p.6~7 복습. reclen은 교재 간략 표의 이름 예약 공간이다. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  var legend = [["disk", "directory data"], ["os", "inode / bitmap"], ["hl", "이번에 살핀 항목"]];
  function title(s) { return L.text(20, 30, s, "fg-t fg-t-b"); }
  function lines(y, a) { return L.lines(24, y, a, "fg-t", "start", 25); }
  function box(y, a, cls) {
    return L.rect(24, y, 412, a.length * 25 + 24, cls || "fg-reg", 5) + L.lines(40, y + 27, a, "fg-t", "start", 25);
  }
  var entries = [[5, 4, 2, "."], [2, 4, 3, ".."], [12, 4, 4, "foo"], [13, 4, 4, "bar"], [24, 8, 7, "foobar"]];
  g.DIRB20 = { entries: entries };
  function table(hl, deleted, supplement) {
    var o = "", xs = supplement ? [24, 102, 202, 302] : [24, 164, 324];
    var widths = supplement ? [78, 100, 100, 134] : [140, 160, 112];
    var rows = [supplement ? ["inum", "reclen", "strlen", "name"] : ["Inode number", "Bytes incl. NUL", "Name"]].concat(entries.map(function (e, i) {
      if (supplement) return deleted && i === 3 ? [0, 4, "—", "빈칸"] : e;
      return [e[0], e[2], e[3]];
    }));
    rows.forEach(function (row, r) {
      row.forEach(function (v, c) {
        var y = 78 + r * 42;
        o += L.rect(xs[c], y, widths[c], 42, r === 0 ? "fg-reg" : r - 1 === hl ? "fg-hlfill" : "fg-disk");
        o += L.text(xs[c] + widths[c] / 2, y + 26, String(v), "fg-t" + (r === 0 ? " fg-t-b" : " fg-t-mono"), "middle");
      });
    });
    return o;
  }
  function core() {
    var o = title("이름을 번호로 바꾸는 directory");
    o += box(65, ["dir inode #5", "type = directory", "pointer → directory data"], "fg-os");
    o += L.poly([[230, 166], [230, 194]], "fg-line fg-line-disk", "disk");
    o += box(200, ["directory data block", "foo → 12", "이름과 inode 번호의 목록"], "fg-disk");
    o += L.poly([[230, 301], [230, 329]], "fg-line fg-line-os", "os");
    o += box(335, ["file inode #12", "크기 · 권한 · data pointer"], "fg-os");
    o += lines(463, ["이름은 directory data에 있다.", "file inode에는 이름을 넣지 않는다."]);
    return o;
  }
  var bitmap = [1, 1, 0, 1, 0, 0, 1, 0];
  function bits() {
    var o = title("20-1 복습 · bitmap의 관리 대상");
    o += box(65, ["inode bitmap → inode 자리", "data bitmap → data block", "0 = free, 1 = allocated"], "fg-os");
    bitmap.forEach(function (b, i) {
      var x = 30 + i * 50;
      o += L.text(x + 23, 220, String(i), "fg-t", "middle");
      o += L.rect(x, 235, 46, 44, i === 2 ? "fg-hlfill" : "fg-reg", 3);
      o += L.text(x + 23, 263, String(b), "fg-t fg-t-mono", "middle");
    });
    o += lines(320, ["왼쪽부터 찾으면 첫 free bit는 2다.", "할당하면 그 bit를 1로 바꾼다.", "이름 검색에는 directory를 쓴다.", "빈자리 검색에는 bitmap을 쓴다."]);
    return o;
  }
  var main = [
    ["항목 목록", table(-1) + lines(368, ["dir의 inode 번호는 5다.", "이 표는 dir의 data block 내용이다.", "foo → inode 12"]), "directory data에는 이름과 inode 번호가 들어 있다."],
    ["특수 항목", table(0) + lines(368, [". → 현재 directory #5", ".. → 부모 directory #2", "Bytes incl. NUL은 NUL을 포함한다."]), "dot은 자기 자신, dot-dot은 부모 directory를 가리킨다."],
    ["삭제와 재사용", table(3, true, true) + lines(368, ["bar 삭제 → inum = 0인 빈칸", "이름 예약 공간 4 B는 재사용 가능", "baz + NUL은 4 B라 들어간다."]), "보충(OSTEP 40.4): 삭제된 이름 칸을 새 이름에 재사용할 수 있다."],
    ["20-1 복습", bits(), "20-1 p.6~7 복습: inode와 data block은 각자의 bitmap에서 할당한다."]
  ];
  F["dirb-main"] = { title: "directory 구조와 교재 보충", legend: legend, steps: true, scenes: main.map(function (m, i) {
    return { id: String(i + 1), label: ["①", "②", "③", "④"][i], short: m[0], caption: m[2], svg: L.svg(W, H, i === 3 ? m[1] : title(i === 2 ? "보충 · OSTEP 40.4 간략 표" : "directory data · 슬라이드 p.18") + m[1], m[0]) };
  }) };
  F["dirb-core"] = { title: "이름 → inode 번호", legend: legend, scenes: [{ id: "0", caption: "directory inode가 가리키는 data block에서 이름을 inode 번호로 바꾼다.", svg: L.svg(W, H, core(), "directory의 구조") }] };

  var asks = [
    { text: "p.18의 ASCII 이름 foobar의 Bytes incl. NUL은 몇 B인가?", q: ["이름: foobar", "ASCII 문자당 1 B, 끝에 NUL 1 B", "Bytes incl. NUL = ?"], answer: 7, a: ["6 + 1 = 7 B", "C strlen() 값과 NUL 포함 값을 구분한다."] },
    { text: "보충(OSTEP 40.4): foobar에 reclen 8 B를 예약했다. slack은 몇 B인가?", q: ["foobar: reclen = 8 B", "교재 표의 strlen은 NUL 포함 길이다.", "slack = ?"], answer: 1, a: ["8 − 7 = 1 B", "예약 공간에서 사용량을 뺀다."] },
    { text: "보충(OSTEP 40.4): bar를 지운 4 B 이름 칸에 quux와 NUL이 들어가는가?", q: ["bar 삭제: 4 B 이름 칸이 비어 있다.", "새 이름: quux (ASCII)", "NUL까지 넣을 수 있는가?"], answer: "불가", choices: ["가능", "불가"], a: ["quux + NUL = 5 B", "5 B > 4 B이므로 불가"] },
    { text: "20-1 p.6~7 복습: data bitmap 11010010에서 왼쪽부터 첫 free bit의 인덱스는? (0부터 센다)", q: ["data bitmap: 1 1 0 1 0 0 1 0", "왼쪽 bit의 인덱스는 0이다.", "0 = free, 1 = allocated", "첫 free bit의 인덱스 = ?"], answer: bitmap.indexOf(0), a: ["인덱스 2가 첫 free bit다.", "할당 뒤 bitmap: 1 1 1 1 0 0 1 0"] }
  ];
  var scenes = [];
  asks.forEach(function (s, i) {
    scenes.push({ id: "q" + (i + 1), caption: (i === 1 || i === 2 ? "보충(OSTEP 40.4): " : i === 3 ? "20-1 p.6~7 복습: " : "p.18: ") + "전제와 질문만 보고 답을 예측한다.", svg: L.svg(W, H, title(i === 1 || i === 2 ? "보충 · directory 이름 공간 예측" : i === 3 ? "20-1 복습 · bitmap 예측" : "p.18 · NUL 포함 길이 예측") + box(80, s.q, "fg-disk") + lines(300, ["현재 단계의 결과는 판정 뒤에 나타난다."]), "예측 전제") });
    scenes.push({ id: "a" + (i + 1), caption: (i === 1 || i === 2 ? "보충(OSTEP 40.4): " : i === 3 ? "20-1 p.6~7 복습: " : "p.18: ") + s.a.join(" "), svg: L.svg(W, H, title(i === 1 || i === 2 ? "보충 · directory 이름 공간 결과" : i === 3 ? "20-1 복습 · bitmap 결과" : "p.18 · NUL 포함 길이 결과") + box(80, s.q, "fg-disk") + box(310, s.a, "fg-hlfill"), "예측 결과") });
  });
  F["dirb-x"] = { title: "길이와 빈자리 예측", legend: legend, scenes: scenes };
  P["dirb-x"] = { fig: "dirb-x", placeholder: "답", formatHint: "바이트 수나 인덱스를 정수로 적는다. 판정은 보기를 고른다.", steps: asks.map(function (s, i) {
    return { id: String(i + 1), text: s.text, answer: s.answer, choices: s.choices, ok: s.a.join(" "), no: s.a.join(" ") };
  }), summary: "NUL 포함 길이와 예약 공간을 구별한다. directory는 이름을 찾고 bitmap은 빈 자원을 찾는다." };
})(typeof window !== "undefined" ? window : globalThis);
