/* 19-5 read · write 와 offset, lseek (19강 p.18~20, p.22~23).
 * p.18 open → read/write 반복 → close. p.19 echo hello > foo, cat foo
 * p.20 strace cat foo: open = 3, read(3, "hello\n", 4096) = 6, write(1, "hello\n", 6) = 6, read(3, "", 4096) = 0, close(3) = 0
 *      ⚠️ open(file descriptor, flags) 는 open(pathname, flags) 를 잘못 적은 것이다
 * p.22 current offset: N 바이트를 읽거나 쓰면 N 이 더해진다(암묵), lseek 로 바꾼다(명시)
 * p.23 lseek(fildes, offset, whence): SEEK_SET = offset, SEEK_CUR = 현재 + offset, SEEK_END = 크기 + offset
 * OSTEP 42.5 여담: lseek 는 disk seek 를 하지 않는다. 커널 메모리의 변수만 바꾼다 */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }
  function title(s) { return L.text(16, 30, s, "fg-t fg-t-b", "start"); }
  function lines(y, arr, cls, gap) { return L.lines(20, y, arr, cls || "fg-t fg-t-sm", "start", gap || 22); }
  var LEGEND = [["va", "file 의 바이트"], ["hl", "이번에 읽은 바이트"], ["exc", "current offset"], ["os", "kernel 이 기억하는 값"]];

  // offset 흉내. ops: ["read", n] | ["lseek", k, whence]. 반환: 각 연산의 반환값 · 뒤의 offset · 읽은 글자
  function run(data, ops) {
    var off = 0, out = [];
    ops.forEach(function (op) {
      if (op[0] === "read") {
        var r = Math.max(0, Math.min(op[1], data.length - off));
        out.push({ ret: r, off: off + r, got: data.slice(off, off + r), from: off });
        off += r;
      } else {
        var base = op[2] === "SEEK_SET" ? 0 : op[2] === "SEEK_CUR" ? off : data.length;
        off = base + op[1];
        out.push({ ret: off, off: off, got: "", from: off });
      }
    });
    return out;
  }
  g.OFF19 = { run: run };

  // 바이트 칸. data: 글자열, off: offset 화살표 위치, hl: [from, to) 강조
  function bytes(y, data, off, hl, cw) {
    cw = cw || 38;
    var x0 = (W - data.length * cw) / 2, o = "";
    for (var i = 0; i < data.length; i++) {
      var on = hl && i >= hl[0] && i < hl[1], ch = data[i] === "\n" ? "\\n" : data[i];
      o += L.rect(x0 + i * cw, y, cw - 2, 32, on ? "fg-hlfill" : "fg-va", 2) + L.text(x0 + i * cw + cw / 2 - 1, y + 21, ch, "fg-t fg-t-b fg-t-mono", "middle");
      o += L.text(x0 + i * cw + cw / 2 - 1, y + 50, String(i), "fg-t fg-t-sm fg-t-dim fg-t-mono", "middle");
    }
    o += L.text(x0 + data.length * cw - 2, y + 70, "file 크기 " + data.length + "바이트", "fg-t fg-t-sm fg-t-dim", "end");
    if (off !== null && off !== undefined) {
      var ax = x0 + off * cw - 1;
      o += L.poly([[ax, y - 34], [ax, y - 4]], "fg-line fg-line-exc", "exc") + L.text(ax, y - 40, "offset " + off, "fg-t fg-t-sm fg-t-b fg-t-exc", "middle");
    }
    return o;
  }

  function flow() {
    var o = title("읽고 쓰는 순서 (p.18)");
    var B = [["open()", "fd 를 받는다 (19-4)"], ["read() / write()", "큰 file 이면 되풀이한다"], ["close()", "다 썼다고 알린다"]];
    B.forEach(function (b, i) {
      var y = 60 + i * 76;
      o += L.rect(80, y, 300, 52, i === 1 ? "fg-va" : "fg-reg", 4) + L.text(230, y + 24, b[0], "fg-t fg-t-b fg-t-mono", "middle") + L.text(230, y + 44, b[1], "fg-t fg-t-sm", "middle");
      if (i < 2) o += L.poly([[230, y + 54], [230, y + 74]], "fg-line", "ink");
    });
    o += L.poly([[382, 158], [420, 158], [420, 126], [384, 126]], "fg-line fg-line-exc", "exc") + L.text(428, 146, "반복", "fg-t fg-t-sm fg-t-b fg-t-exc", "start");
    o += lines(310, [
      "• 슬라이드는 \"A file is opened for writing\" 이라고 썼지만,",
      "  읽을 때도 같은 순서다",
      "• read · write 는 경로가 아니라 fd 를 받는다",
      "• 이 페이지의 질문: 되풀이한 read 는 어디부터 읽나?"
    ]);
    return o;
  }
  function strace() {
    var o = title("strace cat foo (p.19~20)");
    o += L.rect(16, 46, 428, 160, "fg-reg", 4);
    o += L.lines(26, 70, ["open(\"foo\", O_RDONLY|O_LARGEFILE) = 3", "read(3, \"hello\\n\", 4096)          = 6", "write(1, \"hello\\n\", 6)            = 6", "read(3, \"\", 4096)                 = 0", "close(3)                          = 0"], "fg-t fg-t-sm fg-t-mono", "start", 28);
    o += lines(236, [
      "• echo hello > foo 로 만든 foo 는 6바이트다 (hello + \\n)",
      "• cat 은 4,096바이트를 요청했지만 read 는 6 을 돌려준다.",
      "  반환값은 실제로 읽은 바이트 수다 (p.20)",
      "• write(1, …) 은 fd 1, 곧 표준 출력에 6바이트를 쓴다",
      "• 다시 read 하면 0 이다. 남은 바이트가 없다는 뜻이다",
      "• ⚠️ p.20 의 설명 open(file descriptor, flags) 는 틀렸다.",
      "  첫 인자는 경로이고 fd 는 반환값이다"
    ]);
    return o;
  }
  var HELLO = "hello\n";
  function offImplicit() {
    var r = run(HELLO, [["read", 4096]]);
    var o = title("read 가 offset 을 옮긴다 (p.22)") + bytes(110, HELLO, r[0].off, [0, 6], 52);
    o += L.text(230, 60, "read(3, buf, 4096) = 6", "fg-t fg-t-b fg-t-mono", "middle");
    o += lines(210, [
      "• 열린 file 마다 current offset 이 있다. 다음 read 나",
      "  write 가 시작할 위치다 (p.22)",
      "• N 바이트를 읽거나 쓰면 offset 에 N 이 더해진다 (암묵적)",
      "• open 직후 offset 은 0 이다. 6바이트를 읽어 6 이 됐다",
      "• 그래서 다음 read 는 6 부터 읽는다. 크기가 6 이므로",
      "  읽을 것이 없어 0 을 돌려준다 → cat 이 끝을 안다"
    ]);
    return o;
  }
  var DATA = "ABCDEFGHIJ";
  function partial() {
    var r = run(DATA, [["read", 4], ["read", 4], ["read", 4], ["read", 4]]);
    var o = title("요청한 수 ≠ 돌려준 수") + bytes(100, DATA, r[2].off, [r[2].from, r[2].off]);
    o += L.rect(16, 176, 428, 132, "fg-reg", 4);
    r.forEach(function (x, i) {
      o += L.text(28, 200 + i * 28, "read(fd, buf, 4) = " + x.ret, "fg-t fg-t-sm fg-t-mono" + (i === 2 ? " fg-t-b" : ""), "start") + L.text(240, 200 + i * 28, "→ offset " + x.off + (x.got ? "  (" + x.got + ")" : ""), "fg-t fg-t-sm fg-t-mono", "start");
    });
    o += lines(340, [
      "• 10바이트 file 을 4바이트씩 읽는다",
      "• 셋째 read 는 2바이트만 남아 2 를 돌려준다",
      "• 넷째 read 는 0 이다. 0 은 file 의 끝이라는 뜻이다",
      "• 반환값 = min(요청한 수, 크기 − offset)"
    ]);
    return o;
  }
  function seek() {
    var o = title("lseek: offset 을 직접 옮긴다 (p.23)");
    o += L.rect(16, 46, 428, 36, "fg-reg", 4) + L.text(26, 70, "off_t lseek(int fildes, off_t offset, int whence);", "fg-t fg-t-sm fg-t-mono", "start");
    var R = [["SEEK_SET", "offset 바이트로 둔다", "lseek(fd, 3, SEEK_SET) → 3"], ["SEEK_CUR", "현재 위치 + offset", "(3 에서) lseek(fd, 2, SEEK_CUR) → 5"], ["SEEK_END", "file 크기 + offset", "lseek(fd, -4, SEEK_END) → 6"]];
    R.forEach(function (r, i) {
      var y = 98 + i * 64;
      o += L.rect(16, y, 428, 56, "fg-cell", 3) + L.text(28, y + 22, r[0], "fg-t fg-t-sm fg-t-b fg-t-mono fg-t-exc", "start") + L.text(140, y + 22, r[1], "fg-t fg-t-sm", "start") + L.text(28, y + 44, r[2], "fg-t fg-t-sm fg-t-mono", "start");
    });
    o += bytes(346, DATA, 6, null, 34);
    o += lines(446, ["• 크기 10 인 file 에서 SEEK_END − 4 → 6. 다음 read 는 G 부터", "• 반환값은 옮긴 뒤의 offset 이다 (POSIX)"]);
    return o;
  }
  function notdisk() {
    var o = title("lseek 는 disk 의 seek 가 아니다 (OSTEP)");
    o += L.rect(16, 52, 206, 150, "fg-os", 4) + L.text(119, 78, "lseek()", "fg-t fg-t-b fg-t-mono", "middle");
    o += L.lines(28, 106, ["kernel 메모리의", "offset 변수만 바꾼다", "disk 에 I/O 가 없다"], "fg-t fg-t-sm", "start", 24);
    o += L.rect(238, 52, 206, 150, "fg-disk", 4) + L.text(341, 78, "disk seek (18-5)", "fg-t fg-t-b", "middle");
    o += L.lines(250, 106, ["arm 을 다른 track 으로", "움직인다. ms 단위로", "느리다"], "fg-t fg-t-sm", "start", 24);
    o += lines(240, [
      "• 이름이 비슷해서 학생들이 자주 헷갈린다 (OSTEP 42.5)",
      "• lseek 는 다음 read · write 의 시작 위치만 정한다",
      "• 그 뒤의 read 가 다른 track 의 block 을 읽어야 하면",
      "  그때 disk 가 seek 할 수도 있다. lseek 자체는 아니다",
      "• 그래서 lseek 를 아무리 불러도 disk 는 움직이지 않는다"
    ]);
    return o;
  }
  function shared() {
    var o = title("offset 은 열린 file 마다 있다 (보충)");
    function fdbox(x, y, s) { return L.rect(x, y, 70, 30, "fg-exc", 3) + L.text(x + 35, y + 20, s, "fg-t fg-t-sm fg-t-b fg-t-mono", "middle"); }
    function ofile(x, y, s) { return L.rect(x, y, 150, 40, "fg-va", 4) + L.text(x + 75, y + 25, s, "fg-t fg-t-sm fg-t-mono", "middle"); }
    o += L.text(20, 64, "같은 file 을 두 번 open", "fg-t fg-t-sm fg-t-b", "start");
    o += fdbox(20, 78, "fd 3") + fdbox(20, 122, "fd 4") + ofile(140, 72, "열린 file, off 4") + ofile(140, 118, "열린 file, off 0");
    o += L.poly([[92, 93], [138, 93]], "fg-line", "ink") + L.poly([[92, 137], [138, 137]], "fg-line", "ink");
    o += L.rect(330, 96, 110, 40, "fg-os", 4) + L.text(385, 121, "inode", "fg-t fg-t-sm fg-t-b", "middle");
    o += L.poly([[292, 92], [328, 110]], "fg-line fg-line-os", "os") + L.poly([[292, 138], [328, 124]], "fg-line fg-line-os", "os");
    o += L.text(20, 206, "fork 나 dup 으로 나눠 가진 fd", "fg-t fg-t-sm fg-t-b", "start");
    o += fdbox(20, 220, "부모 3") + fdbox(20, 264, "자식 3") + ofile(140, 238, "열린 file, off 4");
    o += L.poly([[92, 235], [138, 252]], "fg-line", "ink") + L.poly([[92, 279], [138, 264]], "fg-line", "ink");
    o += L.text(300, 262, "ref = 2", "fg-t fg-t-sm fg-t-b fg-t-mono fg-t-os", "start");
    o += lines(334, [
      "• open 을 두 번 하면 열린 file 이 둘이다. offset 도 따로다",
      "• fork 한 자식과 dup 한 fd 는 열린 file 하나를 나눠 쓴다.",
      "  한쪽이 읽으면 다른 쪽의 offset 도 옮겨진다",
      "• 슬라이드 밖의 보충이다 (새 영어판 OSTEP · xv6 의",
      "  struct file 의 ref 와 off)"
    ]);
    return o;
  }
  function core() {
    var r = run(DATA, [["read", 4], ["read", 4]]);
    var o = title("current offset (p.22~23)") + bytes(100, DATA, r[1].off, [r[1].from, r[1].off]);
    o += L.rect(16, 176, 428, 112, "fg-reg", 4) + L.lines(28, 202, ["read · write N 바이트 → offset += 반환값", "lseek SEEK_SET → offset = k", "      SEEK_CUR → offset = 현재 + k", "      SEEK_END → offset = 크기 + k"], "fg-t fg-t-sm fg-t-mono", "start", 24);
    o += lines(320, ["• read 는 실제로 읽은 바이트 수를 돌려준다", "• file 끝에서 read 하면 0 이다"]);
    return o;
  }

  F["off-main"] = {
    title: "다음 read 는 어디부터 읽나",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "순서", caption: "① file 은 open 으로 열고, read · write 를 되풀이한 뒤 close 로 닫는다 (p.18).", svg: L.svg(W, H, flow() + calc("open → read/write … → close")) },
      { id: "2", label: "②", short: "strace", caption: "② cat foo 는 4,096바이트를 요청하지만 read 는 실제로 읽은 6 을 돌려주고, 다음 read 는 0 을 돌려준다 (p.19~20).", svg: L.svg(W, H, strace() + calc("read 의 반환값 = 실제로 읽은 바이트 수")) },
      { id: "3", label: "③", short: "offset", caption: "③ 열린 file 마다 current offset 이 있고, N 바이트를 읽으면 N 이 더해진다 (p.22).", svg: L.svg(W, H, offImplicit() + calc("offset 0 → 6")) },
      { id: "4", label: "④", short: "남은 만큼", caption: "④ 남은 바이트가 요청보다 적으면 남은 만큼만 읽는다. 끝에서 읽으면 0 이다.", svg: L.svg(W, H, partial() + calc("4, 4, 2, 0")) },
      { id: "5", label: "⑤", short: "lseek", caption: "⑤ lseek 로 offset 을 직접 옮긴다. SEEK_SET 은 처음부터, SEEK_CUR 는 현재부터, SEEK_END 는 끝부터 센다 (p.23).", svg: L.svg(W, H, seek() + calc("SET: k · CUR: 현재 + k · END: 크기 + k")) },
      { id: "6", label: "⑥", short: "disk seek 아님", caption: "⑥ lseek 는 kernel 메모리의 offset 변수만 바꾼다. disk arm 을 움직이는 seek 와 다르다 (OSTEP 42.5).", svg: L.svg(W, H, notdisk() + calc("lseek ≠ disk seek")) },
      { id: "7", label: "⑦", short: "나눠 쓰기", caption: "⑦ 보충: open 을 두 번 하면 offset 이 따로다. fork · dup 으로 나눠 가진 fd 는 offset 하나를 함께 쓴다.", svg: L.svg(W, H, shared() + calc("offset 은 열린 file 에 있다")) }
    ]
  };
  F["off-core"] = {
    title: "current offset",
    legend: LEGEND,
    scenes: [{ id: "0", caption: "read · write 는 offset 에서 시작해 실제로 처리한 바이트 수만큼 offset 을 옮기고, lseek 는 offset 을 직접 정한다 (p.22~23).", svg: L.svg(W, H, core() + calc("offset 4 → 8")) }]
  };

  // ── 예측: 10바이트 file 에서 read · lseek 를 따라간다
  var OPS = [["read", 4], ["read", 4], ["read", 4], ["read", 4], ["lseek", 3, "SEEK_SET"], ["read", 2], ["lseek", -4, "SEEK_END"], ["lseek", 2, "SEEK_CUR"], ["read", 4]];
  var R = run(DATA, OPS);
  var CODE = ["r1 = read(fd, buf, 4);", "r2 = read(fd, buf, 4);", "r3 = read(fd, buf, 4);", "r4 = read(fd, buf, 4);", "lseek(fd, 3, SEEK_SET);", "r5 = read(fd, buf, 2);", "lseek(fd, -4, SEEK_END);", "lseek(fd, 2, SEEK_CUR);", "r6 = read(fd, buf, 4);"];
  // [굵게 칠할 첫 줄, 끝 줄, 묻는 것: ret | off | got, 질문]. 화살표는 첫 줄을 실행하기 전의 offset 이다
  var ASK = [[0, 0, "ret", "r1 = ?"], [1, 1, "off", "r2 뒤의 offset = ?"], [2, 2, "ret", "r3 = ?"], [3, 3, "ret", "r4 = ?"], [4, 5, "off", "r5 뒤의 offset = ?"], [6, 6, "off", "SEEK_END 뒤의 offset = ?"], [7, 8, "got", "r6 이 읽은 글자 = ?"]];
  function prog(from, to) {
    var o = L.rect(16, 46, 428, 22 * CODE.length + 40, "fg-reg", 4) + L.text(28, 66, "fd = open(\"data\", O_RDONLY);   // offset 0", "fg-t fg-t-sm fg-t-mono", "start");
    CODE.forEach(function (c, i) { o += L.text(28, 88 + i * 22, c, "fg-t fg-t-sm fg-t-mono" + (i >= from && i <= to ? " fg-t-b" : i > to ? " fg-t-dim" : ""), "start"); });
    return o;
  }
  // 숫자 뒤 조사: 끝자리를 읽은 소리에 받침이 있으면 앞의 것(0 영 · 1 일 · 3 삼 · 6 육 · 7 칠 · 8 팔)
  function j(n, a, b) { return "013678".indexOf(String(n).slice(-1)) >= 0 ? a : b; }
  var x = { title: "offset 따라가기", legend: LEGEND, scenes: [] };
  ASK.forEach(function (a, i) {
    var from = a[0], to = a[1], before = from ? R[from - 1].off : 0, now = R[to];
    var val = a[2] === "got" ? now.got : now[a[2]];
    var line = CODE[to].replace(";", "");
    var cap = a[2] === "got" ? "6 + 2 = 8 로 옮긴 뒤 4바이트를 요청하지만 2바이트만 남아 I · J 를 읽는다."
      : a[2] === "ret" && now.ret === 0 ? line + " 는 0 을 돌려준다. 끝이라 읽을 것이 없고, offset 은 그대로 " + now.off + " 이다."
      : a[2] === "ret" ? line + " 는 " + now.ret + j(now.ret, " 을", " 를") + " 돌려준다. offset 은 " + now.off + j(now.off, " 이", " 가") + " 된다."
      : line + " 뒤의 offset 은 " + now.off + j(now.off, " 이다", " 다") + ".";
    x.scenes.push({ id: "q" + (i + 1), caption: "data 는 10바이트(ABCDEFGHIJ)다. 화살표는 굵은 줄을 실행하기 전의 offset 이다.", svg: L.svg(W, H, title(a[3]) + prog(from, to) + bytes(370, DATA, before, null, 34) + calc(a[3])) });
    x.scenes.push({ id: "a" + (i + 1), caption: cap, svg: L.svg(W, H, title(a[3]) + prog(from, to) + bytes(370, DATA, now.off, now.got ? [now.from, now.off] : null, 34) + calc(a[3].replace("?", String(val)))) });
  });
  F["off-x"] = x;
  P["off-x"] = {
    fig: "off-x",
    placeholder: "답",
    formatHint: "숫자는 정수로, 글자는 그대로(예: XY) 적는다.",
    steps: [
      { id: "1", answer: R[0].ret, text: "r1 = read(fd, buf, 4) 의 반환값은?", ok: "맞다. 4바이트(ABCD)를 읽어 4 다. offset 은 4 가 된다.", no: "아니다. 10바이트 file 의 처음이므로 요청한 4바이트를 다 읽는다." },
      { id: "2", answer: R[1].off, text: "r2 = read(fd, buf, 4) 뒤의 offset 은?", ok: "맞다. 4 + 4 = 8 이다.", no: "아니다. offset 은 읽은 만큼 늘어난다. 4 에서 4 를 더 읽었다." },
      { id: "3", answer: R[2].ret, text: "r3 = read(fd, buf, 4) 의 반환값은?", ok: "맞다. 8 에서 남은 것은 2바이트(IJ)라 2 다.", no: "아니다. 크기 10 − offset 8 = 2바이트만 남았다. read 는 실제로 읽은 수를 돌려준다.", hints: [[4, "요청은 4 지만 남은 것이 2바이트다."]] },
      { id: "4", answer: R[3].ret, text: "r4 = read(fd, buf, 4) 의 반환값은?", ok: "맞다. 끝(offset 10)이라 0 이다. 0 은 file 의 끝이다.", no: "아니다. offset 이 10 이라 남은 바이트가 없다. 0 을 돌려준다.", hints: [[-1, "끝에서의 read 는 오류가 아니다. 0 을 돌려준다."]] },
      { id: "5", answer: R[5].off, text: "lseek(fd, 3, SEEK_SET) 뒤의 r5 = read(fd, buf, 2) 를 마친 offset 은?", ok: "맞다. 3 으로 옮겨 DE 를 읽고 5 가 된다.", no: "아니다. SEEK_SET 은 offset 을 3 으로 둔다. 거기서 2바이트를 읽는다.", hints: [[2, "SEEK_SET 은 처음부터 센다. 3 에서 2 를 더 간다."]] },
      { id: "6", answer: R[6].off, text: "lseek(fd, -4, SEEK_END) 뒤의 offset 은?", ok: "맞다. 크기 10 + (−4) = 6 이다.", no: "아니다. SEEK_END 는 file 크기에 offset 을 더한다. 10 − 4 다.", hints: [[1, "현재 위치(5)가 아니라 크기(10)에 더한다."]] },
      { id: "7", answer: [R[8].got, R[8].got.split("").join(" ")], text: "lseek(fd, 2, SEEK_CUR) 뒤의 r6 = read(fd, buf, 4) 가 읽은 글자는?", ok: "맞다. 6 + 2 = 8 에서 남은 IJ 두 글자를 읽는다 (r6 = 2).", no: "아니다. SEEK_CUR 로 6 + 2 = 8 이 된다. 8 · 9 번 바이트는 I · J 다." }
    ],
    summary: "read 는 offset 에서 시작해 실제로 읽은 수만큼 offset 을 옮기고, 남은 것이 없으면 0 을 돌려준다. lseek 는 SEEK_SET · SEEK_CUR · SEEK_END 를 기준으로 offset 을 직접 정한다."
  };
})(typeof window !== "undefined" ? window : globalThis);
