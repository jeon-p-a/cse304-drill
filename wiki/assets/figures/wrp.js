/* 20-6 p.22~23. create 순서는 p.23, allocating write는 bitmap→data→inode로 직렬화한다. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  var legend = [["disk", "disk block I/O"], ["os", "inode / bitmap"], ["hl", "이번 갱신"]];
  function title(s) { return L.text(20, 30, s, "fg-t fg-t-b"); }
  function lines(y, a) { return L.lines(24, y, a, "fg-t", "start", 25); }
  function box(y, a, cls) { return L.rect(24, y, 412, a.length * 25 + 24, cls || "fg-reg", 5) + L.lines(40, y + 27, a, "fg-t", "start", 25); }
  var create = [["R", "root inode"], ["R", "root data"], ["R", "foo inode"], ["R", "foo data"], ["R", "inode bitmap"], ["W", "inode bitmap"], ["W", "foo data (entry)"], ["R", "bar inode"], ["W", "bar inode (init)"], ["W", "foo inode"]];
  function allocating(n) { return [["R", "bar inode"], ["R", "data bitmap"], ["W", "data bitmap"], ["W", "bar data[" + n + "]"], ["W", "bar inode (pointer)"]]; }
  function nOp(es, op) { return es.filter(function (e) { return e[0] === op; }).length; }
  var writes = [allocating(0), allocating(1), allocating(2)], all = create.concat.apply(create, writes);
  g.WRP20 = { create: create, writes: writes, all: all };
  function table(es, hi) {
    var o = title("시간순 I/O 표 · 위에서 아래로");
    var xs = [24, 80, 144], ws = [56, 64, 292];
    var rows = [["순", "작업", "대상 block"]].concat(es.map(function (e, i) { return [String(i + 1), e[0], e[1]]; }));
    rows.forEach(function (r, i) {
      r.forEach(function (s, c) {
        var y = 58 + i * 29;
        o += L.rect(xs[c], y, ws[c], 29, i === 0 ? "fg-reg" : i - 1 === hi ? "fg-hlfill" : "fg-disk");
        o += L.text(c === 2 ? xs[c] + 14 : xs[c] + ws[c] / 2, y + 20, s, "fg-t" + (i === 0 ? " fg-t-b" : " fg-t-mono"), c === 2 ? "start" : "middle");
      });
    });
    return o;
  }
  function core() {
    var o = title("allocating write: 세 종류의 갱신");
    o += box(65, ["새 data block", "사용자가 준 file 내용"], "fg-disk");
    o += box(165, ["data bitmap", "새 block의 bit를 allocated로 변경"], "fg-os");
    o += L.poly([[230, 241], [230, 278]], "fg-line fg-line-os", "os");
    o += box(285, ["file inode", "새 pointer · 크기 · 시각", "두 갱신을 반영한 뒤 마지막에 쓴다."], "fg-hlfill");
    o += lines(430, ["그림은 새 block을 할당하는 경우다.", "overwrite의 필수 비용과 구별한다."]);
    return o;
  }
  function crash() {
    var o = title("보충 · 새 pointer의 공개 시점");
    o += box(65, ["inode 먼저: 위험한 중간 상태", "새 pointer → 아직 free인 block", "또는 초기화하지 않은 data"], "fg-os");
    o += box(205, ["bitmap · data 완료 뒤 inode", "pointer를 공개할 때 block은 준비됨", "도중 crash에는 공간 누수가 남을 수 있음"], "fg-hlfill");
    o += lines(365, ["앞선 쓰기의 storage 완료를 가정한다.", "여러 block의 원자성은 별도 문제다.", "복구와 순서 보장은 22강으로 이어진다."]);
    return o;
  }
  var main = [
    { short: "create", body: table(create, 8) + lines(413, ["R = read, W = write", "6 read + 4 write = 10 I/O", "부모 data block은 확장하지 않는다."]), caption: "빈 file을 만들면서 새 inode와 부모 directory를 갱신한다." },
    { short: "새 block", body: table(writes[0], 4) + box(270, ["2 read + 3 write = 5 I/O", "bitmap과 data 뒤 inode를 쓴다.", "이 표는 계산용 직렬화다."]), caption: "새 block 할당은 inode와 bitmap을 읽고 세 종류의 block을 쓴다." },
    { short: "inode 마지막", body: crash(), caption: "보충: 새 pointer를 먼저 공개하면 할당 정보나 data가 준비되지 않은 상태가 남을 수 있다." },
    { short: "반복 비용", body: title("create 뒤 새 block 세 개 쓰기") + box(65, ["create: 6 read + 4 write", "각 write: 2 read + 3 write"], "fg-disk") + box(200, ["세 write의 read: 3 × 2 = 6회", "전체 read: 6 + 6 = 12회", "세 write의 write: 3 × 3 = 9회", "전체 write: 4 + 9 = 13회", "합계: 12 + 13 = 25 I/O"], "fg-hlfill") + lines(390, ["directory entry는 create 때 추가한다.", "매 write마다 경로를 다시 걷지 않는다."]), caption: "create와 세 allocating write의 비용을 합치면 스물다섯 I/O다." }
  ];
  F["wrp-main"] = { title: "create와 allocating write", legend: legend, steps: true, scenes: main.map(function (s, i) { return { id: String(i + 1), label: ["①", "②", "③", "④"][i], short: s.short, caption: s.caption, svg: L.svg(W, H, s.body, s.short) }; }) };
  F["wrp-core"] = { title: "data · bitmap · inode", legend: legend, scenes: [{ id: "0", caption: "새 block의 내용과 할당 상태를 반영한 뒤 inode에 pointer를 기록한다.", svg: L.svg(W, H, core(), "쓰기의 갱신 대상") }] };
  var orderAnswer = "bitmap · data 뒤 inode";
  var asks = [
    { text: "p.23처럼 빈 /foo/bar를 create할 때 전체 I/O는 몇 회인가? 부모 directory block에는 빈 entry 공간이 있다.", q: ["root와 foo는 기존 directory다.", "각 directory의 data는 한 block이다.", "새 inode와 이름 entry를 만든다.", "새 inode가 든 block의 read도 센다.", "부모 directory를 확장하지 않는다."], answer: create.length, a: ["경로와 새 inode 등의 read = 6회", "bitmap · entry · inode들의 write = 4회", "합계 = 6 + 4 = 10 I/O"] },
    { text: "cache 없이 direct pointer의 새 block 전체를 쓰는 allocating write의 I/O는 몇 회인가?", q: ["fd는 이미 열려 있다.", "새 data block 전체를 제공한다.", "inode와 data bitmap을 읽어 갱신한다.", "metadata와 data를 즉시 기록한다."], answer: writes[0].length, a: ["inode와 bitmap: 2 read", "bitmap · data · inode: 3 write", "합계 = 2 + 3 = 5 I/O"] },
    { text: "새 block을 세 번 따로 allocating write한다. data bitmap write만 몇 회인가? 병합과 cache 재사용은 없다.", q: ["새 block을 세 번 따로 할당한다.", "각 호출에서 bitmap 갱신을 기록한다.", "이번에는 data bitmap write만 센다."], answer: all.filter(function (e) { return e[0] === "W" && e[1] === "data bitmap"; }).length, a: ["할당할 때마다 data bitmap을 쓴다.", "세 호출에서 합계 3회다."] },
    { text: "create 뒤 세 번의 allocating write를 마쳤다. 전체 I/O는 몇 회인가?", q: ["빈 file create → 새 block 세 번 write", "create와 allocating write 비용을 합친다.", "close의 추가 I/O는 세지 않는다.", "cache 재사용과 병합은 없다."], answer: all.length, a: ["create 비용 = 10회", "세 write 비용 = 3 × 5 = 15회", "전체 = 10 + 15 = 25 I/O"] },
    { text: "보충: allocating write에서 새 pointer를 공개할 inode write는 어디에 놓는가? 앞선 쓰기는 storage 완료가 보장된다고 가정한다.", q: ["bitmap과 data와 inode를 갱신한다.", "새 pointer를 inode에 기록할 위치는?", "필요한 순서 관계를 보기에서 고른다."], answer: orderAnswer, choices: ["inode 뒤 bitmap · data", orderAnswer, "inode만 쓰면 끝"], a: ["bitmap · data 뒤 inode", "준비된 block을 새 pointer로 공개한다.", "이 순서만으로 원자성이 생기지는 않는다."] }
  ];
  var scenes = [];
  asks.forEach(function (s, i) {
    scenes.push({ id: "q" + (i + 1), caption: (i === 4 ? "보충: " : "") + "주어진 생성·할당 조건에서 필요한 I/O를 예측한다.", svg: L.svg(W, H, title("쓰기 경로 · 다음 값 예측") + box(65, s.q, "fg-disk"), "쓰기 예측 전제") });
    scenes.push({ id: "a" + (i + 1), caption: (i === 4 ? "보충: " : "") + s.a.join(" "), svg: L.svg(W, H, title("쓰기 경로 · 판정 결과") + box(65, s.q, "fg-disk") + box(300, s.a, "fg-hlfill"), "쓰기 예측 결과") });
  });
  F["wrp-x"] = { title: "쓰기 I/O와 순서 예측", legend: legend, scenes: scenes };
  P["wrp-x"] = { fig: "wrp-x", placeholder: "답", formatHint: "I/O 횟수를 정수로 적거나 순서 관계를 고른다.", steps: asks.map(function (s, i) { return { id: String(i + 1), text: s.text, answer: s.answer, choices: s.choices, ok: s.a.join(" "), no: s.a.join(" ") }; }), summary: "create는 inode와 이름을 연결하고, allocating write는 data · bitmap · inode를 갱신한다. inode를 마지막에 써도 crash 복구 문제는 남는다." };
})(typeof window !== "undefined" ? window : globalThis);
