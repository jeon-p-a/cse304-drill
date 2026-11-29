/* 19-3 소유자와 권한 비트 (19강 p.11~13).
 * p.11~12 file 마다 소유자가 있고, 소유자가 권한을 정한다. user · group · others × read · write · execute. superuser 는 권한과 무관
 * p.13 rwx r-x --x = 4+2+1, 4+0+1, 0+0+1 = 751. ls -l /bin/vi: -rwxr-x--x student dgist 377404 Apr 2 2001 /bin/vi
 *      ⚠️ 슬라이드 줄은 권한과 소유자 사이의 공백과 link count 칸이 빠졌다 */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  function calc(s) { return L.text(W / 2, H - 10, s, "fg-t fg-t-calc", "middle"); }
  function title(s) { return L.text(16, 30, s, "fg-t fg-t-b", "start"); }
  function lines(y, arr, cls, gap) { return L.lines(20, y, arr, cls || "fg-t fg-t-sm", "start", gap || 22); }
  var LEGEND = [["va", "user (소유자)"], ["pa", "group"], ["os", "others"], ["hl", "켜진 비트"]];
  var GC = ["fg-va", "fg-pa", "fg-os"], GN = ["user", "group", "others"];

  // "rwxr-x--x" → 751
  function toOct(s) { var o = ""; for (var i = 0; i < 9; i += 3) o += (s[i] === "r" ? 4 : 0) + (s[i + 1] === "w" ? 2 : 0) + (s[i + 2] === "x" ? 1 : 0); return o; }
  function toRwx(o) { return String(o).split("").map(function (d) { d = +d; return (d & 4 ? "r" : "-") + (d & 2 ? "w" : "-") + (d & 1 ? "x" : "-"); }).join(""); }
  g.PERM19 = { toOct: toOct, toRwx: toRwx };

  // 9칸. s = "rwxr-x--x". show: "bits" 면 아래에 0/1 과 4·2·1 합을 적는다
  function nine(y, s, show) {
    var o = "", X = 30, CW = 42;
    for (var gi = 0; gi < 3; gi++) {
      var gx = X + gi * (3 * CW + 12);
      o += L.text(gx + 1.5 * CW, y - 30, GN[gi], "fg-t fg-t-sm fg-t-b", "middle");
      for (var k = 0; k < 3; k++) {
        var i = gi * 3 + k, on = s[i] !== "-", x = gx + k * CW;
        o += L.text(x + CW / 2, y - 10, "rwx"[k], "fg-t fg-t-sm fg-t-dim fg-t-mono", "middle");
        o += L.rect(x, y, CW - 2, 30, on ? GC[gi] : "fg-cell", 2) + L.text(x + CW / 2 - 1, y + 20, s[i], "fg-t fg-t-b fg-t-mono", "middle");
        if (show) o += L.text(x + CW / 2 - 1, y + 52, on ? String([4, 2, 1][k]) : "0", "fg-t fg-t-sm fg-t-mono", "middle");
      }
      if (show) o += L.text(gx + 1.5 * CW, y + 80, "= " + toOct(s)[gi], "fg-t fg-t-b fg-t-mono", "middle");
    }
    return o;
  }

  function owner() {
    var o = title("소유자와 권한 (p.11~12)");
    o += L.rect(16, 52, 428, 92, "fg-reg", 4) + L.lines(30, 80, ["file 마다 소유자(owner)가 한 명 있다", "소유자는 그 file 의 권한(permission)을 정할 수 있다", "권한: 누가, 어떤 방식으로 접근할 수 있는가"], "fg-t fg-t-sm", "start", 26);
    o += L.text(20, 182, "사용자 3종류", "fg-t fg-t-sm fg-t-b", "start") + L.text(250, 182, "권한 3종류", "fg-t fg-t-sm fg-t-b", "start");
    [["user", "소유자 자신"], ["group", "소유 group 의 구성원"], ["others", "그 밖의 모든 사용자"]].forEach(function (r, i) {
      o += L.rect(20, 194 + i * 36, 210, 30, GC[i], 3) + L.text(30, 214 + i * 36, r[0], "fg-t fg-t-sm fg-t-b fg-t-mono", "start") + L.text(220, 214 + i * 36, r[1], "fg-t fg-t-sm", "end");
    });
    [["r", "read 읽기"], ["w", "write 쓰기"], ["x", "execute 실행"]].forEach(function (r, i) {
      o += L.rect(250, 194 + i * 36, 190, 30, "fg-cell", 3) + L.text(262, 214 + i * 36, r[0], "fg-t fg-t-sm fg-t-b fg-t-mono", "start") + L.text(430, 214 + i * 36, r[1], "fg-t fg-t-sm", "end");
    });
    o += lines(330, ["• 3 × 3 = 9칸이다. 칸마다 켜짐(1)과 꺼짐(0)이 있다", "• superuser(관리자)는 r · w · x 와 상관없이 어떤 file 이든", "  다룰 수 있다 (p.12)"]);
    return o;
  }
  function grid() {
    var o = title("9칸: user · group · others 마다 r w x (p.12)") + nine(110, "rwxr-x--x");
    o += lines(196, [
      "• 왼쪽부터 user 3칸, group 3칸, others 3칸이다",
      "• 칸 안의 글자가 있으면 허용, '-' 면 금지다",
      "• 이 file 은",
      "  user: 읽기 · 쓰기 · 실행 모두 된다",
      "  group: 읽기와 실행만 된다",
      "  others: 실행만 된다"
    ]);
    return o;
  }
  function oct() {
    var o = title("9칸 → 8진수 세 자리 (p.13)") + nine(110, "rwxr-x--x", true);
    o += L.rect(16, 236, 428, 40, "fg-reg", 4) + L.text(230, 262, "rwx r-x --x = 7 5 1 = 751", "fg-t fg-t-b fg-t-mono", "middle");
    o += lines(310, [
      "• 묶음 안에서 r = 4 (2²), w = 2 (2¹), x = 1 (2⁰) 이다",
      "• 켜진 칸의 값만 더한다. 묶음 하나가 0 ~ 7 이 된다",
      "• 세 묶음이라 8진수 세 자리다. 자주 보는 값:",
      "  755 = rwxr-xr-x, 644 = rw-r--r--, 600 = rw-------"
    ]);
    return o;
  }
  function lsl() {
    var o = title("ls -l 의 한 줄 읽기 (p.13)");
    o += L.rect(16, 50, 428, 40, "fg-reg", 4) + L.text(26, 75, "-rwxr-x--x 1 student dgist 377404 Apr 2 2001 /bin/vi", "fg-t fg-t-sm fg-t-mono", "start");
    var R = [
      ["-", "file 종류: - 일반 file, d directory, l symbolic link"],
      ["rwxr-x--x", "권한 9칸 = 751"],
      ["1", "link count (19-8). 슬라이드 줄에는 빠졌다"],
      ["student", "소유자 (user)"],
      ["dgist", "소유 group"],
      ["377404", "크기 (바이트)"],
      ["Apr 2 2001", "마지막으로 고친 때"],
      ["/bin/vi", "이름"]
    ];
    R.forEach(function (r, i) {
      var y = 110 + i * 34;
      o += L.rect(16, y, 128, 28, i === 1 ? "fg-hlfill" : "fg-cell", 2) + L.text(26, y + 19, r[0], "fg-t fg-t-sm fg-t-b fg-t-mono", "start") + L.text(156, y + 19, r[1], "fg-t fg-t-sm", "start");
    });
    o += L.text(20, 404, "⚠️ 슬라이드: -rwxr-x--xstudent dgist 377404 …", "fg-t fg-t-sm fg-t-exc", "start");
    o += L.text(20, 428, "   공백과 link count 칸이 빠진 오타다", "fg-t fg-t-sm fg-t-exc", "start");
    return o;
  }
  function superuser() {
    var o = title("superuser 와 권한 확인 (p.12)");
    o += L.rect(16, 52, 428, 64, "fg-exc", 4) + L.text(30, 78, "superuser (관리자, root)", "fg-t fg-t-b", "start") + L.text(30, 102, "r · w · x 비트와 상관없이 어떤 file 이든 다룬다", "fg-t fg-t-sm", "start");
    o += L.text(20, 152, "일반 사용자의 접근은 이 순서로 판정한다", "fg-t fg-t-sm fg-t-b", "start");
    [["① 내가 소유자인가?", "→ user 3칸만 본다"], ["② 아니면, 소유 group 의 구성원인가?", "→ group 3칸만 본다"], ["③ 둘 다 아니면", "→ others 3칸을 본다"]].forEach(function (r, i) {
      o += L.rect(20, 166 + i * 46, 420, 38, GC[i], 3) + L.text(32, 191 + i * 46, r[0], "fg-t fg-t-sm fg-t-b", "start") + L.text(428, 191 + i * 46, r[1], "fg-t fg-t-sm", "end");
    });
    o += lines(330, [
      "• 해당하는 묶음 하나만 본다. 세 묶음을 합치지 않는다",
      "• 판정 순서는 슬라이드에 없는 보충이다 (POSIX 의 규칙)",
      "• 소유자만 권한을 바꿀 수 있다 (chmod). superuser 도 된다"
    ]);
    return o;
  }
  function core() {
    var o = title("권한 9칸과 8진수 (p.12~13)") + nine(110, "rwxr-x--x", true);
    o += L.rect(16, 236, 428, 40, "fg-reg", 4) + L.text(230, 262, "rwx r-x --x = 751", "fg-t fg-t-b fg-t-mono", "middle");
    o += lines(310, ["• user · group · others 마다 r(4) w(2) x(1)", "• 켜진 칸의 값을 더해 묶음마다 한 자리", "• superuser 는 권한과 상관없이 다룬다"]);
    return o;
  }

  F["perm-main"] = {
    title: "누가 이 file 을 읽고 쓰고 실행하나",
    legend: LEGEND,
    steps: true,
    scenes: [
      { id: "1", label: "①", short: "소유자", caption: "① file 마다 소유자가 있고, 소유자가 권한을 정한다. 사용자 3종류 × 권한 3종류다 (p.11~12).", svg: L.svg(W, H, owner() + calc("user · group · others × r · w · x")) },
      { id: "2", label: "②", short: "9칸", caption: "② 9칸을 왼쪽부터 user · group · others 로 3칸씩 읽는다. 글자가 있으면 허용, '-' 면 금지다 (p.12).", svg: L.svg(W, H, grid() + calc("rwx | r-x | --x")) },
      { id: "3", label: "③", short: "8진수", caption: "③ 묶음마다 r = 4, w = 2, x = 1 을 더하면 8진수 한 자리다. rwxr-x--x = 751 (p.13).", svg: L.svg(W, H, oct() + calc("4+2+1, 4+0+1, 0+0+1 = 751")) },
      { id: "4", label: "④", short: "ls -l", caption: "④ ls -l 의 줄은 종류 · 권한 · link count · 소유자 · group · 크기 · 시각 · 이름 순서다. ⚠️ p.13 의 줄은 공백과 link count 가 빠졌다.", svg: L.svg(W, H, lsl() + calc("- rwxr-x--x 1 student dgist …")) },
      { id: "5", label: "⑤", short: "superuser", caption: "⑤ superuser 는 권한과 상관없이 다룬다. 일반 사용자는 소유자 → group → others 중 해당하는 묶음 하나만 본다.", svg: L.svg(W, H, superuser() + calc("해당하는 묶음 하나만 본다")) }
    ]
  };
  F["perm-core"] = {
    title: "rwx 9칸",
    legend: LEGEND,
    scenes: [{ id: "0", caption: "권한은 user · group · others 마다 r · w · x 의 9칸이고, 묶음마다 4 · 2 · 1 을 더해 8진수 세 자리로 쓴다 (p.12~13).", svg: L.svg(W, H, core() + calc("rwxr-x--x = 751")) }]
  };

  // ── 예측: rwx ↔ 8진수, 그리고 누가 할 수 있나
  var X = [
    { id: "1", from: "rwxr-x--x", kind: "oct" },
    { id: "2", from: "rw-r-----", kind: "oct" },
    { id: "3", from: "rwxr-xr-x", kind: "oct" },
    { id: "4", from: "644", kind: "rwx" },
    { id: "5", from: "711", kind: "rwx" }
  ];
  X.forEach(function (t) { t.ans = t.kind === "oct" ? toOct(t.from) : toRwx(t.from); });
  var x = { title: "rwx 와 8진수 바꾸기", legend: LEGEND, scenes: [] };
  X.forEach(function (t) {
    var rwx = t.kind === "oct" ? t.from : t.ans;
    var q = t.kind === "oct"
      ? title("이 권한을 8진수로") + nine(110, rwx) + L.text(230, 240, "8진수 세 자리 = ?", "fg-t fg-t-b fg-t-mono", "middle")
      : title("이 8진수를 rwx 로") + L.rect(150, 70, 160, 50, "fg-reg", 4) + L.text(230, 104, t.from, "fg-t fg-t-big fg-t-b fg-t-mono", "middle") + L.text(230, 170, "rwx 9칸 = ?", "fg-t fg-t-b fg-t-mono", "middle");
    var a = title(t.kind === "oct" ? "이 권한을 8진수로" : "이 8진수를 rwx 로") + nine(110, rwx, true) + L.rect(16, 236, 428, 40, "fg-reg", 4) + L.text(230, 262, rwx + " = " + toOct(rwx), "fg-t fg-t-b fg-t-mono", "middle");
    x.scenes.push({ id: "q" + t.id, caption: t.kind === "oct" ? "묶음마다 r = 4, w = 2, x = 1 을 더해 8진수 세 자리로 바꾼다." : "자리마다 4 · 2 · 1 로 나눠 r · w · x 를 켠다.", svg: L.svg(W, H, q + calc("?")) });
    x.scenes.push({ id: "a" + t.id, caption: rwx + " 는 " + toOct(rwx) + " 이다.", svg: L.svg(W, H, a + calc(rwx + " = " + toOct(rwx))) });
  });
  // 6단계: group 구성원이 640 file 에 쓸 수 있나
  var S6 = "rw-r-----";
  var q6 = title("group 구성원은 쓸 수 있나?") + nine(110, S6) + lines(220, ["file: 640, 소유자 student, group dgist", "dgist group 의 사용자 kim (소유자는 아니다) 이", "이 file 에 write 할 수 있나?"], "fg-t fg-t-sm");
  x.scenes.push({ id: "q6", caption: "kim 은 소유자가 아니고 group 구성원이다. 어느 묶음을 볼까?", svg: L.svg(W, H, q6 + calc("예 / 아니오")) });
  x.scenes.push({ id: "a6", caption: "group 묶음 r-- 만 본다. w 가 꺼져 있으므로 쓸 수 없다.", svg: L.svg(W, H, title("group 구성원은 쓸 수 있나?") + nine(110, S6, true) + lines(250, ["kim 은 group 묶음(r--)만 본다", "w 칸이 '-' 이므로 쓸 수 없다. 읽기만 된다"], "fg-t fg-t-sm") + calc("아니오")) });
  F["perm-x"] = x;
  P["perm-x"] = {
    fig: "perm-x",
    placeholder: "답",
    formatHint: "8진수는 숫자 세 자리, rwx 는 '-' 를 포함한 9글자로 적는다.",
    steps: [
      { id: "1", answer: +X[0].ans, text: "rwxr-x--x 를 8진수로 쓰면?", ok: "맞다. 4+2+1, 4+0+1, 0+0+1 = 751 이다 (p.13).", no: "아니다. 묶음마다 r = 4, w = 2, x = 1 을 더한다. 7, 5, 1 이다." },
      { id: "2", answer: +X[1].ans, text: "rw-r----- 를 8진수로 쓰면?", ok: "맞다. 640 이다. p.26 의 stat 이 보인 Access: (0640/-rw-r-----) 와 같다.", no: "아니다. rw- = 6, r-- = 4, --- = 0 이다." },
      { id: "3", answer: +X[2].ans, text: "rwxr-xr-x 를 8진수로 쓰면?", ok: "맞다. 755 다. 실행 file 과 directory 에 흔한 값이다.", no: "아니다. rwx = 7, r-x = 5, r-x = 5 다." },
      { id: "4", answer: [X[3].ans, "-" + X[3].ans], text: "644 를 rwx 9칸으로 쓰면?", ok: "맞다. rw-r--r-- 다. 소유자만 쓰고 모두 읽는다.", no: "아니다. 6 = 4 + 2 (rw-), 4 = r-- 다. 정답은 rw-r--r-- 다." },
      { id: "5", answer: [X[4].ans, "-" + X[4].ans], text: "711 을 rwx 9칸으로 쓰면?", ok: "맞다. rwx--x--x 다. 다른 사람은 실행만 된다.", no: "아니다. 7 = rwx, 1 = --x 다. 정답은 rwx--x--x 다." },
      { id: "6", answer: "아니오", choices: ["예", "아니오"], text: "640 file(소유자 student, group dgist)에 dgist group 의 kim 이 write 할 수 있나?", ok: "맞다. group 묶음 r-- 에 w 가 없다.", no: "아니다. kim 은 소유자가 아니므로 group 묶음(r--)만 본다. w 가 꺼져 있다." }
    ],
    summary: "권한은 user · group · others 마다 r(4) · w(2) · x(1) 의 9칸이다. 묶음마다 더하면 8진수 세 자리가 되고, 접근할 때는 내가 속한 묶음 하나만 본다."
  };
})(typeof window !== "undefined" ? window : globalThis);
