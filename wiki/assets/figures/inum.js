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
  var legend = [["disk", "inode table · metadata"], ["hl", "찾는 inode · 이번 결과"], ["reg", "계산 조건 · 설명"]];
  function table(stage) {
    var o = L.lines(28, 67, ["한 행 = 4096 B block · 한 행에 inode 16개"], "fg-t");
    var headers = ["절대 block", "iblock", "inode 범위", "시작 KB"], xs = [70, 160, 260, 388];
    headers.forEach(function (v, i) { o += L.text(xs[i], 104, v, "fg-t fg-t-b", "middle"); });
    for (var k = 0; k < 5; k++) {
      var y = 119 + k * 39;
      o += L.rect(24, y, 412, 34, k === 2 ? "fg-hlfill" : "fg-disk", 3);
      [k + 3, k, k * 16 + "~" + (k * 16 + 15), (k + 3) * 4].forEach(function (v, i) { o += L.text(xs[i], y + 23, v, "fg-t", "middle"); });
    }
    o += lines(346, ["절대 block = 파티션 기준 · iblock = table 기준", "inode 32 는 노란 행의 첫 칸 · 1 KB = 1024 B"]);
    if (stage < 5) o += box(24, 408, 412, ["table 시작 T = 12288 B", "inode 32 의 첫 byte 주소 A = " + (stage === 1 ? "아직 계산 전" : "20480 B")], "fg-reg");
    else {
      o += L.text(28, 414, "sector 40 확대 · 전체 512 B", "fg-t");
      o += box(24, 430, 206, ["inode 32 · 256 B"], "fg-hlfill") + box(230, 430, 206, ["다음 inode · 256 B"], "fg-disk");
    }
    return o;
  }
  var notes = [
    ["이번 변화 · table 안의 거리 R 을 구한다", "읽는 법 · inode 32 앞의 32칸을 건너뛴다", "inode 한 칸 = 256 B", "R = 32 × 256 B = 8192 B", "결과 · table 시작부터 8192 B 뒤"],
    ["이번 변화 · 파티션 기준 주소 A 로 바꾼다", "읽는 법 · T 는 table 시작 · R 은 내부 거리", "A = T + R", "A = 12288 B + 8192 B = 20480 B", "결과 · A 는 파티션 처음부터 잰 주소"],
    ["이번 변화 · A 에서 block 번호를 고른다", "읽는 법 · floor 는 소수점 아래를 버린 몫", "floor(20480 / 4096) = 5", "노란 행의 절대 block 열 = 5", "결과 · inode 32 를 담은 block 은 5"],
    ["이번 변화 · block 내부 위치를 구한다", "읽는 법 · mod 는 나머지 · 내부 byte 위치", "20480 mod 4096 = 0 B", "iblock = 8192 / 4096 = 2", "table 시작 block 3 + iblock 2 = block 5", "결과 · block 5 의 첫 byte 에 inode 32"],
    ["이번 변화 · 같은 A 를 sector 번호로 바꾼다", "읽는 법 · sector 는 512 B 단위의 칸", "floor(20480 / 512) = 40", "확대도는 sector 40 에 있는 inode 두 칸", "결과 · inode 32 의 첫 byte 는 sector 40"],
    ["이번 변화 · sector 내부 위치를 확인한다", "읽는 법 · sector 한 칸 안의 byte 를 센다", "20480 mod 512 = 0 B", "inode 32 는 sector 40 의 첫 절반에 있다", "결과 · block 전체 읽기도 sector 40 에서 시작"]
  ];
  var caps = [
    "inode 32 앞의 고정 크기 칸 32개를 byte 거리로 바꿨다. 노란 행의 inode 범위 32~47 을 확인하고, 8192 B 가 파티션 기준 주소가 아니라 table 안의 거리임을 구별한다.",
    "table 안의 거리 8192 B 에 시작 주소 12288 B 를 더했다. 그림의 T 와 A 를 비교하며 노란 행이 파티션 처음부터 20480 B 떨어져 있고 KB 로는 20 KB 위치임을 읽는다.",
    "byte 주소 20480 B 를 block 크기로 나누어 절대 block 5 를 골랐다. 노란 행의 절대 block 열을 보고, 같은 행의 inode 번호 32 와 서로 다른 단위의 번호임을 확인한다.",
    "주소를 block 크기로 나눈 나머지 0 B 를 구했다. 노란 행에서 inode 32 가 첫 칸이라는 점과 table 내부 번호 iblock 2 에 시작 block 3 을 더하면 절대 block 5 가 되는지 확인한다.",
    "같은 주소를 이번에는 sector 크기 512 B 로 나누어 sector 40 을 골랐다. 확대도 전체가 sector 한 칸이며, 그 안에 256 B inode 두 개가 들어 있다는 점을 함께 확인한다.",
    "sector 내부 위치도 나머지로 구해 0 B 를 얻었다. 확대도의 첫 절반이 inode 32 이며 이 예에서는 inode 첫 byte 와 block 시작의 sector 가 모두 40 이라는 점을 확인한다."
  ];
  var names = ["table offset", "byte 주소", "block 번호", "block 내부", "sector 번호", "sector 내부"];
  var scenes = notes.map(function (a, i) { return { id: String(i + 1), label: "①②③④⑤⑥"[i], short: names[i], caption: caps[i], svg: L.svg(W, H, title("inode 32 의 위치를 계산한다") + table(i + 1) + note(a), names[i]) }; });
  var meta = title("찾은 inode 32 의 metadata 를 읽는다");
  [["type · file 종류", "regular file · directory"], ["size · 논리적 file 크기", "단위는 B · index 공간은 제외"], ["data pointer · 내용 block 의 위치", "pointer 를 따라가야 내용에 닿는다"], ["권한 · 소유자와 접근 허용 정보", "이름은 inode 가 아니라 directory 에 있다"]].forEach(function (a, i) { meta += box(24, 65 + i * 101, 412, a, i === 2 ? "fg-hlfill" : "fg-disk"); });
  meta += note(["이번 변화 · 위치 계산을 마치고 필드를 읽는다", "읽는 법 · metadata 는 file 을 설명하는 정보", "atime = 마지막 접근 시각", "mtime = 내용 수정 시각", "ctime = inode 상태 변경 시각"]);
  scenes.push({ id: "7", label: "⑦", short: "metadata", caption: "계산한 자리에서 inode 32 의 metadata 를 읽는다. 노란 data pointer 칸은 내용 자체가 아니라 그 내용이 있는 block 의 위치이며, 나머지 칸의 종류 · 크기 · 권한 · 시간도 함께 확인한다.", svg: L.svg(W, H, meta, "inode 의 metadata") });
  var ext = title("EXT2 표는 필드의 단위부터 읽는다");
  ext += box(24, 65, 412, ["block 필드 · 총 60 B", "pointer 15개 × 4 B"], "fg-hlfill");
  ext += box(24, 170, 412, ["blocks 필드 · 할당량", "512 B 단위로 센 값"], "fg-disk");
  ext += box(24, 275, 412, ["size 필드 · 논리적 file 크기", "내용이 몇 B 인지 나타낸 값"], "fg-disk");
  ext += box(24, 380, 412, ["표의 필드 크기 합 = 128 B", "주소 계산의 inode 한 칸 = 256 B"], "fg-reg");
  ext += note(["이번 변화 · block 과 blocks 의 단위를 나눈다", "읽는 법 · 이름이 비슷해도 맡은 값이 다르다", "60 B ÷ 15 pointers = 4 B/pointer", "128 B 는 이 표에 적힌 필드 크기의 합", "결과 · 주소 계산에는 주어진 256 B 를 사용"]);
  scenes.push({ id: "8", label: "⑧", short: "EXT2 필드", caption: "EXT2 표에서 pointer 배열과 할당량 필드를 따로 읽는다. 노란 block 필드는 60 B 배열이고 blocks 는 512 B 단위의 할당량이므로, 필드 이름만 보고 같은 값으로 계산하지 않는다.", svg: L.svg(W, H, ext, "EXT2 필드의 단위") });
  F["inum-main"] = { title: "inode 번호에서 disk 위치로", legend: legend, steps: true, scenes: scenes };
  var core = title("번호로 inode 를 찾고 정보를 읽는다");
  core += box(24, 65, 412, ["① 입력 · inode number 32", "0 부터 센 배열의 자리 · file descriptor 와 구별"], "fg-reg");
  core += L.poly([[230, 144], [230, 173]], "fg-line", "ink");
  core += box(24, 180, 412, ["② inode table · 한 칸 = 256 B", "시작 12288 B + 거리 8192 B", "inode 32 주소 = 20480 B"], "fg-disk");
  core += L.rect(20, 176, 420, 108, "fg-hl", 4);
  core += L.poly([[230, 288], [230, 316]], "fg-line", "ink");
  core += box(24, 323, 412, ["③ 찾은 inode 의 metadata", "종류 · 크기 · 권한 · 시간", "data pointer → file 내용의 block"], "fg-disk");
  core += note(["읽는 법 · ① 번호 → ② inode 자리 → ③ 정보", "metadata = file 을 설명하는 정보", "pointer = 다음 block 의 위치를 담은 값", "화살표는 계산과 정보 확인의 순서", "결과 · inode 를 찾은 뒤 pointer 로 내용에 접근"]);
  F["inum-core"] = { title: "번호 · inode · 내용", legend: legend, scenes: [{ id: "0", caption: "inode 번호를 주소로 바꾸고 그 자리에 있는 metadata 를 읽는 순서를 붙였다. ① 의 번호에서 시작해 ② 의 고정 크기 칸을 찾은 뒤 ③ 의 data pointer 가 내용으로 이어진다고 읽는다.", svg: L.svg(W, H, core, "inode 배열의 index") }] };
  var n = 45, I = 256, B = 4096, S = 512, T = 12288, R = n * I, A = T + R;
  var qCaptions = ["현재 inode 번호와 inode 한 칸 크기를 주고 table 안의 byte 거리를 묻는다. 조건의 R 은 table 내부 offset 이라는 뜻이며, table 시작 주소를 더하는 단계와 구별해 먼저 곱셈을 수행한다.", "현재 table 시작 주소와 앞 단계의 내부 거리를 주고 파티션 기준 byte 주소를 묻는다. 조건의 A 는 파티션 처음부터 잰 위치이므로 기준점이 바뀌는 점을 보고, 두 byte 값을 더해 예측한다.", "현재 block 크기와 앞 단계의 byte 주소로 절대 block 번호를 묻는다. 조건의 floor 는 소수점 아래를 버린 몫이라는 뜻이며, block 내부 byte 위치를 나타내는 나머지와 구별해 답한다.", "현재 sector 크기와 앞 단계의 byte 주소로 첫 byte 가 속한 sector 를 묻는다. inode 를 담은 block 전체의 시작 sector 를 묻는 단계와 구별하고, 파티션 기준 주소를 sector 크기로 나눈다."];
  var aCaptions = ["inode 번호에 inode 크기를 곱해 table 안의 byte 거리를 얻었다. 노란 상자의 결과는 table 시작부터 떨어진 양이며, 파티션 기준 주소를 만들려면 다음 단계에서 시작 주소를 더해야 한다.", "table 시작 주소에 앞 단계의 내부 거리를 더해 byte 주소를 얻었다. 노란 상자의 A 는 파티션 기준이고 R 은 table 기준이므로, 숫자와 함께 각각의 기준점을 붙여 읽는다.", "byte 주소를 block 크기로 나누어 몫과 내부 위치를 구했다. 노란 상자에서 block 번호와 byte 나머지를 따로 읽고, block 전체를 읽은 뒤 그 내부 위치에서 inode 를 꺼낸다고 이해한다.", "byte 주소를 sector 크기로 나누어 첫 byte 의 sector 와 내부 위치를 구했다. 노란 상자에서 inode 첫 byte 를 포함하는 sector 와 block 전체 읽기의 시작 sector 가 다르다는 점을 확인한다."];
  var tasks = [
    { text: "inode 45 의 table 내 byte offset 은?", given: ["inode 번호 n = 45", "inode 크기 I = 256 B", "R = n × I"], result: ["R = 45 × 256", "R = 11520 B"], answer: R },
    { text: "파티션 기준 inode byte 주소는?", given: ["table 시작 T = 12288 B", "앞 단계의 R 을 사용한다", "A = T + R"], result: ["A = 12288 + 11520", "A = 23808 B"], answer: A },
    { text: "inode 를 담은 절대 block 번호는?", given: ["block 크기 B = 4096 B", "앞 단계의 A 를 사용한다", "b = floor(A / B)"], result: ["b = floor(23808 / 4096) = 5", "block 내 offset = 3328 B"], answer: Math.floor(A / B) },
    { text: "inode 첫 byte 가 속한 sector 번호는?", given: ["sector 크기 S = 512 B", "앞 단계의 A 를 사용한다", "s = floor(A / S)"], result: ["s = floor(23808 / 512) = 46", "sector 내 offset = 256 B", "block 읽기의 시작 sector 는 40"], answer: Math.floor(A / S) }
  ];
  var xs = [];
  tasks.forEach(function (t, i) {
    [false, true].forEach(function (after) {
      var o = title("inode 45 · 단위와 기준점을 확인");
      o += L.rect(24, 76, 412, 138, "fg-reg", 4) + lines(110, t.given);
      o += lines(270, ["물음", t.text]);
      o += lines(580, ["읽는 법 · 조건을 먼저 읽고 현재 물음만 계산", "R = table 내 거리 · A = 파티션 기준 주소",
        i < 2 ? "T = table 시작 주소 · I = inode 크기" : "floor = 정수 몫 · mod = 나머지",
        i < 2 ? "n = inode 번호 · 시작은 0" : i === 2 ? "b = 절대 block 번호 · B = block 크기" : "s = sector 번호 · S = sector 크기"]);
      if (after) o += L.rect(24, 365, 412, 122, "fg-hlfill", 4) + lines(400, t.result);
      xs.push({ id: (after ? "a" : "q") + (i + 1), caption: after ? aCaptions[i] : qCaptions[i], svg: L.svg(W, H, o, "inode 위치 예측") });
    });
  });
  F["inum-x"] = { title: "inode 45 의 주소 예측", legend: [["reg", "조건"], ["hl", "판정 뒤 결과"]], scenes: xs };
  P["inum-x"] = { fig: "inum-x", placeholder: "정수", formatHint: "주소나 번호를 단위 없는 정수로 입력한다.", meta: { n: n, inodeBytes: I, blockBytes: B, sectorBytes: S, tableStart: T },
    steps: tasks.map(function (t, i) { return { id: String(i + 1), text: t.text, answer: t.answer, ok: t.result.join(". ") + ".", no: "곱셈 뒤 시작 주소를 더하고, 번호는 나눈 몫을 취한다. " + t.result.join(". ") + "." }; }),
    summary: "inode byte 주소와 inode block 의 시작 주소를 구별한다. block 과 sector 는 서로 다른 크기로 주소를 나눈 몫이다." };
})(typeof window !== "undefined" ? window : globalThis);
