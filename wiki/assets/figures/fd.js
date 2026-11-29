/* 19-4 file descriptor 와 open · close (19강 p.14~17, p.21).
 * p.15 open("foo", O_CREAT | O_WRONLY | O_TRUNC) → fd. ⚠️ O_CREAT 에는 mode(세 번째 인자)가 필요하다
 * p.16 open("/etc/hosts", O_RDONLY) < 0 → perror, exit. fd == -1 이면 오류
 * p.17 close(fd) < 0 → 오류
 * p.21 fd 는 음이 아닌 정수 중 쓰이지 않는 가장 작은 값. 0 · 1 · 2 는 stdin · stdout · stderr
 * 보충: xv6 의 fdalloc (kernel/sysfile.c) 은 ofile[0] 부터 빈칸을 찾는다. struct file 에 ref · readable · writable · ip · off */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }
  function title(s) { return L.text(16, 30, s, "fg-t fg-t-b", "start"); }
  function lines(y, arr, cls, gap) { return L.lines(20, y, arr, cls || "fg-t fg-t-sm", "start", gap || 22); }
  var LEGEND = [["exc", "file descriptor"], ["os", "inode"], ["va", "열린 file"], ["hl", "이번에 바뀐 칸"]];

  // 가장 작은 빈 번호를 주는 fd 표 흉내. ops: [["open", 이름] | ["close", fd]]. 0 · 1 · 2 는 열린 채로 시작한다
  function run(ops) {
    var t = ["stdin", "stdout", "stderr"], out = [];
    ops.forEach(function (op) {
      if (op[0] === "open") {
        if (op[2] === "fail") { out.push(-1); return; }
        var fd = 0; while (t[fd]) fd++;
        t[fd] = op[1]; out.push(fd);
      } else { t[op[1]] = null; out.push(0); }
    });
    return { table: t, ret: out };
  }
  g.FD19 = { run: run };

  // fd 표 그리기. rows: 이름 배열(null 은 빈칸), mark: 강조할 번호
  function table(x, y, rows, mark, n) {
    n = n || 7;
    var o = L.text(x, y - 10, "fd 표 (프로세스마다)", "fg-t fg-t-sm fg-t-b", "start");
    for (var i = 0; i < n; i++) {
      var yy = y + i * 32, v = rows[i];
      o += L.rect(x, yy, 44, 28, "fg-exc", 2) + L.text(x + 22, yy + 19, String(i), "fg-t fg-t-sm fg-t-b fg-t-mono", "middle");
      o += L.rect(x + 46, yy, 150, 28, v ? "fg-va" : "fg-cell", 2) + L.text(x + 121, yy + 19, v || "(비어 있음)", v ? "fg-t fg-t-sm fg-t-mono" : "fg-t fg-t-sm fg-t-dim", "middle");
      if (mark === i) o += L.rect(x - 3, yy - 3, 202, 34, "fg-hl", 4);
    }
    return o;
  }

  function opens() {
    var o = title("open: 경로를 주고 번호를 받는다 (p.15~16)");
    var B = [["\"/etc/hosts\"", "경로"], ["inode 찾기", "19-2"], ["권한 검사", "19-3"], ["fd = 3", "번호"]];
    B.forEach(function (b, i) {
      var x = 16 + i * 110;
      o += L.rect(x, 60, 98, 44, i === 3 ? "fg-exc" : (i === 0 ? "fg-cell" : "fg-reg"), 4) + L.text(x + 49, 80, b[0], "fg-t fg-t-sm fg-t-b fg-t-mono", "middle") + L.text(x + 49, 98, b[1], "fg-t fg-t-sm fg-t-dim", "middle");
      if (i < 3) o += L.poly([[x + 99, 82], [x + 109, 82]], "fg-line", "ink");
    });
    o += L.rect(16, 130, 428, 104, "fg-reg", 4) + L.lines(28, 156, ["int fd;", "if ((fd = open(\"/etc/hosts\", O_RDONLY)) < 0) {", "    perror(\"open\"); exit(1);", "}"], "fg-t fg-t-sm fg-t-mono", "start", 22);
    o += lines(270, [
      "• open 은 kernel 에 \"이 file 을 쓸 준비를 한다\" 고 알린다",
      "• 경로를 따라 inode 를 찾고 권한을 검사한 뒤, 작은 정수",
      "  하나를 돌려준다. 이것이 file descriptor 다 (p.16)",
      "• 이후 read · write · close 는 경로 대신 이 번호를 쓴다",
      "• 실패하면 -1 을 돌려준다. 그래서 < 0 을 검사한다 (p.16)"
    ]);
    return o;
  }
  function flags() {
    var o = title("새 file 만들기: open 과 플래그 (p.15)");
    o += L.rect(16, 50, 428, 40, "fg-reg", 4) + L.text(26, 75, "int fd = open(\"foo\", O_CREAT|O_WRONLY|O_TRUNC);", "fg-t fg-t-sm fg-t-mono", "start");
    var R = [["O_CREAT", "없으면 새로 만든다"], ["O_WRONLY", "열려 있는 동안 쓰기만 한다"], ["O_TRUNC", "있으면 크기를 0 으로 (내용 삭제)"], ["O_RDONLY", "읽기만 한다 (p.16, p.20)"]];
    R.forEach(function (r, i) {
      var y = 108 + i * 36;
      o += L.rect(16, y, 120, 30, "fg-cell", 2) + L.text(26, y + 20, r[0], "fg-t fg-t-sm fg-t-b fg-t-mono", "start") + L.text(148, y + 20, r[1], "fg-t fg-t-sm", "start");
    });
    o += L.text(20, 274, "플래그는 비트라서 | (OR) 로 묶는다", "fg-t fg-t-sm", "start");
    o += L.rect(16, 292, 428, 112, "fg-exc", 4);
    o += L.text(28, 316, "⚠️ O_CREAT 에는 세 번째 인자(mode)가 필요하다", "fg-t fg-t-sm fg-t-b", "start");
    o += L.lines(28, 342, ["open(\"foo\", O_CREAT|O_WRONLY|O_TRUNC,", "     S_IRUSR|S_IWUSR);   /* 권한 600 */"], "fg-t fg-t-sm fg-t-mono", "start", 22) + L.text(28, 386, "새로 만든 file 의 권한(19-3)을 이 인자로 정한다", "fg-t fg-t-sm", "start");
    o += L.text(20, 436, "creat(\"foo\") 는 이 세 플래그로 open 한 것과 같다", "fg-t fg-t-sm fg-t-dim", "start");
    return o;
  }
  function std() {
    var r = run([["open", "foo"]]);
    var o = title("0 · 1 · 2 는 이미 열려 있다 (p.20~21)") + table(30, 70, r.table, 3);
    o += L.lines(250, 86, ["0 STDIN_FILENO", "  표준 입력", "1 STDOUT_FILENO", "  표준 출력", "2 STDERR_FILENO", "  표준 오류"], "fg-t fg-t-sm fg-t-mono", "start", 22);
    o += lines(318, [
      "• 프로세스는 terminal 에 연결된 file 3개를 연 채로 시작한다",
      "• 그래서 처음 open 한 file 은 3 을 받는다",
      "  p.20 의 strace: open(\"foo\", O_RDONLY|O_LARGEFILE) = 3",
      "• fd 는 음이 아닌 정수다. read · write 의 첫 인자다 (p.21)"
    ]);
    return o;
  }
  function lowest() {
    var r = run([["open", "a"], ["open", "b"], ["close", 3], ["open", "c"]]);
    var o = title("가장 작은 빈 번호를 준다 (p.21)") + table(30, 70, r.table, 3);
    o += L.rect(250, 60, 194, 160, "fg-reg", 4) + L.lines(262, 86, ["open(\"a\") = 3", "open(\"b\") = 4", "close(3)", "open(\"c\") = 3"], "fg-t fg-t-sm fg-t-mono", "start", 34);
    o += lines(318, [
      "• \"the lowest unused integer\": 쓰이지 않는 번호 중",
      "  가장 작은 것을 준다 (p.21)",
      "• close(3) 으로 3 이 비었으므로 다음 open 이 3 을 받는다",
      "• 4 를 지나 5 로 가지 않는다. 앞에서부터 빈칸을 찾는다"
    ]);
    return o;
  }
  function closing() {
    var o = title("close 와 오류 처리 (p.16~17)");
    o += L.rect(16, 50, 428, 104, "fg-reg", 4) + L.lines(28, 76, ["int retval;", "if ((retval = close(fd)) < 0) {", "    perror(\"close\"); exit(1);", "}"], "fg-t fg-t-sm fg-t-mono", "start", 22);
    o += lines(186, [
      "• close 는 kernel 에 \"이 file 을 다 썼다\" 고 알린다 (p.17)",
      "• 그 fd 번호는 비어서 다음 open 이 다시 쓸 수 있다",
      "• open 이 -1 을 돌려주는 흔한 경우:",
      "  없는 file 을 O_CREAT 없이 연다",
      "  권한(19-3)이 없다",
      "• perror 는 실패한 까닭(errno)을 사람이 읽는 말로 찍는다",
      "• close 도 실패할 수 있다. 예: 이미 닫은 fd 를 또 닫는다"
    ]);
    return o;
  }
  function kernel() {
    var o = title("kernel 안: fd → 열린 file → inode (보충)");
    o += table(16, 70, ["stdin", "stdout", "stderr", "foo", null], 3, 5);
    o += L.poly([[214, 180], [262, 180]], "fg-line", "ink");
    o += L.rect(264, 132, 180, 112, "fg-va", 4) + L.text(354, 154, "열린 file (struct file)", "fg-t fg-t-sm fg-t-b", "middle");
    o += L.lines(276, 180, ["ref = 1", "readable = 1", "off = 0 (19-5)"], "fg-t fg-t-sm fg-t-mono", "start", 22);
    o += L.poly([[354, 246], [354, 284]], "fg-line fg-line-os", "os");
    o += L.rect(264, 286, 180, 40, "fg-os", 4) + L.text(354, 311, "inode (19-6 stat)", "fg-t fg-t-sm fg-t-b", "middle");
    o += lines(358, [
      "• fd 는 프로세스의 표에서 칸 번호일 뿐이다",
      "• 칸은 열린 file 을 가리키고, 열린 file 이 offset 과",
      "  읽기 · 쓰기 가능 여부를 가진다. 그 아래에 inode 가 있다",
      "• xv6: proc 의 ofile[NOFILE], fdalloc() 이 0 번부터 빈칸을",
      "  찾는다 (kernel/sysfile.c)"
    ]);
    return o;
  }
  function core() {
    var r = run([["open", "foo"]]);
    var o = title("file descriptor (p.15~17, p.21)") + table(30, 70, r.table, 3);
    o += L.lines(250, 90, ["fd = open(경로, 플래그)", "read(fd, …)", "write(fd, …)", "close(fd)"], "fg-t fg-t-sm fg-t-mono", "start", 30);
    o += lines(318, ["• open 이 돌려주는 작은 정수. 실패하면 -1", "• 0 · 1 · 2 는 표준 입력 · 출력 · 오류", "• 쓰이지 않는 가장 작은 번호를 준다"]);
    return o;
  }

  F["fd-main"] = {
    title: "열린 file 을 번호로 가리킨다",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "open", caption: "① open 은 경로를 따라 inode 를 찾고 권한을 검사한 뒤 작은 정수(file descriptor)를 돌려준다. 실패하면 -1 이다 (p.15~16).", svg: L.svg(W, H, opens() + calc("경로 → inode → 권한 → fd")) },
      { id: "2", label: "②", short: "플래그", caption: "② O_CREAT 는 만들고, O_WRONLY 는 쓰기만, O_TRUNC 는 내용을 지운다. ⚠️ O_CREAT 를 쓰면 mode 인자도 준다 (p.15).", svg: L.svg(W, H, flags() + calc("O_CREAT | O_WRONLY | O_TRUNC")) },
      { id: "3", label: "③", short: "0 · 1 · 2", caption: "③ 0 · 1 · 2 는 표준 입력 · 출력 · 오류로 이미 열려 있다. 그래서 첫 open 은 3 을 받는다 (p.20~21).", svg: L.svg(W, H, std() + calc("첫 open → 3")) },
      { id: "4", label: "④", short: "가장 작은 번호", caption: "④ open 은 쓰이지 않는 번호 중 가장 작은 것을 준다. close 로 빈 번호를 다음 open 이 다시 쓴다 (p.21).", svg: L.svg(W, H, lowest() + calc("close(3) 뒤의 open → 3")) },
      { id: "5", label: "⑤", short: "close", caption: "⑤ close 는 다 썼다고 알리고 번호를 비운다. open · close 의 반환값이 0 보다 작으면 오류다 (p.16~17).", svg: L.svg(W, H, closing() + calc("반환값 < 0 → 오류")) },
      { id: "6", label: "⑥", short: "kernel 안", caption: "⑥ 보충: fd 표의 칸은 열린 file 을 가리키고, 열린 file 이 offset 을 갖는다. 그 아래에 inode 가 있다 (xv6 struct file).", svg: L.svg(W, H, kernel() + calc("fd → struct file → inode")) }
    ]
  };
  F["fd-core"] = {
    title: "file descriptor",
    legend: LEGEND,
    scenes: [{ id: "0", caption: "open 은 쓰이지 않는 가장 작은 번호를 file descriptor 로 돌려준다. 0 · 1 · 2 는 처음부터 열려 있다 (p.21).", svg: L.svg(W, H, core() + calc("fd = 가장 작은 빈 번호")) }]
  };

  // ── 예측: 명령을 차례로 실행하며 반환값을 쓴다
  var OPS = [["open", "x"], ["open", "y"], ["close", 3], ["open", "z"], ["close", 0], ["open", "w"], ["open", "v"], ["open", "nofile", "fail"]];
  var R = run(OPS).ret;   // [3, 4, 0, 3, 0, 0, 5, -1]
  var CODE = ["a = open(\"x\", O_RDONLY);", "b = open(\"y\", O_RDONLY);", "close(a);", "c = open(\"z\", O_RDONLY);", "close(0);", "d = open(\"w\", O_RDONLY);", "e = open(\"v\", O_RDONLY);", "f = open(\"nofile\", O_RDONLY);"];
  var ASK = [[0, "a"], [1, "b"], [3, "c"], [5, "d"], [6, "e"], [7, "f"]];
  function prog(upto, showAns) {
    var o = L.rect(16, 46, 428, 22 * CODE.length + 20, "fg-reg", 4);
    CODE.forEach(function (c, i) {
      var y = 66 + i * 22, ans = showAns && i <= upto && /^\w = /.test(c) ? "  → " + R[i] : "";
      o += L.text(28, y, c + ans, i === upto ? "fg-t fg-t-sm fg-t-mono fg-t-b" : "fg-t fg-t-sm fg-t-mono", "start");
    });
    return o;
  }
  function stateAt(k) { return run(OPS.slice(0, k + 1)).table; }
  var x = { title: "fd 의 번호 따라가기", legend: LEGEND, scenes: [] };
  ASK.forEach(function (a, i) {
    var line = a[0], before = run(OPS.slice(0, line)).table;
    x.scenes.push({ id: "q" + (i + 1), caption: "프로세스는 0 · 1 · 2 가 열린 채로 시작한다. " + a[1] + " 의 값을 예측한다. \"nofile\" 은 없는 file 이다.", svg: L.svg(W, H, title(a[1] + " 는 몇 번인가?") + prog(line - 1, true) + table(30, 290, before, -1, 6).replace(/fd 표 \(프로세스마다\)/, "이 줄을 실행하기 전의 fd 표") + calc(a[1] + " = ?")) });
    x.scenes.push({ id: "a" + (i + 1), caption: R[line] < 0 ? "없는 file 을 O_CREAT 없이 열었으므로 실패해 -1 이다." : "비어 있는 번호 중 가장 작은 " + R[line] + " 을 받는다.", svg: L.svg(W, H, title(a[1] + " 는 몇 번인가?") + prog(line, true) + table(30, 290, stateAt(line), R[line] >= 0 ? R[line] : -1, 6) + calc(a[1] + " = " + R[line])) });
  });
  F["fd-x"] = x;
  P["fd-x"] = {
    fig: "fd-x",
    placeholder: "fd",
    formatHint: "정수만 적는다. 실패는 음수로 적는다.",
    steps: [
      { id: "1", answer: R[0], text: "a = open(\"x\", O_RDONLY) 의 a 는?", ok: "맞다. 0 · 1 · 2 가 차 있으므로 3 이다.", no: "아니다. 0 · 1 · 2 는 이미 열려 있다. 그다음 빈 번호다.", hints: [[0, "0 은 stdin 이 쓰고 있다."]] },
      { id: "2", answer: R[1], text: "b = open(\"y\", O_RDONLY) 의 b 는?", ok: "맞다. 3 이 찼으므로 4 다.", no: "아니다. 3 은 a 가 쓰고 있다." },
      { id: "3", answer: R[3], text: "close(a) 뒤의 c = open(\"z\", O_RDONLY) 의 c 는?", ok: "맞다. 3 이 비었으므로 가장 작은 빈 번호 3 이다.", no: "아니다. close(a) 로 3 이 비었다. 가장 작은 빈 번호를 준다 (p.21).", hints: [[5, "다음 번호로 가지 않는다. 앞에서부터 빈칸을 찾는다."]] },
      { id: "4", answer: R[5], text: "close(0) 뒤의 d = open(\"w\", O_RDONLY) 의 d 는?", ok: "맞다. stdin 을 닫아 0 이 비었으므로 0 이다.", no: "아니다. close(0) 으로 0 번이 비었다. 0 도 보통 번호다.", hints: [[5, "0 이 비어 있다. 0 이 가장 작다."]] },
      { id: "5", answer: R[6], text: "e = open(\"v\", O_RDONLY) 의 e 는?", ok: "맞다. 0 ~ 4 가 모두 차 있으므로 5 다.", no: "아니다. 지금 0(w) · 1 · 2 · 3(z) · 4(y) 가 차 있다." },
      { id: "6", answer: R[7], text: "f = open(\"nofile\", O_RDONLY) 의 f 는? (nofile 은 없는 file)", ok: "맞다. O_CREAT 없이 없는 file 을 열면 실패해 -1 이다 (p.16).", no: "아니다. 없는 file 을 O_CREAT 없이 열면 실패한다. 실패는 -1 이다.", hints: [[6, "file 이 없으므로 번호를 받지 못한다."]] }
    ],
    summary: "fd 는 쓰이지 않는 가장 작은 번호다. 0 · 1 · 2 가 열린 채로 시작하고, close 로 빈 번호는 다음 open 이 다시 쓴다. 실패하면 -1 이다."
  };
})(typeof window !== "undefined" ? window : globalThis);
