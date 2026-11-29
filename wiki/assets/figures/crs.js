/* 22-2 p.8~12: I/B/D 도달 부분집합 여섯 개. 표의 1 은 새 쓰기 도달.
 * 데이터 내용의 올바름과 inode/bitmap 일치 여부를 별도로 표시한다. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  var legend = [["disk", "disk 상태"], ["hl", "현재 case"], ["exc", "metadata 불일치"]];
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
  F["crs-core"] = { title: "두 질문으로 crash 를 판정한다", legend: legend,
    scenes: [{ id: "0", caption: "inode 와 bitmap 의 일치, 그리고 file 에 연결된 data 의 내용을 따로 검사한다.",
      svg: L.svg(W, H, title("서로 다른 두 판정 축") +
        L.rect(20, 64, 420, 76, "fg-disk", 5) + L.lines(34, 92, ["inode", "block 5 를 file 에 연결하는가?"], "fg-t", "start", 26) +
        L.rect(20, 158, 420, 76, "fg-disk", 5) + L.lines(34, 186, ["data bitmap", "block 5 를 사용 중으로 표시하는가?"], "fg-t", "start", 26) +
        L.rect(20, 252, 420, 76, "fg-disk", 5) + L.lines(34, 280, ["data block 5", "새 내용 Db 가 도달했는가?"], "fg-t", "start", 26) +
        L.rect(20, 360, 420, 116, "fg-reg", 5) + L.lines(34, 390, ["metadata : inode 참조와 bitmap 이 일치?", "내용 : 연결된 block 에 새 Db 가 있는가?", "일치해도 garbage 를 읽을 수 있다."], "fg-t", "start", 30), "crash 판정의 두 축") }] };
  F["crs-main"] = { title: "살아남은 쓰기의 여섯 부분집합", legend: legend, steps: true,
    scenes: rows.map(function (r, k) { return { id: String(k + 1), label: ["①", "②", "③", "④", "⑤", "⑥"][k], short: r.name,
      caption: "Case " + r.name + ": " + r.outcome + ".", svg: L.svg(W, H,
        title("Case " + r.name + " : 1 은 새 쓰기 도달") + table(k) +
        L.rect(20, 370, 420, 126, r.i === r.b ? "fg-reg" : "fg-exc", 5) + L.lines(34, 400, r.lines, "fg-t", "start", 30), "crash case " + r.name) }; }) };
  var x = { title: "disk 에 남은 값으로 판정한다", legend: legend, scenes: [] };
  rows.forEach(function (r, k) {
    var n = String(k + 1), head = title("Case " + r.name + " : disk 의 관측값");
    x.scenes.push({ id: "q" + n, caption: "각 case 는 원래 상태에서 독립적으로 시작한다. disk 에 남은 세 값을 비교한다.",
      svg: L.svg(W, H, head + state(r) + L.lines(24, 386, ["metadata 와 사용자 data 를 따로 판정하라.", "이전 case 의 쓰기는 누적하지 않는다."], "fg-t", "start", 30), "crash 결과 예측") });
    x.scenes.push({ id: "a" + n, caption: "Case " + r.name + ": " + r.outcome + ". " + r.lines.join(" "),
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
