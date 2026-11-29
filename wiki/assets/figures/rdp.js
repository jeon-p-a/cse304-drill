/* 20-5 p.19~21: superblock만 resident, cache 재사용 없음, read마다 atime 즉시 기록. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  var legend = [["disk", "disk read 대상"], ["os", "inode / 메모리 상태"], ["hl", "이번 I/O"]];
  function title(s) { return L.text(20, 30, s, "fg-t fg-t-b"); }
  function lines(y, a) { return L.lines(24, y, a, "fg-t", "start", 25); }
  function box(y, a, cls) { return L.rect(24, y, 412, a.length * 25 + 24, cls || "fg-reg", 5) + L.lines(40, y + 27, a, "fg-t", "start", 25); }
  var open = [["R", "root inode"], ["R", "root data"], ["R", "foo inode"], ["R", "foo data"], ["R", "bar inode"]];
  function readBlock(n) { return [["R", "bar inode"], ["R", "bar data[" + n + "]"], ["W", "bar inode (atime)"]]; }
  function count(events, op) { return events.filter(function (e) { return e[0] === op; }).length; }
  var all = open.concat(readBlock(0), readBlock(1), readBlock(2));
  // 검증은 이 데이터와 독립적으로 만든 경로를 대조한다.
  g.RDP20 = { open: open, reads: [readBlock(0), readBlock(1), readBlock(2)], all: all, blockBytes: 4096 };
  function timeline(events, hi) {
    var o = title("시간순 I/O 표 · 위에서 아래로");
    var cols = [24, 80, 144], widths = [56, 64, 292];
    var rows = [["순", "작업", "대상 block"]].concat(events.map(function (e, i) { return [String(i + 1), e[0], e[1]]; }));
    rows.forEach(function (r, i) {
      r.forEach(function (s, c) {
        var y = 65 + i * 31;
        o += L.rect(cols[c], y, widths[c], 31, i === 0 ? "fg-reg" : hi === i - 1 ? "fg-hlfill" : "fg-disk");
        o += L.text(c === 2 ? cols[c] + 14 : cols[c] + widths[c] / 2, y + 21, s, "fg-t" + (i === 0 ? " fg-t-b" : " fg-t-mono"), c === 2 ? "start" : "middle");
      });
    });
    return o;
  }
  function core() {
    var o = title("open: inode와 data를 번갈아 읽는다");
    var names = [["root inode #2", "root data의 pointer를 얻는다"], ["root data", "foo의 inode 번호를 얻는다"], ["foo inode", "foo data의 pointer를 얻는다"], ["foo data", "bar의 inode 번호를 얻는다"], ["bar inode", "권한 확인 뒤 fd를 반환"]];
    names.forEach(function (n, i) {
      var y = 58 + i * 82;
      o += L.rect(34, y, 392, 58, i % 2 ? "fg-disk" : "fg-os", 5) + L.lines(50, y + 23, n, "fg-t", "start", 23);
      if (i < 4) o += L.poly([[230, y + 60], [230, y + 80]], "fg-line", "ink");
    });
    o += lines(484, ["bar의 file data는 read 때 읽는다."]);
    return o;
  }
  var main = [
    { short: "open", body: timeline(open, 4) + box(310, ["disk read = 5회", "이름을 찾는 directory data도 읽는다.", "bar data는 아직 읽지 않았다."]), caption: "open은 root inode부터 bar inode까지 다섯 block을 읽는다." },
    { short: "첫 read", body: timeline(readBlock(0), 1) + box(245, ["R = disk read, W = disk write", "atime을 갱신하려고 inode를 쓴다.", "offset은 메모리에서 4096 B로 이동"]), caption: "첫 read는 inode와 data를 읽고 atime을 inode에 쓴다." },
    { short: "다음 read", body: timeline(readBlock(1).concat(readBlock(2)), 4) + box(330, ["위 세 줄: 둘째 read의 I/O", "아래 세 줄: 셋째 read의 I/O", "root와 foo는 다시 읽지 않는다."]), caption: "열린 fd로 읽으므로 다음 read들은 경로를 다시 해석하지 않는다." },
    { short: "close", body: title("close: descriptor 해제") + box(65, ["이 단순 예제의 추가 I/O = 0회", "offset 갱신과 fd 해제는 메모리 동작"], "fg-os") + box(200, ["open: 5 read", "세 번의 read: 6 read + 3 write", "전체: 11 read + 3 write = 14 I/O"], "fg-disk") + lines(360, ["cache 재사용 없이 세는 모델이다.", "close는 flush 보장을 뜻하지 않는다."]), caption: "추가 I/O 없이 닫으며 전체 비용은 read 열한 번과 write 세 번이다." }
  ];
  F["rdp-main"] = { title: "open · read · close의 접근 경로", legend: legend, steps: true, scenes: main.map(function (s, i) { return { id: String(i + 1), label: ["①", "②", "③", "④"][i], short: s.short, caption: s.caption, svg: L.svg(W, H, s.body, s.short) }; }) };
  F["rdp-core"] = { title: "open의 다섯 block", legend: legend, scenes: [{ id: "0", caption: "inode와 directory data를 번갈아 읽으며 bar inode에 도착한다.", svg: L.svg(W, H, core(), "open 경로") }] };
  var asks = [
    { text: "빈 cache에서 /foo/bar를 open할 때 disk I/O는 몇 회인가? 각 directory 검색은 data block 하나로 끝난다.", q: ["open(\"/foo/bar\", O_RDONLY)", "root inode 번호는 미리 알고 있다.", "directory마다 data block 하나를 읽는다.", "bar file data는 아직 요청하지 않았다."], answer: open.length, a: ["root I → root D → foo I → foo D → bar I", "다섯 block을 읽으므로 5회다."] },
    { text: "p.21 모델의 첫 read에서 disk read만 몇 회인가? inode도 다시 읽으며 direct pointer를 쓴다.", q: ["fd는 이미 열려 있다.", "bar inode를 cache에서 재사용하지 않는다.", "direct pointer로 새 data block을 읽는다.", "이번에는 disk read만 센다."], answer: count(readBlock(0), "R"), a: ["bar inode read → bar data[0] read", "disk read는 2회다."] },
    { text: "같은 read에서 atime을 즉시 기록할 때 disk write는 몇 회인가?", q: ["file 내용은 읽기만 한다.", "atime 변경을 inode에 즉시 반영한다.", "새 공간 할당은 없다.", "이번에는 disk write만 센다."], answer: count(readBlock(0), "W"), a: ["bar inode를 기록하는 write가 붙는다.", "disk write는 1회다."] },
    { text: "open 뒤 서로 다른 block을 세 번 read하고 close했다. p.21 모델의 전체 I/O 수는?", q: ["open → read → read → read → close", "inode는 매 read마다 다시 읽는다.", "각 read는 새 data block을 읽는다.", "atime을 매번 즉시 기록한다.", "close의 추가 I/O는 없다."], answer: all.length, a: ["open 비용 = 5회", "read 호출 비용 = 3 × 3 = 9회", "전체 = 5 + 9 = 14회"] },
    { text: "위 전체 과정에서 data bitmap과 inode bitmap의 I/O를 합하면 몇 회인가?", q: ["기존 file을 열어 data를 읽고 닫는다.", "file inode와 directory data를 사용한다.", "할당 자료구조 접근 횟수 = ?"], answer: 0, a: ["새 inode나 data block을 할당하지 않는다.", "두 bitmap의 I/O 합계는 0회다."] }
  ];
  var scenes = [];
  asks.forEach(function (s, i) {
    scenes.push({ id: "q" + (i + 1), caption: "무캐시와 atime 조건을 적용해 묻는 I/O만 센다.", svg: L.svg(W, H, title("읽기 경로 · 다음 값 예측") + box(65, s.q, "fg-disk"), "I/O 예측 전제") });
    scenes.push({ id: "a" + (i + 1), caption: s.a.join(" "), svg: L.svg(W, H, title("읽기 경로 · 판정 결과") + box(65, s.q, "fg-disk") + box(300, s.a, "fg-hlfill"), "I/O 예측 결과") });
  });
  F["rdp-x"] = { title: "읽기 I/O 예측", legend: legend, scenes: scenes };
  P["rdp-x"] = { fig: "rdp-x", placeholder: "답", formatHint: "I/O 횟수를 정수로 적는다.", steps: asks.map(function (s, i) { return { id: String(i + 1), text: s.text, answer: s.answer, ok: s.a.join(" "), no: s.a.join(" ") }; }), summary: "open은 경로의 inode와 directory data를 읽는다. read에는 atime 쓰기가 붙을 수 있지만, allocation bitmap은 필요 없다." };
})(typeof window !== "undefined" ? window : globalThis);
