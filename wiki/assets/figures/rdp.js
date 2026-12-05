/* 20-5: cache 재사용 없음, 각 read 뒤 atime 즉시 기록. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 620;
  var legend = [["os", "inode · 메모리의 fd 와 offset"], ["disk", "disk 에서 읽거나 쓰는 data"], ["hl", "이번에 읽거나 바꾼 칸"], ["reg", "읽는 법 · 계산 · 결과"]];
  function title(s) { return L.text(20, 30, s, "fg-t fg-t-b"); }
  function lines(y, a) { return L.lines(24, y, a, "fg-t", "start", 25); }
  function box(y, a, cls) { return L.rect(24, y, 412, a.length * 25 + 24, cls || "fg-reg", 5) + L.lines(40, y + 27, a, "fg-t", "start", 25); }
  var open = [["R", "root inode"], ["R", "root data"], ["R", "foo inode"], ["R", "foo data"], ["R", "bar inode"]];
  function readBlock(n) { return [["R", "bar inode"], ["R", "bar data[" + n + "]"], ["W", "bar inode (atime)"]]; }
  function count(events, op) { return events.filter(function (e) { return e[0] === op; }).length; }
  var all = open.concat(readBlock(0), readBlock(1), readBlock(2));
  g.RDP20 = { open: open, reads: [readBlock(0), readBlock(1), readBlock(2)], all: all, blockBytes: 4096 };
  // 장면마다 구조와 설명을 같은 위치에 둔다.
  function explain(change, reading, result) {
    return L.rect(24, 414, 412, 152, "fg-reg", 5)
      + L.text(38, 440, "이번 변화", "fg-t fg-t-b")
      + L.text(38, 465, change, "fg-t")
      + L.text(38, 491, "읽는 법", "fg-t fg-t-b")
      + L.lines(38, 516, reading, "fg-t", "start", 23)
      + L.text(24, 595, "결과 · " + result, "fg-t fg-t-b");
  }
  var nodes = [
    ["① root inode · 번호 2", "pointer → root data"],
    ["② root data · 이름 목록", "foo → foo inode 번호"],
    ["③ foo inode", "pointer → foo data"],
    ["④ foo data · 이름 목록", "bar → bar inode 번호"],
    ["⑤ bar inode", "권한 · data pointer 를 확인"]
  ];
  function pathDiagram(hi, intro) {
    var o = title(intro ? "open · 이름에서 file inode 까지" : "open(\"/foo/bar\") · 경로 탐색");
    o += L.text(24, 56, "pointer = data 위치 · R = disk read", "fg-t");
    nodes.forEach(function (a, i) {
      var y = 76 + i * 64;
      o += L.rect(34, y, 392, 52, i % 2 ? "fg-disk" : "fg-os", 4);
      if (hi.indexOf(i) >= 0) o += L.rect(31, y - 3, 398, 58, "fg-hl", 5);
      o += L.lines(48, y + 21, a, "fg-t", "start", 22);
      if (i < 4) o += L.poly([[230, y + 54], [230, y + 62]], "fg-line", "ink");
    });
    return o;
  }
  function readDiagram(hi) {
    var o = title("첫 read · offset 0 B 에서 4 KB 요청");
    o += L.text(24, 58, "R = disk read, W = disk write", "fg-t");
    var rows = [["R · bar inode", "data[0] 의 direct pointer 를 얻음"],
      ["R · bar data[0]", "data[0] = file 의 첫 4 KB block"],
      ["W · bar inode", "atime = 마지막 접근 시각을 기록"]];
    rows.forEach(function (a, i) {
      var y = 88 + i * 77;
      o += L.rect(34, y, 392, 54, i === 1 ? "fg-disk" : "fg-os", 4);
      if (hi === i) o += L.rect(31, y - 3, 398, 60, "fg-hl", 5);
      o += L.lines(48, y + 22, a, "fg-t", "start", 22);
      if (i < 2) o += L.poly([[230, y + 57], [230, y + 72]], "fg-line", "ink");
    });
    o += L.rect(34, 330, 392, 60, "fg-os", 4);
    o += L.lines(48, 354, ["메모리의 current offset = 다음 byte 위치", hi < 1 ? "현재 0 B · 아직 내용은 읽기 전" : "0 B + 4096 B = 4096 B"], "fg-t", "start", 23);
    return o;
  }
  function repeated() {
    var o = title("둘째 · 셋째 read · 같은 규칙 반복");
    o += lines(62, ["data[n] 의 n = file 안 block 번호 (0 부터)", "각 호출: inode R → data R → atime inode W", "R = disk read, W = disk write", "atime = 마지막 접근 시각"]);
    var rows = [["호출", "내용", "뒤의 offset"], ["둘째", "data[1]", "8192 B"], ["셋째", "data[2]", "12288 B"]];
    rows.forEach(function (row, i) {
      var xs = [24, 120, 266], ws = [96, 146, 170], y = 158 + i * 52;
      row.forEach(function (v, j) {
        o += L.rect(xs[j], y, ws[j], 52, i ? "fg-os" : "fg-reg");
        o += L.text(xs[j] + 14, y + 32, v, "fg-t");
      });
    });
    o += L.rect(118, 208, 316, 106, "fg-hl", 3);
    o += lines(353, ["둘째: 4096 B + 4096 B = 8192 B", "셋째: 8192 B + 4096 B = 12288 B"]);
    return o;
  }
  function closing() {
    return title("close · fd 를 해제한다")
      + box(68, ["fd = 열린 file 을 가리키는 번호", "메모리의 fd 와 offset 을 정리", "이번 close 의 추가 disk I/O = 0회"], "fg-os")
      + L.rect(21, 65, 418, 105, "fg-hl", 5)
      + box(207, ["open: 5 reads", "세 read: 6 reads + 3 writes", "전체: 11 reads + 3 writes = 14 I/Os"], "fg-disk")
      + lines(351, ["I/O = block 하나의 read 또는 write", "atime = 마지막 접근 시각 · 앞서 기록 완료"]);
  }
  var main = [
    { short: "root 검색", body: pathDiagram([0, 1]) + explain("root 의 목록에서 foo 번호를 얻는다.", ["① inode 의 pointer 로 ② data 를 읽는다.", "②의 foo 는 이름이고 화살표 끝은 inode 번호다."], "root inode R → root data R"), caption: "root inode 2 의 pointer 를 따라 root data 를 읽어 foo 의 inode 번호를 찾는다. 노란 두 상자에서 위치를 얻는 일과 이름을 찾는 일을 나누어 읽는다." },
    { short: "foo 검색", body: pathDiagram([2, 3]) + explain("foo 의 목록에서 bar 번호를 얻는다.", ["③에서 foo data 위치를 얻어 ④를 읽는다.", "④의 bar entry 는 내용 대신 inode 번호를 준다."], "foo inode R → foo data R"), caption: "foo inode 의 pointer 를 따라 foo data 를 읽고 bar 의 inode 번호를 얻는다. 노란 ③④를 따라가며 directory 의 이름 목록과 bar 의 file 내용을 구별한다." },
    { short: "open 완료", body: pathDiagram([4]) + explain("bar inode 를 읽고 fd 를 반환한다.", ["⑤는 file 의 권한과 data 위치를 담는다.", "fd 는 메모리 번호이며 시작 offset 은 0 B 다."], "open = 5 reads · file data 는 아직 없음"), caption: "bar inode 를 읽어 권한을 확인하고 열린 file 의 fd 를 돌려주면 open 이 끝난다. ①부터 노란 ⑤까지 다섯 block 을 세며 file data 는 아직 읽지 않았음을 확인한다." },
    { short: "inode 재참조", body: readDiagram(0) + explain("첫 read 에서 bar inode 를 다시 읽는다.", ["노란 첫 행에서 data[0] 의 위치를 얻는다.", "호출 사이 inode cache 재사용이 없는 조건이다."], "inode R · root 와 foo 재탐색 없음"), caption: "첫 read 는 열린 fd 로 bar inode 를 다시 읽어 data[0] 의 위치를 얻는다. 노란 첫 행을 보고 경로 탐색을 반복한 것이 아니라 inode cache 를 재사용하지 않은 것임을 확인한다." },
    { short: "내용 읽기", body: readDiagram(1) + explain("data[0] 을 읽고 offset 을 옮긴다.", ["노란 둘째 행은 내용 4 KB 의 disk read 다.", "offset 은 메모리 값이므로 disk write 가 아니다."], "4096 B 반환 · 새 offset 4096 B"), caption: "direct pointer 를 따라 data[0] 의 4 KB 를 읽고 실제 받은 크기만큼 offset 을 옮긴다. 노란 data 행은 disk read 이며 offset 4096 B 는 메모리의 값임을 구별한다." },
    { short: "atime 기록", body: readDiagram(2) + explain("접근 시각 atime 을 inode 에 쓴다.", ["노란 W 행은 file 내용 대신 시각을 기록한다.", "세 행을 합쳐 2 reads 와 1 write 를 센다."], "첫 read = 2 reads + 1 write"), caption: "마지막 접근 시각을 바꾼 bar inode 를 즉시 써서 첫 read 를 마친다. 노란 W 행을 포함하면 2 reads 와 1 write 이며 내용 변경 없이도 metadata 쓰기가 붙음을 볼 수 있다." },
    { short: "읽기 반복", body: repeated() + explain("뒤의 read 는 data 번호만 다음으로 간다.", ["각 행에서 읽은 block 과 뒤의 offset 을 짝짓는다.", "경로 탐색 없이 inode · data · atime 을 반복한다."], "각 read = 2 reads + 1 write"), caption: "둘째와 셋째 read 는 같은 작업으로 data[1] 과 data[2] 를 읽는다. 노란 표의 각 행에서 block 번호와 offset 8192 B · 12288 B 를 맞춰 보며 비용은 호출마다 같음을 확인한다." },
    { short: "close", body: closing() + explain("fd 를 해제하며 추가 disk I/O 는 없다.", ["atime 은 매 read 뒤 이미 storage 에 기록했다.", "close 자체는 아직 남은 갱신의 flush 보장이 아니다."], "11 reads + 3 writes = 14 I/Os"), caption: "close 는 메모리의 fd 를 해제하며 이 read-only 모델에 추가 disk I/O 를 만들지 않는다. 노란 해제 칸과 합계를 보고 앞서 끝낸 atime 쓰기를 다시 더하지 않는다." }
  ];
  F["rdp-main"] = { title: "open · read · close 의 접근 경로", legend: legend, steps: true, scenes: main.map(function (s, i) { return { id: String(i + 1), label: "①②③④⑤⑥⑦⑧"[i], short: s.short, caption: s.caption, svg: L.svg(W, H, s.body, s.short) }; }) };
  F["rdp-core"] = { title: "open 의 다섯 block", legend: legend, scenes: [{ id: "0", caption: "root inode 부터 directory data 와 다음 inode 를 번갈아 읽어 bar inode 에 도착한다. ①부터 ⑤까지 따라가며 pointer 는 위치를, entry 는 이름에 대응하는 번호를 준다는 점을 확인한다.", svg: L.svg(W, H, pathDiagram([], true) + explain("이름 → inode 번호 → 다음 inode", ["inode = 권한 · 크기 · data 위치를 담은 정보", "directory data = 이름과 inode 번호의 목록"], "open 은 5 reads · bar 내용은 read 때 읽음"), "open 경로") }] };
  var asks = [
    { text: "빈 cache 에서 /foo/bar 를 open 할 때 disk I/O 는 몇 회인가? 각 directory 검색은 data block 하나로 끝난다.", q: ["open(\"/foo/bar\", O_RDONLY)", "root inode 번호는 미리 알고 있다.", "directory 마다 data block 하나를 읽는다.", "bar file data 는 아직 요청하지 않았다."], answer: open.length, a: ["root I → root D → foo I → foo D → bar I", "다섯 block 을 읽으므로 5회다."] },
    { text: "무캐시 모델의 첫 read 에서 disk read 만 몇 회인가? inode 도 다시 읽으며 direct pointer 를 쓴다.", q: ["fd 는 이미 열려 있다.", "bar inode 를 cache 에서 재사용하지 않는다.", "direct pointer 로 새 data block 을 읽는다.", "이번에는 disk read 만 센다."], answer: count(readBlock(0), "R"), a: ["bar inode read → bar data[0] read", "disk read 는 2회다."] },
    { text: "같은 read 에서 atime 을 즉시 기록할 때 disk write 는 몇 회인가?", q: ["file 내용은 읽기만 한다.", "atime 변경을 inode 에 즉시 반영한다.", "새 공간 할당은 없다.", "이번에는 disk write 만 센다."], answer: count(readBlock(0), "W"), a: ["bar inode 를 기록하는 write 가 붙는다.", "disk write 는 1회다."] },
    { text: "open 뒤 서로 다른 block 을 세 번 read 하고 close 했다. 무캐시 모델의 전체 I/O 수는?", q: ["open → read → read → read → close", "inode 는 매 read 마다 다시 읽는다.", "각 read 는 새 data block 을 읽는다.", "atime 을 매번 즉시 기록한다.", "close 의 추가 I/O 는 없다."], answer: all.length, a: ["open 비용 = 5회", "read 호출 비용 = 3 × 3 = 9회", "전체 = 5 + 9 = 14회"] },
    { text: "위 전체 과정에서 data bitmap 과 inode bitmap 의 I/O 를 합하면 몇 회인가?", q: ["기존 file 을 열어 data 를 읽고 닫는다.", "file inode 와 directory data 를 사용한다.", "할당 자료구조 접근 횟수 = ?"], answer: 0, a: ["새 inode나 data block 을 할당하지 않는다.", "두 bitmap 의 I/O 합계는 0회다."] }
  ];
  var qCaptions = ["빈 cache 에서 절대 경로를 열 때 필요한 disk I/O 수를 묻는다. 전제 상자를 읽고 directory 의 이름 목록과 최종 file 내용을 구별한 뒤 open 에 해당하는 작업만 센다.", "fd 가 열린 상태에서 첫 read 에 필요한 disk read 수를 묻는다. 전제 상자의 inode 재사용 조건과 pointer 종류를 확인한 뒤 읽는 작업과 쓰는 작업을 따로 기록한다.", "file 내용을 읽고 접근 시각을 즉시 기록할 때 disk write 수를 묻는다. 전제 상자에서 시각을 담는 곳과 새 할당 여부를 확인한 뒤 읽기 횟수를 쓰기 횟수에 섞지 않는다.", "open 뒤 서로 다른 block 을 세 번 읽고 닫는 전체 I/O 수를 묻는다. 전제 상자의 호출 순서를 따라 각 호출의 disk 작업을 적고 메모리 동작은 구별해서 센다.", "기존 file 을 열어 읽고 닫는 동안 두 bitmap 의 I/O 합계를 묻는다. 전제 상자에서 file 내용의 접근과 공간 할당을 구별한 뒤 질문에 지정된 자료 구조만 추적한다."];
  var aCaptions = ["open 은 root inode 부터 bar inode 까지 다섯 block 을 읽으므로 5 I/Os 다. 결과 상자의 I 와 D 를 inode 와 directory data 로 풀어 읽으며 file data 를 더하지 않는다.", "첫 read 는 bar inode 와 data[0] 을 읽으므로 disk read 는 2회다. 결과 상자의 두 대상을 따라가며 atime 의 inode write 는 이번에 묻는 read 수에 넣지 않는다.", "atime 을 바꾼 bar inode 를 기록하므로 disk write 는 1회다. 결과 상자의 대상이 file 내용이 아니라 inode 의 시각 정보라는 점을 확인하고 offset 의 메모리 갱신과 구별한다.", "open 비용에 세 read 의 비용을 합하면 전체는 14 I/Os 다. 결과 상자의 계산을 한 줄씩 읽고 각 read 의 atime 쓰기는 포함하며 close 에 추가 I/O 를 넣지 않는지 확인한다.", "기존 file 읽기에는 새 inode 나 data block 할당이 없어 두 bitmap 의 I/O 는 0회다. 결과 상자의 이유를 읽고 내용 위치를 알려 주는 inode 와 공간을 고르는 bitmap 을 구별한다."];
  function guidance() { return L.rect(24, 448, 412, 145, "fg-reg", 5) + L.lines(38, 474, ["읽는 법 · 전제의 cache · atime 조건부터 확인한다.", "R = disk read, W = disk write", "I = inode, D = directory data (이름 목록)", "data[n] 의 n = file 안 block 번호 (0 부터)", "O_RDONLY = 읽기 전용 open 옵션"], "fg-t", "start", 25); }
  var scenes = [];
  asks.forEach(function (s, i) {
    scenes.push({ id: "q" + (i + 1), caption: qCaptions[i], svg: L.svg(W, H, title("읽기 경로 · 다음 값 예측") + box(65, s.q, "fg-disk") + guidance(), "I/O 예측 전제") });
    scenes.push({ id: "a" + (i + 1), caption: aCaptions[i], svg: L.svg(W, H, title("읽기 경로 · 판정 결과") + box(65, s.q, "fg-disk") + box(300, s.a, "fg-hlfill") + guidance(), "I/O 예측 결과") });
  });
  F["rdp-x"] = { title: "읽기 I/O 예측", legend: [["disk", "문제의 전제"], ["reg", "읽는 법 · 기호 풀이"], ["hl", "판정 뒤 결과 · 해설"]], scenes: scenes };
  P["rdp-x"] = { fig: "rdp-x", placeholder: "답", formatHint: "I/O 횟수를 정수로 적는다.", steps: asks.map(function (s, i) { return { id: String(i + 1), text: s.text, answer: s.answer, ok: s.a.join(" "), no: s.a.join(" ") }; }), summary: "open 은 경로의 inode 와 directory data 를 읽는다. read 에는 atime 쓰기가 붙을 수 있지만, allocation bitmap 은 필요 없다." };
})(typeof window !== "undefined" ? window : globalThis);
