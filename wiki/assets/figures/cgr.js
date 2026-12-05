/* 21-2: p.5~8. 8-block 확대도와 16-block 계산 모형은 별개다. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 680;
  var legend = [["os", "관리 구조 · inode"], ["disk", "data 영역"], ["hl", "선택한 범위"], ["free", "빈 자원"], ["hw", "다른 반지름 track"], ["reg", "응용 프로그램의 API"]];
  function t(x, y, s, cls, a) { return L.text(x, y, s, cls || "fg-t", a); }
  function title(s) { return t(20, 30, s, "fg-t fg-t-b"); }
  function lines(y, a) { return L.lines(24, y, a, "fg-t", "start", 28); }
  function parts(model, active, noFooter) {
    var names = ["S · superblock 사본", "ib · inode bitmap", "db · data bitmap", "inodes · metadata", "data · file / directory"];
    var sizes = ["1 block", "1 block", "1 block", "3 blocks", "? blocks"];
    var usage = ["① 전체 정보의 사본 / 신뢰성을 위해 복사", "① bit 하나 = 이 group 의 inode 하나", "① bit 하나 = 이 group 의 data block 하나", "② 크기 · 권한 · data 위치를 담는 기록", "③ file 내용과 directory 항목을 담음"];
    var o = title(model ? "16-block group 의 영역 크기" : "한 group 내부의 다섯 영역");
    names.forEach(function (name, i) {
      var y = 54 + i * 80;
      o += L.rect(30, y, 400, 68, i === 4 ? "fg-disk" : "fg-os", 4);
      o += t(44, y + 25, name, "fg-t fg-t-b");
    });
    names.forEach(function (_, i) {
      var y = 54 + i * 80;
      o += t(44, y + 52, model ? sizes[i] : usage[i]);
      if (active && active.indexOf(i) >= 0) o += L.rect(28, y - 2, 404, 72, "fg-hl", 4);
    });
    if (model && !noFooter) o += L.lines(30, 484, ["inode table: block 당 inode 4개", "남는 block 이 data 영역이다."], "fg-t", "start", 28);
    return o;
  }
  function api() {
    var o = title("같은 API, disk 를 고려한 구현");
    o += L.rect(40, 76, 380, 70, "fg-reg", 4) + t(230, 118, "open() · read() · write()", "fg-t fg-t-mono", "middle");
    o += L.poly([[230, 150], [230, 204]], "fg-line", "ink");
    o += L.rect(40, 210, 380, 94, "fg-os", 4);
    o += L.lines(230, 246, ["FFS · Fast File System", "disk 구조와 공간 선택 규칙을 바꿈"], "fg-t", "middle", 30);
    return o + L.rect(38, 208, 384, 98, "fg-hl", 4) + lines(370, ["API = 프로그램이 기능을 부르는 방법", "공간 선택 규칙 = allocation policy"]);
  }
  function cylinder(group) {
    var o = title(group ? "이웃 cylinder 를 group 으로 묶는다" : "같은 반지름의 track 들 = cylinder");
    o += t(230, 76, "반지름 방향 →", null, "middle");
    ["k−1", "k", "k+1"].forEach(function (s, i) { o += t(176 + i * 94, 112, s, "fg-t fg-t-mono", "middle"); });
    [0, 1, 2].forEach(function (n) {
      var y = 140 + n * 74;
      o += t(24, y + 28, "surface " + n);
      for (var k = 0; k < 3; k++) {
        o += L.rect(134 + k * 94, y, 84, 46, !group && k === 1 ? "fg-hlfill" : "fg-hw", 3);
        o += t(176 + k * 94, y + 28, "track", null, "middle");
      }
    });
    o += group ? L.rect(126, 132, 294, 210, "fg-hl", 4) : L.rect(224, 132, 92, 210, "fg-hl", 4);
    return o + lines(376, group ? ["한 열 = cylinder 하나", "이웃 cylinder N개 → cylinder group", "N = 함께 묶는 cylinder 의 개수"] : ["한 칸 = surface 하나의 track", "가운데 같은 반지름 track 들 = cylinder k", "track = 표면의 고리 / surface = 기록 표면"]);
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
    return o + lines(330, ["G3 를 8개 block 으로 그린 예시다.", "block 하나 = 4 KB 인 예시다.", "실제 group 크기가 8로 고정되지는 않는다.", "G = group / G3 = group 번호 3"]);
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

  function explain(change, reading, result) {
    return L.rect(20, 480, 420, 174, "fg-free", 5) +
      L.text(32, 505, "이번 변화  " + change, "fg-t fg-t-b") +
      L.lines(32, 535, reading, "fg-t", "start", 24) +
      L.text(32, 634, "결과  " + result, "fg-t fg-t-b");
  }

  function capacity() {
    var o = title("inode table 의 크기에서 기록 수로 바꾼다");
    o += L.rect(24, 54, 412, 104, "fg-os", 4);
    o += L.lines(40, 83, ["16-block 연습 / block 크기 4 KB", "inode table = 3 blocks", "block 하나에 inode 4개를 담는 모형"], "fg-t", "start", 28);
    for (var i = 0; i < 3; i++) {
      var x = 24 + i * 142;
      o += L.rect(x, 198, 128, 88, "fg-os", 4) + L.lines(x + 64, 229, ["table block", "inode 4개"], "fg-t", "middle", 30);
    }
    o += L.rect(24, 326, 412, 64, "fg-hlfill", 4) + t(40, 365, "3 × 4 = 12 inodes");
    o += t(24, 434, "table 의 block 수 × block 당 inode 수");
    return o;
  }
  function dataCapacity() {
    return parts(true, [4], true).replace("? blocks", "10 blocks") +
      L.rect(24, 448, 412, 26, "fg-hlfill", 4) + t(230, 467, "16 − 6 = 10 data blocks", "fg-t fg-t-b", "middle");
  }
  F["cgr-core"] = { title: "group 의 구성", legend: legend, scenes: [{ id: "0", caption: "한 group 을 관리 정보, inode 기록, data 내용의 읽는 순서로 나눴다. ① 의 bitmap 으로 빈자리를 찾고 ② 의 inode 에서 ③ 의 data 위치를 찾는 관계와 S 만 사본이라는 점을 확인한다.", svg: L.svg(W, H, parts(false) + explain("group 안에 기록과 내용을 함께 담는다", ["읽는 법  ① S · ib · db 는 정보를 관리한다.", "② inode 의 위치 정보로 ③ data 를 찾아 읽는다.", "metadata = 내용을 관리하는 크기 · 권한 · 위치 정보"], "S 는 사본 / inode 와 data 는 group 별로 나눠 담음"), "group 의 다섯 영역") }] };
  var main = [
    ["API", api(), "응용 프로그램의 호출과 FFS 내부 구현을 구분했다. API 상자에서 노란 구현 상자로 화살표를 따라가며 같은 open() · read() · write() 를 받아도 공간 배치는 바꿀 수 있음을 읽는다.", "호출 방법을 유지하고 구현을 바꾼다", ["읽는 법  API 상자는 프로그램에서 쓰는 호출이다.", "FFS 가 내부에서 가까운 공간을 선택한다.", "응용 프로그램이 직접 group 번호를 고르지 않는다."], "같은 호출 / disk 를 고려한 내부 배치"],
    ["cylinder", cylinder(false), "여러 surface 의 같은 반지름 track 을 노란 세로 범위로 묶었다. 가운데 k 열의 세 칸을 함께 읽으면 surface 3개와 cylinder 하나가 어떻게 다른지 확인할 수 있다.", "같은 반지름의 세 track 을 고른다", ["읽는 법  행은 surface 0 · 1 · 2 다.", "열 k 는 같은 반지름 / k−1 · k+1 은 이웃 반지름이다.", "같은 cylinder 안에서도 회전 대기는 남을 수 있다."], "가운데 세 track 전체가 cylinder k"],
    ["group", cylinder(true), "노란 범위를 이웃 cylinder 들까지 넓혀 group 으로 묶는 방향을 표시했다. 세로의 surface 수와 가로의 cylinder 수를 구별하며 N 이 무엇을 세는 기호인지 확인한다.", "이웃 cylinder 를 한 범위로 묶는다", ["읽는 법  세로 한 열이 cylinder 하나다.", "N 은 연속한 cylinder 를 몇 개 묶는지 나타낸다.", "현대의 대응 개념은 block group 이다."], "관련 항목을 가까운 group 에 놓을 자리를 마련함"],
    ["확대", blocks(), "G0~G4 중 G3 를 선택하고 그 안을 8개 block 으로 확대했다. 노란 G3 에서 화살표를 따라가 칸당 4 KB 와 번호 0~7 을 읽고 data 를 옮기는 장면과 구별한다.", "선택한 G3 내부를 확대한다", ["읽는 법  G3 는 group 번호 3 이다.", "화살표는 같은 공간의 확대이며 data 이동이 아니다.", "8개 block 은 구조 예 / 실제 group 크기의 규칙 아님"], "같은 group 에 두어 긴 seek 를 줄인다"],
    ["S 사본", parts(false, [0]), "다섯 영역 가운데 S 만 골라 superblock 사본임을 강조했다. 노란 S 의 용도를 읽고, 각 group 에 같은 종류의 영역이 있다는 사실이 모든 file 내용의 복사를 뜻하지 않음을 확인한다.", "S 의 복사 역할을 확인한다", ["읽는 법  S = superblock / 전체 file system 정보다.", "신뢰성을 위해 각 group 에 사본을 둔다.", "16-block 연습에서는 S 가 1 block 을 차지한다."], "file data 전체를 group 마다 복사하지 않는다"],
    ["bitmap", parts(false, [1, 2]), "ib 와 db 를 골라 각 bit 가 가리키는 자원을 구별했다. 두 노란 상자의 설명을 읽고 inode bitmap 의 빈 bit 와 data bitmap 의 빈 bit 를 서로 다른 단위로 세어 본다.", "빈 inode 와 빈 data 를 따로 찾는다", ["읽는 법  ib = inode bitmap / db = data bitmap", "연습에서 1 = 사용 중 / 0 = 빈자리다.", "ib 110000000000 의 첫 빈 번호는 2 다."], "bit 하나는 bitmap block 하나가 아니라 자원 하나"],
    ["data 공간", dataCapacity(), "전체 group 을 16 blocks 로 둔 별도 연습에서 data 공간을 구했다. 각 영역 크기를 읽고 S · ib · db · inode table 을 뺀 노란 식을 따라가면 실제 내용을 담을 10 blocks 가 남는다.", "관리 영역과 inode table 을 빼 data 를 구한다", ["읽는 법  S · ib · db 는 각 1 block / table 은 3 blocks", "합계 6 blocks 를 전체 16 blocks 에서 뺀다.", "inode 는 위치 기록 / data 는 file 내용 · directory 항목"], "남은 data 공간은 10 blocks"],
    ["inode 개수", capacity(), "앞에서 공간을 세던 inode table 을 이번에는 기록 개수로 읽었다. table 세 상자에 각각 inode 4개를 담는 조건과 노란 곱셈을 보고 3 blocks 와 12 inodes 의 단위를 구별한다.", "inode table 의 기록 수를 구한다", ["읽는 법  보라색 상자 하나는 table 의 block 하나다.", "각 block 에 inode 4개를 넣으므로 3 에 4 를 곱한다.", "전체 group 이나 data 의 block 수를 곱하지 않는다."], "inode table 3 blocks 에 inode 12개"]
  ];
  F["cgr-main"] = { title: "disk-aware 구조 만들기", legend: legend, steps: true,
    scenes: main.map(function (a, i) { return { id: String(i + 1), label: "①②③④⑤⑥⑦⑧"[i], short: a[0], caption: a[2], svg: L.svg(W, H, a[1] + explain(a[3], a[4], a[5]), a[0]) }; }) };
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
      return o + t(230, 554, solved ? asks[i][3] : asks[i][0], "fg-t fg-t-b", "middle");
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
  var qCaptions = ["16-block group 에서 각 영역이 차지하는 크기를 주고 남은 data 공간을 묻는다. S · 두 bitmap · inode table 의 block 수를 먼저 더한 뒤 전체에서 빼며 inode 개수와 단위를 섞지 않는다.", "inode table 의 block 수와 block 하나에 들어가는 inode 개수를 주었다. 두 입력의 단위를 읽고 table 전체에 몇 개의 기록을 담는지 곱하되 data 영역의 크기와 구별한다.", "현재 inode bitmap 에서 새 file 에 줄 가장 작은 빈 inode 번호를 묻는다. 왼쪽부터 아래의 번호를 읽으며 사용 중인 bit 를 지나 첫 빈 bit 를 찾고 data bitmap 의 번호와 섞지 않는다.", "현재 data bitmap 에서 새 file 내용에 줄 빈 block 들을 고른다. data 번호를 낮은 순서로 확인하고 빈자리만 선택하며 앞서 바뀐 inode bitmap 은 별개 자원의 상태로 읽는다.", "inode 와 data 를 할당한 뒤의 bitmap 을 주고 남은 두 자원의 수를 묻는다. ib 와 db 에서 각각 빈 bit 만 세며 사용 중인 bit 나 bitmap 자체의 block 수를 답에 섞지 않는다."];
  var aCaptions = ["S · 두 bitmap · inode table 의 크기를 전체에서 빼면 data 는 10 blocks 다. 영역 상자의 단위를 읽고 마지막 식에서 뺀 수가 inode 개수가 아니라 공간을 차지한 block 수인지 확인한다.", "inode table 전체에 들어가는 기록은 12개이며 data block 수와는 다른 값이다. table 의 block 수에 block 당 inode 수를 곱하는 식을 읽고 결과의 단위가 inodes 인지 확인한다.", "inode bitmap 의 가장 작은 빈 번호를 골라 inode 2 를 할당했다. ib 에서 바뀐 bit 를 보고 아래 번호를 읽으며 db 는 이번 inode 선택만으로 바뀌지 않았음을 확인한다.", "낮은 빈 data 번호를 차례로 골라 block 1 과 3 을 할당했다. db 에서 새로 사용 중이 된 bit 의 번호를 읽고 ib 의 inode 번호와 data 번호를 서로 바꿔 쓰지 않는다.", "할당 뒤 남은 자원은 빈 inode 9개와 빈 data 6 blocks 다. ib 와 db 의 빈 bit 를 각각 세거나 전체에서 사용량을 빼는 두 계산 줄을 읽어 결과의 대상과 단위를 확인한다."];
  var scenes = [];
  asks.forEach(function (a, i) {
    [false, true].forEach(function (solved) { scenes.push({ id: (solved ? "a" : "q") + (i + 1),
      caption: solved ? aCaptions[i] : qCaptions[i], svg: L.svg(W, H, qbody(i, solved) + L.lines(24, 606, ["읽는 법  ib 는 inode 상태 / db 는 data block 상태", "1 = 사용 중 / 0 = 빈자리 / 아래 숫자 = 자원 번호"], "fg-t", "start", 26), "group 구성 예측") }); });
  });
  F["cgr-x"] = { title: "group 구성과 빈 자원", legend: legend, scenes: scenes };
  P["cgr-x"] = { fig: "cgr-x", placeholder: "답", formatHint: "개수 · 번호는 정수로, 두 값은 쉼표로 구분한다.",
    steps: asks.map(function (a, i) { return { id: String(i + 1), text: a[1], answer: a[2], ok: a[3], no: a[3] }; }),
    meta: { totalBlocks: 16, superBlocks: 1, ibBlocks: 1, dbBlocks: 1, inodeBlocks: 3, inodesPerBlock: 4, beforeIb: ib, beforeDb: db, afterIb: newIb, afterDb: newDb },
    summary: "group 의 block 수, inode 개수, bitmap 의 bit 가 가리키는 대상을 구별한다." };
})(typeof window !== "undefined" ? window : globalThis);
