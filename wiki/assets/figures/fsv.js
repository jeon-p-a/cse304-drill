/* 19-1 저장장치도 가상화한다: file 과 directory (19강 p.2~5).
 * p.3 file = 바이트의 선형 배열, inode number 로 불린다. directory = (이름, inode #) 쌍의 목록, 계층(tree · acyclic-graph · graph)
 * p.4 왜 file 과 directory 인가: 질문만 있다. 답은 위키가 정리했다
 * p.5 Files & directories ← Virtualization ← Logical blocks 0 … N ← Abstraction ← Physical disks(Disk1 · 2 · 3) */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }
  function title(s) { return L.text(16, 30, s, "fg-t fg-t-b", "start"); }
  function lines(y, arr, cls, gap) { return L.lines(20, y, arr, cls || "fg-t fg-t-sm", "start", gap || 22); }
  var LEGEND = [["va", "file (바이트 배열)"], ["pa", "directory"], ["os", "inode 번호"], ["disk", "logical block · disk"]];

  // 트리의 마디 하나. cls 는 fg-pa(directory) · fg-va(file)
  function node(x, y, s, cls, w) { w = w || 74; return L.rect(x - w / 2, y - 14, w, 26, cls, 4) + L.text(x, y + 4, s, "fg-t fg-t-sm fg-t-b fg-t-mono", "middle"); }
  function edge(x1, y1, x2, y2) { return L.poly([[x1, y1 + 12], [x2, y2 - 14]], "fg-line"); }
  // p.5 의 트리: / → home → dgist · datalab, dgist → file1 · file2
  function tree(ox, oy, s) {
    s = s || 1;
    var P0 = [ox, oy], P1 = [ox, oy + 50 * s], P2 = [ox - 70, oy + 100 * s], P3 = [ox + 70, oy + 100 * s], P4 = [ox - 115, oy + 150 * s], P5 = [ox - 25, oy + 150 * s];
    var o = edge(P0[0], P0[1], P1[0], P1[1]) + edge(P1[0], P1[1], P2[0], P2[1]) + edge(P1[0], P1[1], P3[0], P3[1]) + edge(P2[0], P2[1], P4[0], P4[1]) + edge(P2[0], P2[1], P5[0], P5[1]);
    o += node(P0[0], P0[1], "/", "fg-pa", 40) + node(P1[0], P1[1], "home", "fg-pa") + node(P2[0], P2[1], "dgist", "fg-pa") + node(P3[0], P3[1], "datalab", "fg-pa");
    o += node(P4[0], P4[1], "file1", "fg-va", 70) + node(P5[0], P5[1], "file2", "fg-va", 70);
    return o;
  }
  function blocks(x, y, n) {
    var o = "";
    for (var i = 0; i < n; i++) o += L.rect(x + i * 34, y, 30, 26, "fg-disk", 2);
    o += L.text(x + 15, y + 18, "0", "fg-t fg-t-sm fg-t-b", "middle") + L.text(x + 15 + 34 * Math.floor(n / 2), y + 18, "…", "fg-t fg-t-sm fg-t-b", "middle") + L.text(x + 15 + 34 * (n - 1), y + 18, "N", "fg-t fg-t-sm fg-t-b", "middle");
    return o;
  }
  function disks(x, y) {
    var o = "";
    ["Disk1", "Disk2", "Disk3"].forEach(function (d, i) { o += L.rect(x + i * 96, y, 84, 30, "fg-disk", 4) + L.text(x + i * 96 + 42, y + 20, d, "fg-t fg-t-sm fg-t-b", "middle"); });
    return o;
  }
  function layerArrow(y1, y2, s) { return L.poly([[60, y1], [60, y2]], "fg-line fg-line-disk", "disk") + L.text(70, (y1 + y2) / 2 + 5, s, "fg-t fg-t-sm fg-t-b fg-t-disk", "start"); }

  function layers() {
    var o = title("세 층: disk → logical block → file (p.5)");
    o += L.text(20, 62, "Files & directories (사람이 보는 층)", "fg-t fg-t-sm fg-t-b fg-t-pa", "start") + tree(300, 86, 0.78);
    o += layerArrow(282, 222, "Virtualization");
    o += L.text(20, 306, "Logical blocks (OS 가 보는 배열)", "fg-t fg-t-sm fg-t-b fg-t-disk", "start") + blocks(110, 318, 9);
    o += layerArrow(414, 352, "Abstraction");
    o += L.text(20, 436, "Physical disks", "fg-t fg-t-sm fg-t-b fg-t-disk", "start") + disks(90, 446);
    return o;
  }
  function file() {
    var o = title("file: 읽고 쓸 수 있는 바이트의 배열 (p.3)");
    var X = 40, Y = 80;
    ["B0", "B1", "B2", "…", "Bk", "…", "Bm−1"].forEach(function (b, i) { o += L.rect(X + i * 54, Y, 50, 30, "fg-va", 2) + L.text(X + i * 54 + 25, Y + 20, b, "fg-t fg-t-sm fg-t-b fg-t-mono", "middle"); });
    o += L.text(X, Y + 54, "m 바이트짜리 file. 어느 바이트든 읽고 쓸 수 있다 (p.8)", "fg-t fg-t-sm", "start");
    o += L.rect(20, 170, 420, 64, "fg-reg", 4) + L.text(36, 196, "inode number = 10", "fg-t fg-t-b fg-t-mono fg-t-os", "start") + L.text(36, 220, "file 의 저수준 이름. 프로세스의 pid 와 비슷하다 (p.3)", "fg-t fg-t-sm", "start");
    o += lines(270, [
      "• 내용은 만든 사람이 정한다: 텍스트일 수도, 바이너리일 수도",
      "  있다 (p.3)",
      "• OS 는 그 내용이 그림인지 C 코드인지 모른다. 바이트를",
      "  안전하게 저장했다가 그대로 돌려줄 뿐이다 (OSTEP 42.1)",
      "• 사용자는 보통 inode 번호를 모른다. 이름으로 연다"
    ]);
    return o;
  }
  function dir() {
    var o = title("directory: (이름, inode 번호) 쌍의 목록 (p.3)");
    o += L.rect(20, 52, 200, 30, "fg-pa", 4) + L.text(120, 72, "directory (inode 7)", "fg-t fg-t-sm fg-t-b", "middle");
    var R = [["\"foo\"", "10"], ["\"notes\"", "12"], ["\"src\"", "15"]];
    o += L.text(60, 108, "이름", "fg-t fg-t-sm fg-t-dim", "middle") + L.text(170, 108, "inode #", "fg-t fg-t-sm fg-t-dim", "middle");
    R.forEach(function (r, i) {
      var y = 118 + i * 34;
      o += L.rect(20, y, 110, 30, "fg-cell", 2) + L.rect(130, y, 90, 30, "fg-cell", 2);
      o += L.text(75, y + 20, r[0], "fg-t fg-t-sm fg-t-mono", "middle") + L.text(175, y + 20, r[1], "fg-t fg-t-sm fg-t-b fg-t-mono fg-t-os", "middle");
    });
    o += L.poly([[222, 133], [300, 133]], "fg-line fg-line-os", "os") + L.rect(304, 118, 136, 30, "fg-va", 4) + L.text(372, 138, "file (inode 10)", "fg-t fg-t-sm fg-t-b", "middle");
    o += L.poly([[222, 201], [300, 201]], "fg-line fg-line-os", "os") + L.rect(304, 186, 136, 30, "fg-pa", 4) + L.text(372, 206, "dir (inode 15)", "fg-t fg-t-sm fg-t-b", "middle");
    o += lines(260, [
      "• directory 도 특별한 file 이다. 자기 inode 번호가 있다",
      "• 내용은 정해져 있다: (사람이 읽는 이름, inode #) 쌍의 목록",
      "  예: (\"foo\", 10) (p.3)",
      "• 항목은 file 을 가리킬 수도, 다른 directory 를 가리킬",
      "  수도 있다. 그래서 directory 안에 directory 가 들어간다",
      "• 이름은 directory 의 항목에 있다. file 자체에는 없다"
    ]);
    return o;
  }
  function hier() {
    var o = title("계층: 모든 것이 root '/' 에서 시작한다 (p.5)");
    o += tree(230, 66, 0.9);
    o += lines(270, [
      "• directory 안에 directory 를 넣으면 계층이 생긴다",
      "• 시작점은 root directory 다. 이름은 글자 하나 '/' 다",
      "• 슬라이드는 계층의 모양으로 tree · acyclic-graph · graph",
      "  를 든다 (p.3)",
      "• 이름 하나가 한 곳만 가리키면 tree 다. 19-8 의 hard link",
      "  처럼 file 하나에 이름이 둘이면 더는 tree 가 아니다"
    ]);
    return o;
  }
  function why() {
    var o = title("왜 file 과 directory 인가 (p.4 의 질문)");
    var Q = [
      ["번호 대신 inode 라는 ID 를 왜 두나", "이름이 바뀌거나 이름이 둘이어도 file 은 하나다"],
      ["번호 대신 이름을 왜 쓰나", "사람은 \"report.txt\" 를 기억하지 10 을 기억하지 않는다"],
      ["이름을 왜 계층으로 짓나", "수많은 file 을 묶고, 같은 이름을 다른 곳에 둔다"],
      ["메모리처럼 선형 주소를 왜 안 쓰나", "disk 는 크고 오래 남고 여러 프로그램이 나눠 쓴다"]
    ];
    Q.forEach(function (q, i) {
      var y = 50 + i * 92;
      o += L.rect(16, y, 428, 80, "fg-reg", 4) + L.text(30, y + 28, q[0], "fg-t fg-t-sm fg-t-b", "start") + L.text(30, y + 56, "→ " + q[1], "fg-t fg-t-sm", "start");
    });
    o += L.text(20, 436, "※ p.4 는 질문만 있다. 답은 위키가 p.3 · p.5 로 정리했다", "fg-t fg-t-sm fg-t-dim", "start");
    return o;
  }
  function core() {
    var o = title("저장장치의 가상화 (p.3, p.5)");
    o += L.rect(16, 52, 428, 60, "fg-va", 4) + L.text(30, 76, "file", "fg-t fg-t-b", "start") + L.text(30, 100, "바이트의 선형 배열. 이름 대신 inode 번호로 불린다", "fg-t fg-t-sm", "start");
    o += L.rect(16, 124, 428, 60, "fg-pa", 4) + L.text(30, 148, "directory", "fg-t fg-t-b", "start") + L.text(30, 172, "(이름, inode #) 쌍의 목록. 자기도 inode 번호가 있다", "fg-t fg-t-sm", "start");
    o += L.poly([[230, 236], [230, 196]], "fg-line fg-line-disk", "disk") + L.text(240, 222, "Virtualization", "fg-t fg-t-sm fg-t-b fg-t-disk", "start");
    o += L.text(20, 262, "Logical blocks", "fg-t fg-t-sm fg-t-b fg-t-disk", "start") + blocks(150, 246, 8);
    o += L.poly([[230, 332], [230, 284]], "fg-line fg-line-disk", "disk") + L.text(240, 314, "Abstraction", "fg-t fg-t-sm fg-t-b fg-t-disk", "start");
    o += L.text(20, 358, "Physical disks", "fg-t fg-t-sm fg-t-b fg-t-disk", "start") + disks(150, 340);
    o += lines(410, ["• CPU 를 프로세스로, 메모리를 주소 공간으로 가상화했듯이", "  저장장치는 file 과 directory 로 가상화한다"]);
    return o;
  }

  F["fsv-main"] = {
    title: "사람이 보는 file 과 disk 의 block 사이",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "세 층", caption: "① disk 여러 개를 logical block 배열로 추상화하고, 그 위를 file 과 directory 로 가상화한다 (p.5).", svg: L.svg(W, H, layers() + calc("disk → block 0 … N → file · directory")) },
      { id: "2", label: "②", short: "file", caption: "② file 은 읽고 쓸 수 있는 바이트의 선형 배열이다. 저수준 이름은 inode 번호다 (p.3).", svg: L.svg(W, H, file() + calc("file = 바이트 배열 + inode 번호")) },
      { id: "3", label: "③", short: "directory", caption: "③ directory 는 (이름, inode #) 쌍의 목록을 담은 특별한 file 이다. 자기도 inode 번호가 있다 (p.3).", svg: L.svg(W, H, dir() + calc("이름은 directory 의 항목에 있다")) },
      { id: "4", label: "④", short: "계층", caption: "④ directory 안에 directory 를 넣어 root '/' 에서 시작하는 계층을 만든다 (p.3, p.5).", svg: L.svg(W, H, hier() + calc("root '/' 에서 시작하는 tree")) },
      { id: "5", label: "⑤", short: "왜", caption: "⑤ p.4 의 질문에 대한 답: ID 는 file 을 고정하고, 이름은 사람을 돕고, 계층은 많은 file 을 정리한다.", svg: L.svg(W, H, why() + calc("ID · 이름 · 계층이 각각 푸는 문제")) }
    ]
  };
  F["fsv-core"] = {
    title: "file 과 directory",
    legend: LEGEND,
    scenes: [{ id: "0", caption: "file 은 inode 번호가 붙은 바이트 배열이고, directory 는 (이름, inode #) 쌍의 목록이다. 둘 다 logical block 위에 만든다 (p.3, p.5).", svg: L.svg(W, H, core() + calc("file · directory ← logical block ← disk")) }]
  };

  // ── 예측: 정의 문장을 보고 무엇인지 고른다
  var C1 = ["file", "directory", "logical block"], C2 = ["pathname", "inode number", "file descriptor"];
  function quiz(lines0, choices) {
    var o = title("이 문장은 무엇을 설명하나?") + L.rect(16, 52, 428, 30 + lines0.length * 24, "fg-reg", 4) + L.lines(30, 80, lines0, "fg-t fg-t-sm fg-t-mono", "start", 24);
    o += L.text(20, 210, "보기", "fg-t fg-t-sm fg-t-b", "start");
    choices.forEach(function (c, i) { o += L.rect(20 + i * 142, 222, 132, 30, "fg-cell", 4) + L.text(86 + i * 142, 242, c, "fg-t fg-t-sm fg-t-b", "middle"); });
    return o;
  }
  var X = [
    { id: "1", s: ["It contains a list of", "(user-readable name, inode #) pairs"], c: C1, a: "directory", ac: "directory 다. 내용이 (이름, inode #) 쌍의 목록으로 정해져 있다 (p.3)." },
    { id: "2", s: ["A linear array of bytes.", "Its contents are defined by a creator", "(e.g., text and binary)"], c: C1, a: "file", ac: "file 이다. 내용은 만든 사람이 정하고, OS 는 그 구조를 모른다 (p.3)." },
    { id: "3", s: ["Exposed by storage devices,", "numbered 0 … N. Files and directories", "are built upon them"], c: C1, a: "logical block", ac: "logical block 이다. 18강에서 disk controller 가 (surface, track, sector) 로 바꾸던 번호다 (p.5)." },
    { id: "4", s: ["The low-level name of a file,", "similar to pid"], c: C2, a: "inode number", ac: "inode number 다. pathname 은 사람이 쓰는 이름, file descriptor 는 open 이 돌려주는 번호다 (p.3)." }
  ];
  var x = { title: "정의 문장으로 고르기", legend: LEGEND, scenes: [] };
  X.forEach(function (t) {
    x.scenes.push({ id: "q" + t.id, caption: "이 영어 문장이 설명하는 것을 보기에서 고른다.", svg: L.svg(W, H, quiz(t.s, t.c) + calc("? 를 고른다")) });
    x.scenes.push({ id: "a" + t.id, caption: t.ac, svg: L.svg(W, H, quiz(t.s, t.c) + L.tag(230, 300, "→ " + t.a) + calc(t.a)) });
  });
  F["fsv-x"] = x;
  P["fsv-x"] = {
    fig: "fsv-x",
    steps: [
      { id: "1", answer: X[0].a, choices: C1, text: "\"It contains a list of (user-readable name, inode #) pairs\" 는 무엇인가?", ok: "맞다. directory 의 정의다 (p.3).", no: "아니다. 정답은 directory 다. 이름과 inode 번호의 쌍을 담는 것은 directory 다." },
      { id: "2", answer: X[1].a, choices: C1, text: "\"A linear array of bytes, … defined by a creator\" 는 무엇인가?", ok: "맞다. file 의 정의다 (p.3).", no: "아니다. 정답은 file 이다. 내용을 만든 사람이 정하는 바이트 배열이다." },
      { id: "3", answer: X[2].a, choices: C1, text: "storage device 가 내놓는 0 ~ N 번의 배열이고, file 과 directory 가 그 위에 지어지는 것은?", ok: "맞다. logical block 이다 (p.5).", no: "아니다. 정답은 logical block 이다. file 과 directory 가 그 위에 지어진다." },
      { id: "4", answer: X[3].a, choices: C2, text: "pid 처럼 file 을 가리키는 저수준 이름은?", ok: "맞다. inode number 다 (p.3).", no: "아니다. 정답은 inode number 다. pathname 은 사람이 쓰는 이름이다." }
    ],
    summary: "file 은 바이트 배열이고 inode 번호로 불린다. directory 는 (이름, inode #) 쌍의 목록이다. 둘 다 storage 가 내놓는 logical block 위에 만든다."
  };
})(typeof window !== "undefined" ? window : globalThis);
