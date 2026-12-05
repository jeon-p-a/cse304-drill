/* 21-1: p.2~4, OSTEP 41.1. q 장면은 결과 배치를 선행해서 그리지 않는다. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 680;
  var legend = [["os", "inode · 관리 구조"], ["disk", "기존 data"], ["va", "file E"], ["free", "빈 block"], ["exc", "위치 이동"], ["hl", "이번에 바뀐 칸 · 계산"], ["reg", "시간 모형의 입력 조건"]];
  function text(x, y, s, cls, anchor) { return L.text(x, y, s, cls || "fg-t", anchor); }
  function title(s) { return text(20, 30, s, "fg-t fg-t-b"); }
  function lines(y, a) { return L.lines(24, y, a, "fg-t", "start", 26); }
  function row(y, data, changed) {
    var o = "";
    data.forEach(function (s, i) {
      var x = 30 + i * 50, cls = !s ? "fg-free" : s[0] === "E" ? "fg-va" : "fg-disk";
      o += L.rect(x, y, 48, 40, cls, 3);
      if (changed && changed.indexOf(i) >= 0) o += L.rect(x - 1, y - 1, 50, 42, "fg-hl", 3);
      if (s) o += text(x + 24, y + 25, s, "fg-t fg-t-mono", "middle");
      o += text(x + 24, y + 63, String(i), "fg-t fg-t-dim", "middle");
    });
    return o;
  }
  var before = ["A1", "A2", "B1", "B2", "C1", "C2", "D1", "D2"];
  var holes = ["A1", "A2", "", "", "C1", "C2", "", ""];
  var after = ["A1", "A2", "E1", "E2", "C1", "C2", "E3", "E4"];
  function core(firstOnly) {
    var o = title("inode 에서 E 의 data 로 간다");
    o += L.rect(28, 60, 404, 82, "fg-os", 4);
    o += text(44, 87, "① E 의 inode", "fg-t fg-t-b");
    o += text(44, 116, "file 크기 · 권한 · data 위치를 담는 기록");
    o += L.rect(28, 218, 180, 86, "fg-va", 4);
    o += L.lines(118, 247, ["② E1 · E2", "앞의 data 2 blocks"], "fg-t", "middle", 28);
    o += L.rect(252, 218, 180, 86, "fg-va", 4);
    o += L.lines(342, 247, ["③ E3 · E4", "뒤의 data 2 blocks"], "fg-t", "middle", 28);
    o += L.poly([[118, 144], [118, 214]], "fg-line fg-line-exc", "exc");
    o += text(140, 181, "첫 data 로 이동", "fg-t fg-t-exc");
    if (!firstOnly) {
      o += L.poly([[210, 260], [248, 260]], "fg-line fg-line-exc", "exc");
      o += L.lines(24, 348, ["E2 다음 E3 는 떨어진 구간에 있다.", "논리적 순서: E1 → E2 → E3 → E4", "빨간 화살표 = 읽을 위치를 바꾸는 이동"], "fg-t", "start", 28);
    } else o += L.rect(26, 58, 408, 86, "fg-hl", 4) + L.lines(24, 348,
      ["주소를 안 뒤에도 HDD 위치를 잡아야 한다.", "positioning = seek + 회전 대기", "전송 시간은 위치 잡기 시간과 따로 센다."], "fg-t", "start", 28);
    return o;
  }
  function old() {
    var o = title("old Unix file system 의 영역 배치");
    var names = [["① superblock", "file system 전체 정보"],
      ["② inode bitmap", "inode 의 사용 여부를 bit 로 표시"],
      ["③ data bitmap", "data block 의 사용 여부를 bit 로 표시"],
      ["④ inodes", "metadata: 크기 · 권한 · data 위치"],
      ["⑤ data", "file 내용 · directory 항목 / block 4 KB"]];
    names.forEach(function (r, i) {
      var y = 56 + i * 78;
      o += L.rect(30, y, 400, 66, i < 4 ? "fg-os" : "fg-disk", 4);
      o += text(44, y + 25, r[0], "fg-t fg-t-b");
      o += text(44, y + 51, r[1]);
    });
    return o + L.rect(28, 366, 404, 70, "fg-hl", 4);
  }
  function fragment(stage) {
    var first = ["A1", "A2", "E1", "E2", "C1", "C2", "", ""];
    var current = stage === 0 ? holes : stage === 1 ? first : after;
    var prior = stage === 0 ? before : stage === 1 ? holes : first;
    var o = title(stage === 0 ? "B · D 를 지워 빈자리를 만든다" : stage === 1 ? "앞 구간에 E1 · E2 를 넣는다" : "뒤 구간에 E3 · E4 를 넣는다");
    o += text(30, 78, "변화 전 / 한 칸 = data block 4 KB");
    o += row(100, prior);
    o += text(30, 228, "변화 후 / 칸 아래 숫자 = 물리 block 번호");
    o += row(252, current, stage === 0 ? [2, 3, 6, 7] : stage === 1 ? [2, 3] : [6, 7]);
    return o + L.lines(30, 366, ["A1 = file A 의 첫 data block", "빈 칸 = 미사용 / 파란 E = 새 file 의 data",
      stage === 0 ? "빈 번호: 2 · 3 · 6 · 7" : stage === 1 ? "남은 빈 번호: 6 · 7" : "E 의 물리 순서: 2 → 3 → 6 → 7"], "fg-t", "start", 27);
  }
  function runs() {
    var o = title("E 의 물리 순서에서 run 을 센다") + row(100, after);
    o += L.rect(128, 98, 102, 44, "fg-hl", 4) + L.rect(328, 98, 102, 44, "fg-hl", 4);
    o += L.poly([[204, 178], [204, 204], [354, 204], [354, 178]], "fg-line fg-line-exc", "exc");
    o += text(30, 250, "E 의 물리 순서: 2 → 3 → 6 → 7");
    o += L.lines(30, 293, ["run = 물리 번호가 1씩 이어지는 구간", "[2,3] = 첫 run / [6,7] = 둘째 run", "3 → 6 에서 C 의 4 · 5 를 건너뛴다.", "첫 위치 잡기를 제외한 비연속 전환 = 1회"], "fg-t", "start", 28);
    return o;
  }
  function cost(block, solved) {
    var o = title("요청 크기를 바꾸면 총시간은?");
    o += L.rect(24, 64, 412, 138, "fg-reg", 4);
    o += L.lines(40, 94, ["file: 8 KB / cache: 비어 있음", "요청당 positioning: 1 ms", "전송률: 1 KB/ms", "요청 크기: " + block + " KB"], "fg-t", "start", 28);
    o += lines(244, ["매 요청마다 위치를 새로 잡는다.", "요청 병합 · read-ahead 는 없다.", "block 하나 읽기 = I/O 한 번"]);
    if (solved) {
      var n = 8 / block;
      o += L.rect(24, 344, 412, 130, "fg-hlfill", 4);
      o += L.lines(40, 374, ["요청 수 = 8 / " + block + " = " + n,
        "전송 시간 = 8 / 1 = 8 ms", "총시간 = " + n + " + 8 = " + (n + 8) + " ms"], "fg-t", "start", 32);
    } else o += text(24, 390, "총시간 = positioning 합계 + 전송 시간");
    return o;
  }
  function mainCost(block) {
    var n = 8 / block, small = block === 0.5;
    var o = title(small ? "보충 · 512 B 요청으로 8 KB 읽기" : "보충 · 4 KB 요청으로 같은 8 KB 읽기");
    o += L.rect(24, 54, 412, 94, "fg-reg", 4);
    o += L.lines(36, 79, ["F = 별도 file 크기 8 KB / cache 는 비어 있음", "P = positioning 1 ms/요청", "R = 전송률 1 KB/ms / 병합 · read-ahead 없음"], "fg-t", "start", 26);
    var steps = small ? ["512 B ÷ 1024 B/KB = 0.5 KB", "8 KB ÷ 0.5 KB/회 = 16회", "16회 × 1 ms/회 = 16 ms", "8 KB ÷ 1 KB/ms = 8 ms", "16 + 8 = 24 ms"] :
      ["요청 크기 = 4 KB", "8 KB ÷ 4 KB/회 = 2회", "2회 × 1 ms/회 = 2 ms", "8 KB ÷ 1 KB/ms = 8 ms", "2 + 8 = 10 ms"];
    steps.forEach(function (line, i) {
      var y = 178 + i * 52;
      o += L.rect(24, y, 412, 40, i === 4 ? "fg-hlfill" : "fg-free", 4) + text(36, y + 26, line);
    });
    return o;
  }

  function explain(change, reading, result) {
    return L.rect(20, 480, 420, 174, "fg-free", 5) +
      L.text(32, 505, "이번 변화  " + change, "fg-t fg-t-b") +
      L.lines(32, 535, reading, "fg-t", "start", 24) +
      L.text(32, 634, "결과  " + result, "fg-t fg-t-b");
  }

  F["ufs-core"] = { title: "논리적 이웃과 물리적 이웃", legend: legend, scenes: [
    { id: "0", caption: "E 의 inode 와 data 를 읽는 순서를 ①②③ 으로 표시했다. 보라색 기록에서 파란 두 구간으로 화살표를 따라가면 첫 data 이동과 E2 다음 E3 로 건너가는 이동을 구별할 수 있다.", svg: L.svg(W, H, core() + explain("inode → 앞 data → 뒤 data", ["읽는 법  E1 은 E 안에서 첫째로 읽는 block 이다.", "파란 상자 하나에 data 2 blocks 를 묶었다.", "화살표 길이로 실제 seek 시간을 계산하지 않는다."], "논리적으로 다음이어도 물리적으로 멀 수 있다")) }
  ] };
  var main = [
    ["영역 배치", "관리 영역과 data 영역을 나눈 old Unix file system 의 전체 배치를 펼쳤다. 각 상자의 이름과 용도를 차례로 읽고, data block 이 4 KB 라는 조건을 확인한다.", old(), "관리 기록과 내용을 따로 둔다", ["읽는 법  ①②③ 은 전체 정보와 사용 여부다.", "④ inode 는 data 위치를 담고 ⑤ 는 실제 내용이다.", "상자 높이는 실제 용량 비율을 나타내지 않는다."], "영역 분리만으로 inode 와 data 가 가까워지지 않는다"],
    ["첫 이동", "E 의 inode 를 읽은 뒤 첫 data 로 이동하는 부분만 골랐다. ① 에서 ② 로 가는 빨간 화살표와 positioning 설명을 보고 주소를 아는 일과 도착하는 일을 구별한다.", core(true), "inode 다음 첫 data 를 찾아간다", ["읽는 법  ① 의 data 주소로 ② 의 위치를 찾는다.", "HDD 는 head 이동과 회전 대기 뒤 내용을 전송한다.", "위치 잡기 자체를 별도 block 읽기로 더하지 않는다."], "같은 I/O 수여도 위치 잡기 시간은 달라질 수 있다"],
    ["삭제", "B · D 가 쓰던 네 칸을 비우고 A · C 는 같은 자리에 남겼다. 변화 전후의 같은 물리 번호를 비교하면 빈 칸 4개와 연속한 빈 구간의 길이가 다름을 볼 수 있다.", fragment(0), "B · D 의 네 칸을 비운다", ["읽는 법  각 열 아래 숫자는 0 부터 센 물리 번호다.", "노란 빈 칸은 2 · 3 · 6 · 7 이다.", "C 가 4 · 5 에 남아 빈 공간을 두 구간으로 나눈다."], "빈 block 4개 / 길이 4 의 연속 구간은 없음"],
    ["E 앞부분", "낮은 빈 번호부터 E1 · E2 를 첫 빈 구간에 넣었다. 노란 2 · 3 과 아직 빈 6 · 7 을 비교하고, E 의 뒤 두 blocks 는 아직 배치하지 않았음을 확인한다.", fragment(1), "E1 · E2 를 물리 2 · 3 에 둔다", ["읽는 법  E1 의 1 은 file 안에서 읽는 순서다.", "칸 아래 2 는 E1 을 둔 disk 의 물리 번호다.", "다음 E3 · E4 에 쓸 빈자리는 6 · 7 이다."], "E 의 앞 2 blocks 만 배치했다"],
    ["E 뒷부분", "남은 E3 · E4 를 두 번째 빈 구간의 6 · 7 에 넣었다. 새 노란 칸과 기존 파란 2 · 3 을 E1 부터 읽으면 C 를 사이에 두고 E 가 두 곳에 나뉜 배치가 보인다.", fragment(2), "E3 · E4 를 물리 6 · 7 에 둔다", ["읽는 법  파란 E 를 E1 → E2 → E3 → E4 로 읽는다.", "C 의 4 · 5 는 그대로여서 E 가 두 곳에 나뉜다.", "file fragmentation = 한 file 이 여러 구간에 나뉨"], "E 생성 성공 / data 는 두 구간에 놓임"],
    ["구간 수", "완성한 배치에서 E 의 물리 번호가 이어지는 두 구간을 묶었다. 노란 테두리와 3 다음 6 으로 향하는 빨간 선을 보고 run 2개와 비연속 전환 1회를 구별한다.", runs(), "[2,3] 과 [6,7] 을 각각 묶는다", ["읽는 법  run 안에서는 물리 번호가 1씩 증가한다.", "두 run 사이의 3 → 6 만 비연속 전환으로 센다.", "처음 E1 위치 잡기는 이 전환 수에서 제외한다."], "run 2개 / 비연속 전환 1회"],
    ["512 B", "같은 8 KB 를 512 B 요청으로 읽는 별도 시간 모형으로 바꿨다. 위 입력 조건에서 시작해 요청 수, positioning, 전송을 한 줄씩 계산하면 노란 총시간 24 ms 에 도착한다.", mainCost(0.5), "요청을 512 B 씩 나눈다", ["읽는 법  단위 변환 → 요청 수 → positioning 순서다.", "매 요청은 block 하나를 읽고 P 를 새로 낸다.", "전송 시간은 전체 8 KB 를 R 로 나누어 구한다."], "16회 요청 / 총 24 ms"],
    ["4 KB", "요청 크기를 4 KB 로 늘리고 나머지 입력 조건은 유지했다. 전송 시간 8 ms 는 같고 positioning 만 2 ms 로 줄었으므로 마지막 노란 합계와 앞의 24 ms 를 비교한다.", mainCost(4), "요청 크기만 4 KB 로 바꾼다", ["읽는 법  같은 8 KB 를 이번에는 2회로 나눈다.", "전송은 여전히 8 ms / 앞의 총시간은 24 ms 다.", "internal fragmentation = 할당 block 안의 미사용 공간"], "2회 요청 / 총 10 ms"]
  ];
  F["ufs-main"] = { title: "old FS 가 느려지는 과정", legend: legend, steps: true,
    scenes: main.map(function (a, i) { return { id: String(i + 1), label: "①②③④⑤⑥⑦⑧"[i], short: a[0], caption: a[1], svg: L.svg(W, H, a[2] + explain(a[3], a[4], a[5]), a[0]) }; }) };
  var questions = [
    { text: "B 와 D 를 삭제한 뒤 빈 data block 은 총 몇 개인가?", answer: 4, state: before, prompt: "B · D 삭제 후 빈 block 수 = ?", result: "삭제 후 빈 block 은 4개다.", after: holes },
    { text: "빈 번호부터 E1~E4 를 할당한다. E3 의 물리 block 번호는?", answer: 6, state: holes, prompt: "E3 의 물리 block 번호 = ?", result: "E3 는 물리 block 6 에 놓인다.", after: after },
    { text: "E 의 네 block 이 이루는 연속 구간은 몇 개인가?", answer: 2, state: after, prompt: "E 의 연속 구간 수 = ?", result: "2·3 과 6·7 의 두 구간이다.", after: after },
    { text: "E1 부터 E4 까지 읽을 때 비연속 전환은 몇 번인가? 첫 위치 잡기는 제외한다.", answer: 1, state: after, prompt: "첫 위치 잡기를 뺀 비연속 전환 수 = ?", result: "구간 수에서 하나를 빼면 1회다.", after: after },
    { text: "8 KiB file 을 512 B 요청으로 읽는 총시간은 몇 ms 인가?", answer: 24, block: 0.5, result: "요청마다 위치를 잡으면 총 24 ms 다." },
    { text: "같은 file 을 4 KiB 요청으로 읽는 총시간은 몇 ms 인가?", answer: 10, block: 4, result: "요청마다 위치를 잡으면 총 10 ms 다." }
  ];
  var qCaptions = ["현재 행은 B · D 를 지우기 전의 배치이며 다음 연산은 두 file 의 삭제다. 칸 아래 물리 번호를 기준으로 지울 글자만 골라 보고, A · C 의 자리는 옮기지 않는다는 조건을 사용한다.", "현재 행은 B · D 를 지운 뒤의 빈자리이고 다음 연산은 E 의 생성이다. 낮은 빈 물리 번호부터 E1 · E2 · E3 순서로 자리를 골라 세 번째 block 이 갈 곳을 예측한다.", "E 를 넣은 현재 배치에서 논리적 순서대로 읽을 물리 칸을 살펴본다. 파란 E 의 물리 번호가 하나씩 이어지는 동안은 같은 run 이므로 끊기는 곳에서 새 구간으로 묶는다.", "완성한 E 를 처음부터 끝까지 읽을 때 서로 이웃하지 않은 물리 번호로 넘어가는 곳을 찾는다. 첫 E1 의 위치를 잡는 일은 제외하고 run 사이에서 생기는 전환만 센다.", "요청 크기를 512 B 로 주고 같은 file 의 총 읽기 시간을 묻는 장면이다. 입력 상자의 단위를 맞춘 뒤 요청 수와 positioning 합계를 구하고 전체 전송 시간을 따로 더한다.", "요청 크기를 4 KB 로 바꾸고 file 크기와 장치 비용은 그대로 둔 장면이다. 매 요청이 위치를 새로 잡는다는 조건을 읽고 요청 수, positioning, 전송을 따로 계산해 합한다."];
  var aCaptions = ["B · D 를 삭제해 빈 block 은 4개가 되었고 A · C 는 원래 자리에 남았다. 노란색 대신 빈 칸 자체와 그 아래 물리 번호를 확인하면 빈 공간 총량과 연속 구간의 길이가 다름을 읽을 수 있다.", "E3 는 낮은 빈 번호부터 자리를 채우는 규칙에 따라 물리 block 6 에 놓였다. E1 부터 파란 글자를 논리적 순서로 짚고 칸 아래 물리 번호를 읽으면 세 번째 배치 결과를 확인할 수 있다.", "E 의 data 는 물리 번호 2 · 3 과 6 · 7 의 두 run 으로 나뉜다. 현재 행에서 파란 칸만 순서대로 짚으며 번호가 하나씩 이어지다가 끊기는 곳에서 구간을 나누어 본다.", "E 의 두 run 사이에는 비연속 전환이 1회 있으며 첫 위치 잡기는 제외했다. 물리 3 에서 6 으로 넘어가는 부분을 보고 읽기 요청 횟수와 비연속 전환 횟수를 별개로 읽는다.", "512 B 요청으로 읽으면 positioning 과 전송을 합친 총시간은 24 ms 다. 결과 상자에서 요청 수를 먼저 확인한 뒤 위치 잡기를 반복한 시간과 같은 file 전체의 전송 시간을 더하는 줄을 읽는다.", "4 KB 요청으로 같은 양을 읽으면 총시간은 10 ms 다. 요청 수가 줄어 positioning 합계가 달라졌지만 전체 전송 시간은 그대로라는 점을 결과 상자의 각 계산 줄에서 확인한다."];
  var xs = [];
  questions.forEach(function (q, i) {
    [false, true].forEach(function (solved) {
      var body;
      if (q.block) body = cost(q.block, solved);
      else {
        body = title("삭제 · 할당 · 순차 접근 추적") + text(30, 82, solved ? "결과 상태" : "현재 상태");
        body += row(110, solved ? q.after : q.state);
        body += lines(242, i === 0 ? ["다음 연산: file B 와 D 삭제", "data block 번호는 아래에 표시했다."] : i === 1 ?
          ["다음 연산: 네 block 의 E 생성", "빈 번호가 작은 순서로 할당한다."] : ["file E 를 논리적 순서로 읽는다.", "서로 이웃한 물리 번호는 한 구간이다."]);
        body += lines(350, solved ? [q.result] : [q.prompt]);
      }
      var reading = q.block ? ["읽는 법  file 크기를 요청 크기로 나눠 횟수를 구한다.", "요청마다 positioning 을 새로 낸다.", "전송 시간은 전체 file 크기를 전송률로 나눈다."] :
        ["읽는 법  칸 하나 = data block / 아래 숫자 = 물리 번호", "E1 = E 의 첫 block / 빈 칸 = 미사용", "파란 E 의 논리적 순서와 물리 번호를 구별한다."];
      xs.push({ id: (solved ? "a" : "q") + (i + 1), caption: solved ? aCaptions[i] : qCaptions[i], svg: L.svg(W, H, body + L.lines(24, 564, reading, "fg-t", "start", 26), "배치 및 시간 예측") });
    });
  });
  F["ufs-x"] = { title: "흩어진 block 과 요청 비용", legend: legend, scenes: xs };
  P["ufs-x"] = { fig: "ufs-x", placeholder: "정수", formatHint: "개수 · 번호는 정수로, 시간은 ms 의 수치만 적는다.",
    steps: questions.map(function (q, i) { return { id: String(i + 1), text: q.text, answer: q.answer, ok: q.result, no: q.result }; }),
    meta: { initial: before, deleted: ["B", "D"], allocated: after, positions: [2, 3, 6, 7], fileKiB: 8, positioningMs: 1, rateKiBPerMs: 1, blockKiB: [0.5, 4] },
    summary: "file 의 논리적 순서와 물리 배치를 구별하고, 요청마다 내는 positioning 비용을 전송 시간에 더한다." };
})(typeof window !== "undefined" ? window : globalThis);
// 그림 아래의 빈 공간을 잘라 패널 · 본문에서 덜 줄어들게 한다(2026-12-05, Chrome 으로 잰 내용의 아래 끝 + 여백)
(function (g) {
  var T = {"ufs-x": 640};
  Object.keys(T).forEach(function (k) { g.FIGS[k].scenes.forEach(function (s) { s.svg = s.svg.replace(/viewBox="0 0 (\d+) \d+"/, 'viewBox="0 0 $1 ' + T[k] + '"'); }); });
})(typeof window !== "undefined" ? window : globalThis);
