/* 20-1, p.2~8. 64-block vsfs: S, i, d, I*5, D*56. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 560;
  var legend = [["os", "superblock · bitmap"], ["disk", "inode table"], ["pa", "data region"], ["free", "아직 역할 미정"]];
  function title(s) { return L.text(20, 30, s, "fg-t fg-t-b"); }
  function lines(y, a) { return L.lines(24, y, a, "fg-t", "start", 25); }
  function grid(stage) {
    var o = title("64개 block 에 역할을 붙인다");
    o += L.text(24, 57, "한 칸 = 4 KB · 번호는 파티션 기준", "fg-t");
    for (var b = 0; b < 64; b++) {
      var role = b >= 8 && stage >= 2 ? "D" : b >= 3 && b <= 7 && stage >= 3 ? "I" : b === 1 && stage >= 4 ? "i" : b === 2 && stage >= 4 ? "d" : b === 0 && stage >= 5 ? "S" : "·";
      var cls = role === "D" ? "fg-pa" : role === "I" ? "fg-disk" : role === "·" ? "fg-free" : "fg-os";
      var x = 24 + b % 8 * 52, y = 80 + Math.floor(b / 8) * 44;
      o += L.rect(x, y, 48, 40, cls, 2);
      o += L.text(x + 24, y + 16, b, "fg-t", "middle");
      o += L.text(x + 24, y + 33, role, "fg-t fg-t-b", "middle");
    }
    var notes = [
      ["4,096 B / 512 B = 8 sectors", "64 × 4 KB = 256 KB"],
      ["D: block 8~63", "56 × 4 KB = 224 KB"],
      ["I: block 3~7 · 5개 block", "4,096 / 256 = 16 inodes/block", "5 × 16 = 80 inodes"],
      ["i: inode 하나당 1 bit", "d: data block 하나당 1 bit", "0 = free · 1 = in-use"],
      ["S: 개수 · 영역의 시작 위치", "1 + 1 + 1 + 5 + 56 = 64", "색칠은 영역 구분 · 할당 여부는 bitmap"]
    ];
    return o + lines(463, notes[stage - 1]);
  }
  var names = ["block", "data region", "inode table", "bitmap", "superblock"];
  F["vsfs-main"] = { title: "vsfs 의 전체 배치", legend: legend, steps: true, scenes: names.map(function (n, i) {
    return { id: String(i + 1), label: ["①", "②", "③", "④", "⑤"][i], short: n,
      caption: ["disk 를 같은 크기의 64개 block 으로 나눈다.", "마지막 56개 block 을 data region 으로 확보한다.", "5개 table block 에 80개 inode 를 담는다.", "서로 다른 두 자원의 사용 여부를 두 bitmap 에 기록한다.", "superblock 을 더하면 다른 영역을 해석할 배치 정보까지 갖춘다."][i], svg: L.svg(W, H, grid(i + 1), n) };
  }) };
  var roles = [["block 0", "superblock", "개수 · 시작 위치", "fg-os"], ["block 1", "inode bitmap", "inode 별 사용 여부", "fg-os"], ["block 2", "data bitmap", "data block 별 사용 여부", "fg-os"], ["block 3~7", "inode table", "file 별 metadata 배열", "fg-disk"], ["block 8~63", "data region", "file · directory · index 내용", "fg-pa"]];
  var core = title("역할이 다른 다섯 영역");
  roles.forEach(function (r, i) {
    var y = 60 + i * 92;
    core += L.rect(24, y, 412, 76, r[3], 4);
    core += L.text(38, y + 25, r[0], "fg-t fg-t-b");
    core += L.text(422, y + 25, r[1], "fg-t fg-t-b", "end");
    core += L.text(38, y + 55, r[2], "fg-t");
  });
  F["vsfs-core"] = { title: "다섯 영역의 역할", legend: legend, scenes: [{ id: "0", caption: "전체 배치 · 사용 여부 · file 별 정보 · 내용을 나누어 저장한다.", svg: L.svg(W, H, core, "vsfs 의 다섯 영역") }] };
  var tasks = [
    { text: "한 block 에 들어가는 inode 수는?", given: ["block 크기: 4,096 B", "inode 크기: 256 B"], result: ["4,096 / 256 = 16", "한 block 에 inode 16개"], answer: 4096 / 256 },
    { text: "inode table 전체의 inode 수는?", given: ["inode table: block 3~7 (양 끝 포함)", "block 당 inode 수는 앞 단계에서 계산"], result: ["7 − 3 + 1 = 5 blocks", "5 × 16 = 80 inodes"], answer: 5 * 16 },
    { text: "data region 의 block 수는?", given: ["전체 block 번호: 0~63", "data region: block 8~63"], result: ["63 − 8 + 1 = 56", "data block 56개"], answer: 64 - 8 },
    { text: "두 bitmap 에 필요한 유효 bit 수의 합은?", given: ["inode 하나당 1 bit", "data block 하나당 1 bit", "두 객체 수는 앞 단계에서 계산"], result: ["80 + 56 = 136 bits", "bitmap 의 여분 bit 는 제외"], answer: 80 + 56 }
  ];
  var xs = [];
  tasks.forEach(function (t, i) {
    [false, true].forEach(function (after) {
      var o = title("배치에서 개수를 계산한다");
      o += L.rect(24, 74, 412, 140, "fg-reg", 4) + lines(108, t.given);
      o += lines(260, ["물음", t.text]);
      if (after) o += L.rect(24, 350, 412, 100, "fg-hlfill", 4) + lines(386, t.result);
      xs.push({ id: (after ? "a" : "q") + (i + 1), caption: after ? t.result.join(". ") + "." : "조건과 앞 단계의 결과로 물음의 개수를 계산한다.", svg: L.svg(W, H, o, "배치 계산") });
    });
  });
  F["vsfs-x"] = { title: "배치 개수 예측", legend: [["reg", "조건"], ["hl", "판정 뒤 결과"]], scenes: xs };
  P["vsfs-x"] = { fig: "vsfs-x", placeholder: "정수", formatHint: "단위 없이 정수를 입력한다.",
    meta: { blocks: 64, blockBytes: 4096, inodeBytes: 256, tableFirst: 3, tableLast: 7, dataFirst: 8 },
    steps: tasks.map(function (t, i) { return { id: String(i + 1), text: t.text, answer: t.answer, ok: t.result.join(". ") + ".", no: "관리하는 객체와 범위의 양 끝을 다시 확인한다. " + t.result.join(". ") + "." }; }),
    summary: "inode table 의 용량과 data region 의 용량은 따로 센다. bitmap 의 bit 하나는 그 배열이 관리하는 객체 하나다." };
})(typeof window !== "undefined" ? window : globalThis);
