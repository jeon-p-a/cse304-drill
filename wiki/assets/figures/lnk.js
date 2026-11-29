/* 19-8 hard link 와 symbolic link (19강 p.31~42).
 * p.32 link(old, new), ln file file2. p.33 그림: inode 12345 의 Link Count 1 → 2, data block 23567
 * p.34 ls -i: 12345 file, 12345 file2. 둘 사이에 차이가 없다
 * p.35 rm file 뒤에도 cat file2 가 된다. reference count 가 0 이 되면 inode 와 data block 을 해제한다
 * p.36 stat: Links 1 → 2 → 2 → 3 → 2 → 1 → rm file3
 * p.37 hard link 는 다른 partition 의 file 에 만들 수 없다 (inode 번호는 file system 안에서만 유일하다). ln -s
 * p.38 symbolic link 는 세 번째 종류의 file. 그림: inode 13579, block 15213. ⚠️ block 내용 "/dirA/name1" 은 "file" 이어야 한다. "it self" 는 itself 의 오타
 * p.39 ls -al: file2 -> file 은 4바이트, file3 -> alongerfilename 은 15바이트
 * p.40 dangling reference: 원본을 지우면 cat file2: No such file or directory
 * OSTEP 42.14: directory 에는 hard link 를 만들 수 없다 (순환 우려). 보충(POSIX): 열린 file 은 close 할 때까지 해제를 미룬다 */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }
  function title(s) { return L.text(16, 30, s, "fg-t fg-t-b", "start"); }
  function lines(y, arr, cls, gap) { return L.lines(20, y, arr, cls || "fg-t fg-t-sm", "start", gap || 22); }
  var LEGEND = [["pa", "directory 항목"], ["os", "inode"], ["disk", "data block"], ["hl", "바뀐 곳"]];

  // directory 항목 표. rows: [[이름, inode], …], hl: 강조할 줄 번호
  function ents(x, y, rows, hl, w, gone) {
    w = w || 170;
    var o = L.text(x, y - 8, "directory 항목", "fg-t fg-t-sm fg-t-b", "start");
    rows.forEach(function (r, i) {
      var yy = y + i * 28, dim = gone === i;
      o += L.rect(x, yy, 62, 24, "fg-os", 2) + L.text(x + 31, yy + 17, String(r[1]), "fg-t fg-t-sm fg-t-b fg-t-mono" + (dim ? " fg-t-dim" : ""), "middle");
      o += L.rect(x + 64, yy, w - 64, 24, dim ? "fg-free" : "fg-pa", 2) + L.text(x + 72, yy + 17, r[0], "fg-t fg-t-sm fg-t-mono" + (dim ? " fg-t-dim" : ""), "start");
      if (dim) o += L.text(x + w - 8, yy + 17, "✕ 뗐다", "fg-t fg-t-sm fg-t-b fg-t-exc", "end");
      if (hl === i) o += L.rect(x - 3, yy - 3, w + 6, 30, "fg-hl", 4);
    });
    return o;
  }
  // inode 상자. rows: 글자 줄, hl: 강조할 줄
  function inode(x, y, ino, rows, hl, w) {
    w = w || 150;
    var o = L.rect(x, y, w, 30 + rows.length * 24, "fg-os", 4) + L.text(x + w / 2, y + 20, "inode " + ino, "fg-t fg-t-sm fg-t-b fg-t-mono", "middle");
    rows.forEach(function (r, i) {
      o += L.text(x + 12, y + 44 + i * 24, r, "fg-t fg-t-sm fg-t-mono" + (hl === i ? " fg-t-b" : ""), "start");
      if (hl === i) o += L.rect(x + 4, y + 28 + i * 24, w - 8, 22, "fg-hl", 3);
    });
    return o;
  }
  function block(x, y, no, s, w) {
    w = w || 120;
    return L.rect(x, y, w, 52, "fg-disk", 4) + L.text(x + w / 2, y + 20, "block " + no, "fg-t fg-t-sm fg-t-b fg-t-mono", "middle") + L.text(x + w / 2, y + 42, s, "fg-t fg-t-sm fg-t-mono", "middle");
  }
  function term(y, arr) {
    return L.rect(16, y, 428, arr.length * 22 + 14, "fg-reg", 4) + L.lines(26, y + 22, arr, "fg-t fg-t-sm fg-t-mono", "start", 22);
  }
  function arrow(pts, cls) { return L.poly(pts, cls || "fg-line", "ink"); }

  function lnScene() {
    var o = title("ln file file2: 이름을 하나 더 (p.32~33)");
    o += term(46, ["prompt> ln file file2      // link(\"file\", \"file2\")"]);
    o += ents(20, 118, [["file", 12345], ["file2", 12345]], 1);
    o += inode(250, 96, 12345, ["regular file", "Links 1 → 2", "block 23567"], 1, 170);
    o += arrow([[192, 130], [248, 130]]) + arrow([[192, 158], [248, 150]]);
    o += block(280, 220, 23567, "hello", 110) + arrow([[335, 196], [335, 218]]);
    o += lines(310, [
      "• link 는 directory 에 이름을 하나 더 만들고, 원래 file",
      "  과 같은 inode 번호를 적는다 (p.33)",
      "• file 은 전혀 복사하지 않는다 (p.33)",
      "• inode 의 Link Count 가 1 에서 2 로 는다 (p.33 그림)",
      "• 이제 같은 file 에 사람이 읽는 이름이 둘 있다 (p.33)"
    ]);
    return o;
  }
  function lsiScene() {
    var o = title("ls -i: 둘은 같은 file 이다 (p.34)");
    o += term(46, ["prompt> ls -i file file2", "12345 file", "12345 file2"]);
    o += ents(20, 160, [["file", 12345], ["file2", 12345]]);
    o += inode(250, 140, 12345, ["Links 2", "size · 권한 · 시각", "block 23567"], null, 170);
    o += arrow([[192, 172], [248, 172]]) + arrow([[192, 200], [248, 184]]);
    o += lines(300, [
      "• ls -i 는 이름 앞에 inode 번호를 찍는다",
      "• 두 이름의 inode 번호가 같다. 이름만 둘이다 (p.34)",
      "• file 과 file2 사이에는 아무 차이가 없다 (p.34).",
      "  \"원본\" 과 \"사본\" 이 따로 없다",
      "• 둘 다 아래의 metadata(inode)에 대한 link 일 뿐이다"
    ]);
    return o;
  }
  function rmScene() {
    var o = title("rm file: 이름만 뗀다 (p.35)");
    o += term(46, ["prompt> rm file", "prompt> cat file2        // 여전히 읽힌다", "hello"]);
    o += ents(20, 160, [["file", 12345], ["file2", 12345]], null, 170, 0);
    o += inode(250, 140, 12345, ["Links 2 → 1", "block 23567"], 0, 170);
    o += arrow([[192, 200], [248, 180]]);
    o += lines(270, [
      "• rm 은 unlink 를 부른다. 이름과 inode 의 연결을 끊고",
      "  reference count 를 1 줄인다 (p.35)",
      "• reference count 는 이 inode 에 이어진 이름의 수다",
      "• 0 이 되면 file system 이 inode 와 data block 을",
      "  해제한다. 그때 정말로 \"delete\" 된다 (p.35)",
      "• 그래서 이름이 unlink 다. 19-7 의 질문에 대한 답이다",
      "• 보충: 아직 열고 있는 프로세스가 있으면 close 할",
      "  때까지 해제를 미룬다 (POSIX)"
    ]);
    return o;
  }
  var TRACE = [["echo hello > file", 1], ["ln file file2", 2], ["(stat file2)", 2], ["ln file2 file3", 3], ["rm file", 2], ["rm file2", 1], ["rm file3", 0]];
  function statScene() {
    var o = title("stat 으로 본 Links (p.36)");
    TRACE.forEach(function (t, i) {
      var y = 52 + i * 34, z = t[1] === 0;
      o += L.rect(20, y, 190, 28, "fg-reg", 3) + L.text(30, y + 19, t[0], "fg-t fg-t-sm fg-t-mono", "start");
      for (var k = 0; k < t[1]; k++) o += L.rect(224 + k * 34, y + 2, 30, 24, "fg-pa", 2);
      o += L.text(340, y + 19, z ? "Links 0 → 해제" : "Links " + t[1], "fg-t fg-t-sm fg-t-b" + (z ? " fg-t-exc" : ""), "start");
    });
    o += lines(310, [
      "• Inode 는 줄곧 67158084 그대로다. 바뀌는 것은 Links 다",
      "• ln 할 때마다 1 씩 늘고, rm 할 때마다 1 씩 준다",
      "• file2 를 stat 해도 같은 inode 라 Links 는 같다 (p.36)",
      "• 마지막 rm file3 에서 0 이 되어 inode 와 data 가",
      "  해제된다. 슬라이드는 이 줄의 stat 을 보이지 않는다"
    ]);
    return o;
  }
  function limitScene() {
    var o = title("hard link 의 한계 (p.37, OSTEP)");
    o += L.rect(16, 50, 205, 120, "fg-reg", 4) + L.text(118, 72, "file system A ( / )", "fg-t fg-t-sm fg-t-b", "middle");
    o += inode(40, 84, 12345, ["notes.txt"], null, 156);
    o += L.rect(239, 50, 205, 120, "fg-reg", 4) + L.text(341, 72, "file system B (/mnt/usb)", "fg-t fg-t-sm fg-t-b", "middle");
    o += inode(263, 84, 12345, ["photo.jpg"], null, 156);
    o += L.text(230, 196, "12345 만 적으면 어느 쪽인지 모른다", "fg-t fg-t-sm fg-t-b fg-t-exc", "middle");
    o += lines(232, [
      "• hard link 는 항목에 inode 번호만 적는다",
      "• inode 번호는 file system 하나 안에서만 유일하다.",
      "  그래서 다른 partition 의 file 에는 hard link 를 만들",
      "  수 없다 (p.37)",
      "• directory 에도 hard link 를 만들 수 없다. directory",
      "  tree 에 순환이 생길까 봐서다 (OSTEP 42.14)",
      "• 이 한계 때문에 symbolic link 가 쓸모 있다 (p.37)"
    ]);
    return o;
  }
  function symScene() {
    var o = title("ln -s file file2: 세 번째 종류의 file (p.37~38)");
    o += ents(20, 66, [["file", 12345], ["file2", 13579]], 1);
    o += inode(20, 140, 12345, ["regular file", "Links 1", "block 23567"], null, 150);
    o += inode(270, 140, 13579, ["symbolic link", "Links 1", "block 15213"], 0, 170);
    o += block(30, 270, 23567, "hello", 130) + block(290, 270, 15213, "\"file\"", 130);
    o += arrow([[80, 92], [80, 138]]) + arrow([[192, 120], [330, 120], [330, 138]]);
    o += arrow([[95, 244], [95, 268]]) + arrow([[355, 244], [355, 268]]);
    o += arrow([[422, 296], [448, 296], [448, 78], [194, 78]], "fg-line fg-line-exc");
    o += L.text(440, 340, "경로를 다시 따라간다", "fg-t fg-t-sm fg-t-exc", "end");
    o += lines(370, [
      "• file2 는 자기 inode(13579)를 가진 별개의 file 이다",
      "• data 에 대상의 경로 \"file\" 을 담는다. 열면 그 경로를",
      "  다시 따라간다. file 의 Links 는 1 그대로다",
      "• ⚠️ p.38 그림의 \"/dirA/name1\" 은 \"file\" 이어야 한다"
    ]);
    return o;
  }
  function sizeScene() {
    var o = title("symbolic link 의 크기 = 경로 길이 (p.39)");
    o += term(46, ["-rw-r----- 1 remzi remzi  6 … file", "lrwxrwxrwx 1 remzi remzi  4 … file2 -> file", "-rw-r----- 1 remzi remzi  6 … alongerfilename", "lrwxrwxrwx 1 remzi remzi 15 … file3 -> alongerfilename"]);
    var cs = "file".split(""), cl = "alongerfilename".split("");
    cs.forEach(function (c, i) { o += L.rect(20 + i * 26, 170, 24, 26, "fg-disk", 2) + L.text(32 + i * 26, 188, c, "fg-t fg-t-sm fg-t-mono", "middle"); });
    o += L.text(130, 188, "→ 4바이트", "fg-t fg-t-sm fg-t-b", "start");
    cl.forEach(function (c, i) { o += L.rect(20 + i * 26, 212, 24, 26, "fg-disk", 2) + L.text(32 + i * 26, 230, c, "fg-t fg-t-sm fg-t-mono", "middle"); });
    o += L.text(416, 262, "→ 15바이트", "fg-t fg-t-sm fg-t-b", "end");
    o += lines(296, [
      "• symbolic link 는 대상의 경로를 data 로 담는다 (p.39)",
      "• 그래서 크기가 경로의 바이트 수다. \"file\" 은 4,",
      "  \"alongerfilename\" 은 15 다 (p.39)",
      "• 첫 글자: - 는 일반 file, d 는 directory, l 은",
      "  symbolic link 다 (OSTEP)",
      "• hello 를 담은 file 은 6바이트다. 대상의 크기와 상관없다"
    ]);
    return o;
  }
  function danglingScene() {
    var o = title("dangling reference (p.40)");
    o += term(46, ["prompt> rm file", "prompt> cat file2", "cat: file2: No such file or directory"]);
    o += ents(20, 160, [["file", 12345], ["file2", 13579]], null, 170, 0);
    o += inode(250, 140, 13579, ["symbolic link", "block 15213"], null, 170);
    o += block(275, 240, 15213, "\"file\"", 120);
    o += arrow([[335, 218], [335, 238]]) + arrow([[192, 200], [248, 170]]);
    o += L.text(240, 320, "\"file\" 을 따라가도 그런 이름이 없다", "fg-t fg-t-sm fg-t-b fg-t-exc", "middle");
    o += lines(350, [
      "• 원본 이름을 지우면 symbolic link 는 아무것도 가리키지",
      "  않는다. 이것이 dangling reference 다 (p.40)",
      "• symbolic link 는 이름(경로)으로 가리키므로 Links 를",
      "  늘리지 않는다. 그래서 원본이 지워지는 것을 막지 못한다",
      "• hard link 라면 file2 로 계속 읽혔을 것이다 (p.35)"
    ]);
    return o;
  }
  function core() {
    var o = title("hard link 와 symbolic link");
    o += L.text(20, 62, "hard link: ln file file2", "fg-t fg-t-sm fg-t-b", "start");
    o += ents(20, 86, [["file", 12345], ["file2", 12345]], null, 160);
    o += inode(260, 72, 12345, ["Links 2"], null, 150) + arrow([[182, 98], [258, 92]]) + arrow([[182, 126], [258, 100]]);
    o += L.text(20, 196, "symbolic link: ln -s file file2", "fg-t fg-t-sm fg-t-b", "start");
    o += ents(20, 220, [["file", 12345], ["file2", 13579]], null, 160);
    o += inode(260, 206, 13579, ["data \"file\""], null, 150) + arrow([[182, 260], [258, 230]]);
    o += lines(320, [
      "• hard link: 같은 inode 에 이름을 더한다. Links 가 는다",
      "• symbolic link: 경로를 담은 새 file. Links 는 그대로다",
      "• 원본 이름을 지우면 hard link 는 그대로 읽히고,",
      "  symbolic link 는 dangling 이 된다"
    ]);
    return o;
  }

  F["lnk-main"] = {
    title: "이름 하나에 file 하나가 아니다",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "ln", caption: "① link 는 같은 inode 번호를 적은 이름을 하나 더 만든다. file 은 복사하지 않는다 (p.32~33).", svg: L.svg(W, H, lnScene() + calc("Link Count 1 → 2")) },
      { id: "2", label: "②", short: "ls -i", caption: "② 두 이름의 inode 번호가 같다. 둘 사이에 차이가 없다 (p.34).", svg: L.svg(W, H, lsiScene() + calc("file = file2 = inode 12345")) },
      { id: "3", label: "③", short: "unlink", caption: "③ rm 은 이름 하나를 떼고 reference count 를 줄인다. 0 이 되어야 정말 지워진다 (p.35).", svg: L.svg(W, H, rmScene() + calc("0 이 되면 inode · data 해제")) },
      { id: "4", label: "④", short: "Links 추적", caption: "④ ln 마다 Links 가 1 늘고 rm 마다 1 준다 (p.36).", svg: L.svg(W, H, statScene() + calc("1 → 2 → 3 → 2 → 1 → 0")) },
      { id: "5", label: "⑤", short: "한계", caption: "⑤ inode 번호는 file system 안에서만 유일해서, 다른 partition 에는 hard link 를 만들 수 없다 (p.37).", svg: L.svg(W, H, limitScene() + calc("다른 partition · directory 는 안 된다")) },
      { id: "6", label: "⑥", short: "symbolic link", caption: "⑥ symbolic link 는 대상의 경로를 data 로 담은 별개의 file 이다 (p.37~38).", svg: L.svg(W, H, symScene() + calc("file2 → \"file\" → inode 12345")) },
      { id: "7", label: "⑦", short: "크기", caption: "⑦ symbolic link 의 크기는 담은 경로의 길이다 (p.39).", svg: L.svg(W, H, sizeScene() + calc("크기 = 경로 바이트 수")) },
      { id: "8", label: "⑧", short: "dangling", caption: "⑧ 원본을 지우면 symbolic link 는 아무것도 가리키지 않는다 (p.40).", svg: L.svg(W, H, danglingScene() + calc("No such file or directory")) }
    ]
  };
  F["lnk-core"] = {
    title: "hard link 와 symbolic link",
    legend: LEGEND,
    scenes: [{ id: "0", caption: "hard link 는 같은 inode 에 이름을 더하고, symbolic link 는 경로를 담은 새 file 을 만든다 (p.33, p.38).", svg: L.svg(W, H, core() + calc("Links 가 느나, 경로를 담나")) }]
  };

  // ── 예측: Links · symbolic link 크기 · cat 결과
  function sim() {
    var E = {}, I = {}, next = 100;
    function cat(n) {
      var e = E[n]; if (e === undefined) return "No such file or directory";
      var nd = I[e]; if (nd.type === "sym") return cat(nd.data);
      return nd.data;
    }
    return {
      E: E, I: I, cat: cat,
      echo: function (n, s) { var i = next++; I[i] = { type: "reg", nlink: 1, data: s }; E[n] = i; },
      ln: function (a, b) { E[b] = E[a]; I[E[a]].nlink++; },
      lns: function (a, b) { var i = next++; I[i] = { type: "sym", nlink: 1, data: a }; E[b] = i; },
      rm: function (n) { var i = E[n]; delete E[n]; if (--I[i].nlink === 0) delete I[i]; }
    };
  }
  g.LNK19 = { sim: sim };
  var CODE = ["echo hi > notes", "ln notes n2", "ln -s notes s1", "rm notes", "cat n2", "cat s1", "ln n2 notes", "cat s1"];
  var OPS = [["echo", "notes", "hi"], ["ln", "notes", "n2"], ["lns", "notes", "s1"], ["rm", "notes"], ["cat", "n2"], ["cat", "s1"], ["ln", "n2", "notes"], ["cat", "s1"]];
  var s = sim(), ST = [], OUT = [];
  function snap() { var e = {}, i = {}; Object.keys(s.E).forEach(function (k) { e[k] = s.E[k]; }); Object.keys(s.I).forEach(function (k) { i[k] = { type: s.I[k].type, nlink: s.I[k].nlink, data: s.I[k].data }; }); return { E: e, I: i }; }
  ST.push(snap());
  OPS.forEach(function (op) { OUT.push(op[0] === "cat" ? s.cat(op[1]) : (s[op[0]](op[1], op[2]), null)); ST.push(snap()); });
  // [굵은 첫 줄, 끝 줄, 묻는 것, 질문]
  var ASK = [[1, 1, ["nlink", "notes"], "notes 의 Links = ?"], [2, 2, ["nlink", "notes"], "notes 의 Links = ?"], [2, 2, ["size", "s1"], "s1 의 크기 = ? 바이트"], [3, 3, ["nlink", "n2"], "n2 의 Links = ?"], [4, 4, ["out"], "cat n2 의 출력 = ?"], [5, 5, ["out"], "cat s1 의 출력 = ?"], [6, 7, ["out"], "cat s1 의 출력 = ?"]];
  var ANS = ASK.map(function (a) {
    var st = ST[a[1] + 1];
    if (a[2][0] === "nlink") return st.I[st.E[a[2][1]]].nlink;
    if (a[2][0] === "size") return st.I[st.E[a[2][1]]].data.length;
    return OUT[a[1]];
  });
  function prog(from, to) {
    var o = L.rect(16, 46, 428, 22 * CODE.length + 18, "fg-reg", 4);
    CODE.forEach(function (c, i) { o += L.text(28, 66 + i * 22, "prompt> " + c, "fg-t fg-t-sm fg-t-mono" + (i >= from && i <= to ? " fg-t-b" : i > to ? " fg-t-dim" : ""), "start"); });
    return o;
  }
  // 상태: 항목 표와 inode 상자. hideSym: s1 의 data 를 가린다
  function state(st, hlIno, hideSym, out) {
    var names = Object.keys(st.E), o = ents(16, 266, names.map(function (n) { return [n, st.E[n]]; }), null, 150);
    Object.keys(st.I).forEach(function (k, i) {
      var nd = st.I[k], y = 252 + i * 112, ino = Number(k);
      var rows = nd.type === "sym" ? ["symbolic link", "Links " + nd.nlink, hideSym ? "data ?" : "data \"" + nd.data + "\""] : ["regular file", "Links " + nd.nlink, "data \"" + nd.data + "\""];
      o += inode(250, y, ino, rows, hlIno === ino ? (nd.type === "sym" ? 2 : 1) : null, 190);
    });
    if (out) o += L.text(20, 420, out, "fg-t fg-t-sm fg-t-b fg-t-mono", "start");
    return o;
  }
  var x = { title: "link 따라가기", legend: LEGEND, scenes: [] };
  ASK.forEach(function (a, i) {
    var before = ST[a[0]], after = ST[a[1] + 1], q = a[3], kind = a[2][0];
    var hl = kind === "out" ? null : after.E[a[2][1]];
    var qsvg = title(q) + prog(a[0], a[1]) + state(before, null, false) + calc(q);
    var out = kind === "out" ? "→ " + ANS[i] : "";
    var cap = kind === "nlink" ? "Links 는 이 inode 를 가리키는 이름의 수다. symbolic link 는 이름으로 가리키므로 세지 않는다."
      : kind === "size" ? "s1 은 경로 \"notes\" 다섯 글자를 data 로 담는다."
      : ANS[i] === "hi" ? "이름을 따라가 inode 100 의 data 를 읽는다." : "s1 이 담은 경로 notes 라는 이름이 directory 에 없다. dangling reference 다.";
    x.scenes.push({ id: "q" + (i + 1), caption: "표와 상자는 굵은 줄을 실행하기 전의 상태다. 새 inode 는 100 번부터 받는다.", svg: L.svg(W, H, qsvg) });
    x.scenes.push({ id: "a" + (i + 1), caption: cap, svg: L.svg(W, H, title(q) + prog(a[0], a[1]) + state(after, hl, false, out) + calc(q.replace("?", String(ANS[i])))) });
  });
  F["lnk-x"] = x;
  var CATS = ["hi", "No such file or directory"];
  P["lnk-x"] = {
    fig: "lnk-x",
    placeholder: "답",
    formatHint: "숫자는 정수로 적는다. cat 의 출력은 보기에서 고른다.",
    steps: [
      { id: "1", answer: ANS[0], text: "ln notes n2 뒤 notes 의 Links 는?", ok: "맞다. 같은 inode 100 에 이름이 둘이다.", no: "아니다. hard link 는 같은 inode 에 이름을 하나 더한다. Links 가 1 늘어난다." },
      { id: "2", answer: ANS[1], text: "ln -s notes s1 뒤 notes 의 Links 는?", ok: "맞다. symbolic link 는 별개의 inode(101)를 만든다. notes 의 Links 는 그대로다.", no: "아니다. s1 은 경로를 담은 새 file 이다. inode 100 을 가리키는 이름은 여전히 notes 와 n2 둘이다.", hints: [[3, "symbolic link 는 Links 를 늘리지 않는다. 새 inode 를 만든다."]] },
      { id: "3", answer: ANS[2], text: "ls -l 로 본 s1 의 크기는 몇 바이트인가?", ok: "맞다. 경로 \"notes\" 다섯 글자다 (p.39).", no: "아니다. symbolic link 의 크기는 담은 경로의 길이다. \"notes\" 의 글자 수를 센다.", hints: [[3, "그것은 대상 file(hi + 줄바꿈)의 크기다. s1 은 경로만 담는다."]] },
      { id: "4", answer: ANS[3], text: "rm notes 뒤 n2 의 Links 는?", ok: "맞다. 이름 notes 를 떼어 2 에서 1 이 된다. 0 이 아니라 지워지지 않는다.", no: "아니다. rm 은 이름 하나를 떼고 Links 를 1 줄인다 (p.35)." },
      { id: "5", answer: ANS[4], choices: CATS, text: "cat n2 의 출력은?", ok: "맞다. n2 는 inode 100 을 직접 가리킨다. Links 가 1 이라 아직 살아 있다 (p.35).", no: "아니다. hard link 는 inode 를 직접 가리킨다. notes 를 지워도 n2 로 읽힌다." },
      { id: "6", answer: ANS[5], choices: CATS, text: "cat s1 의 출력은?", ok: "맞다. s1 이 담은 경로 notes 가 없다. dangling reference 다 (p.40).", no: "아니다. s1 은 inode 가 아니라 이름 notes 를 담는다. 그 이름이 지워졌다." },
      { id: "7", answer: ANS[6], choices: CATS, text: "ln n2 notes 로 이름 notes 를 다시 만든 뒤 cat s1 의 출력은?", ok: "맞다. s1 은 열 때마다 경로 notes 를 다시 따라간다. 그 이름이 다시 생겼으니 읽힌다.", no: "아니다. symbolic link 는 열 때마다 담은 경로를 새로 찾는다. 지금은 notes 가 inode 100 을 가리킨다." }
    ],
    summary: "hard link 는 같은 inode 에 이름을 더해 Links 를 늘린다. 이름을 모두 떼야 file 이 지워진다. symbolic link 는 경로를 담은 별개의 file 이라 Links 를 늘리지 않고, 열 때마다 그 경로를 다시 따라간다. 경로가 없으면 dangling reference 다."
  };
})(typeof window !== "undefined" ? window : globalThis);
