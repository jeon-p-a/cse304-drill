/* 19-7 directory API: unlink · mkdir · readdir · rmdir (19강 p.27~30).
 * p.27 strace rm foo → unlink("foo") = 0. 왜 remove 나 delete 가 아니라 unlink 인가 → 19-8
 * p.28 strace mkdir foo → mkdir("foo", 0777) = 0. 빈 directory 에도 . 과 .. 이 있다
 *      ls -al: drwxr-x--- 2 … ./ , drwxr-x--- 26 … ../  (link count 2 와 26)
 * p.29 opendir · readdir · closedir, struct dirent. ⚠️ "outthe" · "next direct" 는 out the · next dirent 의 오타다
 * p.30 rmdir 는 빈 directory(. 과 .. 만 있음)에서만 성공한다
 * OSTEP 42.10 directory 에는 직접 쓸 수 없다. 42.11 ls -l 은 항목마다 stat 을 부른다. 42.12 rmdir 이 빈 directory 만 받는 까닭
 * 보충(Unix 관례): directory 의 link count = 그 inode 를 가리키는 directory 항목 수 = 2 + 하위 directory 수 */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }
  function title(s) { return L.text(16, 30, s, "fg-t fg-t-b", "start"); }
  function lines(y, arr, cls, gap) { return L.lines(20, y, arr, cls || "fg-t fg-t-sm", "start", gap || 22); }
  var LEGEND = [["pa", "directory 항목"], ["os", "inode 번호"], ["hl", "그 inode 를 가리키는 항목"], ["exc", "실패"]];

  // 작은 file system 흉내. inode 번호를 차례로 준다. cwd 는 7 번, 그 부모는 2 번
  function fs() {
    var next = 40, D = { "": { ino: 7, ents: [[".", 7], ["..", 2]] } };
    function parent(p) { var i = p.lastIndexOf("/"); return i < 0 ? "" : p.slice(0, i); }
    function base(p) { return p.slice(p.lastIndexOf("/") + 1); }
    var api = {
      D: D,
      mkdir: function (p) { var ino = next++, pp = D[parent(p)]; pp.ents.push([base(p), ino]); D[p] = { ino: ino, ents: [[".", ino], ["..", pp.ino]] }; return 0; },
      creat: function (p) { var ino = next++; D[parent(p)].ents.push([base(p), ino]); return 0; },
      unlink: function (p) { var pp = D[parent(p)]; pp.ents = pp.ents.filter(function (e) { return e[0] !== base(p); }); return 0; },
      rmdir: function (p) { if (D[p].ents.length > 2) return -1; api.unlink(p); delete D[p]; return 0; },
      // link count = 그 inode 를 가리키는 directory 항목 수 (모든 directory 를 센다. cwd 7 의 부모 2 는 그림 밖이라 1 을 더한다)
      nlink: function (ino) { var n = ino === 7 ? 1 : 0; Object.keys(D).forEach(function (k) { D[k].ents.forEach(function (e) { if (e[1] === ino) n++; }); }); return n; },
      list: function (p) { return D[p].ents.slice(); }
    };
    return api;
  }
  g.DAPI19 = { fs: fs };

  // directory 표. rows: [[이름, inode], …], hl: 강조할 inode 번호
  function tbl(x, y, name, rows, hl, w) {
    w = w || 130;
    var o = L.text(x, y - 8, name, "fg-t fg-t-sm fg-t-b", "start");
    rows.forEach(function (r, i) {
      var yy = y + i * 26;
      o += L.rect(x, yy, w - 48, 22, "fg-pa", 2) + L.text(x + 8, yy + 16, r[0], "fg-t fg-t-sm fg-t-mono", "start");
      o += L.rect(x + w - 46, yy, 46, 22, "fg-os", 2) + L.text(x + w - 23, yy + 16, String(r[1]), "fg-t fg-t-sm fg-t-b fg-t-mono", "middle");
      if (hl !== undefined && r[1] === hl && r[0] !== undefined) o += L.rect(x - 3, yy - 3, w + 6, 28, "fg-hl", 4);
    });
    return o;
  }
  function term(y, arr, h) {
    var o = L.rect(16, y, 428, h || arr.length * 22 + 14, "fg-reg", 4);
    return o + L.lines(26, y + 22, arr, "fg-t fg-t-sm fg-t-mono", "start", 22);
  }

  function unlinkScene() {
    var o = title("unlink: directory 에서 이름을 뗀다 (p.27)");
    o += term(46, ["prompt> strace rm foo", "unlink(\"foo\")   = 0     // 성공하면 0"]);
    o += tbl(30, 140, "rm 전 (cwd, inode 7)", [[".", 7], ["..", 2], ["foo", 11], ["memo", 12]], 11, 160);
    o += L.poly([[200, 190], [250, 190]], "fg-line", "ink");
    o += tbl(270, 140, "rm 뒤", [[".", 7], ["..", 2], ["memo", 12]], undefined, 160);
    o += lines(280, [
      "• rm 은 unlink() 를 불러 file 을 지운다 (p.27)",
      "• unlink 는 directory 에서 foo → 11 항목을 뗀다",
      "• 왜 remove 나 delete 가 아니라 unlink 일까?",
      "  슬라이드는 \"later\" 라고 미룬다 → 19-8 hard link",
      "• 미리 보기: inode 11 을 가리키는 이름이 더 없을 때만",
      "  inode 와 data 가 정말 지워진다"
    ]);
    return o;
  }
  function mkdirScene() {
    var f = fs(); f.mkdir("foo");
    var o = title("mkdir: 빈 directory 에도 항목이 둘 (p.28)");
    o += term(46, ["prompt> strace mkdir foo", "mkdir(\"foo\", 0777)   = 0"]);
    o += tbl(30, 140, "cwd (inode 7)", f.list(""), undefined, 160);
    o += tbl(270, 140, "foo (inode 40)", f.list("foo"), undefined, 160);
    o += L.poly([[192, 192], [266, 152]], "fg-line fg-line-os", "os");
    o += lines(260, [
      "• mkdir() 이 directory 를 만든다 (p.28)",
      "• 갓 만든 directory 는 비어 있다. 그래도 항목이 둘 있다:",
      "  . 은 자기 자신(40), .. 은 부모(7)를 가리킨다 (p.28)",
      "• ls -a 로 보면 ./ 과 ../ 이 나온다 (p.28)",
      "• 0777 은 권한(19-3)이다. 실제로는 umask 가 일부를",
      "  끈다 (보충). p.28 의 drwxr-x--- 는 750 이다"
    ]);
    return o;
  }
  function lsal() {
    var f = fs(); f.mkdir("foo");
    var o = title("ls -al 의 2 와 26: link count (p.28)");
    o += term(46, ["prompt> ls -al", "drwxr-x---  2 remzi remzi    6 … ./", "drwxr-x--- 26 remzi remzi 4096 … ../"]);
    o += tbl(30, 160, "cwd (inode 7)", f.list(""), 40, 160);
    o += tbl(270, 160, "foo (inode 40)", f.list("foo"), 40, 160);
    o += L.text(270, 230, "inode 40 을 가리키는 항목: 2개", "fg-t fg-t-sm fg-t-b fg-t-os", "start");
    o += lines(270, [
      "• 둘째 칸이 link count, 곧 그 inode 를 가리키는 이름의",
      "  수다 (19-6 의 st_nlink)",
      "• foo 를 가리키는 것은 부모의 foo 항목과 자기 . 이다 → 2",
      "• 하위 directory 가 생기면 그 .. 도 foo 를 가리킨다",
      "• 그래서 directory 의 link count = 2 + 하위 directory 수",
      "  (Unix 관례, 보충). 26 이면 하위 directory 가 24개다"
    ]);
    return o;
  }
  function noWrite() {
    var o = title("directory 에는 직접 쓸 수 없다 (OSTEP)");
    var R = [["creat · open(O_CREAT)", "항목 추가"], ["mkdir", "항목 추가 + 새 directory"], ["unlink", "항목 제거"], ["rmdir", "항목 제거 + directory 제거"], ["rename", "항목 이름 변경 (19-6)"], ["link", "항목 추가 (19-8)"]];
    o += L.rect(16, 48, 428, 34, "fg-exc", 4) + L.text(230, 70, "write(dir_fd, …)  → 허용하지 않는다", "fg-t fg-t-sm fg-t-b fg-t-mono", "middle");
    R.forEach(function (r, i) {
      var y = 100 + i * 32;
      o += L.rect(16, y, 200, 26, "fg-reg", 3) + L.text(26, y + 18, r[0], "fg-t fg-t-sm fg-t-mono", "start") + L.text(232, y + 18, "→ " + r[1], "fg-t fg-t-sm", "start");
    });
    o += lines(316, [
      "• directory 는 file system 의 metadata 로 다룬다",
      "• 그래서 사용자가 내용을 직접 쓰지 못한다. 위의 system",
      "  call 로만 간접적으로 바뀐다 (OSTEP 42.10)",
      "• 덕분에 directory 의 형식이 언제나 file system 이",
      "  예상한 모양으로 유지된다"
    ]);
    return o;
  }
  function readdirScene() {
    var o = title("readdir: 항목을 하나씩 읽는다 (p.29)");
    o += term(46, ["DIR *dp = opendir(\".\");", "struct dirent *d;", "while ((d = readdir(dp)) != NULL)", "    printf(\"%d %s\\n\", (int) d->d_ino, d->d_name);", "closedir(dp);"]);
    o += L.text(20, 196, "출력 (cwd 에 foo · memo 가 있을 때)", "fg-t fg-t-sm fg-t-b", "start");
    o += term(206, ["7 .", "2 ..", "40 foo", "12 memo"]);
    o += lines(330, [
      "• ls 가 하는 일이 이것이다 (p.29)",
      "• directory 는 open 대신 opendir 로 연다. readdir 가",
      "  항목 하나를 돌려주고, 끝이면 NULL 이다",
      "• . 과 .. 도 항목이라 함께 나온다",
      "• 출력은 inode 번호와 이름, 곧 directory 항목 그대로다"
    ]);
    return o;
  }
  function direntScene() {
    var o = title("struct dirent: 항목에 든 것 (p.29)");
    var R = [["d_name[256]", "이름"], ["d_ino", "inode 번호"], ["d_off", "다음 dirent 까지의 offset"], ["d_reclen", "이 기록의 길이"], ["d_type", "file 의 종류"]];
    R.forEach(function (r, i) {
      var y = 50 + i * 30, k = i < 2;
      o += L.rect(20, y, 150, 26, k ? "fg-os" : "fg-cell", 2) + L.text(30, y + 18, r[0], "fg-t fg-t-sm fg-t-mono" + (k ? " fg-t-b" : ""), "start") + L.text(184, y + 18, r[1], "fg-t fg-t-sm" + (k ? " fg-t-b" : ""), "start");
    });
    o += lines(230, [
      "• directory 항목의 핵심은 이름 → inode 번호다",
      "• 크기 · 권한 · 소유자는 dirent 에 없다. inode 에 있다",
      "• 그래서 ls -l 은 항목마다 stat() 을 불러 그 정보를",
      "  더 얻는다 (OSTEP 42.11, 19-6)",
      "• ⚠️ p.29 의 \"next direct\" 는 dirent 의 오타다.",
      "  코드 주석의 \"outthe\" 도 out the 의 오타다"
    ]);
    return o;
  }
  function rmdirScene() {
    var f = fs(); f.mkdir("d"); f.creat("d/f");
    var o = title("rmdir: 빈 directory 만 지운다 (p.30)");
    o += tbl(30, 70, "d (inode 40)", f.list("d"), undefined, 160);
    o += L.rect(240, 62, 204, 44, "fg-exc", 4) + L.text(342, 90, "rmdir(\"d\") = -1", "fg-t fg-t-sm fg-t-b fg-t-mono", "middle");
    o += L.text(342, 126, "f 가 남아 있어 실패한다", "fg-t fg-t-sm", "middle");
    o += lines(200, [
      "• rmdir() 은 directory 가 비어 있어야 한다 (p.30)",
      "• 비었다는 것은 . 과 .. 만 있다는 뜻이다 (p.30)",
      "• 비지 않은 directory 에 부르면 실패한다 (p.30)",
      "• 까닭: 한 번에 아주 많은 data 를 지울 수 있어 위험하다",
      "  (OSTEP 42.12)",
      "• 그래서 rm -rf 는 안쪽부터 unlink · rmdir 를 차례로",
      "  부른다. 먼저 unlink(\"d/f\"), 그다음 rmdir(\"d\")"
    ]);
    return o;
  }
  function core() {
    var o = title("file 과 directory 의 API (p.27~30)");
    var R = [["", "file", "directory"], ["만들기", "open(O_CREAT)", "mkdir"], ["읽기", "read", "opendir · readdir"], ["지우기", "unlink", "rmdir (빈 것만)"], ["이름 바꾸기", "rename", "rename"]];
    R.forEach(function (r, i) {
      var y = 50 + i * 34, hd = i === 0;
      o += L.rect(16, y, 100, 30, hd ? "fg-reg" : "fg-cell", 2) + L.text(26, y + 20, r[0], "fg-t fg-t-sm fg-t-b", "start");
      o += L.rect(120, y, 160, 30, hd ? "fg-reg" : "fg-pa", 2) + L.text(130, y + 20, r[1], "fg-t fg-t-sm fg-t-mono" + (hd ? " fg-t-b" : ""), "start");
      o += L.rect(284, y, 160, 30, hd ? "fg-reg" : "fg-pa", 2) + L.text(294, y + 20, r[2], "fg-t fg-t-sm fg-t-mono" + (hd ? " fg-t-b" : ""), "start");
    });
    o += lines(250, [
      "• 빈 directory 에도 . 과 .. 이 있다",
      "• directory 에 직접 write 할 수는 없다",
      "• dirent = 이름 + inode 번호 (+ 몇 가지)"
    ]);
    return o;
  }

  F["dapi-main"] = {
    title: "directory 를 만들고, 읽고, 지운다",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "unlink", caption: "① rm 은 unlink 로 directory 에서 이름 항목을 뗀다. 왜 이 이름인지는 19-8 에서 본다 (p.27).", svg: L.svg(W, H, unlinkScene() + calc("unlink(\"foo\") = 0")) },
      { id: "2", label: "②", short: "mkdir", caption: "② mkdir 로 만든 빈 directory 에도 . 과 .. 두 항목이 있다 (p.28).", svg: L.svg(W, H, mkdirScene() + calc("foo: . → 40, .. → 7")) },
      { id: "3", label: "③", short: "link count", caption: "③ ls -al 의 2 와 26 은 그 directory 를 가리키는 항목의 수다 (p.28, Unix 관례 보충).", svg: L.svg(W, H, lsal() + calc("2 + 하위 directory 수")) },
      { id: "4", label: "④", short: "직접 쓰기 금지", caption: "④ directory 에는 직접 쓸 수 없다. 만들고 지우는 system call 이 간접적으로 바꾼다 (OSTEP 42.10).", svg: L.svg(W, H, noWrite() + calc("directory 는 간접적으로만 바뀐다")) },
      { id: "5", label: "⑤", short: "readdir", caption: "⑤ opendir · readdir · closedir 로 항목을 하나씩 읽는다. ls 가 하는 일이다 (p.29).", svg: L.svg(W, H, readdirScene() + calc("readdir → 항목 하나, 끝이면 NULL")) },
      { id: "6", label: "⑥", short: "dirent", caption: "⑥ struct dirent 에는 이름과 inode 번호 정도만 있다. 나머지는 stat 으로 얻는다 (p.29).", svg: L.svg(W, H, direntScene() + calc("dirent = 이름 → inode 번호")) },
      { id: "7", label: "⑦", short: "rmdir", caption: "⑦ rmdir 는 . 과 .. 만 남은 빈 directory 에서만 성공한다 (p.30).", svg: L.svg(W, H, rmdirScene() + calc("비어 있지 않으면 -1")) }
    ]
  };
  F["dapi-core"] = {
    title: "directory API",
    legend: LEGEND,
    scenes: [{ id: "0", caption: "file 과 directory 는 만들고, 읽고, 지우는 system call 이 서로 다르다 (p.27~30).", svg: L.svg(W, H, core() + calc("mkdir · readdir · rmdir")) }]
  };

  // ── 예측: link count · readdir 항목 수 · rmdir 결과
  var CODE = ["mkdir(\"d\", 0777);", "mkdir(\"d/a\", 0777);", "mkdir(\"d/b\", 0777);", "creat(\"d/f\", 0644);", "/* opendir(\"d\") 로 끝까지 readdir 한다 */", "r = rmdir(\"d\");", "unlink(\"d/f\");", "rmdir(\"d/a\");"];
  var OPS = [["mkdir", "d"], ["mkdir", "d/a"], ["mkdir", "d/b"], ["creat", "d/f"], ["readdir", "d"], ["rmdir", "d"], ["unlink", "d/f"], ["rmdir", "d/a"]];
  // 줄마다 실행 뒤의 상태를 찍어 둔다
  var S = [], RET = [], f = fs();
  function snap() { var o = {}; Object.keys(f.D).forEach(function (k) { o[k] = f.D[k].ents.slice(); }); return o; }
  S.push(snap());
  OPS.forEach(function (op) { RET.push(op[0] === "readdir" ? f.list(op[1]).length : f[op[0]](op[1])); S.push(snap()); });
  function nl(st, ino) { var n = ino === 7 ? 1 : 0; Object.keys(st).forEach(function (k) { st[k].forEach(function (e) { if (e[1] === ino) n++; }); }); return n; }
  // [굵게 칠할 첫 줄, 끝 줄, 묻는 것, 질문]
  var ASK = [[0, 0, "nlink", "d 의 link count = ?"], [1, 2, "nlink", "d 의 link count = ?"], [3, 3, "nlink", "d 의 link count = ?"], [4, 4, "count", "readdir 가 돌려주는 항목 수 = ?"], [5, 5, "rmdir", "rmdir(\"d\") 는?"], [6, 7, "nlink", "d 의 link count = ?"]];
  var ANS = ASK.map(function (a) { return a[2] === "nlink" ? nl(S[a[1] + 1], 40) : a[2] === "count" ? RET[a[1]] : (RET[a[1]] === 0 ? "성공" : "실패"); });
  function prog(from, to) {
    var o = L.rect(16, 46, 428, 22 * CODE.length + 18, "fg-reg", 4);
    CODE.forEach(function (c, i) { o += L.text(28, 66 + i * 22, c, "fg-t fg-t-sm fg-t-mono" + (i >= from && i <= to ? " fg-t-b" : i > to ? " fg-t-dim" : ""), "start"); });
    return o;
  }
  // 상태 그림: cwd · d · d/a · d/b 의 표
  function state(st, hl) {
    var o = tbl(16, 290, "cwd (inode 7)", st[""], hl, 130);
    if (st.d) o += tbl(160, 290, "d (inode 40)", st.d, hl, 130);
    if (st["d/a"]) o += tbl(304, 290, "d/a (inode 41)", st["d/a"], hl, 140);
    if (st["d/b"]) o += tbl(304, 376, "d/b (inode 42)", st["d/b"], hl, 140);
    return o;
  }
  var x = { title: "directory 항목 세기", legend: LEGEND, scenes: [] };
  ASK.forEach(function (a, i) {
    var before = S[a[0]], after = S[a[1] + 1], q = a[3];
    var hl = a[2] === "nlink" ? 40 : undefined;
    var cap = a[2] === "nlink" ? "inode 40(d)을 가리키는 항목을 모두 센다: cwd 의 d, d 의 ., 하위 directory 의 .. 이다."
      : a[2] === "count" ? "readdir 는 . 과 .. 을 포함해 d 의 항목을 모두 돌려준다."
      : "d 에 a · b · f 가 남아 있어 rmdir 는 -1 을 돌려준다.";
    x.scenes.push({ id: "q" + (i + 1), caption: "처음 cwd 는 inode 7 이다. 표는 굵은 줄을 실행하기 전의 directory 들이다.", svg: L.svg(W, H, title(q) + prog(a[0], a[1]) + state(before) + calc(q)) });
    x.scenes.push({ id: "a" + (i + 1), caption: cap, svg: L.svg(W, H, title(q) + prog(a[0], a[1]) + state(after, hl) + calc(a[2] === "rmdir" ? "rmdir(\"d\") = " + RET[a[1]] + " (" + ANS[i] + ")" : q.replace("?", String(ANS[i])))) });
  });
  F["dapi-x"] = x;
  P["dapi-x"] = {
    fig: "dapi-x",
    placeholder: "답",
    formatHint: "숫자는 정수로 적는다. rmdir 는 보기에서 고른다.",
    steps: [
      { id: "1", answer: ANS[0], text: "mkdir(\"d\") 직후 d 의 link count 는?", ok: "맞다. cwd 의 d 항목과 d 자신의 . 이 d 를 가리킨다.", no: "아니다. d 를 가리키는 항목을 센다. 부모(cwd)의 d 와 d 안의 . 이다.", hints: [[1, "부모의 d 항목만이 아니다. d 안의 . 도 d 를 가리킨다."]] },
      { id: "2", answer: ANS[1], text: "d/a 와 d/b 를 만든 뒤 d 의 link count 는?", ok: "맞다. a 와 b 의 .. 이 하나씩 더해져 2 + 2 = 4 다.", no: "아니다. 하위 directory 마다 .. 이 d 를 가리킨다. 2 에 둘을 더한다." },
      { id: "3", answer: ANS[2], text: "d/f(일반 file)를 만든 뒤 d 의 link count 는?", ok: "맞다. file 에는 .. 이 없다. d 를 가리키는 항목이 늘지 않는다.", no: "아니다. f 는 directory 가 아니라 .. 을 갖지 않는다. 그래서 그대로다.", hints: [[5, "f 는 file 이다. d 를 가리키는 .. 이 생기지 않는다."]] },
      { id: "4", answer: ANS[3], text: "opendir(\"d\") 로 끝까지 readdir 하면 항목을 몇 개 돌려주나?", ok: "맞다. ., .., a, b, f 다섯 개다.", no: "아니다. . 과 .. 도 항목이다. 거기에 a · b · f 를 더한다.", hints: [[3, ". 과 .. 도 readdir 가 돌려준다."]] },
      { id: "5", answer: ANS[4], choices: ["성공", "실패"], text: "r = rmdir(\"d\") 는 성공하나?", ok: "맞다. d 에 . 과 .. 말고도 a · b · f 가 있어 -1 이다 (p.30).", no: "아니다. rmdir 는 . 과 .. 만 남은 빈 directory 에서만 성공한다 (p.30)." },
      { id: "6", answer: ANS[5], text: "unlink(\"d/f\") 와 rmdir(\"d/a\") 뒤 d 의 link count 는?", ok: "맞다. a 가 사라져 그 .. 도 없어졌다. 2 + 1(b) = 3 이다.", no: "아니다. f 를 지워도 그대로이고, a 를 지우면 하나 준다. 남은 하위 directory 는 b 하나다.", hints: [[2, "b 는 아직 남아 있다. b 의 .. 이 d 를 가리킨다."]] }
    ],
    summary: "directory 의 link count 는 그 directory 를 가리키는 항목의 수다: 부모의 이름, 자기 ., 하위 directory 의 .. 이다. readdir 는 . 과 .. 까지 돌려주고, rmdir 는 그 둘만 남았을 때만 성공한다."
  };
})(typeof window !== "undefined" ? window : globalThis);
