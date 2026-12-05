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
  var legend = [["os", "전체 배치 · 자원 사용 여부"], ["disk", "inode 를 모은 공간"], ["pa", "내용을 놓을 공간"], ["free", "아직 역할을 붙이지 않은 칸"], ["hl", "이번에 살피는 칸"], ["reg", "설명 · 확대도"]];
  function grid(stage) {
    var o = title("64개 block 에 역할을 붙인다");
    o += L.text(24, 59, "한 칸 = 4 KB · 숫자 = 파티션 기준 block 번호", "fg-t");
    for (var b = 0; b < 64; b++) {
      var role = b >= 8 && stage >= 3 ? "D" : b >= 3 && b <= 7 && stage >= 4 ? "I" : b === 1 && stage >= 6 ? "i" : b === 2 && stage >= 6 ? "d" : b === 0 && stage >= 7 ? "S" : "·";
      var cls = role === "D" ? "fg-pa" : role === "I" ? "fg-disk" : role === "·" ? "fg-free" : "fg-os";
      var x = 24 + b % 8 * 52, y = 78 + Math.floor(b / 8) * 36;
      var on = stage === 1 || stage === 2 && b === 0 || stage === 3 && b >= 8 || (stage === 4 || stage === 5) && b >= 3 && b <= 7 || stage === 6 && (b === 1 || b === 2) || stage === 7 && b === 0;
      o += L.rect(x, y, 48, 33, cls, 2);
      if (on) o += L.rect(x, y, 48, 33, "fg-hl", 2);
      o += L.text(x + 24, y + 14, b, "fg-t fg-t-sm", "middle");
      o += L.text(x + 24, y + 29, role, "fg-t fg-t-b", "middle");
    }
    o += L.lines(24, 387, ["S = superblock · i = inode bitmap", "d = data bitmap · I = inode table", "D = data region · · = 역할 미정"], "fg-t fg-t-sm", "start", 20);
    if (stage === 2 || stage === 5) {
      var count = stage === 2 ? 8 : 16, cell = 400 / count;
      o += L.text(24, 453, stage === 2 ? "block 0 확대 · 한 칸 = 512 B sector" : "table block 확대 · 한 칸 = 256 B inode", "fg-t");
      for (var k = 0; k < count; k++) {
        o += L.rect(24 + k * cell, 463, cell - 2, 24, "fg-hlfill", 2);
        o += L.text(24 + k * cell + (cell - 2) / 2, 480, k, "fg-t fg-t-sm", "middle");
      }
    } else o += L.text(24, 465, "색은 역할 · 사용 여부는 bitmap 에서 확인", "fg-t");
    var notes = [
      ["이번 변화 · 전체를 64칸으로 나눈다", "읽는 법 · 0 부터 63 까지 한 칸씩 센다", "한 줄의 8칸은 화면에서 세기 위한 묶음이다", "64 blocks × 4 KB = 256 KB", "결과 · metadata 공간도 전체 크기에 포함"],
      ["이번 변화 · block 0 한 칸을 확대한다", "읽는 법 · 확대도의 숫자는 sector 번호다", "작은 8칸이 원래 4 KB block 한 칸이다", "4096 B ÷ 512 B = 8 sectors", "결과 · block 과 sector 의 칸 크기를 구별"],
      ["이번 변화 · block 8~63 을 D 로 정한다", "읽는 법 · 초록색 노란 테두리 칸을 센다", "64 − 8 = 56 data blocks", "56 × 4 KB = 224 KB", "결과 · directory · index 도 이 영역에 저장"],
      ["이번 변화 · block 3~7 을 I 로 정한다", "읽는 법 · 노란 I 칸 다섯 개가 inode table", "inode = file 크기 · 소유자 · 위치를 담는 칸", "pointer = 다음 block 의 위치를 적은 값", "결과 · 내용과 file 정보를 따로 저장"],
      ["이번 변화 · table 한 block 의 칸 수를 센다", "읽는 법 · 확대도 한 칸은 inode 하나다", "4096 B ÷ 256 B = 16 inodes/block", "5 blocks × 16 = 80 inodes", "결과 · directory 도 80개 inode 안에 포함"],
      ["이번 변화 · i 와 d 에 사용 여부를 기록한다", "읽는 법 · 0 = free · 1 = in-use", "i 의 bit 하나 = inode 하나 · 유효 80 bits", "d 의 bit 하나 = data block 하나 · 56 bits", "결과 · 두 자원의 빈자리는 따로 확인"],
      ["이번 변화 · block 0 에 S 를 기록한다", "읽는 법 · S 에서 개수와 영역 시작을 확인", "mount = file system 을 사용할 준비", "1 + 1 + 1 + 5 + 56 = 64 blocks", "결과 · 모든 block 에 역할을 붙였다"]
    ];
    return o + note(notes[stage - 1]);
  }
  var names = ["block", "sector", "data region", "inode table", "inode 수", "bitmap", "superblock"];
  var captions = [
    "disk 를 4 KB 크기의 block 64개로 나눴다. 작은 칸의 숫자를 0 부터 63 까지 읽고, 전체 256 KB 안에 file 정보와 사용 여부를 둘 공간도 포함된다는 점을 확인한다.",
    "노란 block 0 한 칸을 sector 여덟 칸으로 펼쳤다. 확대도의 한 칸은 512 B 이므로 여덟 칸을 합하면 원래 block 하나의 4096 B 가 되는지 확인한다.",
    "block 8~63 에 data region 이라는 역할을 붙였다. D 가 적힌 초록색 칸은 모두 56개이며, 노란 테두리는 이번에 정한 영역이지 이미 할당한 file block 을 뜻하지 않는다.",
    "block 3~7 을 inode table 로 정해 file 정보를 모을 자리를 만들었다. I 가 붙은 노란 칸 다섯 개를 세고, 초록색 data 영역과 저장하는 정보가 어떻게 다른지 확인한다.",
    "inode table 의 한 block 을 작은 inode 16칸으로 펼쳤다. 확대도 한 칸의 256 B 와 바깥 block 의 4096 B 를 구별하고, table 다섯 block 의 inode 수가 80개인지 확인한다.",
    "block 1 과 2 에 서로 다른 bitmap 을 두었다. i 의 bit 하나는 inode 하나를, d 의 bit 하나는 data block 하나를 맡으므로 노란 두 칸의 관리 대상과 유효 bit 수를 따로 읽는다.",
    "block 0 에 전체 배치 정보를 담는 superblock 을 기록했다. 노란 S 칸에서 다른 영역의 위치를 알아낸다고 읽고, 각 영역의 block 수를 더해 전체 64개와 맞는지 확인한다."
  ];
  F["vsfs-main"] = { title: "vsfs 의 전체 배치", legend: legend, steps: true, scenes: names.map(function (n, i) {
    return { id: String(i + 1), label: "①②③④⑤⑥⑦"[i], short: n, caption: captions[i], svg: L.svg(W, H, grid(i + 1), n) };
  }) };
  var roles = [["① block 0 · superblock", "개수 · 각 영역의 시작 위치", "fg-os"], ["② block 1 · inode bitmap", "bit 하나 = inode 하나의 사용 여부", "fg-os"], ["③ block 2 · data bitmap", "bit 하나 = data block 하나의 사용 여부", "fg-os"], ["④ block 3~7 · inode table", "file 별 metadata 를 모은 고정 크기 배열", "fg-disk"], ["⑤ block 8~63 · data region", "file 내용 · directory 내용 · index block", "fg-pa"]];
  var core = title("다섯 영역을 번호 순서로 읽는다");
  roles.forEach(function (r, i) { core += box(24, 65 + i * 83, 412, [r[0], r[1]], r[2]); });
  core += note(["읽는 법 · ① 부터 ⑤ 까지 역할을 확인", "block 번호 = 파티션 처음부터 센 번호", "metadata = file 을 설명하는 정보", "bitmap · 0 = free · 1 = in-use", "색은 역할이며 할당 상태는 bitmap 에 있다"]);
  F["vsfs-core"] = { title: "다섯 영역의 역할", legend: legend, scenes: [{ id: "0", caption: "전체 배치를 다섯 영역으로 나누어 각 영역의 역할과 관리 단위를 붙였다. ① 부터 ⑤ 까지 읽으면서 inode 하나를 표시하는 bit 와 data block 하나를 표시하는 bit 를 구별한다.", svg: L.svg(W, H, core, "vsfs 의 다섯 영역") }] };
  var qCaptions = ["현재 block 크기와 inode 크기를 주고 한 block 의 inode 수를 묻는다. 조건 상자의 두 크기를 같은 byte 단위로 읽은 뒤 나눗셈으로 칸 수를 구하며, 계산 결과는 입력을 판정한 뒤 확인한다.", "현재 inode table 의 시작과 끝 block 번호를 주고 전체 inode 수를 묻는다. 양 끝을 포함한 block 수부터 세고 앞 단계의 block 당 inode 수를 사용하며, 계산 결과는 판정 뒤 확인한다.", "현재 전체 block 범위와 data region 범위를 주고 data block 수를 묻는다. 마지막 번호 자체를 개수로 쓰지 말고 시작 번호와 끝 번호를 함께 읽으며, 계산 결과는 판정 뒤 확인한다.", "두 bitmap 이 어떤 객체를 표시하는지 주고 필요한 유효 bit 수의 합을 묻는다. inode 수와 data block 수는 앞 단계에서 얻은 값을 사용하고, bitmap 에 확보한 여분 공간은 세지 않는다."];
  var aCaptions = ["한 block 의 크기를 inode 한 칸 크기로 나눈 결과를 표시했다. 노란 상자에서 단위가 inode 개수로 바뀐 점을 보고, 이 값은 table 전체 inode 수가 아니라 block 한 개에 들어가는 수임을 확인한다.", "양 끝을 포함해 센 table block 수에 앞 단계의 inode 수를 곱했다. 노란 상자의 두 계산을 순서대로 읽고, 전체 inode 수에는 directory 와 이미 사용 중인 inode 도 포함된다는 점을 확인한다.", "data region 범위에서 양 끝을 포함한 block 수를 구했다. 노란 상자의 계산을 읽으며 전체 disk 크기와 내용을 둘 영역의 크기를 구별하고, 영역을 정한 것이 모든 block 을 할당한 뜻은 아님을 확인한다.", "inode 수와 data block 수를 더해 두 bitmap 의 유효 bit 수를 구했다. 노란 상자에서 관리할 객체 수를 더한 결과를 보고, bitmap 에 확보한 block 전체의 bit 수와 다른 값임을 확인한다."];
  var tasks = [
    { text: "한 block 에 들어가는 inode 수는?", given: ["block 크기: 4096 B", "inode 크기: 256 B"], result: ["4096 / 256 = 16", "한 block 에 inode 16개"], answer: 4096 / 256 },
    { text: "inode table 전체의 inode 수는?", given: ["inode table: block 3~7 (양 끝 포함)", "block 당 inode 수는 앞 단계에서 계산"], result: ["7 − 3 + 1 = 5 blocks", "5 × 16 = 80 inodes"], answer: 5 * 16 },
    { text: "data region 의 block 수는?", given: ["전체 block 번호: 0~63", "data region: block 8~63"], result: ["63 − 8 + 1 = 56", "data block 56개"], answer: 64 - 8 },
    { text: "두 bitmap 에 필요한 유효 bit 수의 합은?", given: ["inode 하나당 1 bit", "data block 하나당 1 bit", "두 객체 수는 앞 단계에서 계산"], result: ["80 + 56 = 136 bits", "bitmap 의 여분 bit 는 제외"], answer: 80 + 56 }
  ];
  var xs = [];
  tasks.forEach(function (t, i) {
    [false, true].forEach(function (after) {
      var o = title("배치에서 개수를 계산한다");
      o += L.rect(24, 74, 412, 140, "fg-reg", 4) + lines(108, t.given);
      o += lines(260, ["물음", t.text]);
      o += lines(580, ["읽는 법 · 조건을 먼저 읽고 현재 물음만 계산", "앞 단계의 결과가 필요하면 그 값을 사용"]);
      if (after) o += L.rect(24, 350, 412, 100, "fg-hlfill", 4) + lines(386, t.result);
      xs.push({ id: (after ? "a" : "q") + (i + 1), caption: after ? aCaptions[i] : qCaptions[i], svg: L.svg(W, H, o, "배치 계산") });
    });
  });
  F["vsfs-x"] = { title: "배치 개수 예측", legend: [["reg", "조건"], ["hl", "판정 뒤 결과"]], scenes: xs };
  P["vsfs-x"] = { fig: "vsfs-x", placeholder: "정수", formatHint: "단위 없이 정수를 입력한다.",
    meta: { blocks: 64, blockBytes: 4096, inodeBytes: 256, tableFirst: 3, tableLast: 7, dataFirst: 8 },
    steps: tasks.map(function (t, i) { return { id: String(i + 1), text: t.text, answer: t.answer, ok: t.result.join(". ") + ".", no: "관리하는 객체와 범위의 양 끝을 다시 확인한다. " + t.result.join(". ") + "." }; }),
    summary: "inode table 의 용량과 data region 의 용량은 따로 센다. bitmap 의 bit 하나는 그 배열이 관리하는 객체 하나다." };
})(typeof window !== "undefined" ? window : globalThis);
// 그림 아래의 빈 공간을 잘라 패널 · 본문에서 덜 줄어들게 한다(2026-12-05, Chrome 으로 잰 내용의 아래 끝 + 여백)
(function (g) {
  var T = {"vsfs-x": 630};
  Object.keys(T).forEach(function (k) { g.FIGS[k].scenes.forEach(function (s) { s.svg = s.svg.replace(/viewBox="0 0 (\d+) \d+"/, 'viewBox="0 0 $1 ' + T[k] + '"'); }); });
})(typeof window !== "undefined" ? window : globalThis);
