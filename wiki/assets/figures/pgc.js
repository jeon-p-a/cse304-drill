/* 20-7 p.24~25. 충분한 block cache, eviction·atime·read-ahead 없음.
 * 쓰기 수는 이미 cached인 기존 file data block만 센다(metadata·journal 제외). */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  var legend = [["os", "DRAM / page cache"], ["disk", "persistent storage"], ["hl", "dirty 또는 이번 갱신"]];
  function title(s) { return L.text(20, 30, s, "fg-t fg-t-b"); }
  function lines(y, a) { return L.lines(24, y, a, "fg-t", "start", 25); }
  function box(y, a, cls) { return L.rect(24, y, 412, a.length * 25 + 24, cls || "fg-reg", 5) + L.lines(40, y + 27, a, "fg-t", "start", 25); }
  // root·foo·bar inode는 서로 다른 inode-table block이다. directory/file data도 모두 별개다.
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
  function core() {
    var o = title("DRAM의 최신 값과 storage의 값");
    o += box(60, ["application", "read / write 요청"], "fg-reg");
    o += L.poly([[230, 136], [230, 203]], "fg-line fg-line-os", "os");
    o += L.text(248, 173, "cache 조회", "fg-t");
    o += box(210, ["page cache (DRAM)", "clean: storage와 같은 값", "dirty: 아직 storage에 안 쓴 갱신"], "fg-os");
    o += L.poly([[230, 311], [230, 378]], "fg-line fg-line-disk", "disk");
    o += L.text(248, 347, "miss / write-back", "fg-t");
    o += box(385, ["persistent storage", "durability가 필요한 최종 갱신"], "fg-disk");
    return o;
  }
  function cachedPath() {
    var o = title("cold open 뒤 cache에 남은 block");
    o += lines(62, ["root · foo · bar inode block은 서로 다름", "directory / file data도 모두 별개 block"]);
    pathBlocks.forEach(function (s, i) {
      var y = 115 + i * 40;
      o += L.rect(24, y, 412, 36, "fg-os", 4) + L.text(40, y + 24, s, "fg-t fg-t-mono");
    });
    o += box(340, ["첫 open: 5 disk reads", "반복 open: 모두 hit → 0 disk reads", "이름 해석과 권한 확인은 여전히 한다."], "fg-hlfill");
    return o;
  }
  function unified() {
    var o = title("unified page cache: 동적 분할");
    o += box(65, ["하나의 메모리 관리 체계", "수요에 따라 file cache 크기도 바꾼다."], "fg-os");
    o += L.rect(24, 195, 190, 100, "fg-os", 5) + L.lines(40, 227, ["file system", "cached pages"], "fg-t", "start", 26);
    o += L.rect(246, 195, 190, 100, "fg-reg", 5) + L.lines(262, 227, ["virtual memory", "page 수요"], "fg-t", "start", 26);
    o += L.poly([[216, 245], [244, 245]], "fg-line", "ink");
    o += box(350, ["고정 partition의 빈 공간 낭비를 줄인다.", "필요한 곳에 메모리를 더 줄 수 있다."]);
    return o;
  }
  function buffered(flushed) {
    var o = title(flushed ? "fsync 성공 뒤의 상태" : "같은 기존 block을 세 번 고친다");
    o += box(65, ["DRAM: bar data[0] = v3", flushed ? "clean: storage 반영 완료" : "dirty: v1 → v2 → v3로 덮어씀"], flushed ? "fg-os" : "fg-hlfill");
    if (flushed) {
      o += L.poly([[230, 141], [230, 278]], "fg-line fg-line-disk", "disk");
      o += L.text(248, 217, "fsync", "fg-t fg-t-mono");
    }
    o += box(285, [flushed ? "storage: bar data[0] = v3" : "storage: bar data[0] = old", flushed ? "최신 data block을 한 번 기록" : "아직 중간 flush는 하지 않았다."], "fg-disk");
    o += lines(420, flushed ? ["숫자는 file data write만 센 값이다.", "metadata 등의 fsync I/O는 별도다."] : ["write 성공만으로 영속화되지 않는다.", "flush 전 crash면 갱신을 잃을 수 있다."]);
    return o;
  }
  var main = [
    { short: "read hit", body: cachedPath(), caption: "inode 세 개는 서로 다른 block이며 directory·file data도 모두 별개다. 첫 open의 block들을 cache에 남기면 같은 경로의 반복 open은 추가 disk read가 없다." },
    { short: "동적 분할", body: unified(), caption: "file cache와 virtual memory의 메모리 수요에 맞춰 공간을 동적으로 나눈다." },
    { short: "쓰기 병합", body: buffered(false), caption: "같은 block의 중간 갱신을 메모리에서 병합하면 최신 값만 storage에 쓸 수 있다." },
    { short: "fsync", body: buffered(true), caption: "fsync 성공 뒤에 갱신의 storage 반영 완료를 확인한다." }
  ];
  F["pgc-main"] = { title: "page cache와 영속성", legend: legend, steps: true, scenes: main.map(function (s, i) { return { id: String(i + 1), label: ["①", "②", "③", "④"][i], short: s.short, caption: s.caption, svg: L.svg(W, H, s.body, s.short) }; }) };
  F["pgc-core"] = { title: "DRAM과 storage 사이", legend: legend, scenes: [{ id: "0", caption: "cache hit는 read I/O를 피하고 dirty 갱신은 storage 반영을 기다린다.", svg: L.svg(W, H, core(), "page cache 구조") }] };
  var asks = [
    { text: "root·foo·bar inode는 서로 다른 inode-table block에 있다. 두 directory data block과 file data block도 이들과 모두 별개다. 처음에는 superblock만 resident다. /foo/bar의 첫 open에서 disk read는 몇 회인가?", q: ["root · foo는 directory, data는 각각 한 block", "root · foo · bar inode block은 서로 다름", "directory / file data도 모두 별개 block", "bar inode까지 읽는다.", "처음에는 superblock만 resident다."], answer: cold, a: ["root I → root D → foo I → foo D → bar I", "cache miss로 5회 읽는다."] },
    { text: "앞에서 읽은 block이 모두 남아 있다. 같은 경로를 다시 open할 때 추가 disk read는 몇 회인가?", q: ["같은 /foo/bar를 다시 open한다.", "앞서 읽은 block은 모두 cache에 있다.", "eviction과 metadata 변경은 없다.", "추가 disk read = ?"], answer: warm, a: ["필요한 경로 block이 모두 hit다.", "추가 disk read는 0회다."] },
    { text: "같은 bar data[0]을 두 번 읽는다. file inode는 cached이고 data는 아직 없다. 추가 disk read의 합계는?", q: ["bar inode는 이미 cache에 있다.", "bar data[0]은 아직 cache에 없다.", "동일한 data block을 두 번 읽는다.", "atime 갱신과 read-ahead는 없다."], answer: data, a: ["첫 data 접근만 miss, 다음은 hit다.", "추가 disk read는 1회다."] },
    { text: "이제 cached인 같은 기존 block을 세 번 고치고 마지막에 한 번 동기화한다. 중간 flush 없이 file-data block write만 몇 회인가?", q: ["같은 기존 block: v1 → v2 → v3", "중간 flush와 eviction은 없다.", "마지막에 최신 값만 storage에 반영한다.", "file data block write만 센다."], answer: dataWrites, a: ["v3 한 사본만 storage에 쓴다.", "file data block write는 1회다.", "metadata 등은 별도로 세어야 한다."] },
    { text: "p.25에 따라 durability를 요청할 때 사용할 연산은?", q: ["메모리에만 최신 값이 있을 수 있다.", "storage 반영 완료를 기다리려 한다.", "어떤 연산을 사용할까?"], answer: "fsync", choices: ["write", "close", "fsync", "direct I/O"], a: ["fsync의 성공을 확인한다.", "write · close · direct I/O만으로는", "같은 durability 보장이 생기지 않는다."] }
  ];
  var scenes = [];
  asks.forEach(function (s, i) {
    scenes.push({ id: "q" + (i + 1), caption: "cache와 flush 상태를 보고 이번 단계의 I/O 또는 연산을 예측한다.", svg: L.svg(W, H, title("page cache · 다음 값 예측") + box(65, s.q, "fg-os"), "cache 예측 전제") });
    scenes.push({ id: "a" + (i + 1), caption: s.a.join(" "), svg: L.svg(W, H, title("page cache · 판정 결과") + box(65, s.q, "fg-os") + box(300, s.a, "fg-hlfill"), "cache 예측 결과") });
  });
  F["pgc-x"] = { title: "cache hit와 병합 예측", legend: legend, scenes: scenes };
  P["pgc-x"] = { fig: "pgc-x", placeholder: "답", formatHint: "횟수를 정수로 적거나 연산을 고른다.", steps: asks.map(function (s, i) { return { id: String(i + 1), text: s.text, answer: s.answer, choices: s.choices, ok: s.a.join(" "), no: s.a.join(" ") }; }), summary: "cache는 반복 읽기를 hit로 바꾸고, buffering은 중간 쓰기를 병합한다. 영속성이 필요한 시점에는 fsync의 성공을 확인한다." };
})(typeof window !== "undefined" ? window : globalThis);
