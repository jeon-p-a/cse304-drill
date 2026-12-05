/* 22-2 p.8~12: I/B/D 도달 부분집합 여섯 개. 표의 1 은 새 쓰기 도달.
 * 데이터 내용의 올바름과 inode/bitmap 일치 여부를 별도로 표시한다. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 600;
  var legend = [["disk", "disk 에서 읽을 정보"], ["reg", "비교 표·설명"], ["hl", "이번에 판정할 case"], ["exc", "참조와 할당의 불일치"]];
  var rows = [
    { name: "1a", i: 0, b: 0, d: 1, outcome: "옛 file 유지", lines: ["inode 는 여전히 block 4 만 가리킨다.", "새 Db 는 file 에 연결되지 않았다.", "metadata 는 일치하지만 append 는 잃었다."] },
    { name: "1b", i: 1, b: 0, d: 0, outcome: "불일치 + garbage + 재할당 위험", lines: ["inode → 5, bitmap[5] = free : 불일치", "block 5 의 옛 내용이 file 에 노출된다.", "그 block 이 다른 file 에 재할당될 수도 있다."] },
    { name: "1c", i: 0, b: 1, d: 0, outcome: "불일치 + space leak", lines: ["inode 는 5 를 안 가리키는데 bit 는 1 이다.", "사용 중 표시만 남아 block 5 를 못 쓴다.", "참조 없는 할당 : space leak"] },
    { name: "2a", i: 1, b: 1, d: 0, outcome: "일치 + garbage", lines: ["inode → 5, bitmap[5] = 사용 중 : 일치", "하지만 새 Db 가 아닌 옛 내용을 읽는다.", "metadata 일치와 사용자 data 보존은 다르다."] },
    { name: "2b", i: 1, b: 0, d: 1, outcome: "불일치 + 재할당 위험 (새 data 정상)", lines: ["inode → 5, bitmap[5] = free : 불일치", "새 Db 는 있어도 할당 표시가 틀렸다.", "다른 file 이 block 5 를 받아 갈 수 있다."] },
    { name: "2c", i: 0, b: 1, d: 1, outcome: "불일치 + space leak", lines: ["새 Db 와 할당 표시는 남았다.", "inode 는 여전히 block 4 만 가리킨다.", "소속을 알 수 없는 block 5 : space leak"] }
  ];
  function title(s) { return L.text(20, 30, s, "fg-t fg-t-b"); }
  function table(active) {
    var o = L.rect(20, 64, 420, 40, "fg-reg", 4);
    ["case", "I", "B", "D", "metadata"].forEach(function (s, j) { o += L.text([54, 142, 212, 282, 378][j], 90, s, "fg-t fg-t-b", "middle"); });
    rows.forEach(function (r, k) {
      var y = 112 + k * 40;
      o += L.rect(20, y, 420, 36, k === active ? "fg-hlfill" : "fg-reg", 3);
      [r.name, r.i, r.b, r.d, r.i === r.b ? "일치" : "불일치"].forEach(function (s, j) {
        o += L.text([54, 142, 212, 282, 378][j], y + 24, s, "fg-t" + (k === active ? " fg-t-b" : ""), "middle");
      });
    });
    return o;
  }
  function state(r) {
    var data = [
      ["disk inode : I[v" + (r.i ? "2" : "1") + "]", r.i ? "size = 2, pointers = [4, 5]" : "size = 1, pointers = [4]"],
      ["disk bitmap : B[v" + (r.b ? "2" : "1") + "]", "bitmap[5] = " + r.b + "   (1: 사용 중 / 0: free)"],
      ["disk block 5", r.d ? "내용 = 새 사용자 data Db" : "내용 = 그 주소의 옛 내용 (Db 아님)"]
    ];
    return data.map(function (a, i) { var y = 64 + i * 94;
      return L.rect(20, y, 420, 78, "fg-disk", 5) + L.text(34, y + 26, a[0], "fg-t fg-t-b") + L.text(34, y + 54, a[1], "fg-t");
    }).join("");
  }
  var coreCap = "crash 뒤 disk 의 inode 참조와 bitmap 표시를 먼저 비교하고 사용자 내용은 따로 검사한다. ① 과 ② 가 모두 1 이어도 ③ 새 Db 가 0 이면 garbage 를 읽는 예를 따라가 본다.";
  F["crs-core"] = { title: "참조 · 할당 · 내용을 순서대로 읽는다", legend: legend,
    scenes: [{ id: "0", caption: coreCap,
      svg: L.svg(W, H, title("block 5 를 판정하는 세 질문") +
        L.rect(20, 64, 420, 82, "fg-disk", 5) + L.lines(34, 90, ["① I · 새 inode block 쓰기가 남았나?", "I=1 이면 size 2, pointer [4, 5] → 5 를 참조"], "fg-t", "start", 28) +
        L.poly([[230, 148], [230, 166]], "fg-line", "ink") +
        L.rect(20, 172, 420, 82, "fg-disk", 5) + L.lines(34, 198, ["② B · 새 data bitmap 쓰기가 남았나?", "B=1 이면 bit 5 는 1 → 사용 중"], "fg-t", "start", 28) +
        L.poly([[230, 256], [230, 274]], "fg-line", "ink") +
        L.rect(20, 280, 420, 82, "fg-disk", 5) + L.lines(34, 306, ["③ D · 새 data block 쓰기가 남았나?", "D=1 이면 block 5 의 내용은 새 Db (4 KB)"], "fg-t", "start", 28) +
        L.rect(20, 386, 420, 190, "fg-reg", 5) + L.lines(34, 412, ["읽는 법 · 화살표는 판정 순서", "I/B/D 의 1 = 새 쓰기 완료 · 0 = 미완료", "① I=1 과 ② B=1 → metadata 일치", "③ D=0 → 참조한 곳은 옛 내용 → garbage", "pointer 숫자 = block 번호 · size = block 수", "v1 = 변경 전 · v2 = 변경 후 · null 은 생략"], "fg-t", "start", 28), coreCap) }] };
  var capRead = [
    "노란 행의 I=0 과 B=0 을 먼저 비교하고 D=1 이어도 block 5 를 file 에 연결할 pointer 가 없어 append 가 보이지 않음을 확인한다.",
    "노란 행에서 I=1 과 B=0 의 차이를 읽은 뒤 D=0 을 확인하면 block 5 의 옛 내용 노출과 다른 file 에 다시 줄 위험을 함께 찾을 수 있다.",
    "노란 행의 I=0 과 B=1 을 비교하면 참조 없이 사용 중 표시만 남았고, block 5 의 내용은 이 file 에 연결되지 않았음을 확인할 수 있다.",
    "노란 행의 I=1 과 B=1 을 먼저 읽고 D=0 을 확인해, 구조가 일치한다는 판정과 새 사용자 내용이 없다는 판정을 나누어 본다.",
    "노란 행에서 I=1 과 D=1 은 새 내용이 현재 맞다는 뜻이며, B=0 은 block 5 가 free 로 남아 재할당 위험이 있다는 뜻으로 읽는다.",
    "노란 행에서 B=1 과 D=1 을 읽어도 I=0 이므로 새 내용은 file 에 연결되지 않으며, 참조 없는 사용 중 표시가 공간을 묶는지 확인한다."
  ];
  F["crs-main"] = { title: "같은 초기 상태에서 비교하는 여섯 case", legend: legend, steps: true,
    scenes: rows.map(function (r, k) {
      var cap = "Case " + r.name + ": " + r.outcome + ". " + capRead[k];
      var read = [
        "읽는 법 · I=새 inode, B=새 bitmap, D=새 data 쓰기",
        "1 = 완료 · 0 = 미완료 · 각 행은 독립적인 case",
        "① inode " + (r.i ? "[4, 5]" : "[4]") + " · ② bit 5 = " + r.b + " · ③ " + (r.d ? "새 Db 있음" : "새 Db 없음")
      ];
      var body = title("Case " + r.name + " · 남은 새 쓰기를 판정") +
        L.text(20, 51, "size 단위 = block · pointer 숫자 = data block 번호", "fg-t fg-t-sm") + table(k) +
        L.rect(17, 109 + k * 40, 426, 42, "fg-hl", 4) +
        L.rect(20, 370, 420, 214, r.i === r.b ? "fg-reg" : "fg-exc", 5) +
        L.text(34, 396, "이번 변화 · " + [r.i ? "I" : "", r.b ? "B" : "", r.d ? "D" : ""].filter(Boolean).join(" · ") + " 만 disk 에 남음", "fg-t fg-t-b") +
        L.lines(34, 426, read, "fg-t fg-t-sm", "start", 24) +
        L.lines(34, 506, r.lines.slice(0, 2), "fg-t", "start", 24) +
        L.text(34, 568, "결과 · " + r.outcome, "fg-t fg-t-b");
      return {id:String(k+1),label:"①②③④⑤⑥"[k],short:r.name,caption:cap,svg:L.svg(W,H,body,cap)};
    }) };
  var x = { title: "disk 에 남은 값으로 판정한다", legend: legend, scenes: [] };
  rows.forEach(function (r, k) {
    var n = String(k + 1), head = title("Case " + r.name + " : disk 의 관측값");
    x.scenes.push({ id: "q" + n, caption: "각 case 는 원래 상태에서 독립적으로 시작하며 이번에 남은 disk 값만 보여 준다. inode 의 참조를 읽고 bitmap 의 bit 5 와 비교한 뒤 file 에 연결된 block 의 내용을 따로 판정한다.",
      svg: L.svg(W, H, head + state(r) + L.lines(24, 386, ["metadata 와 사용자 data 를 따로 판정하라.", "이전 case 의 쓰기는 누적하지 않는다.", "읽는 법 · pointer 숫자는 data block 번호다.", "v1 은 변경 전 · v2 는 변경 후다."], "fg-t", "start", 30), "crash 결과 예측") });
    x.scenes.push({ id: "a" + n, caption: "Case " + r.name + ": " + r.outcome + ". " + capRead[k],
      svg: L.svg(W, H, head + state(r) + L.rect(20, 360, 420, 136, "fg-hlfill", 5) +
        L.text(34, 389, r.outcome, "fg-t fg-t-b") + L.lines(34, 420, r.lines.slice(0, 2), "fg-t", "start", 30), "crash 결과 풀이") });
  });
  F["crs-x"] = x;
  var choices = ["옛 file 유지", "불일치 + garbage + 재할당 위험", "불일치 + space leak", "일치 + garbage", "불일치 + 재할당 위험 (새 data 정상)"];
  P["crs-x"] = { fig: "crs-x", steps: rows.map(function (r, k) {
    return { id: String(k + 1), text: "Case " + r.name + ": 새 쓰기 중 " + [r.i ? "I[v2]" : "", r.b ? "B[v2]" : "", r.d ? "Db" : ""].filter(Boolean).join(" · ") + " 만 도달했다. metadata 일치 여부, garbage 노출, 재할당 위험, space leak 을 함께 판정한 결과는?",
      answer: r.outcome, choices: choices, meta: { inode: r.i, bitmap: r.b, data: r.d },
      ok: r.lines.join(" "), no: "inode 의 참조와 bitmap 표시부터 비교하자. " + r.lines.join(" ") };
  }), summary: "metadata 불일치는 I 와 B 의 불일치다. D 의 도달은 사용자 내용의 보존을 결정하며, I 와 B 가 모두 새 값이어도 D 가 없으면 garbage 를 읽는다." };
})(typeof window !== "undefined" ? window : globalThis);
// 그림 아래의 빈 공간을 잘라 패널 · 본문에서 덜 줄어들게 한다(2026-12-05, Chrome 으로 잰 내용의 아래 끝 + 여백)
(function (g) {
  var T = {"crs-x": 520};
  Object.keys(T).forEach(function (k) { g.FIGS[k].scenes.forEach(function (s) { s.svg = s.svg.replace(/viewBox="0 0 (\d+) \d+"/, 'viewBox="0 0 $1 ' + T[k] + '"'); }); });
})(typeof window !== "undefined" ? window : globalThis);
