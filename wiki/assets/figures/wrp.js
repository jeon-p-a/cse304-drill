/* 20-6: create 는 슬라이드 시간표, allocating write 는 계산용 직렬화. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 620;
  var legend = [["disk", "file 내용 · directory 이름 목록"], ["os", "inode · 할당 여부를 담는 bitmap"], ["hl", "이번에 처리하는 I/O 또는 갱신"], ["reg", "시간표 · 읽는 법 · 결과"]];
  function title(s) { return L.text(20, 30, s, "fg-t fg-t-b"); }
  function lines(y, a) { return L.lines(24, y, a, "fg-t", "start", 25); }
  function box(y, a, cls) { return L.rect(24, y, 412, a.length * 25 + 24, cls || "fg-reg", 5) + L.lines(40, y + 27, a, "fg-t", "start", 25); }
  var create = [["R", "root inode"], ["R", "root data"], ["R", "foo inode"], ["R", "foo data"], ["R", "inode bitmap"], ["W", "inode bitmap"], ["W", "foo data (entry)"], ["R", "bar inode"], ["W", "bar inode (init)"], ["W", "foo inode"]];
  function allocating(n) { return [["R", "bar inode"], ["R", "data bitmap"], ["W", "data bitmap"], ["W", "bar data[" + n + "]"], ["W", "bar inode (pointer)"]]; }
  function nOp(es, op) { return es.filter(function (e) { return e[0] === op; }).length; }
  var writes = [allocating(0), allocating(1), allocating(2)], all = create.concat.apply(create, writes);
  g.WRP20 = { create: create, writes: writes, all: all };
  function explain(change, reading, result) {
    return L.rect(24, 414, 412, 152, "fg-reg", 5)
      + L.text(38, 440, "이번 변화", "fg-t fg-t-b") + L.text(38, 465, change, "fg-t")
      + L.text(38, 491, "읽는 법", "fg-t fg-t-b")
      + L.lines(38, 516, reading, "fg-t", "start", 23)
      + L.text(24, 595, "결과 · " + result, "fg-t fg-t-b");
  }
  function display(s) {
    return s.replace("(entry)", "(이름 항목)").replace("(init)", "(초기화)").replace("(pointer)", "(새 pointer)");
  }
  function table(es, hi, heading) {
    var o = title(heading);
    o += L.text(24, 58, "R = block read, W = block write · 시간은 ↓", "fg-t");
    var xs = [24, 68, 120], ws = [44, 52, 316];
    var rows = [["순", "작업", "대상 block"]].concat(es.map(function (e, i) { return [String(i + 1), e[0], display(e[1])]; }));
    rows.forEach(function (r, i) {
      var y = 76 + i * 27;
      r.forEach(function (s, c) {
        var cls = i && es[i - 1][1].indexOf(" data") >= 0 ? "fg-disk" : i ? "fg-os" : "fg-reg";
        o += L.rect(xs[c], y, ws[c], 27, cls);
        o += L.text(c === 2 ? xs[c] + 12 : xs[c] + ws[c] / 2, y + 19, s, "fg-t", c === 2 ? "start" : "middle");
      });
    });
    hi.forEach(function (i) { o += L.rect(21, 74 + (i + 1) * 27, 418, 31, "fg-hl", 3); });
    return o;
  }
  function creation(hi) {
    return table(create, hi, "create /foo/bar · 빈 file 을 만든다")
      + L.text(24, 398, "한 행 = block I/O 하나 · file 크기 0 B", "fg-t");
  }
  function append(hi, state) {
    return table(writes[0], hi, "첫 allocating write · 새 4 KB block")
      + box(279, ["data[0] = file 의 첫 data block", "pointer = 그 block 의 위치", state], "fg-reg");
  }
  function core() {
    var o = title("allocating write · 읽고 기록하는 순서");
    o += L.text(24, 57, "R = block read, W = block write", "fg-t");
    var a = [
      ["① file inode R", "크기 0 B · 현재 data pointer 를 확인"],
      ["② data bitmap R → W", "bit 하나 = block 하나 · 0 free → 1 사용 중"],
      ["③ 새 data[0] W", "data[0] = 첫 block · 사용자 내용 4 KB"],
      ["④ file inode W", "새 pointer (block 위치) · 크기 4096 B"]
    ];
    a.forEach(function (v, i) {
      var y = 76 + i * 83;
      o += L.rect(24, y, 412, 60, i === 2 ? "fg-disk" : "fg-os", 5);
      if (i === 3) o += L.rect(21, y - 3, 418, 66, "fg-hl", 5);
      o += L.lines(38, y + 24, v, "fg-t", "start", 23);
      if (i < 3) o += L.poly([[230, y + 63], [230, y + 79]], "fg-line", "ink");
    });
    return o + explain("내용 · 할당 표시 · 연결을 따로 기록한다.", ["①②③④는 이 예의 계산용 순서다.", "② bitmap 과 ③ data 를 반영한 뒤 ④를 쓴다."], "2 reads + 3 writes = 5 I/Os");
  }
  var main = [
    { short: "부모 검색", body: creation([0, 1, 2, 3]) + explain("부모 foo 의 이름 목록까지 읽는다.", ["root inode → root data → foo inode → foo data", "노란 네 행에서 bar 부재와 entry 공간을 확인한다."], "경로 탐색 = 4 reads · bar 는 아직 없음"), caption: "root 에서 foo 의 이름 목록까지 읽어 bar 가 없고 새 entry 공간이 남았는지 확인한다. 노란 네 행을 위에서 차례로 읽으며 이름을 넣을 대상이 부모의 data 임을 확인한다." },
    { short: "inode 할당", body: creation([4, 5]) + explain("inode bitmap 의 선택한 bit 를 0→1 로 쓴다.", ["inode bitmap 의 bit 하나는 inode 하나를 맡는다.", "0 은 free, 1 은 사용 중 · data 할당 표와 다르다."], "inode bitmap R → W · 새 inode 확보"), caption: "inode bitmap 을 읽고 고른 inode 의 bit 를 사용 중으로 바꿔 기록한다. 노란 bitmap R/W 두 행에서 새 inode 의 할당 표시를 바꾸며 file data 는 아직 할당하지 않았음을 본다." },
    { short: "이름 연결", body: creation([6]) + explain("foo data 에 bar 이름 entry 를 추가한다.", ["entry = 이름과 inode 번호를 잇는 항목", "bar → 새 inode 번호는 부모의 목록에 들어간다."], "foo data W · 이름과 inode 번호 연결"), caption: "부모 foo data 에 bar 이름과 새 inode 번호를 연결하는 entry 를 추가해 쓴다. 노란 이름 항목 행을 보고 file 이름을 새 inode 자체에 적는 작업과 구별한다." },
    { short: "inode 초기화", body: creation([7, 8]) + explain("새 bar inode 를 빈 file 로 초기화한다.", ["inode 가 든 block 을 읽고 해당 자리만 바꾼다.", "초기화 뒤 block 을 쓴다 · bar 크기는 0 B 다."], "bar inode block R → W · data 는 없음"), caption: "새 bar inode 가 든 block 을 읽고 그 inode 자리를 빈 file 의 정보로 초기화해 쓴다. 노란 R/W 행에서 inode 한 자리의 갱신에도 block 단위 읽기와 쓰기를 센다는 점을 확인한다." },
    { short: "create 완료", body: creation([9]) + explain("부모 foo inode 를 기록해 생성을 마친다.", ["이름 목록 변경에 따라 부모 metadata 도 바뀐다.", "전체 열에서 R 여섯 행과 W 네 행을 센다."], "create = 6 reads + 4 writes = 10 I/Os"), caption: "이름 목록을 바꾼 부모 foo 의 inode 를 기록하면 빈 file 생성이 끝난다. 노란 마지막 행까지 R 여섯 번과 W 네 번을 세며 아직 bar 크기는 0 B 라는 점을 확인한다." },
    { short: "data 할당", body: append([0, 1, 2], "현재: 할당 표시 완료 · 내용 쓰기는 아직") + explain("첫 write 의 새 data block 을 확보한다.", ["inode R 뒤 data bitmap 을 읽고 bit 를 0→1 로 쓴다.", "이번 bit 는 inode 가 아닌 data block 을 맡는다."], "inode R → data bitmap R → data bitmap W"), caption: "첫 write 에서 inode 와 data bitmap 을 읽고 고른 data block 의 할당 bit 를 기록한다. 노란 세 행에서 사용 중 표시는 끝났지만 사용자 내용과 새 pointer 기록은 아직 남았음을 확인한다." },
    { short: "내용 기록", body: append([3], "현재: 내용 4 KB 준비 · 새 pointer 는 아직") + explain("확보한 data[0] 에 사용자 내용을 쓴다.", ["노란 data W 는 새 내용 4 KB 전체를 기록한다.", "전체 내용을 제공하므로 옛 data read 는 없다."], "새 data W · 기존 block overwrite 와 구별"), caption: "확보한 첫 data block 에 사용자가 준 4 KB 전체를 기록해 내용을 준비한다. 노란 data[0] W 행을 보며 옛 내용을 읽는 작업과 새 pointer 를 inode 에 쓰는 작업은 포함하지 않는다." },
    { short: "pointer 기록", body: append([4], "완료: 새 pointer 연결 · 크기 4096 B") + explain("새 pointer 와 크기를 inode 에 쓴다.", ["보충 · 앞선 storage 쓰기의 완료를 가정한다.", "inode 직전 crash 에는 연결 없는 할당이 남는다."], "첫 write = 2 reads + 3 writes = 5 I/Os"), caption: "bitmap 과 data 를 반영한 뒤 새 pointer 와 크기를 가진 inode 를 마지막에 쓴다. 노란 마지막 W 행은 준비된 block 을 연결하며 이 순서만으로 원자성이나 장치의 완료 순서를 보장하지는 않는다." }
  ];
  F["wrp-main"] = { title: "create 와 allocating write", legend: legend, steps: true, scenes: main.map(function (s, i) { return { id: String(i + 1), label: "①②③④⑤⑥⑦⑧"[i], short: s.short, caption: s.caption, svg: L.svg(W, H, s.body, s.short) }; }) };
  F["wrp-core"] = { title: "data · bitmap · inode", legend: legend, scenes: [{ id: "0", caption: "새 block 의 할당 표시와 내용을 기록한 뒤 inode 에 새 pointer 와 크기를 쓴다. ①부터 ④까지 따라가며 bitmap 의 bit 하나와 data block 하나가 무엇을 맡는지 확인한다.", svg: L.svg(W, H, core(), "쓰기의 갱신 대상") }] };
  var orderAnswer = "bitmap · data 뒤 inode";
  var asks = [
    { text: "시간표처럼 빈 /foo/bar 를 create 할 때 전체 I/O 는 몇 회인가? 부모 directory block 에는 빈 entry 공간이 있다.", q: ["root 와 foo 는 기존 directory 다.", "각 directory 의 data 는 한 block 이다.", "새 inode 와 이름 entry 를 만든다.", "새 inode 가 든 block 의 read 도 센다.", "부모 directory 를 확장하지 않는다."], answer: create.length, a: ["경로와 새 inode 등의 read = 6회", "bitmap · entry · inode 들의 write = 4회", "합계 = 6 + 4 = 10 I/O"] },
    { text: "cache 없이 direct pointer 의 새 block 전체를 쓰는 allocating write 의 I/O 는 몇 회인가?", q: ["fd 는 이미 열려 있다.", "새 data block 전체를 제공한다.", "inode 와 data bitmap 을 읽어 갱신한다.", "metadata 와 data 를 즉시 기록한다."], answer: writes[0].length, a: ["inode 와 bitmap: 2 read", "bitmap · data · inode: 3 write", "합계 = 2 + 3 = 5 I/O"] },
    { text: "새 block 을 세 번 따로 allocating write 한다. data bitmap write 만 몇 회인가? 병합과 cache 재사용은 없다.", q: ["새 block 을 세 번 따로 할당한다.", "각 호출에서 bitmap 갱신을 기록한다.", "이번에는 data bitmap write 만 센다."], answer: all.filter(function (e) { return e[0] === "W" && e[1] === "data bitmap"; }).length, a: ["할당할 때마다 data bitmap 을 쓴다.", "세 호출에서 합계 3회다."] },
    { text: "create 뒤 세 번의 allocating write 를 마쳤다. 전체 I/O 는 몇 회인가?", q: ["빈 file create → 새 block 세 번 write", "create 와 allocating write 비용을 합친다.", "close 의 추가 I/O 는 세지 않는다.", "cache 재사용과 병합은 없다."], answer: all.length, a: ["create 비용 = 10회", "세 write 비용 = 3 × 5 = 15회", "전체 = 10 + 15 = 25 I/O"] },
    { text: "보충: allocating write 에서 새 pointer 를 공개할 inode write 는 어디에 놓는가? 앞선 쓰기는 storage 완료가 보장된다고 가정한다.", q: ["bitmap 과 data 와 inode 를 갱신한다.", "새 pointer 를 inode 에 기록할 위치는?", "필요한 순서 관계를 보기에서 고른다."], answer: orderAnswer, choices: ["inode 뒤 bitmap · data", orderAnswer, "inode 만 쓰면 끝"], a: ["bitmap · data 뒤 inode", "준비된 block 을 새 pointer 로 공개한다.", "이 순서만으로 원자성이 생기지는 않는다."] }
  ];
  var qCaptions = ["부모 directory 에 entry 공간이 남은 빈 file 생성의 전체 I/O 수를 묻는다. 전제 상자를 읽고 경로 탐색과 새 inode 가 든 block 의 읽기를 모두 추적한 뒤 종류별로 센다.", "열린 file 에 새 block 전체를 쓰는 allocating write 의 I/O 수를 묻는다. 전제 상자에서 새 할당 여부와 제공한 내용의 범위를 확인하고 inode · bitmap · data 를 따로 기록한다.", "새 block 을 세 번 따로 붙일 때 data bitmap write 수만 묻는다. 전제 상자의 병합 조건을 확인하고 file data 쓰기나 create 의 inode bitmap 쓰기와 구별해서 센다.", "빈 file 생성 뒤 새 block 을 세 번 쓰는 전체 과정의 I/O 수를 묻는다. 전제 상자의 호출 순서를 따라 create 와 각 allocating write 의 비용을 나누어 적은 뒤 합한다.", "보충으로 앞선 쓰기의 storage 완료를 가정하고 새 pointer 의 기록 위치를 묻는다. 전제 상자의 세 갱신 대상을 확인한 뒤 새 pointer 가 어느 상태를 가리킬지 생각하며 보기를 고른다."];
  var aCaptions = ["빈 file 생성은 6 reads 와 4 writes 를 합쳐 10 I/Os 다. 결과 상자의 read 와 write 를 따로 읽으며 새 inode 가 든 block 을 읽는 비용과 부모 entry 갱신을 포함했는지 확인한다.", "allocating write 는 2 reads 와 3 writes 로 5 I/Os 다. 결과의 bitmap · data · inode 를 따라가며 새 내용 전체를 주어 옛 data read 가 없음을 본다.", "각 allocating write 에서 data bitmap 을 한 번 기록하므로 세 호출의 합계는 3회다. 결과 상자를 읽고 생성할 때 쓴 inode bitmap 과 새 data block 마다 바꾸는 bitmap 을 구별한다.", "create 의 10 I/Os 와 세 allocating write 의 15 I/Os 를 합하면 전체는 25 I/Os 다. 결과 상자의 계산을 한 줄씩 읽으며 이름 entry 추가는 생성 때 한 번만 포함하는지 확인한다.", "보충으로 bitmap 과 data 를 반영한 뒤 inode 에 새 pointer 를 기록한다. 결과 상자의 이유를 읽고 준비된 block 을 연결하는 순서와 여러 갱신의 원자성 보장을 구별한다."];
  function guidance() { return L.rect(24, 448, 412, 120, "fg-reg", 5) + L.lines(38, 474, ["읽는 법 · 생성인지 새 data 할당인지 먼저 확인한다.", "R = block read, W = block write", "entry = 이름 항목, init = 빈 inode 로 초기화", "pointer = data block 의 위치"], "fg-t", "start", 25); }
  var scenes = [];
  asks.forEach(function (s, i) {
    scenes.push({ id: "q" + (i + 1), caption: qCaptions[i], svg: L.svg(W, H, title("쓰기 경로 · 다음 값 예측") + box(65, s.q, "fg-disk") + guidance(), "쓰기 예측 전제") });
    scenes.push({ id: "a" + (i + 1), caption: aCaptions[i], svg: L.svg(W, H, title("쓰기 경로 · 판정 결과") + box(65, s.q, "fg-disk") + box(300, s.a, "fg-hlfill") + guidance(), "쓰기 예측 결과") });
  });
  F["wrp-x"] = { title: "쓰기 I/O 와 순서 예측", legend: [["disk", "문제의 전제"], ["reg", "읽는 법 · 기호 풀이"], ["hl", "판정 뒤 결과 · 해설"]], scenes: scenes };
  P["wrp-x"] = { fig: "wrp-x", placeholder: "답", formatHint: "I/O 횟수를 정수로 적거나 순서 관계를 고른다.", steps: asks.map(function (s, i) { return { id: String(i + 1), text: s.text, answer: s.answer, choices: s.choices, ok: s.a.join(" "), no: s.a.join(" ") }; }), summary: "create 는 inode 와 이름을 연결하고, allocating write 는 data · bitmap · inode 를 갱신한다. inode 를 마지막에 써도 crash 복구 문제는 남는다." };
})(typeof window !== "undefined" ? window : globalThis);
// 그림 아래의 빈 공간을 잘라 패널 · 본문에서 덜 줄어들게 한다(2026-12-05, Chrome 으로 잰 내용의 아래 끝 + 여백)
(function (g) {
  var T = {"wrp-x": 590};
  Object.keys(T).forEach(function (k) { g.FIGS[k].scenes.forEach(function (s) { s.svg = s.svg.replace(/viewBox="0 0 (\d+) \d+"/, 'viewBox="0 0 $1 ' + T[k] + '"'); }); });
})(typeof window !== "undefined" ? window : globalThis);
