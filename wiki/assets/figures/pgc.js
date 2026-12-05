/* 20-7: 충분한 cache, eviction · atime · read-ahead 없음.
 * 쓰기는 이미 cached 인 기존 data block 하나만 센다. metadata · journal 제외. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 620;
  var legend = [["os", "DRAM 의 cache · 메모리 관리"], ["disk", "전원 뒤에도 남는 persistent storage"], ["hl", "이번에 바뀌거나 확인할 칸"], ["reg", "요청 · 읽는 법 · 결과"]];
  function title(s) { return L.text(20, 30, s, "fg-t fg-t-b"); }
  function lines(y, a) { return L.lines(24, y, a, "fg-t", "start", 25); }
  function box(y, a, cls) { return L.rect(24, y, 412, a.length * 25 + 24, cls || "fg-reg", 5) + L.lines(40, y + 27, a, "fg-t", "start", 25); }
  var pathBlocks = ["root inode", "root data", "foo inode", "foo data", "bar inode"];
  var cached = [], diskReads = [];
  function requests(ids) {
    var misses = 0;
    ids.forEach(function (id) { if (cached.indexOf(id) < 0) { cached.push(id); misses++; } });
    diskReads.push(misses);
    return misses;
  }
  var cold = requests(pathBlocks), warm = requests(pathBlocks), data = requests(["bar inode", "bar data[0]", "bar inode", "bar data[0]"]);
  var updates = ["v1", "v2", "v3"], dirty = {}, dataWrites = 0;
  updates.forEach(function (v) { dirty["bar data[0]"] = v; });
  Object.keys(dirty).forEach(function () { dataWrites++; });
  g.PGC20 = { pathBlocks: pathBlocks, diskReads: diskReads, updates: updates, dataWrites: dataWrites, finalData: dirty["bar data[0]"] };
  function explain(change, reading, result) {
    return L.rect(24, 414, 412, 152, "fg-reg", 5)
      + L.text(38, 440, "이번 변화", "fg-t fg-t-b") + L.text(38, 465, change, "fg-t")
      + L.text(38, 491, "읽는 법", "fg-t fg-t-b")
      + L.lines(38, 516, reading, "fg-t", "start", 23)
      + L.text(24, 595, "결과 · " + result, "fg-t fg-t-b");
  }
  function cachedPath(warm) {
    var o = title(warm ? "반복 open · 경로 block 을 재사용" : "첫 open · 경로 block 을 cache 에 보관");
    // 물리 block 의 구분은 검산과 같은 전제를 화면에도 명시한다.
    o += lines(57, ["root · foo · bar inode block 은 서로 다름", "directory / file data 도 모두 별개 block"]);
    var desc = ["root data 위치", "foo 의 inode 번호", "foo data 위치", "bar 의 inode 번호", "bar 의 권한 · data 위치"];
    pathBlocks.forEach(function (name, i) {
      var y = 106 + i * 51;
      o += L.rect(24, y, 412, 43, "fg-os", 4);
      o += L.rect(21, y - 3, 418, 49, "fg-hl", 4);
      o += L.text(38, y + 18, "①②③④⑤"[i] + " " + name, "fg-t fg-t-b");
      o += L.text(38, y + 36, desc[i] + (warm ? " · hit" : " · miss → 보관"), "fg-t");
    });
    o += L.text(24, 394, warm ? "hit = cache 에 있음 · 추가 disk read 0회" : "miss = cache 에 없음 · disk 에서 읽어 넣음", "fg-t");
    return o;
  }
  function unified() {
    var o = title("unified page cache · 공간을 동적으로 조절");
    o += box(64, ["VM = virtual memory · 프로그램 메모리 관리", "page = VM 이 나누어 관리하는 메모리 단위"], "fg-os");
    o += L.rect(24, 201, 190, 108, "fg-os", 5) + L.lines(38, 227, ["file cache", "예: 경로 block 5개", "file page 보관"], "fg-t", "start", 28);
    o += L.rect(246, 201, 190, 108, "fg-os", 5) + L.lines(260, 227, ["다른 VM 수요", "프로그램의 page", "필요한 공간 확보"], "fg-t", "start", 28);
    o += L.poly([[217, 238], [243, 238]], "fg-line", "ink") + L.poly([[243, 274], [217, 274]], "fg-line", "ink");
    o += L.rect(21, 198, 418, 114, "fg-hl", 5);
    o += lines(352, ["화살표 = 수요에 맞춰 공간 크기를 조절", "file cache 와 VM 의 메모리 관리를 통합"]);
    return o;
  }
  function buffered(version, flushed) {
    var o = title(flushed ? "fsync 성공 · 최신 값을 storage 에 기록" : version + " overwrite · 메모리만 갱신");
    o += L.text(24, 59, "data[0] = file 의 첫 block · 이미 할당됨", "fg-t");
    o += box(82, ["DRAM = cache 를 두는 메모리", "bar data[0] = " + version, flushed ? "clean = storage 와 같은 값" : "dirty = 아직 storage 에 안 쓴 갱신"], "fg-os");
    if (!flushed) o += L.rect(21, 79, 418, 105, "fg-hl", 5);
    if (flushed) {
      o += L.poly([[230, 184], [230, 271]], "fg-line fg-line-disk", "disk");
      o += L.text(248, 220, "fsync", "fg-t");
      o += L.text(248, 246, "성공 확인", "fg-t");
    } else {
      o += L.lines(24, 219, ["old = 갱신 전 값 · v1/v2/v3 = 고친 차례", "같은 block 하나 · 중간 flush 없음"], "fg-t", "start", 25);
    }
    o += box(281, ["persistent storage = 전원 뒤에도 남는 저장소", "bar data[0] = " + (flushed ? version : "old"), flushed ? "최신 내용 한 번 기록 · 1 data write" : "storage 값 그대로 · 아직 data write 0회"], "fg-disk");
    if (flushed) o += L.rect(21, 278, 418, 105, "fg-hl", 5);
    return o;
  }
  function core() {
    var o = title("cache · 메모리의 값과 storage 의 값");
    o += box(64, ["① application = file 을 쓰는 프로그램", "read / write 요청을 cache 에 보낸다."], "fg-reg");
    o += L.poly([[230, 143], [230, 181]], "fg-line fg-line-os", "os");
    o += box(188, ["② page cache (DRAM = 메모리)", "data[0] = 첫 block · v3 = 셋째 갱신 값", "dirty = storage 에는 아직 안 쓴 갱신"], "fg-os");
    o += L.poly([[230, 290], [230, 319]], "fg-line fg-line-disk", "disk");
    o += box(326, ["③ persistent storage = 전원 뒤에도 남음", "data[0] = old · old 는 갱신 전 값"], "fg-disk");
    return o + explain("cache v3 와 storage old 는 다를 수 있다.", ["hit = cache 에 있음 · miss = 없어 가져와야 함", "write-back = 갱신을 storage 에 쓰기 (flush)"], "fsync 성공 뒤 storage v3 · clean (같은 값)");
  }
  var main = [
    { short: "첫 open", body: cachedPath(false) + explain("처음 읽은 경로 block 5개를 보관한다.", ["①부터 ⑤까지 순서대로 읽고 cache 에 넣는다.", "inode 는 정보, directory data 는 이름 목록이다."], "첫 open = 5 disk reads · file data 제외"), caption: "첫 open 은 서로 다른 경로 block 다섯 개를 disk 에서 읽고 cache 에 남긴다. 노란 칸을 ①부터 ⑤까지 읽으며 각 inode 가 위치를 주고 directory data 가 이름의 번호를 준다는 점을 본다." },
    { short: "반복 open", body: cachedPath(true) + explain("같은 경로의 다섯 block 이 모두 hit 다.", ["앞 장면과 같은 다섯 칸이 남아 있는지 본다.", "이름 해석과 권한 확인은 하되 disk read 는 없다."], "반복 open 의 추가 disk read = 0회"), caption: "같은 경로를 다시 열면 앞서 보관한 다섯 block 을 모두 cache 에서 찾는다. 노란 칸의 hit 와 추가 read 0회 표시를 보며 이름 해석 자체가 사라진 것은 아니라는 점을 확인한다." },
    { short: "동적 분할", body: unified() + explain("file cache 공간을 수요에 맞춰 바꾼다.", ["노란 두 영역 사이 화살표는 공간 조절이다.", "고정 비율이 아니며 page 의 dirty 여부와 별개다."], "남는 file cache 공간을 다른 수요에 쓸 수 있음"), caption: "unified page cache 는 file cache 와 VM 의 메모리 관리를 통합해 수요에 맞춰 공간을 조절한다. 노란 영역 사이의 두 화살표를 보며 고정된 크기나 비율을 뜻하지 않음을 확인한다." },
    { short: "v1 갱신", body: buffered("v1", false) + explain("같은 기존 block 을 처음 고쳐 v1 을 둔다.", ["노란 cache 의 v1 과 storage old 를 비교한다.", "dirty 라고 적혀 있으면 아직 갱신을 저장하지 않았다."], "cache v1 · dirty / storage old"), caption: "이미 cache 에 있던 기존 data[0] 을 v1 으로 고쳐 dirty 로 표시하고 storage 는 그대로 둔다. 노란 메모리 값과 갈색 old 를 비교하며 write 성공이 저장 완료를 뜻하지 않음을 본다." },
    { short: "v2 갱신", body: buffered("v2", false) + explain("같은 block 의 v1 을 v2 로 바꾼다.", ["노란 cache 칸 하나만 바뀌고 storage 는 old 다.", "hit 는 block 존재, dirty 는 미반영 갱신을 뜻한다."], "cache v2 · dirty / storage old"), caption: "둘째 overwrite 는 같은 block 의 v1 을 v2 로 바꾸며 중간 flush 가 없어 storage 는 old 다. 노란 칸이 하나뿐임을 보고 갱신 두 번을 서로 다른 block 두 개로 세지 않는다." },
    { short: "v3 병합", body: buffered("v3", false) + explain("셋째 overwrite 뒤 최신 v3 만 남긴다.", ["v1 · v2 · v3 는 같은 block 의 값이 바뀐 차례다.", "중간 flush 가 없어서 v3 한 사본만 쓰면 된다."], "즉시 3 writes → 마지막 1 write 로 병합 가능"), caption: "셋째 overwrite 뒤 cache 는 최신 v3 를 보관하고 storage 는 여전히 old 다. 노란 v3 와 dirty 를 보며 중간 flush 가 없으면 세 갱신을 한 번의 data write 로 모을 수 있음을 읽는다." },
    { short: "fsync", body: buffered("v3", true) + explain("fsync 가 성공해 storage 도 v3 가 된다.", ["화살표 = flush · dirty 내용을 storage 로 쓴다.", "cache 와 storage 가 같아져 clean 이 된 것을 본다."], "병합 data write = 1회 · metadata 비용 제외"), caption: "fsync 성공 뒤 v3 가 storage 에 기록되고 동시 갱신이 없는 cache 는 clean 이 된다. 노란 storage v3 와 clean 표시를 확인하며 1 write 는 metadata 를 뺀 data 비용임을 구별한다." }
  ];
  F["pgc-main"] = { title: "page cache 와 영속성", legend: legend, steps: true, scenes: main.map(function (s, i) { return { id: String(i + 1), label: "①②③④⑤⑥⑦"[i], short: s.short, caption: s.caption, svg: L.svg(W, H, s.body, s.short) }; }) };
  F["pgc-core"] = { title: "DRAM 과 storage 사이", legend: legend, scenes: [{ id: "0", caption: "application 의 요청은 메모리의 cache 를 먼저 거치며 갱신 전 storage 값과 다를 수 있다. ①②③ 순서로 읽고 dirty 인 v3 와 old 를 비교한 뒤 flush 가 무엇을 옮기는지 확인한다.", svg: L.svg(W, H, core(), "page cache 구조") }] };
  var asks = [
    { text: "root · foo · bar inode 는 서로 다른 inode-table block 에 있다. 두 directory data block 과 file data block 도 이들과 모두 별개다. 처음에는 superblock 만 resident 다. /foo/bar 의 첫 open 에서 disk read 는 몇 회인가?", q: ["root · foo 는 directory, data 는 각각 한 block", "root · foo · bar inode block 은 서로 다름", "directory / file data 도 모두 별개 block", "bar inode 까지 읽는다.", "처음에는 superblock 만 resident 다."], answer: cold, a: ["root I → root D → foo I → foo D → bar I", "cache miss 로 5회 읽는다."] },
    { text: "앞에서 읽은 block 이 모두 남아 있다. 같은 경로를 다시 open 할 때 추가 disk read 는 몇 회인가?", q: ["같은 /foo/bar 를 다시 open 한다.", "앞서 읽은 block 은 모두 cache 에 있다.", "eviction 과 metadata 변경은 없다.", "추가 disk read = ?"], answer: warm, a: ["필요한 경로 block 이 모두 hit 다.", "추가 disk read 는 0회다."] },
    { text: "같은 bar data[0] 을 두 번 읽는다. file inode 는 cached 이고 data 는 아직 없다. 추가 disk read 의 합계는?", q: ["bar inode 는 이미 cache 에 있다.", "bar data[0] 은 아직 cache 에 없다.", "동일한 data block 을 두 번 읽는다.", "atime 갱신과 read-ahead 는 없다."], answer: data, a: ["첫 data 접근만 miss, 다음은 hit 다.", "추가 disk read 는 1회다."] },
    { text: "이제 cached 인 같은 기존 block 을 세 번 고치고 마지막에 한 번 동기화한다. 중간 flush 없이 file-data block write 만 몇 회인가?", q: ["같은 기존 block: v1 → v2 → v3", "중간 flush 와 eviction 은 없다.", "마지막에 최신 값만 storage 에 반영한다.", "file data block write 만 센다."], answer: dataWrites, a: ["v3 한 사본만 storage 에 쓴다.", "file data block write 는 1회다.", "metadata 등은 별도로 세어야 한다."] },
    { text: "durability 를 요청할 때 사용할 연산은?", q: ["메모리에만 최신 값이 있을 수 있다.", "storage 반영 완료를 기다리려 한다.", "어떤 연산을 사용할까?"], answer: "fsync", choices: ["write", "close", "fsync", "direct I/O"], a: ["fsync 의 성공을 확인한다.", "write · close · direct I/O 만으로는", "같은 durability 보장이 생기지 않는다."] }
  ];
  var qCaptions = ["처음에는 superblock 만 있는 cache 에서 첫 open 의 disk read 수를 묻는다. 전제 상자의 서로 다른 물리 block 조건을 읽고 경로의 inode 와 directory data 요청을 따라간다.", "앞서 읽은 경로 block 이 남은 상태에서 반복 open 의 추가 disk read 수를 묻는다. 전제 상자의 cache 내용과 eviction 조건을 확인하고 메모리에서 처리한 요청을 disk I/O 와 구별한다.", "inode 는 cached 이고 아직 없는 같은 data block 을 두 번 읽는 비용을 묻는다. 전제 상자의 초기 cache 상태에서 시작해 첫 요청 뒤 남는 사본을 다음 요청에서도 확인한다.", "cached 인 기존 block 을 세 번 고치고 마지막에 동기화할 때 data write 수를 묻는다. 전제 상자의 중간 flush 조건을 확인하고 값의 갱신 횟수와 storage 에 쓴 횟수를 구별한다.", "메모리에만 최신 값이 있을 수 있는 상태에서 durability 를 요청할 연산을 묻는다. 전제 상자의 목표를 읽고 메모리 갱신과 storage 반영 완료를 구별하며 보기에서 연산을 고른다."];
  var aCaptions = ["첫 open 은 경로 block 다섯 개가 모두 miss 이므로 5 disk reads 다. 결과의 I 와 D 를 inode 와 directory data 로 풀어 읽고 요청하지 않은 file data 는 더하지 않는다.", "반복 open 은 필요한 경로 block 이 모두 cache 에 있어 추가 disk read 가 0회다. 결과 상자의 hit 를 보고 메모리 사본의 재사용으로 줄어든 것이 disk I/O 라는 점을 확인한다.", "같은 data block 을 두 번 읽으면 첫 접근에서만 miss 가 나 추가 disk read 는 합계 1회다. 결과 상자의 첫 요청과 다음 요청을 나누어 읽으며 가져온 사본이 남아 있음을 확인한다.", "중간 flush 없이 같은 block 을 고쳤으므로 최신 v3 를 한 번 쓰는 1 data write 로 끝난다. 결과 상자의 data 비용을 보고 metadata 등까지 포함한 fsync 전체 I/O 로 읽지 않는다.", "durability 를 요청하려면 fsync 를 쓰고 그 성공을 확인한다. 결과 상자의 비교를 읽으며 write · close 성공이나 direct I/O 만으로 storage 반영 완료를 보장하지 않는다는 점을 구별한다."];
  function guidance() { return L.rect(24, 448, 412, 164, "fg-reg", 5) + L.lines(38, 474, ["읽는 법 · resident = 메모리에 있음", "I = inode, D = directory data (이름 목록)", "data[0] = 첫 block, v1/v2/v3 = 고친 값의 차례", "hit = cache 에 있음, miss = 없음", "dirty = 미반영 갱신, clean = storage 와 같음", "eviction = cache 에서 block 을 내보내는 일"], "fg-t", "start", 25); }
  var scenes = [];
  asks.forEach(function (s, i) {
    scenes.push({ id: "q" + (i + 1), caption: qCaptions[i], svg: L.svg(W, H, title("page cache · 다음 값 예측") + box(65, s.q, "fg-os") + guidance(), "cache 예측 전제") });
    scenes.push({ id: "a" + (i + 1), caption: aCaptions[i], svg: L.svg(W, H, title("page cache · 판정 결과") + box(65, s.q, "fg-os") + box(300, s.a, "fg-hlfill") + guidance(), "cache 예측 결과") });
  });
  F["pgc-x"] = { title: "cache hit 와 병합 예측", legend: [["os", "문제의 전제"], ["reg", "읽는 법 · 기호 풀이"], ["hl", "판정 뒤 결과 · 해설"]], scenes: scenes };
  P["pgc-x"] = { fig: "pgc-x", placeholder: "답", formatHint: "횟수를 정수로 적거나 연산을 고른다.", steps: asks.map(function (s, i) { return { id: String(i + 1), text: s.text, answer: s.answer, choices: s.choices, ok: s.a.join(" "), no: s.a.join(" ") }; }), summary: "cache 는 반복 읽기를 hit 로 바꾸고, buffering 은 중간 쓰기를 병합한다. 영속성이 필요한 시점에는 fsync 의 성공을 확인한다." };
})(typeof window !== "undefined" ? window : globalThis);
