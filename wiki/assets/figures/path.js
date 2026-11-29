/* 19-2 경로와 Unix 의 directory tree (19강 p.6~10).
 * p.6 absolute /home/dgist/file1, relative dgist/file1 (working directory /home). pwd, cd ~
 * p.7~8 Unix 는 장치 · IPC · 커널 자료까지 file 로 보인다 (/dev/rmt0, /dev/sda2, /dev/tty2, /proc, FIFO · PIPE · SOCKET)
 * p.9 directory 의 항목: 120 fred\0, 207 bookmark\0, 235 abc\0
 * p.10 트리: / → foo(bar.txt), bar(bar, foo(bar.txt)). 유효한 file 2개, directory 5개
 * 경로 따라가기의 inode 번호는 위키가 붙인 예다. root 의 inode 번호 2 는 대부분의 Unix file system 의 관례다(OSTEP 40장) */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }
  function title(s) { return L.text(16, 30, s, "fg-t fg-t-b", "start"); }
  function lines(y, arr, cls, gap) { return L.lines(20, y, arr, cls || "fg-t fg-t-sm", "start", gap || 22); }
  var LEGEND = [["pa", "directory"], ["va", "file"], ["os", "inode 번호"], ["hl", "지금 보는 곳"]];

  function node(x, y, s, cls, w) { w = w || 74; return L.rect(x - w / 2, y - 14, w, 26, cls, 4) + L.text(x, y + 4, s, "fg-t fg-t-sm fg-t-b fg-t-mono", "middle"); }
  function edge(a, b) { return L.poly([[a[0], a[1] + 12], [b[0], b[1] - 14]], "fg-line"); }
  function hl(p, w) { w = w || 74; return L.rect(p[0] - w / 2 - 4, p[1] - 18, w + 8, 34, "fg-hl", 6); }

  // p.6 의 트리
  var T6 = { root: [230, 70], home: [230, 124], dgist: [150, 178], cl: [310, 178], f1: [100, 232], f2: [200, 232] };
  function tree6(mark) {
    var t = T6, o = edge(t.root, t.home) + edge(t.home, t.dgist) + edge(t.home, t.cl) + edge(t.dgist, t.f1) + edge(t.dgist, t.f2);
    if (mark) o += hl(t[mark], mark === "root" ? 40 : 84);
    o += node(t.root[0], t.root[1], "/", "fg-pa", 40) + node(t.home[0], t.home[1], "home", "fg-pa") + node(t.dgist[0], t.dgist[1], "dgist", "fg-pa") + node(t.cl[0], t.cl[1], "coruslab", "fg-pa", 84);
    o += node(t.f1[0], t.f1[1], "file1", "fg-va", 70) + node(t.f2[0], t.f2[1], "file2", "fg-va", 70);
    return o;
  }
  // p.10 의 트리
  var T10 = { root: [230, 66], foo: [120, 120], bar: [330, 120], ft: [120, 174], bb: [270, 174], bf: [390, 174], bft: [390, 228] };
  function tree10(marks) {
    var t = T10, o = edge(t.root, t.foo) + edge(t.root, t.bar) + edge(t.foo, t.ft) + edge(t.bar, t.bb) + edge(t.bar, t.bf) + edge(t.bf, t.bft);
    (marks || []).forEach(function (m) { o += hl(t[m], m === "root" ? 40 : 84); });
    o += node(t.root[0], t.root[1], "/", "fg-pa", 40) + node(t.foo[0], t.foo[1], "foo", "fg-pa") + node(t.bar[0], t.bar[1], "bar", "fg-pa");
    o += node(t.ft[0], t.ft[1], "bar.txt", "fg-va", 84) + node(t.bb[0], t.bb[1], "bar", "fg-pa") + node(t.bf[0], t.bf[1], "foo", "fg-pa") + node(t.bft[0], t.bft[1], "bar.txt", "fg-va", 84);
    return o;
  }

  // 경로 따라가기용 directory 표 (위키의 예). [이름, 경로, inode, 항목들]
  var DIRS = [
    ["/", 2, [[".", 2], ["..", 2], ["foo", 10], ["bar", 20]]],
    ["/foo", 10, [[".", 10], ["..", 2], ["bar.txt", 11]]],
    ["/bar", 20, [[".", 20], ["..", 2], ["bar", 21], ["foo", 22]]],
    ["/bar/foo", 22, [[".", 22], ["..", 20], ["bar.txt", 23]]],
    ["/bar/bar", 21, [[".", 21], ["..", 20]]]
  ];
  var POS = { "/": [16, 46], "/bar": [236, 46], "/foo": [16, 160], "/bar/foo": [236, 160], "/bar/bar": [16, 254] };
  // 표 하나. hlRow: 강조할 항목 이름
  function table(d, hlRow, hlDir) {
    var p = POS[d[0]], x = p[0], y = p[1], o = "";
    o += L.rect(x, y, 208, 22, "fg-pa", 3) + L.text(x + 8, y + 16, d[0] + "  (inode " + d[1] + ")", "fg-t fg-t-sm fg-t-b fg-t-mono", "start");
    d[2].forEach(function (r, i) {
      var yy = y + 22 + i * 20, on = r[0] === hlRow;
      o += L.rect(x, yy, 130, 20, on ? "fg-hlfill" : "fg-cell", 0) + L.rect(x + 130, yy, 78, 20, on ? "fg-hlfill" : "fg-cell", 0);
      o += L.text(x + 8, yy + 15, r[0], "fg-t fg-t-sm fg-t-mono", "start") + L.text(x + 169, yy + 15, String(r[1]), "fg-t fg-t-sm fg-t-b fg-t-mono fg-t-os", "middle");
    });
    if (hlDir) o += L.rect(x - 3, y - 3, 214, 28 + d[2].length * 20, "fg-hl", 4);
    return o;
  }
  // hl: { "/": "bar", "/bar": "foo", ... }
  function tables(hlMap) {
    hlMap = hlMap || {};
    return DIRS.map(function (d) { return table(d, hlMap[d[0]], d[0] in hlMap); }).join("");
  }
  var byPath = {}; DIRS.forEach(function (d) { byPath[d[0]] = d; });
  // 경로를 따라가며 거친 (directory, 항목 이름) 목록과 마지막 inode 번호를 돌려준다
  function walk(path, cwd) {
    var cur = path[0] === "/" ? "/" : cwd, trail = [], parts = path.split("/").filter(Boolean);
    var curIno = byPath[cur][1];
    parts.forEach(function (name) {
      var d = DIRS.filter(function (x) { return x[1] === curIno; })[0];
      var e = d[2].filter(function (r) { return r[0] === name; })[0];
      trail.push([d[0], name]); curIno = e[1];
    });
    return { trail: trail, ino: curIno };
  }
  function hlOf(trail) { var m = {}; trail.forEach(function (t) { m[t[0]] = t[1]; }); return m; }

  function abs() {
    var o = title("절대 경로와 상대 경로 (p.6)") + tree6("home");
    o += L.text(284, 128, "← We are here", "fg-t fg-t-sm fg-t-b fg-t-exc", "start");
    o += L.rect(16, 270, 428, 84, "fg-reg", 4);
    o += L.text(30, 296, "absolute: /home/dgist/file1", "fg-t fg-t-mono fg-t-b", "start") + L.text(30, 320, "relative: dgist/file1   (지금 /home 에 있을 때)", "fg-t fg-t-mono", "start");
    o += L.text(30, 342, "둘 다 같은 file1 을 가리킨다", "fg-t fg-t-sm", "start");
    o += lines(384, [
      "• '/' 로 시작하면 절대 경로다. root 에서 출발한다",
      "• '/' 로 시작하지 않으면 상대 경로다. working directory",
      "  에서 출발한다 (p.6)"
    ]);
    return o;
  }
  function cwd() {
    var o = title("working directory 와 home directory (p.6)") + tree6("home");
    o += L.rect(16, 270, 428, 62, "fg-reg", 4) + L.lines(30, 294, ["$ pwd          # working directory 를 보인다", "/home"], "fg-t fg-t-sm fg-t-mono", "start", 24);
    o += lines(360, [
      "• 프로세스마다 working directory 가 하나씩 있다",
      "  (current working directory 라고도 한다)",
      "• 상대 경로는 모두 이 directory 를 기준으로 해석한다",
      "• 로그인하면 working directory 가 home directory 로",
      "  정해진다. cd ~ 는 home 으로 돌아간다 (p.6)"
    ]);
    return o;
  }
  function every() {
    var o = title("Unix 에서는 거의 모든 것이 file 이다 (p.7~8)");
    var R = [
      ["일반 file (regular file)", "/home/user/.vimrc"],
      ["장치: disk partition", "/dev/sda2"],
      ["장치: terminal", "/dev/tty2"],
      ["장치: tape", "/dev/rmt0"],
      ["표준 입출력", "/dev/stdin, /dev/stdout"],
      ["프로세스 사이 통신 (IPC)", "FIFO, PIPE, SOCKET"],
      ["커널 자료구조", "/proc"]
    ];
    R.forEach(function (r, i) {
      var y = 50 + i * 40;
      o += L.rect(16, y, 428, 34, i ? "fg-cell" : "fg-va", 3) + L.text(28, y + 22, r[0], "fg-t fg-t-sm fg-t-b", "start") + L.text(432, y + 22, r[1], "fg-t fg-t-sm fg-t-mono", "end");
    });
    o += L.rect(16, 340, 428, 34, "fg-reg", 4) + L.text(28, 362, "$ cat file1 > /dev/rmt0   # file1 을 tape 에 쓴다", "fg-t fg-t-sm fg-t-mono", "start");
    o += lines(404, ["• 같은 open · read · write 로 장치와 통신 채널도 다룬다", "• 그리고 모든 file 에는 inode 번호가 있다 (p.7)"]);
    return o;
  }
  function entries() {
    var o = title("directory 의 내용: (inode #, 이름) 항목 (p.9)");
    var R = [["120", "fred"], ["207", "bookmark"], ["235", "abc"]];
    R.forEach(function (r, i) {
      var y = 60 + i * 36, x = 30;
      o += L.rect(x, y, 52, 30, "fg-os", 0) + L.text(x + 26, y + 20, r[0], "fg-t fg-t-sm fg-t-b fg-t-mono", "middle");
      (r[1] + "\u0000").split("").forEach(function (ch, j) {
        o += L.rect(x + 52 + j * 34, y, 34, 30, "fg-cell", 0) + L.text(x + 69 + j * 34, y + 20, ch === "\u0000" ? "\\0" : ch, "fg-t fg-t-sm fg-t-mono", "middle");
      });
    });
    o += lines(196, [
      "• 항목 하나 = inode 번호 + 이름. 이름은 \\0 으로 끝난다",
      "• 이름의 길이가 달라서 항목의 길이도 다르다",
      "• 항목은 file 을 가리킬 수도, 다른 directory 를",
      "  가리킬 수도 있다 (p.9)",
      "• directory 도 file 처럼 저수준 이름(inode #)이 있다",
      "",
      "※ p.28 처럼 directory 에는 . (자기) 과 .. (부모) 항목도",
      "  있다. 이 그림은 슬라이드처럼 생략했다"
    ]);
    return o;
  }
  function tree() {
    var o = title("directory tree 의 예 (p.10)") + tree10();
    o += L.rect(16, 262, 206, 112, "fg-va", 4) + L.text(28, 284, "유효한 file", "fg-t fg-t-sm fg-t-b", "start") + L.lines(28, 310, ["/foo/bar.txt", "/bar/foo/bar.txt"], "fg-t fg-t-sm fg-t-mono", "start", 24);
    o += L.rect(238, 262, 206, 132, "fg-pa", 4) + L.text(250, 284, "유효한 directory", "fg-t fg-t-sm fg-t-b", "start") + L.lines(250, 306, ["/", "/foo", "/bar", "/bar/bar", "/bar/foo"], "fg-t fg-t-sm fg-t-mono", "start", 20);
    o += lines(420, ["• 이름이 같은 bar.txt 가 두 곳에 있다. 경로가 다르므로", "  다른 file 이다"]);
    return o;
  }
  function lookup() {
    var w = walk("/bar/foo/bar.txt");
    var o = title("경로 따라가기: /bar/foo/bar.txt") + tables(hlOf(w.trail));
    o += lines(362, [
      "① '/' 로 시작 → root(inode 2)의 표에서 bar → 20",
      "② inode 20(/bar)의 표에서 foo → 22",
      "③ inode 22(/bar/foo)의 표에서 bar.txt → 23"
    ], "fg-t fg-t-sm fg-t-mono");
    o += L.text(20, 444, "※ inode 번호는 위키가 붙인 예다", "fg-t fg-t-sm fg-t-dim", "start");
    return o;
  }
  function rel() {
    var w = walk("../../foo", "/bar/foo");
    var o = title("상대 경로와 . · .. : cwd = /bar/foo") + tables(hlOf(w.trail));
    o += lines(362, [
      "경로 ../../foo",
      "① cwd(inode 22)의 표에서 .. → 20",
      "② inode 20 의 표에서 .. → 2",
      "③ inode 2(/) 의 표에서 foo → 10"
    ], "fg-t fg-t-sm fg-t-mono");
    return o;
  }
  function core() {
    var o = title("이름 → inode 번호 (p.6, p.9~10)") + tree10(["root", "bar", "bf", "bft"]);
    o += L.rect(16, 262, 428, 84, "fg-reg", 4) + L.lines(30, 288, ["/bar/foo/bar.txt", "/ → bar → foo → bar.txt", "directory 표를 차례로 읽어 inode 번호를 얻는다"], "fg-t fg-t-sm fg-t-mono", "start", 24);
    o += lines(380, [
      "• '/' 로 시작하면 root 에서, 아니면 working directory 에서",
      "• directory 는 (이름, inode #) 의 목록이다",
      "• . 은 자기 자신, .. 은 부모 directory 다"
    ]);
    return o;
  }

  F["path-main"] = {
    title: "이름으로 file 을 찾는다",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "절대 · 상대", caption: "① '/' 로 시작하는 절대 경로는 root 에서, 상대 경로는 working directory 에서 출발한다 (p.6).", svg: L.svg(W, H, abs() + calc("/home/dgist/file1 = (cwd /home) dgist/file1")) },
      { id: "2", label: "②", short: "cwd", caption: "② 프로세스마다 working directory 가 있고, 상대 경로는 모두 여기서 해석한다. 로그인하면 home directory 다 (p.6).", svg: L.svg(W, H, cwd() + calc("상대 경로의 기준 = working directory")) },
      { id: "3", label: "③", short: "모두 file", caption: "③ Unix 는 일반 file 뿐 아니라 장치, 통신 채널, 커널 자료까지 file 로 보인다. 모든 file 에는 inode 번호가 있다 (p.7~8).", svg: L.svg(W, H, every() + calc("장치도 file 로 열고 읽고 쓴다")) },
      { id: "4", label: "④", short: "항목", caption: "④ directory 의 항목은 inode 번호와 \\0 으로 끝나는 이름이다. 항목은 file 이나 다른 directory 를 가리킨다 (p.9).", svg: L.svg(W, H, entries() + calc("항목 = (inode #, 이름)")) },
      { id: "5", label: "⑤", short: "tree", caption: "⑤ p.10 의 tree: 유효한 file 은 /foo/bar.txt 와 /bar/foo/bar.txt, 유효한 directory 는 5개다. 같은 이름도 경로가 다르면 다른 file 이다.", svg: L.svg(W, H, tree() + calc("file 2개, directory 5개")) },
      { id: "6", label: "⑥", short: "따라가기", caption: "⑥ 절대 경로는 root 의 표부터 이름을 하나씩 찾아 inode 번호를 얻는다. 번호는 위키가 붙인 예다.", svg: L.svg(W, H, lookup() + calc("/bar/foo/bar.txt → inode 23")) },
      { id: "7", label: "⑦", short: ". 과 ..", caption: "⑦ 상대 경로는 working directory 의 표부터 찾는다. .. 은 부모를 가리키는 항목이다.", svg: L.svg(W, H, rel() + calc("(cwd /bar/foo) ../../foo → inode 10")) }
    ]
  };
  F["path-core"] = {
    title: "경로를 따라 inode 번호를 찾는다",
    legend: LEGEND,
    scenes: [{ id: "0", caption: "경로의 이름을 하나씩 directory 표에서 찾아 inode 번호로 바꾼다. '/' 로 시작하면 root 에서, 아니면 working directory 에서 출발한다.", svg: L.svg(W, H, core() + calc("root 또는 cwd 에서 한 칸씩")) }]
  };

  // ── 예측: 경로를 따라가 inode 번호를 구한다. 표의 번호는 문제의 전제다
  var Q = [
    { id: "1", path: "/foo/bar.txt", cwd: null },
    { id: "2", path: "/bar/foo/bar.txt", cwd: null },
    { id: "3", path: "bar", cwd: "/bar" },
    { id: "4", path: "../../foo", cwd: "/bar/foo" }
  ];
  function qtext(t) { return [t.cwd ? "cwd = " + t.cwd : "cwd 와 무관", "경로 = " + t.path]; }
  var x = { title: "경로를 따라 inode 번호 구하기", legend: LEGEND, scenes: [] };
  Q.forEach(function (t) {
    var w = walk(t.path, t.cwd);
    t.ans = w.ino;
    x.scenes.push({ id: "q" + t.id, caption: "directory 표를 따라가 이 경로가 가리키는 inode 번호를 구한다.", svg: L.svg(W, H, title("이 경로의 inode 번호는?") + tables() + lines(370, qtext(t), "fg-t fg-t-mono") + calc("inode = ?")) });
    x.scenes.push({ id: "a" + t.id, caption: "강조한 항목을 차례로 거친다. 마지막 항목의 번호가 답이다.", svg: L.svg(W, H, title("이 경로의 inode 번호는?") + tables(hlOf(w.trail)) + lines(370, qtext(t), "fg-t fg-t-mono") + calc("inode " + w.ino)) });
  });
  var cnt = walk("/bar/foo/bar.txt").trail.length;
  x.scenes.push({ id: "q5", caption: "/bar/foo/bar.txt 를 찾을 때 내용을 읽는 directory 는 몇 개일까?", svg: L.svg(W, H, title("읽는 directory 는 몇 개?") + tables() + lines(370, ["경로 = /bar/foo/bar.txt", "이름을 찾으려고 표를 읽은 directory 의 수"], "fg-t fg-t-mono") + calc("? 개")) });
  x.scenes.push({ id: "a5", caption: "/, /bar, /bar/foo 의 표를 읽는다. 마지막 bar.txt 는 file 이라 표가 아니다.", svg: L.svg(W, H, title("읽는 directory 는 몇 개?") + tables(hlOf(walk("/bar/foo/bar.txt").trail)) + lines(370, ["/, /bar, /bar/foo 의 표를 읽는다", "bar.txt 는 찾는 대상이다"], "fg-t fg-t-mono") + calc(cnt + "개")) });
  F["path-x"] = x;
  var GV = "directory 표의 inode 번호는 문제의 전제다. 경로를 따라가는 것이 문제다";
  P["path-x"] = {
    fig: "path-x",
    placeholder: "inode 번호",
    formatHint: "숫자만 적는다.",
    steps: [
      { id: "1", answer: Q[0].ans, given: GV, text: "절대 경로 /foo/bar.txt 의 inode 번호는?", ok: "맞다. / → foo(10) → bar.txt(11) 이다.", no: "아니다. root 의 표에서 foo 를, 그 표에서 bar.txt 를 찾는다.", hints: [[10, "10 은 directory /foo 의 번호다. 한 칸 더 간다."]] },
      { id: "2", answer: Q[1].ans, given: GV, text: "절대 경로 /bar/foo/bar.txt 의 inode 번호는?", ok: "맞다. / → bar(20) → foo(22) → bar.txt(23) 이다.", no: "아니다. 이름이 같은 /foo/bar.txt 와 다른 file 이다. /bar 의 표에서 출발한다.", hints: [[11, "11 은 /foo/bar.txt 다. 이 경로는 /bar 아래로 간다."]] },
      { id: "3", answer: Q[2].ans, given: GV, text: "cwd 가 /bar 일 때 상대 경로 bar 의 inode 번호는?", ok: "맞다. /bar 의 표에서 bar → 21 이다. /bar/bar 다.", no: "아니다. '/' 로 시작하지 않으므로 cwd(/bar, inode 20)의 표에서 찾는다.", hints: [[20, "20 은 /bar 자신이다. 그 표 안의 bar 항목을 본다."]] },
      { id: "4", answer: Q[3].ans, given: GV, text: "cwd 가 /bar/foo 일 때 상대 경로 ../../foo 의 inode 번호는?", ok: "맞다. .. 두 번으로 root(2)까지 올라가 foo → 10 이다.", no: "아니다. .. 은 부모다. 22 → 20 → 2 로 올라간 뒤 foo 를 찾는다.", hints: [[22, "22 는 /bar/foo 자신이다. 이 경로는 root 의 foo 로 간다."]] },
      { id: "5", answer: cnt, given: GV, text: "/bar/foo/bar.txt 를 찾을 때 표를 읽는 directory 는 몇 개인가?", ok: "맞다. /, /bar, /bar/foo 의 세 개다.", no: "아니다. 이름 하나를 찾을 때마다 directory 하나의 표를 읽는다. 이름은 bar, foo, bar.txt 셋이다.", hints: [[4, "bar.txt 는 file 이다. 표를 읽는 것은 directory 뿐이다."]] }
    ],
    summary: "경로는 이름 하나마다 directory 표 하나를 읽어 inode 번호를 얻는다. '/' 로 시작하면 root 에서, 아니면 working directory 에서 출발하고, .. 은 부모로 간다."
  };
})(typeof window !== "undefined" ? window : globalThis);
