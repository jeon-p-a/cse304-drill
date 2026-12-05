/* 20강 · 한 장면에서 한 변화를 읽는다. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 700;
  function title(s) { return L.text(20, 30, s, "fg-t fg-t-b"); }
  function lines(y, a) { return L.lines(28, y, a, "fg-t", "start", 26); }
  function note(a) {
    return L.rect(20, 500, 420, 180, "fg-reg", 5) + lines(528, a);
  }
  function box(x, y, w, a, cls) {
    var h = a.length * 26 + 22;
    return L.rect(x, y, w, h, cls || "fg-reg", 4) + L.lines(x + 14, y + 27, a, "fg-t", "start", 26);
  }
  var legend = [["disk", "directory 의 이름 목록"], ["os", "inode · 자원 사용 여부"], ["hl", "이번에 읽거나 바꾼 칸"], ["reg", "열 이름 · 설명"]];
  var entries = [[5, 4, 2, "."], [2, 4, 3, ".."], [12, 4, 4, "foo"], [13, 4, 4, "bar"], [24, 8, 7, "foobar"]];
  g.DIRB20 = { entries: entries };
  // 표 한 행은 entry 하나다. 보충 표의 reclen 은 이름 예약 공간만 센다.
  function table(focus, deleted, supplement, offset) {
    var xs = supplement ? [24, 102, 202, 302] : [24, 164, 324];
    var widths = supplement ? [78, 100, 100, 134] : [140, 160, 112];
    var rows = [supplement ? ["inum", "reclen", "strlen", "name"] : ["Inode number", "Bytes incl. NUL", "Name"]].concat(entries.map(function (e, i) {
      if (supplement) return deleted && i === 3 ? [0, 4, "—", "빈칸"] : e;
      return [e[0], e[2], e[3]];
    }));
    var o = "";
    rows.forEach(function (row, r) { row.forEach(function (v, c) {
      var y = 78 + (offset || 0) + r * 42, on = focus.indexOf(r - 1) !== -1;
      o += L.rect(xs[c], y, widths[c], 42, r === 0 ? "fg-reg" : on ? "fg-hlfill" : "fg-disk");
      o += L.text(xs[c] + widths[c] / 2, y + 26, String(v), "fg-t" + (r === 0 ? " fg-t-b" : " fg-t-mono"), "middle");
    }); });
    return o;
  }
  function core() {
    var o = title("이름에서 inode 번호를 찾는 순서");
    o += box(24, 65, 412, ["① directory 자신의 inode 5", "type = directory · 이름 목록을 담는 file", "data pointer → directory 내용의 위치"], "fg-os");
    o += L.poly([[230, 170], [230, 194]], "fg-line", "ink");
    o += box(24, 201, 412, ["② directory data block · 이름 목록", "foo → 12 · 이름 foo 의 inode 번호는 12", "entry = 이름과 inode 번호의 짝 하나"], "fg-disk");
    o += L.poly([[230, 306], [230, 330]], "fg-line", "ink");
    o += box(24, 337, 412, ["③ 대상 file 의 inode 12", "크기 · 권한 · data pointer", "이 pointer 가 가리키는 block 에 foo 내용"], "fg-os");
    o += note(["읽는 법 · ① 목록 위치 → ② 이름 → ③ 정보", "inode 5 는 directory 자신 · inode 12 는 대상", "pointer = 내용이 있는 block 의 위치", "→ 는 이동 순서 · foo → 12 는 이름과 번호의 짝", "결과 · 이름은 directory 에서 찾는다"]);
    return o;
  }
  function bitmapView() {
    var o = title("복습 · data bitmap 의 한 bit 를 할당한다");
    o += box(24, 65, 412, ["inode bitmap · 한 bit 는 inode 하나", "data bitmap · 한 bit 는 data block 하나", "0 = free · 1 = allocated (사용 중)"], "fg-os");
    o += L.text(24, 209, "윗줄은 bit 번호 · 칸 안은 사용 여부 0 또는 1", "fg-t");
    [false, true].forEach(function (after) {
      var y = after ? 371 : 267;
      o += L.text(24, y - 12, after ? "할당 뒤 · bit 2 만 1 로 바뀜" : "할당 전 · 첫 0 인 bit 2 를 고름", "fg-t");
      [1, 1, 0, 1, 0, 0, 1, 0].forEach(function (b, i) {
        var x = 28 + i * 51;
        if (!after) o += L.text(x + 23, y - 35, i, "fg-t fg-t-sm", "middle");
        o += L.rect(x, y, 46, 42, i === 2 ? "fg-hlfill" : "fg-reg", 3);
        o += L.text(x + 23, y + 27, after && i === 2 ? 1 : b, "fg-t fg-t-mono", "middle");
      });
    });
    return o;
  }
  var visuals = [
    box(24, 65, 412, ["directory dir · inode 5", "type = directory · data pointer 를 읽는다"], "fg-os")
      + L.poly([[230, 146], [230, 181]], "fg-line", "ink")
      + table([], false, false, 110)
      + L.text(28, 469, "Inode number = inode 번호 · Name = 이름", "fg-t"),
    table([2]) + lines(371, ["한 행 = directory entry 하나 · 길이 단위는 B", "Inode number = inode 번호 · Name = 이름", "Bytes incl. NUL = 끝 문자까지 포함한 길이", "foo 행 · 이름 foo → 대상 inode 12", "NUL = 문자열 끝 문자 · 크기 1 B"]),
    table([0, 1]) + lines(371, ["한 행 = 이름과 inode 번호의 짝", ". = 현재 directory 자신 · inode 5", ".. = 부모 directory · 이 예에서는 inode 2", "Bytes incl. NUL = 끝 문자까지 센 B 수", "NUL = 문자열 끝 문자 · 크기 1 B"]),
    table([4]) + lines(371, ["Name = 이름 · Inode number = inode 번호", "Bytes incl. NUL = NUL 포함 저장 길이"]),
    table([3], true, true) + lines(371, ["보충 · inum = inode 번호 · name = 이름", "reclen = 예약한 이름 공간 (B)", "strlen = NUL 포함 사용량 (B) · — = 이름 없음", "bar 삭제 · inum 13 → 0 · 예약 공간은 4 B"]),
    table([3], true, true) + lines(371, ["보충 · inum = inode 번호 · name = 이름", "reclen = 예약한 이름 공간 (B)", "strlen = NUL 포함 사용량 (B) · — = 이름 없음", "비교 · baz 3 B + NUL 1 B = 4 B"]),
    bitmapView()
  ];
  // NUL 포함 길이의 작은 확대도. 칸 하나는 ASCII 문자 1 B 다.
  ["f", "o", "o", "b", "a", "r", "NUL"].forEach(function (v, i) {
    visuals[3] += L.rect(24 + i * 58, 433, 54, 37, i === 6 ? "fg-hlfill" : "fg-disk", 2);
    visuals[3] += L.text(51 + i * 58, 458, v, "fg-t fg-t-mono", "middle");
  });
  var notes = [
    ["이번 변화 · directory 자신의 목록을 찾는다", "읽는 법 · inode 5 의 pointer 를 따라간다", "type 은 file 종류 · data 는 file 내용", "NUL = 문자열 끝 문자 · 크기 1 B", "Bytes incl. NUL = NUL 포함 길이 (B)", "결과 · foo 의 내용은 아직 읽지 않았다"],
    ["이번 변화 · 목록에서 이름 foo 를 고른다", "읽는 법 · 노란 행의 이름과 번호를 짝짓는다", "foo → 12 · 이 12 는 inode 번호다", "inode 12 에서 내용 block 의 pointer 를 얻는다", "결과 · 이름 검색과 내용 읽기는 별개 단계"],
    ["이번 변화 · 특별한 이름 두 개를 확인한다", "읽는 법 · 노란 두 행의 이름과 번호를 읽는다", ". 은 자기 자신 · .. 은 부모", "5 는 directory 자신의 inode 번호", "결과 · 부모의 번호 2 와 구별한다"],
    ["이번 변화 · foobar 의 이름 길이를 펼친다", "읽는 법 · 확대도 한 칸 = 1 B · 합계 7 B", "ASCII = 이 예에서 문자당 1 B 인 표현", "NUL = 문자열 끝 문자 · 크기 1 B", "결과 · 글자 6 B + 끝 문자 1 B = 7 B"],
    ["이번 변화 · bar 를 지워 빈 이름 칸으로 둔다", "읽는 법 · 노란 행의 inum 0 은 빈칸 표시", "예약 이름 공간 reclen 4 B 는 남아 있다", "strlen 은 C 함수와 달리 NUL 을 포함한다", "결과 · 이 표는 전체 record 크기를 세지 않는다"],
    ["이번 변화 · 빈 이름 칸과 baz 길이를 비교한다", "읽는 법 · 새 길이와 예약 공간을 비교한다", "baz + NUL = 4 B · 빈칸의 reclen = 4 B", "4 B ≤ 4 B 이므로 이름 칸을 재사용할 수 있다", "결과 · inode · data 해제 여부는 별도로 확인"],
    ["이번 변화 · 첫 free bit 하나를 할당한다", "읽는 법 · 노란 bit 2 의 0 → 1 만 확인", "전 11010010 · 뒤 11110010", "이 칸은 이름 entry 가 아니라 data block 하나", "결과 · 새 inode 는 inode bitmap 에서 따로 찾음"]
  ];
  var caps = [
    "directory dir 자신의 inode 5 에서 이름 목록의 위치를 찾았다. 화살표가 갈색 목록으로 이어지는 모습을 보고, foo 의 inode 12 와 dir 자신의 inode 5 를 구별한다.",
    "이름 목록에서 foo 행을 골라 inode 번호 12 를 얻었다. 노란 행의 Name 과 Inode number 열을 짝지어 읽고, 얻은 번호가 내용 data block 번호가 아니라 대상 inode 번호라는 점을 확인한다.",
    "현재 directory 와 부모를 가리키는 두 특별한 이름을 강조했다. 노란 행에서 점 하나는 자기 inode 5, 점 두 개는 부모 inode 2 로 읽으며, 두 이름도 번호와 짝을 이룬 entry 임을 확인한다.",
    "foobar 행의 이름 길이를 ASCII 글자 여섯 칸과 NUL 한 칸으로 펼쳤다. 확대도 한 칸이 1 B 라는 전제를 보고, 노란 끝 문자까지 합친 7 B 가 표의 길이와 맞는지 확인한다.",
    "보충 예제에서 bar 를 지운 행을 inum 0 으로 표시했다. 노란 행의 예약 이름 공간 reclen 4 B 가 남아 있음을 보고, 이름 삭제와 inode 나 data 공간 해제를 같은 일로 판단하지 않는다.",
    "보충 예제에서 새 이름 baz 의 NUL 포함 길이를 빈칸과 비교했다. 노란 행의 예약 공간 4 B 와 새 길이 4 B 를 비교하면 이름 칸을 재사용할 수 있으며, 이 비교는 새 inode 할당과 별개다.",
    "복습 예제의 data bitmap 에서 첫 free bit 2 를 골라 할당했다. 할당 전후 두 줄의 노란 칸만 0 에서 1 로 바뀌었는지 보고, bit 한 칸이 이름이 아니라 data block 하나를 맡는다고 읽는다."
  ];
  F["dirb-main"] = { title: "directory 구조와 교재 보충", legend: legend, steps: true, scenes: visuals.map(function (v, i) {
    var n = ["목록 위치", "이름 검색", "특수 이름", "NUL 길이", "삭제", "재사용 비교", "bitmap"][i];
    return { id: String(i + 1), label: "①②③④⑤⑥⑦"[i], short: n, caption: caps[i], svg: L.svg(W, H, (i === 6 ? "" : title((i === 4 || i === 5 ? "보충 · " : "") + n)) + v + note(notes[i]), n) };
  }) };
  F["dirb-core"] = { title: "이름 → inode 번호", legend: legend, scenes: [{ id: "0", caption: "directory 자신의 inode 와 이름 목록, 대상 file 의 inode 를 읽는 순서로 연결했다. ① 에서 목록 위치를 얻고 ② 에서 foo 의 번호 12 를 읽은 뒤 ③ 에서 file 정보와 내용 위치를 확인한다.", svg: L.svg(W, H, core(), "directory 의 구조") }] };
  // 예측 단계의 질문과 답은 원래대로 둔다.
  var bitmap = [1, 1, 0, 1, 0, 0, 1, 0];
  function predictBox(y, a, cls) { return box(24, y, 412, a, cls); }
  var qCaptions = ["현재 ASCII 이름과 끝 문자 NUL 을 세는 조건으로 저장 길이를 묻는다. NUL 도 한 byte 를 차지한다는 조건을 먼저 읽고, 눈에 보이는 글자 수와 표의 저장 길이를 구별해 예측한다.", "보충 예제에서 이름을 위해 예약한 공간과 사용한 길이로 slack 을 묻는다. reclen 은 이름 예약 공간이고 표의 strlen 은 NUL 포함 길이이므로, 실제 전체 record 크기와 구별해 계산한다.", "보충 예제에서 삭제된 이름 칸에 새 이름과 NUL 을 넣을 수 있는지 묻는다. 기존 예약 공간과 새 이름의 NUL 포함 길이를 비교하며, 이 단계에서는 새 inode 나 data block 의 할당 여부를 판단하지 않는다.", "복습 예제에서 data bitmap 의 첫 free bit 번호를 묻는다. 한 글자가 bit 하나이고 왼쪽부터 번호를 센다는 조건을 읽으며, bit 값은 사용 여부이고 bit 번호는 대상 data block 을 고르는 값이다."];
  var aCaptions = ["ASCII 이름의 글자 수에 끝 문자 NUL 을 더해 저장 길이를 구했다. 노란 결과 상자에서 사용한 byte 수를 확인하고, NUL 을 세지 않는 C 함수 strlen() 의 반환값과 구별한다.", "보충 예제의 이름 예약 공간에서 NUL 포함 사용량을 빼 slack 을 구했다. 노란 결과 상자에서 남은 byte 수를 읽고, 계산 대상은 고정 metadata 를 제외한 이름 공간임을 확인한다.", "보충 예제의 새 이름에 NUL 을 더한 길이를 예약 공간과 비교했다. 노란 결과 상자에서 길이가 빈칸보다 큰지 확인하고, 들어갈 수 있는지는 글자 수만 세어 판단하지 않는다는 점을 확인한다.", "복습 예제의 bitmap 에서 왼쪽부터 처음 만난 free bit 의 번호를 골랐다. 노란 결과 상자에서 그 bit 하나만 사용 중으로 바뀐 상태를 읽고, inode bitmap 과 관리 대상이 다름을 확인한다."];
  var asks = [
    { text: "ASCII 이름 foobar 의 Bytes incl. NUL 은 몇 B인가?", q: ["이름: foobar", "ASCII 문자당 1 B, 끝에 NUL 1 B", "Bytes incl. NUL = ?"], answer: 7, a: ["6 + 1 = 7 B", "C strlen() 값과 NUL 포함 값을 구분한다."] },
    { text: "보충(OSTEP 40.4): foobar 에 reclen 8 B 를 예약했다. slack 은 몇 B인가?", q: ["foobar: reclen = 8 B", "교재 표의 strlen 은 NUL 포함 길이다.", "slack = ?"], answer: 1, a: ["8 − 7 = 1 B", "예약 공간에서 사용량을 뺀다."] },
    { text: "보충(OSTEP 40.4): bar 를 지운 4 B 이름 칸에 quux 와 NUL 이 들어가는가?", q: ["bar 삭제: 4 B 이름 칸이 비어 있다.", "새 이름: quux (ASCII)", "NUL 까지 넣을 수 있는가?"], answer: "불가", choices: ["가능", "불가"], a: ["quux + NUL = 5 B", "5 B > 4 B 이므로 불가"] },
    { text: "20-1 복습 · data bitmap 11010010 에서 왼쪽부터 첫 free bit 의 인덱스는? (0 부터 센다)", q: ["data bitmap: 1 1 0 1 0 0 1 0", "왼쪽 bit 의 인덱스는 0 이다.", "0 = free, 1 = allocated", "첫 free bit 의 인덱스 = ?"], answer: bitmap.indexOf(0), a: ["인덱스 2 가 첫 free bit 다.", "할당 뒤 bitmap: 1 1 1 1 0 0 1 0"] }
  ];
  var scenes = [];
  asks.forEach(function (s, i) {
    scenes.push({ id: "q" + (i + 1), caption: qCaptions[i], svg: L.svg(W, H, title(i === 1 || i === 2 ? "보충 · directory 이름 공간 예측" : i === 3 ? "20-1 복습 · bitmap 예측" : "NUL 포함 길이 예측") + predictBox(80, s.q, "fg-disk") + lines(300, ["읽는 법 · 조건 → 이름 길이 또는 bit 를 센다", "NUL = 문자열 끝 문자 · 크기 1 B"]), "예측 전제") });
    scenes.push({ id: "a" + (i + 1), caption: aCaptions[i], svg: L.svg(W, H, title(i === 1 || i === 2 ? "보충 · directory 이름 공간 결과" : i === 3 ? "20-1 복습 · bitmap 결과" : "NUL 포함 길이 결과") + predictBox(80, s.q, "fg-disk") + predictBox(310, s.a, "fg-hlfill"), "예측 결과") });
  });
  F["dirb-x"] = { title: "길이와 빈자리 예측", legend: [["disk", "현재 문제의 조건"], ["hl", "판정 뒤 결과"]], scenes: scenes };
  P["dirb-x"] = { fig: "dirb-x", placeholder: "답", formatHint: "바이트 수나 인덱스를 정수로 적는다. 판정은 보기를 고른다.", steps: asks.map(function (s, i) {
    return { id: String(i + 1), text: s.text, answer: s.answer, choices: s.choices, ok: s.a.join(" "), no: s.a.join(" ") };
  }), summary: "NUL 포함 길이와 예약 공간을 구별한다. directory 는 이름을 찾고 bitmap 은 빈 자원을 찾는다." };
})(typeof window !== "undefined" ? window : globalThis);
// 그림 아래의 빈 공간을 잘라 패널 · 본문에서 덜 줄어들게 한다(2026-12-05, Chrome 으로 잰 내용의 아래 끝 + 여백)
(function (g) {
  var T = {"dirb-x": 400};
  Object.keys(T).forEach(function (k) { g.FIGS[k].scenes.forEach(function (s) { s.svg = s.svg.replace(/viewBox="0 0 (\d+) \d+"/, 'viewBox="0 0 $1 ' + T[k] + '"'); }); });
})(typeof window !== "undefined" ? window : globalThis);
