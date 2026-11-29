/* 19-6 rename 의 atomic update 와 stat (19강 p.24~26).
 * p.24 rename(old, new) 는 atomic. mv foo bar. atomic update: tmp 를 O_WRONLY|O_CREAT|O_TRUNC 로 열고 write → fsync → close → rename
 *      ⚠️ O_CREAT 에 mode 인자가 없다 (19-4 와 같은 누락)
 * p.25 stat() · fstat() 은 metadata 를 보여 준다. struct stat 13개 필드
 * p.26 stat file 출력. ⚠️ Uid: (30686/ root) 는 OSTEP 원문의 (30686/ remzi) 를 잘못 옮긴 것이다. root 의 uid 는 0 이다
 *      정보는 disk 의 inode 구조체에 있다. inode 번호와 다르다
 * OSTEP 42.6 fsync: write 는 5초나 30초 동안 메모리에 모았다가 내린다. 새 file 이면 directory 도 fsync 해야 한다
 * OSTEP 42.7 rename 은 crash 에 대해 atomic: 옛 이름이나 새 이름 중 하나만 남는다 */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }
  function title(s) { return L.text(16, 30, s, "fg-t fg-t-b", "start"); }
  function lines(y, arr, cls, gap) { return L.lines(20, y, arr, cls || "fg-t fg-t-sm", "start", gap || 22); }
  var LEGEND = [["pa", "옛 내용"], ["va", "새 내용"], ["os", "inode 번호"], ["exc", "crash 지점"]];

  // directory 표. ents: [[이름, inode 번호], …], hl: 강조할 줄 번호
  function dir(x, y, name, ents, hl, w) {
    w = w || 196;
    var o = L.text(x, y - 8, name, "fg-t fg-t-sm fg-t-b", "start");
    ents.forEach(function (e, i) {
      var yy = y + i * 30;
      o += L.rect(x, yy, w - 56, 26, "fg-cell", 2) + L.text(x + 8, yy + 18, e[0], "fg-t fg-t-sm fg-t-mono", "start");
      o += L.rect(x + w - 54, yy, 54, 26, "fg-os", 2) + L.text(x + w - 27, yy + 18, String(e[1]), "fg-t fg-t-sm fg-t-b fg-t-mono", "middle");
      if (hl === i) o += L.rect(x - 3, yy - 3, w + 6, 32, "fg-hl", 4);
    });
    return o;
  }
  // file 내용 4칸. s: "OOOO" 처럼 O 옛 · N 새 · _ 빈칸
  function blocks(x, y, label, s) {
    var o = label ? L.text(x, y - 8, label, "fg-t fg-t-sm", "start") : "";
    for (var i = 0; i < 4; i++) {
      var c = s[i], cls = c === "O" ? "fg-pa" : c === "N" ? "fg-va" : "fg-free";
      o += L.rect(x + i * 46, y, 42, 30, cls, 2) + L.text(x + i * 46 + 21, y + 20, c === "O" ? "옛" : c === "N" ? "새" : "", "fg-t fg-t-sm fg-t-b", "middle");
    }
    return o;
  }
  function code(y, arr, bold, mark, markText) {
    var o = L.rect(16, y, 428, arr.length * 24 + 16, "fg-reg", 4);
    arr.forEach(function (c, i) {
      o += L.text(28, y + 24 + i * 24, c, "fg-t fg-t-sm fg-t-mono" + (bold === i ? " fg-t-b" : ""), "start");
      if (mark === i) o += L.text(436, y + 24 + i * 24, markText || "✕ crash", "fg-t fg-t-sm fg-t-b fg-t-exc", "end");
    });
    return o;
  }
  var ATOMIC = ["fd = open(\"foo.txt.tmp\", O_WRONLY|O_CREAT|O_TRUNC);", "write(fd, buffer, size);", "fsync(fd);", "close(fd);", "rename(\"foo.txt.tmp\", \"foo.txt\");"];

  function renameScene() {
    var o = title("rename: 이름만 바꾼다 (p.24)");
    o += L.rect(16, 46, 428, 36, "fg-reg", 4) + L.text(26, 70, "prompt> mv foo bar     // mv 는 rename() 을 부른다", "fg-t fg-t-sm fg-t-mono", "start");
    o += dir(20, 124, "rename 전 directory", [["foo", 11], ["memo", 12]], 0, 180);
    o += L.poly([[208, 140], [252, 140]], "fg-line", "ink");
    o += dir(262, 124, "rename 뒤 directory", [["bar", 11], ["memo", 12]], 0, 180);
    o += blocks(130, 222, "inode 11 의 data (그대로)", "OOOO");
    o += lines(296, [
      "• rename(old, new) 는 directory 항목의 이름만 바꾼다",
      "• inode 번호 11 과 data 는 그대로다. 복사하지 않는다",
      "• atomic 하다 (p.24). crash 가 나도 옛 이름과 새 이름",
      "  중 하나만 남고, 그 중간 상태는 없다 (OSTEP 42.7)",
      "• 새 이름의 file 이 이미 있으면 그 file 을 대신한다 (POSIX)"
    ]);
    return o;
  }
  function inplace() {
    var o = title("제자리에 덮어쓰면 위험하다");
    o += code(46, ["fd = open(\"foo.txt\", O_WRONLY|O_TRUNC);", "write(fd, buffer, size);   // 새 버전"], null, null);
    o += blocks(130, 140, "처음: foo.txt (inode 30)", "OOOO");
    o += blocks(130, 206, "open 의 O_TRUNC 직후 crash", "____");
    o += blocks(130, 272, "write 도중 crash", "NN__");
    o += lines(340, [
      "• 쓰기가 disk 에 순서대로 바로 닿는다고 가정한 그림이다",
      "• O_TRUNC 가 옛 내용을 먼저 지운다. 그 직후에 죽으면",
      "  빈 file 이 남는다",
      "• write 도중에 죽으면 새 내용의 앞부분만 남는다",
      "• 옛 버전도 새 버전도 아닌 상태가 남는 것이 문제다"
    ]);
    return o;
  }
  function recipe() {
    var o = title("atomic update: 임시 file + rename (p.24)");
    o += code(46, ATOMIC, 4, null);
    o += dir(20, 210, "rename 전", [["foo.txt", 30], ["foo.txt.tmp", 31]], 1, 196);
    o += L.poly([[222, 240], [254, 240]], "fg-line", "ink");
    o += dir(262, 210, "rename 뒤", [["foo.txt", 31]], 0, 180);
    o += blocks(20, 300, "inode 30", "OOOO") + blocks(262, 300, "inode 31", "NNNN");
    o += L.text(20, 352, "→ 옛 inode 30 은 지워진다", "fg-t fg-t-sm fg-t-dim", "start");
    o += lines(384, [
      "• 새 버전을 임시 이름 foo.txt.tmp 로 끝까지 쓴다",
      "• fsync 로 disk 에 내린 뒤 닫는다",
      "• rename 이 옛 file 을 지우고 새 file 로 바꾸는 일을",
      "  atomic 하게 한 번에 한다 (OSTEP 42.7)",
      "• ⚠️ O_CREAT 에는 mode 인자가 필요하다 (19-4)"
    ]);
    return o;
  }
  function fsyncScene() {
    var o = title("fsync: 지금 disk 에 내린다 (OSTEP 42.6)");
    o += L.rect(16, 50, 200, 120, "fg-os", 4) + L.text(116, 74, "kernel 메모리", "fg-t fg-t-sm fg-t-b", "middle");
    o += blocks(24, 100, "", "NN__");
    o += L.text(116, 156, "dirty data (아직 disk 에 없음)", "fg-t fg-t-sm", "middle");
    o += L.rect(320, 50, 124, 120, "fg-disk", 4) + L.text(382, 74, "disk", "fg-t fg-t-sm fg-t-b", "middle") + L.text(382, 120, "아직 비어 있다", "fg-t fg-t-sm fg-t-dim", "middle");
    o += L.poly([[220, 104], [316, 104]], "fg-line", "ink") + L.text(268, 96, "5 · 30초마다", "fg-t fg-t-sm fg-t-dim", "middle");
    o += L.poly([[220, 140], [316, 140]], "fg-line fg-line-exc", "exc") + L.text(268, 160, "fsync(fd)", "fg-t fg-t-sm fg-t-b fg-t-mono fg-t-exc", "middle");
    o += lines(204, [
      "• write 는 성능 때문에 보통 메모리에 모아 두고 바로",
      "  돌아온다. 그 사이에 crash 하면 잃을 수 있다",
      "• fsync(fd) 는 그 file 의 dirty data 를 모두 disk 로",
      "  내리고, 다 쓴 뒤에야 돌아온다",
      "• 새로 만든 file 이면 그 file 이 있는 directory 도",
      "  fsync 해야 이름까지 남는다 (OSTEP)",
      "• rename 은 atomicity: 전부 되거나 전혀 안 된다",
      "• fsync 는 durability: 돌아오면 crash 뒤에도 남는다"
    ]);
    return o;
  }
  var STAT = [["st_dev", "file 이 있는 장치"], ["st_ino", "inode 번호"], ["st_mode", "종류와 권한 (19-3)"], ["st_nlink", "hard link 수 (19-8)"], ["st_uid", "소유자 uid"], ["st_gid", "소유 group"], ["st_rdev", "장치 file 의 장치 번호"], ["st_size", "크기 (바이트)"], ["st_blksize", "I/O 에 알맞은 block 크기"], ["st_blocks", "할당된 block 수"], ["st_atime", "마지막 접근 시각"], ["st_mtime", "마지막 내용 수정 시각"], ["st_ctime", "마지막 상태(inode) 변경 시각"]];
  var KEY = { st_ino: 1, st_mode: 1, st_nlink: 1, st_uid: 1, st_size: 1 };
  function statStruct() {
    var o = title("struct stat: file 의 metadata (p.25)");
    STAT.forEach(function (r, i) {
      var y = 50 + i * 27, k = KEY[r[0]];
      o += L.rect(20, y, 130, 24, k ? "fg-os" : "fg-cell", 2) + L.text(30, y + 17, r[0], "fg-t fg-t-sm fg-t-mono" + (k ? " fg-t-b" : ""), "start");
      o += L.text(162, y + 17, r[1], "fg-t fg-t-sm" + (k ? " fg-t-b" : ""), "start");
    });
    o += lines(426, [
      "• metadata 는 file 에 관한 정보다 (p.25). 내용이 아니다",
      "• stat(경로) 와 fstat(fd) 로 읽는다",
      "• 굵은 다섯 개가 19강의 다른 쪽과 이어진다"
    ]);
    return o;
  }
  function statOut() {
    var o = title("stat 명령의 출력 (p.26)");
    o += code(46, ["prompt> echo hello > file; stat file", "Size: 6    Blocks: 8    IO Block: 4096", "Inode: 67158084    Links: 1", "Access: (0640/-rw-r-----)", "Uid: (30686/ root)  Gid: (30686/ remzi)", "Modify: 2011-05-03 15:50:20 …"], null, 4, "⚠️");
    var M = [["Size: 6", "st_size: hello + \\n = 6바이트"], ["Inode", "st_ino: inode 번호"], ["Links: 1", "st_nlink: 이름이 하나"], ["0640", "st_mode: rw-r----- (19-3)"], ["Uid", "st_uid: 소유자"]];
    M.forEach(function (m, i) {
      var y = 226 + i * 26;
      o += L.text(28, y, m[0], "fg-t fg-t-sm fg-t-b fg-t-mono", "start") + L.text(130, y, "→ " + m[1], "fg-t fg-t-sm", "start");
    });
    o += lines(370, [
      "• ⚠️ 슬라이드의 Uid: (30686/ root) 는 잘못 옮긴 것이다.",
      "  OSTEP 원문은 (30686/ remzi) 다. root 의 uid 는 0 이다",
      "• Blocks · IO Block 의 단위는 슬라이드에 없다. 시험에",
      "  나오면 struct stat 의 필드 이름으로 답한다"
    ]);
    return o;
  }
  function inodeVsNum() {
    var o = title("inode 구조체 ≠ inode 번호 (p.26)");
    o += dir(20, 70, "directory", [["file", 67158084]], 0, 210);
    o += L.text(20, 128, "inode 번호: 찾아갈 번호", "fg-t fg-t-sm fg-t-os fg-t-b", "start");
    o += L.poly([[232, 83], [262, 83]], "fg-line fg-line-os", "os");
    o += L.rect(264, 52, 180, 190, "fg-disk", 4) + L.text(354, 74, "disk 의 inode 구조체", "fg-t fg-t-sm fg-t-b", "middle");
    o += L.lines(276, 100, ["size 6", "mode 0640", "nlink 1", "uid · gid", "atime · mtime · ctime", "data block 위치"], "fg-t fg-t-sm fg-t-mono", "start", 22);
    o += lines(280, [
      "• stat 이 보여 주는 정보는 disk 의 inode 라는 구조체에",
      "  들어 있다 (p.26)",
      "• inode 번호는 그 구조체를 가리키는 번호다. 둘은",
      "  다르다 (p.26: differ from inode number)",
      "• file 이름은 inode 에 없다. 이름은 directory 항목에",
      "  있다. 그래서 이름이 여럿일 수 있다 (19-8)"
    ]);
    return o;
  }
  function core() {
    var o = title("atomic update (p.24)");
    o += code(46, ATOMIC, null, null);
    var R = [["새 버전을 임시 이름으로 쓴다", 0], ["disk 에 내린다: durability", 2], ["한 번에 바꾼다: atomicity", 4]];
    R.forEach(function (r, i) { o += L.text(436, 196 + i * 24, r[0], "fg-t fg-t-sm" + (i ? " fg-t-b" : ""), "end"); });
    o += dir(20, 290, "rename 전", [["foo.txt", 30], ["foo.txt.tmp", 31]], null, 196);
    o += L.poly([[222, 320], [254, 320]], "fg-line", "ink");
    o += dir(262, 290, "rename 뒤", [["foo.txt", 31]], 0, 180);
    o += lines(392, ["• stat · fstat 은 inode 구조체의 metadata 를 보여 준다 (p.25)"]);
    return o;
  }

  F["ren-main"] = {
    title: "file 을 안전하게 바꾸고, 정보를 읽는다",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "rename", caption: "① rename 은 directory 항목의 이름만 바꾸고, crash 에 대해 atomic 하다 (p.24, OSTEP 42.7).", svg: L.svg(W, H, renameScene() + calc("foo → bar, inode 11 그대로")) },
      { id: "2", label: "②", short: "덮어쓰기", caption: "② file 을 제자리에서 덮어쓰다가 crash 하면 빈 file 이나 반쯤 바뀐 file 이 남는다.", svg: L.svg(W, H, inplace() + calc("옛 것도 새 것도 아닌 상태")) },
      { id: "3", label: "③", short: "atomic update", caption: "③ 새 버전을 임시 file 에 다 쓰고 rename 으로 바꿔 끼운다 (p.24).", svg: L.svg(W, H, recipe() + calc("foo.txt: 30 → 31")) },
      { id: "4", label: "④", short: "fsync", caption: "④ write 는 메모리에 머물 수 있다. fsync 는 dirty data 를 disk 에 내린 뒤 돌아온다 (OSTEP 42.6).", svg: L.svg(W, H, fsyncScene() + calc("rename = atomicity · fsync = durability")) },
      { id: "5", label: "⑤", short: "struct stat", caption: "⑤ stat · fstat 은 file 의 metadata 를 struct stat 에 담아 준다 (p.25).", svg: L.svg(W, H, statStruct() + calc("metadata = file 에 관한 정보")) },
      { id: "6", label: "⑥", short: "stat 출력", caption: "⑥ stat 명령의 출력을 struct stat 의 필드에 맞춰 읽는다 (p.26).", svg: L.svg(W, H, statOut() + calc("Size 6 · Links 1 · 0640")) },
      { id: "7", label: "⑦", short: "inode", caption: "⑦ 이 정보는 disk 의 inode 구조체에 있다. inode 번호는 그것을 찾는 번호일 뿐이다 (p.26).", svg: L.svg(W, H, inodeVsNum() + calc("inode 구조체 ≠ inode 번호")) }
    ]
  };
  F["ren-core"] = {
    title: "atomic update",
    legend: LEGEND,
    scenes: [{ id: "0", caption: "임시 file 에 새 버전을 쓰고 fsync 로 disk 에 내린 뒤, rename 으로 한 번에 바꿔 끼운다 (p.24).", svg: L.svg(W, H, core() + calc("write → fsync → close → rename")) }]
  };

  // ── 예측: 어디서 crash 하면 foo.txt 는 어떻게 되나
  var INPLACE = ["fd = open(\"foo.txt\", O_WRONLY|O_TRUNC);", "write(fd, buffer, size);"];
  var CH = ["옛 내용 그대로", "새 내용 전부", "빈 file", "새 내용의 일부만", "옛 것 또는 새 것"];
  // [코드, crash 줄, 표시, 질문, 답 장면 그리기]
  var Q = [
    [INPLACE, 0, "✕ 직후 crash", "제자리 덮어쓰기: open 직후", function () { return dir(20, 262, "directory", [["foo.txt", 30]], 0, 180) + blocks(240, 262, "inode 30", "____"); }],
    [INPLACE, 1, "✕ 도중 crash", "제자리 덮어쓰기: write 도중", function () { return dir(20, 262, "directory", [["foo.txt", 30]], 0, 180) + blocks(240, 262, "inode 30", "NN__"); }],
    [ATOMIC, 1, "✕ 도중 crash", "atomic update: write 도중", function () { return dir(20, 262, "directory", [["foo.txt", 30], ["foo.txt.tmp", 31]], 0, 196) + blocks(240, 262, "inode 30", "OOOO") + blocks(240, 322, "inode 31", "NN__"); }],
    [ATOMIC, 3, "✕ 직후 crash", "atomic update: close 직후", function () { return dir(20, 262, "directory", [["foo.txt", 30], ["foo.txt.tmp", 31]], 0, 196) + blocks(240, 262, "inode 30", "OOOO") + blocks(240, 322, "inode 31", "NNNN"); }],
    [ATOMIC, 4, "✕ 도중 crash", "atomic update: rename 도중", function () { return dir(20, 262, "끝나기 전", [["foo.txt", 30], ["foo.txt.tmp", 31]], 0, 180) + L.text(231, 284, "또는", "fg-t fg-t-sm fg-t-b", "middle") + dir(262, 262, "끝난 뒤", [["foo.txt", 31]], 0, 180); }]
  ];
  var ANS = ["빈 file", "새 내용의 일부만", "옛 내용 그대로", "옛 내용 그대로", "옛 것 또는 새 것"];
  var x = { title: "crash 뒤의 foo.txt", legend: LEGEND, scenes: [] };
  Q.forEach(function (q, i) {
    var head = title(q[3]) + code(46, q[0], null, q[1], q[2]) + L.text(20, 214, "쓰기는 disk 에 순서대로 바로 닿는다고 가정한다", "fg-t fg-t-sm fg-t-dim", "start");
    x.scenes.push({ id: "q" + (i + 1), caption: "✕ 표시한 곳에서 crash 한 뒤 다시 켜면 foo.txt 라는 이름으로 무엇이 보이나?", svg: L.svg(W, H, head + calc("foo.txt = ?")) });
    x.scenes.push({ id: "a" + (i + 1), caption: "다시 켠 뒤의 directory 와 data 다. foo.txt 가 가리키는 inode 를 본다.", svg: L.svg(W, H, head + q[4]() + calc("foo.txt = " + ANS[i])) });
  });
  // 6단계: 가정을 거둔다. write 는 메모리에 머물 수 있다
  var head6 = title("가정을 거두면: write 는 메모리에 머문다") + code(46, ATOMIC, null, null) + L.text(20, 210, "rename 하기 전에 새 내용이 disk 에 있다고 보장하는 줄은?", "fg-t fg-t-sm fg-t-b", "start");
  x.scenes.push({ id: "q6", caption: "write 가 돌아와도 data 는 kernel 메모리에만 있을 수 있다.", svg: L.svg(W, H, head6 + calc("? (fd)")) });
  x.scenes.push({ id: "a6", caption: "fsync 는 dirty data 를 disk 에 내린 뒤에야 돌아온다 (OSTEP 42.6).", svg: L.svg(W, H, title("가정을 거두면: write 는 메모리에 머문다") + code(46, ATOMIC, 2, 2, "← durability") + L.text(20, 210, "rename 하기 전에 새 내용이 disk 에 있다고 보장하는 줄은?", "fg-t fg-t-sm fg-t-b", "start") + lines(250, ["• fsync 가 돌아오면 inode 31 의 data 가 disk 에 있다", "• 그 뒤의 rename 은 다 써진 새 file 로만 바꿔 끼운다", "• fsync 를 빼면 rename 이 data 보다 먼저 disk 에 닿을", "  수 있다. 그러면 foo.txt 가 덜 써진 file 을 가리킨다"]) + calc("fsync(fd)")) });
  F["ren-x"] = x;
  P["ren-x"] = {
    fig: "ren-x",
    placeholder: "답",
    formatHint: "보기 중 하나를 고른다.",
    steps: [
      { id: "1", answer: ANS[0], choices: CH, text: "제자리 덮어쓰기에서 open(O_TRUNC) 직후 crash 하면 foo.txt 는?", ok: "맞다. O_TRUNC 가 옛 내용을 지웠고 새 내용은 아직 없다.", no: "아니다. O_TRUNC 는 열 때 크기를 0 으로 만든다. write 는 아직 시작하지 않았다." },
      { id: "2", answer: ANS[1], choices: CH, text: "제자리 덮어쓰기에서 write 도중 crash 하면 foo.txt 는?", ok: "맞다. 옛 내용은 이미 지워졌고 새 내용은 앞부분만 썼다.", no: "아니다. 옛 내용은 O_TRUNC 로 지워졌다. 새 내용은 쓰다 말았다." },
      { id: "3", answer: ANS[2], choices: CH, text: "atomic update 에서 tmp 에 write 하는 도중 crash 하면 foo.txt 는?", ok: "맞다. 쓰다 만 것은 foo.txt.tmp 다. foo.txt 는 아직 inode 30 을 가리킨다.", no: "아니다. 지금 쓰는 file 은 foo.txt.tmp(inode 31)다. foo.txt 는 건드리지 않았다." },
      { id: "4", answer: ANS[3], choices: CH, text: "atomic update 에서 close 직후, rename 전에 crash 하면 foo.txt 는?", ok: "맞다. 새 버전은 다 써졌지만 이름은 아직 바뀌지 않았다.", no: "아니다. foo.txt 라는 이름은 rename 이 바꾼다. 그 전에는 옛 inode 30 을 가리킨다.", hints: [["새 내용 전부", "새 내용은 foo.txt.tmp 라는 이름에 있다."]] },
      { id: "5", answer: ANS[4], choices: CH, text: "atomic update 에서 rename 도중 crash 하면 foo.txt 는?", ok: "맞다. rename 은 atomic 하다. 옛 것이나 새 것 중 하나이고, 어느 쪽이든 온전하다.", no: "아니다. rename 은 crash 에 대해 atomic 하다 (OSTEP 42.7). 중간 상태가 없다.", hints: [["새 내용의 일부만", "새 file 은 이미 다 써졌다. rename 은 이름만 바꾼다."]] },
      { id: "6", answer: "fsync", choices: ["write", "fsync", "close", "rename"], text: "write 가 메모리에 머물 수 있다면, rename 전에 새 내용이 disk 에 있다고 보장하는 호출은?", ok: "맞다. fsync 는 dirty data 를 disk 에 내린 뒤 돌아온다.", no: "아니다. write 는 메모리에 모아 둘 수 있고, close 도 disk 에 내린다고 보장하지 않는다. fsync 가 그 일을 한다.", hints: [["close", "close 는 fd 를 반납할 뿐이다. disk 에 내린다는 보장은 fsync 가 한다."]] }
    ],
    summary: "제자리에서 덮어쓰면 crash 뒤에 빈 file 이나 반쯤 바뀐 file 이 남는다. 임시 file 에 다 쓰고 fsync 로 disk 에 내린 뒤 rename 하면, foo.txt 는 언제나 옛 것이나 새 것 중 온전한 하나다."
  };
})(typeof window !== "undefined" ? window : globalThis);
