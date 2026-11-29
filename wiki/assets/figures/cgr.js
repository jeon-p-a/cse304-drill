/* 21-2: p.5~8. 8-block 확대도와 16-block 계산 모형은 별개다. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  var legend = [["os", "관리 구조 · inode"], ["disk", "data 영역"], ["hl", "선택한 범위"], ["free", "빈 자원"], ["hw", "다른 반지름 track"]];
  function t(x, y, s, cls, a) { return L.text(x, y, s, cls || "fg-t", a); }
  function title(s) { return t(20, 30, s, "fg-t fg-t-b"); }
  function lines(y, a) { return L.lines(24, y, a, "fg-t", "start", 28); }
  function parts(model) {
    var names = ["S · superblock 사본", "ib · inode bitmap", "db · data bitmap", "inodes · metadata", "data · file / directory"];
    var sizes = ["1 block", "1 block", "1 block", "3 blocks", "? blocks"];
    var o = title(model ? "16-block group 의 영역 크기" : "한 group 내부의 다섯 영역");
    names.forEach(function (s, i) {
      var y = 64 + i * 70;
      o += L.rect(30, y, 400, 56, i === 4 ? "fg-disk" : "fg-os", 4);
      if (model) {
        o += t(44, y + 23, s) + t(44, y + 45, sizes[i], "fg-t fg-t-mono");
      } else o += t(230, y + 34, s, null, "middle");
    });
    return o + lines(450, model ? ["inode table: block 당 inode 4개", "남는 block 이 data 영역이다."] : ["S 는 사본, 나머지는 group 별 자원이다.", "크기 비율은 실제 disk 와 다르다."]);
  }
  function api() {
    var o = title("같은 API, disk 를 고려한 구현");
    o += L.rect(40, 76, 380, 70, "fg-reg", 4) + t(230, 118, "open() · read() · write()", "fg-t fg-t-mono", "middle");
    o += L.poly([[230, 150], [230, 204]], "fg-line", "ink");
    o += L.rect(40, 210, 380, 94, "fg-os", 4);
    o += L.lines(230, 246, ["FFS 내부 구현", "disk-aware 구조 + allocation policy"], "fg-t", "middle", 30);
    return o + lines(370, ["응용 프로그램의 API 는 유지한다.", "위치 잡기 비용을 내부 설계에 반영한다."]);
  }
  function cylinder() {
    var o = title("같은 반지름의 track 들 = cylinder");
    o += t(230, 76, "반지름 방향 →", null, "middle");
    ["k−1", "k", "k+1"].forEach(function (s, i) { o += t(176 + i * 94, 112, s, "fg-t fg-t-mono", "middle"); });
    [0, 1, 2].forEach(function (n) {
      var y = 140 + n * 74;
      o += t(24, y + 28, "surface " + n);
      for (var k = 0; k < 3; k++) {
        o += L.rect(134 + k * 94, y, 84, 46, k === 1 ? "fg-hlfill" : "fg-hw", 3);
        o += t(176 + k * 94, y + 28, "track", null, "middle");
      }
    });
    o += L.rect(224, 132, 92, 210, "fg-hl", 4);
    return o + lines(386, ["가운데 세 track 이 cylinder k 다.", "이웃 cylinder N개 → cylinder group", "같은 cylinder 에도 회전 대기는 남는다."]);
  }
  function blocks() {
    var o = title("group 을 block 단위로 확대한다");
    for (var i = 0; i < 5; i++) {
      var x = 30 + i * 80;
      o += L.rect(x, 84, 72, 48, i === 3 ? "fg-hlfill" : "fg-disk", 3) + t(x + 36, 114, "G" + i, null, "middle");
    }
    o += L.poly([[306, 136], [306, 192], [230, 192], [230, 222]], "fg-line", "ink");
    for (var j = 0; j < 8; j++) {
      var bx = 30 + j * 50;
      o += L.rect(bx, 230, 48, 46, "fg-disk", 2) + t(bx + 24, 259, String(j), "fg-t fg-t-mono", "middle");
    }
    return o + lines(330, ["G3 를 8개 block 으로 그린 예시다.", "block 하나 = 4 KiB 로 통일한다.", "실제 group 크기가 8로 고정되지는 않는다.", "가까운 곳에 두어 긴 seek 를 줄인다."]);
  }
  // bitmap 은 자원 번호 순서의 문자열이다. 유효 bit 만 그린다.
  function bitmap(y, label, bits) {
    var o = t(24, y, label), x0 = 24, cw = 34;
    bits.split("").forEach(function (bit, i) {
      var x = x0 + i * cw;
      o += L.rect(x, y + 18, 30, 34, bit === "1" ? "fg-os" : "fg-free", 2);
      o += t(x + 15, y + 40, bit, "fg-t fg-t-mono", "middle");
      o += t(x + 15, y + 75, String(i), "fg-t fg-t-dim", "middle");
    });
    return o;
  }
  F["cgr-core"] = { title: "group 의 구성", legend: legend, scenes: [{ id: "0", caption: "각 group 은 superblock 사본과 자기 inode · data 를 관리하는 영역을 가진다.", svg: L.svg(W, H, parts(false), "group 의 다섯 영역") }] };
  var main = [["API", api(), "응용 API 를 유지하면서 내부 구조와 정책을 disk 에 맞춘다."],
    ["cylinder", cylinder(), "같은 반지름의 track 들이 cylinder 이고 이웃 cylinder 들이 group 을 이룬다."],
    ["block 묶음", blocks(), "group 안에 관련 file 을 가까이 두어 긴 seek 를 줄인다."],
    ["내부 구조", parts(false), "S 는 복사본이고 bitmap · inode · data 는 각 group 의 자원을 관리한다."]];
  F["cgr-main"] = { title: "disk-aware 구조 만들기", legend: legend, steps: true,
    scenes: main.map(function (a, i) { return { id: String(i + 1), label: ["①", "②", "③", "④"][i], short: a[0], caption: a[2], svg: L.svg(W, H, a[1], a[0]) }; }) };
  var ib = "110000000000", db = "1010000000", newIb = "111000000000", newDb = "1111000000";
  var asks = [
    ["data block 수 = ?", "data block 은 몇 개인가?", 10, "16 − (1 + 1 + 1 + 3) = 10 blocks"],
    ["inode 수 = ?", "inode table 3 blocks, block 당 inode 4개다. 전체 inode 수는?", 12, "3 × 4 = 12 inodes"],
    ["첫 빈 inode 번호 = ?", "ib 에서 가장 작은 빈 inode 번호는?", 2, "왼쪽부터 번호 0: 첫 빈 inode 는 2 다."],
    ["빈 data 번호 두 개 = ?", "db 에서 가장 작은 빈 data block 번호 두 개를 고른다. 쉼표로 적어라.", ["1,3", "1, 3"], "낮은 빈 data 번호는 1 과 3 이다."],
    ["남은 free inode, free data = ?", "inode 하나와 data 두 block 을 할당한 뒤 빈 inode 수, 빈 data 수는? 쉼표로 적어라.", ["9,6", "9, 6"], "free inode = 12 − 3 = 9 / free data = 10 − 4 = 6"]
  ];
  function qbody(i, solved) {
    if (i === 0) {
      var o = parts(true);
      // 기존 하단 설명을 덮지 않고 질문을 맨 아래에 추가한다.
      return o + t(230, 510, solved ? asks[i][3] : asks[i][0], "fg-t fg-t-b", "middle");
    }
    if (i === 1) {
      return title("inode table 의 용량") + L.rect(24, 74, 412, 112, "fg-os", 4) +
        L.lines(44, 108, ["inode table: 3 blocks", "block 당 inode: 4개"], "fg-t", "start", 40) +
        lines(270, [solved ? asks[i][3] : asks[i][0]]);
    }
    var b = title("1 = allocated / 0 = free");
    b += bitmap(76, "ib · inode 번호", i >= 3 || (solved && i === 2) ? newIb : ib);
    b += bitmap(234, "db · data block 번호", i === 4 || (solved && i === 3) ? newDb : db);
    b += lines(390, solved ? (i === 4 ? ["free inode = 12 − 3 = 9", "free data = 10 − 4 = 6"] : [asks[i][3]]) : [asks[i][0]]);
    return b;
  }
  var scenes = [];
  asks.forEach(function (a, i) {
    [false, true].forEach(function (solved) { scenes.push({ id: (solved ? "a" : "q") + (i + 1),
      caption: solved ? a[3] : "구성 크기 또는 현재 bitmap 에서 필요한 값을 구한다.", svg: L.svg(W, H, qbody(i, solved), "group 구성 예측") }); });
  });
  F["cgr-x"] = { title: "group 구성과 빈 자원", legend: legend, scenes: scenes };
  P["cgr-x"] = { fig: "cgr-x", placeholder: "답", formatHint: "개수 · 번호는 정수로, 두 값은 쉼표로 구분한다.",
    steps: asks.map(function (a, i) { return { id: String(i + 1), text: a[1], answer: a[2], ok: a[3], no: a[3] }; }),
    meta: { totalBlocks: 16, superBlocks: 1, ibBlocks: 1, dbBlocks: 1, inodeBlocks: 3, inodesPerBlock: 4, beforeIb: ib, beforeDb: db, afterIb: newIb, afterDb: newDb },
    summary: "group 의 block 수, inode 개수, bitmap 의 bit 가 가리키는 대상을 구별한다." };
})(typeof window !== "undefined" ? window : globalThis);
