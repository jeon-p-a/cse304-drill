/* 21-6 · p.18~21. extent = (file logical start, device block start, length).
 * 여기의 physical block 은 file system 이 보는 device block 이다. SSD FTL 아래 위치와 구별한다. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  var legend = [["va", "file logical block"], ["disk", "device block"], ["os", "extent · tree metadata"], ["hl", "검색 결과"]];
  function title(s) { return L.text(24, 30, s, "fg-t fg-t-b"); }
  function lines(y, a) { return L.lines(24, y, a, "fg-t", "start", 25); }
  function box(x, y, w, a, cls) {
    return L.rect(x, y, w, 24 + 24 * a.length, cls, 4) + L.lines(x + 12, y + 25, a, "fg-t", "start", 24);
  }
  function mapping() {
    return title("extent 하나로 연속 범위를 표현한다") +
      box(24, 66, 412, ["file logical block", "0~7 (양 끝 포함)"], "fg-va") +
      L.poly([[230, 140], [230, 174]], "fg-line", "os") +
      box(24, 184, 412, ["extent (logical, physical, length)", "(0, 50, 8)"], "fg-os") +
      L.poly([[230, 258], [230, 290]], "fg-line", "disk") +
      box(24, 302, 412, ["device block 50~57", "logical 5 → 50 + 5 = 55"], "fg-disk") +
      lines(430, ["한 record 가 연속된 8 block 을 나타낸다.", "block 마다 pointer 를 적지 않아도 된다."]);
  }
  function tree(after) {
    var o = title("logical block 10 의 extent 를 찾는다");
    o += box(100, 62, 260, ["inode 내부 root", "key 0 → A / key 8 → B"], "fg-os");
    o += L.poly([[165, 136], [165, 178], [120, 178], [120, 206]], "fg-line", "os");
    o += L.poly([[295, 136], [295, 178], [340, 178], [340, 206]], "fg-line", "os");
    o += box(24, 214, 192, ["leaf A", "(0, 50, 8)"], "fg-os");
    o += box(244, 214, 192, ["leaf B", "(8, 200, 4)"], after ? "fg-hlfill" : "fg-os");
    o += L.poly([[120, 288], [120, 330]], "fg-line", "disk");
    o += L.poly([[340, 288], [340, 330]], "fg-line", "disk");
    o += box(24, 340, 192, ["device 50~57"], "fg-disk");
    o += box(244, 340, 192, ["device 200~203"], "fg-disk");
    return o + lines(438, after ? ["10 은 key 8 의 범위 → leaf B", "offset = 10 − 8 = 2", "device = 200 + 2 = 202"] : ["key 는 file logical block 의 시작 위치다.", "leaf 의 세 값: logical, physical, length", "어느 범위에 들어가는가?"]);
  }
  var ssd = title("SSD 에서 locality 를 다시 본다");
  ssd += box(24, 64, 412, ["file system: device block 순서", "readahead · sequential write 기회"], "fg-va");
  ssd += L.poly([[230, 140], [230, 180]], "fg-line", "os");
  ssd += box(24, 190, 412, ["FTL: 물리 block mapping 을 바꾼다"], "fg-os");
  ssd += L.poly([[230, 242], [230, 280]], "fg-line", "disk");
  ssd += box(24, 290, 412, ["flash 내부의 위치", "기계적 seek time 없음"], "fg-disk");
  ssd += lines(414, ["HDD 의 seek 계산을 그대로 적용하지 않는다.", "요청 순서의 locality 는 여전히 쓸모 있다."]);
  var frag = title("단편화되면 extent 수도 늘어난다");
  frag += box(24, 64, 412, ["file logical: 0, 1, 2, 3", "device: 50, 90, 150, 220"], "fg-va");
  frag += L.poly([[230, 138], [230, 176]], "fg-line", "os");
  frag += box(24, 186, 412, ["(0, 50, 1)", "(1, 90, 1)", "(2, 150, 1)", "(3, 220, 1)"], "fg-os");
  frag += lines(370, ["연속 run 네 개 → extent 네 개", "길이 1 record 만 남으면 metadata 이득이 작다.", "연속 공간 확보 정책도 함께 필요하다."]);
  F["ext-core"] = { title: "연속된 block 범위를 한 record 로", legend: legend, scenes: [{ id: "0", caption: "extent 는 file 의 시작 block, device 의 시작 block, 길이로 연속된 매핑을 나타낸다.", svg: L.svg(W, H, mapping()) }] };
  F["ext-main"] = { title: "SSD 와 ext4 extent", legend: legend, steps: true, scenes: [
    { id: "1", label: "①", short: "SSD", caption: "SSD 에는 기계적 seek 가 없지만 readahead 와 sequential write 기회는 locality 의 이점이다.", svg: L.svg(W, H, ssd) },
    { id: "2", label: "②", short: "extent", caption: "연속 매핑을 extent 하나로 기록하면 block 마다 pointer 를 두는 비용을 줄인다.", svg: L.svg(W, H, mapping()) },
    { id: "3", label: "③", short: "단편화", caption: "연속된 구간이 없으면 block 마다 extent 가 필요해져 효율이 떨어진다.", svg: L.svg(W, H, frag) },
    { id: "4", label: "④", short: "extent tree", caption: "file logical block 을 key 로 tree 를 내려가 범위를 찾고, extent 내부 offset 으로 device block 을 계산한다.", svg: L.svg(W, H, tree(true)) }
  ] };
  var answers = [55, 7, 128, 2, 202];
  var inputs = [
    ["extent = (0, 50, 8)", "순서: logical start, physical start, length", "찾는 file logical block = 5"],
    ["extent = (0, 50, 8)", "순서: logical start, physical start, length", "마지막 file logical block 번호 = ?"],
    ["최대 길이 = 2^15 block", "block 크기 = 4 KB", "1 MB = 2^10 KB", "이진 단위로 MB 크기를 구한다."],
    ["file logical: 0, 1, 2, 3, 4", "device: 100, 101, 300, 301, 302", "이 순서로 매핑한다.", "인접한 run 은 하나로 합친다."], null
  ];
  var results = [["offset = 5 − 0 = 5", "device block = 50 + 5 = 55"], ["끝 다음 번호 = 0 + 8 = 8", "마지막 번호 = 8 − 1 = 7"], ["block 수 = 32768", "data = 131072 KB", "data = 128 MB (128 MiB)"], ["(0, 100, 2)", "(2, 300, 3)", "최소 extent 수 = 2"], ["10 − 8 = 2", "200 + 2 = 202"]];
  var x = { title: "extent 의 범위와 검색", legend: legend, scenes: [] };
  answers.forEach(function (v, i) {
    var base = i === 4 ? tree(false) : title("extent 매핑을 예측한다") + box(24, 74, 412, inputs[i], "fg-reg");
    x.scenes.push({ id: "q" + (i + 1), caption: "입력 범위와 매핑 규칙만 보고 결과를 구한다.", svg: L.svg(W, H, base) });
    x.scenes.push({ id: "a" + (i + 1), caption: "계산 결과는 " + v + " 이다.", svg: L.svg(W, H, i === 4 ? tree(true) : base + box(24, 300, 412, results[i], "fg-hlfill")) });
  });
  F["ext-x"] = x;
  var qs = ["(0, 50, 8) 에서 file logical block 5 의 device block 번호는?", "같은 extent 의 마지막 file logical block 번호는?", "2^15 block, 4 KB/block 이면 최대 크기는 몇 MB 인가? (1 MB = 1024 KB)", "그림의 매핑을 나타내는 최소 extent 수는?", "tree 에서 file logical block 10 의 device block 번호는?"];
  P["ext-x"] = { fig: "ext-x", placeholder: "숫자", formatHint: "질문에 지정한 단위의 정수를 적는다.", meta: { extent: [0, 50, 8], blocks: [100, 101, 300, 301, 302], tree: [[0, 50, 8], [8, 200, 4]] },
    steps: answers.map(function (v, i) { return { id: String(i + 1), answer: v, text: qs[i], ok: "맞다. " + results[i].join("; "), no: "시작 번호와 길이를 구별한다. extent 내부 offset 을 더하고, 양 끝을 포함하는 범위의 길이는 끝 − 시작 + 1 이다." }; }),
    summary: "extent 는 연속된 매핑의 record 다. tree 는 file logical block 으로 그 record 를 찾게 한다." };
})(typeof window !== "undefined" ? window : globalThis);
