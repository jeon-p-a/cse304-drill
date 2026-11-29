/* 20-2, p.9~11. Byte address, containing block/sector, and block-start sector are distinct. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 560, legend = [["disk", "inode table"], ["hl", "찾는 inode · 결과"], ["reg", "계산 조건"]];
  function title(s) { return L.text(20, 30, s, "fg-t fg-t-b"); }
  function lines(y, a) { return L.lines(28, y, a, "fg-t", "start", 27); }
  function table() {
    var o = L.text(28, 67, "절대 block", "fg-t fg-t-b") + L.text(176, 67, "inode 번호 범위", "fg-t fg-t-b") + L.text(420, 67, "시작 KB", "fg-t fg-t-b", "end");
    for (var k = 0; k < 5; k++) {
      var y = 82 + k * 43;
      o += L.rect(24, y, 412, 37, k === 2 ? "fg-hlfill" : "fg-disk", 3);
      o += L.text(64, y + 24, k + 3, "fg-t", "middle");
      o += L.text(234, y + 24, (k * 16) + "~" + (k * 16 + 15), "fg-t", "middle");
      o += L.text(414, y + 24, (k + 3) * 4, "fg-t", "end");
    }
    return o;
  }
  var formulas = [
    ["n = 32 · inode = 256 B", "R = 32 × 256", "R = 8,192 B (table 내 offset)"],
    ["table 시작 T = 12,288 B", "A = 12,288 + 8,192", "A = 20,480 B = 20 KB"],
    ["b = floor(20,480 / 4,096) = 5", "u = 20,480 mod 4,096 = 0 B", "table 내부 index: 2 · 절대 block: 5"],
    ["s = floor(20,480 / 512) = 40", "v = 20,480 mod 512 = 0 B", "inode block 시작 sector 도 40"]
  ];
  var scenes = formulas.map(function (f, i) {
    var o = title("inode 32의 위치를 계산한다") + table();
    o += L.rect(24, 340, 412, 120, "fg-reg", 4) + lines(375, f);
    o += lines(505, ["기준: 파티션 시작 = byte 0", "번호는 0부터 · KB = 1,024 B"]);
    return { id: String(i + 1), label: ["①", "②", "③", "④"][i], short: ["table offset", "byte 주소", "block", "sector"][i], caption: ["inode 크기를 곱하면 table 안의 byte offset 이 나온다.", "table 시작을 더하면 파티션 기준 byte 주소가 나온다.", "block 크기로 나누어 절대 block 번호와 내부 offset 을 얻는다.", "sector 크기로 나누어 첫 byte 가 속한 sector 와 내부 offset 을 얻는다."][i], svg: L.svg(W, H, o, "inode 주소 계산") };
  });
  var fields = [["File type", "regular file · directory"], ["File size", "file 의 논리적 byte 수"], ["Block index", "data block 들의 위치"], ["Protection", "소유자 · 그룹 · 접근 권한"], ["Time", "atime · mtime · ctime"]];
  var meta = title("찾은 inode 는 metadata 를 담는다");
  fields.forEach(function (r, i) {
    var y = 70 + i * 84;
    meta += L.rect(24, y, 412, 68, "fg-disk", 4) + L.text(38, y + 25, r[0], "fg-t fg-t-b") + L.text(38, y + 51, r[1], "fg-t");
  });
  meta += lines(525, ["이름 → inode 번호: directory 의 역할"]);
  scenes.push({ id: "5", label: "⑤", short: "metadata", caption: "inode 를 찾은 뒤 file 의 정보와 data block 위치를 읽는다.", svg: L.svg(W, H, meta, "inode 의 metadata") });
  F["inum-main"] = { title: "inode 번호에서 disk 위치로", legend: legend, steps: true, scenes: scenes };
  var core = title("inode 번호는 배열의 index 다");
  [["inode number 32", "file descriptor 와 다른 번호"], ["inode table 의 inode 32", "시작 주소 + 번호 × inode 크기"], ["inode 의 metadata", "file type · size · 권한 · 시간", "data block pointer → file 내용"]].forEach(function (a, i) {
    var y = 70 + i * 150;
    core += L.rect(24, y, 412, 104, i === 1 ? "fg-disk" : "fg-reg", 4) + L.lines(40, y + 29, a, "fg-t", "start", 27);
    if (i < 2) core += L.poly([[230, y + 107], [230, y + 144]], "fg-line fg-line-disk", "disk");
  });
  F["inum-core"] = { title: "번호 · inode · 내용", legend: legend, scenes: [{ id: "0", caption: "고정 크기의 inode 배열은 번호만으로 위치를 계산할 수 있다.", svg: L.svg(W, H, core, "inode 배열의 index") }] };
  var n = 45, I = 256, B = 4096, S = 512, T = 12288, R = n * I, A = T + R;
  var tasks = [
    { text: "inode 45의 table 내 byte offset 은?", given: ["inode 번호 n = 45", "inode 크기 I = 256 B", "R = n × I"], result: ["R = 45 × 256", "R = 11,520 B"], answer: R },
    { text: "파티션 기준 inode byte 주소는?", given: ["table 시작 T = 12,288 B", "앞 단계의 R 을 사용한다", "A = T + R"], result: ["A = 12,288 + 11,520", "A = 23,808 B"], answer: A },
    { text: "inode 를 담은 절대 block 번호는?", given: ["block 크기 B = 4,096 B", "앞 단계의 A 를 사용한다", "b = floor(A / B)"], result: ["b = floor(23,808 / 4,096) = 5", "block 내 offset = 3,328 B"], answer: Math.floor(A / B) },
    { text: "inode 첫 byte 가 속한 sector 번호는?", given: ["sector 크기 S = 512 B", "앞 단계의 A 를 사용한다", "s = floor(A / S)"], result: ["s = floor(23,808 / 512) = 46", "sector 내 offset = 256 B", "block 읽기의 시작 sector 는 40"], answer: Math.floor(A / S) }
  ];
  var xs = [];
  tasks.forEach(function (t, i) {
    [false, true].forEach(function (after) {
      var o = title("inode 45 · 단위와 기준점을 확인");
      o += L.rect(24, 76, 412, 138, "fg-reg", 4) + lines(110, t.given);
      o += lines(270, ["물음", t.text]);
      if (after) o += L.rect(24, 365, 412, 122, "fg-hlfill", 4) + lines(400, t.result);
      xs.push({ id: (after ? "a" : "q") + (i + 1), caption: after ? t.result.join(". ") + "." : "해당 단계의 기준과 단위로 값을 계산한다.", svg: L.svg(W, H, o, "inode 위치 예측") });
    });
  });
  F["inum-x"] = { title: "inode 45의 주소 예측", legend: [["reg", "조건"], ["hl", "판정 뒤 결과"]], scenes: xs };
  P["inum-x"] = { fig: "inum-x", placeholder: "정수", formatHint: "주소나 번호를 단위 없는 정수로 입력한다.", meta: { n: n, inodeBytes: I, blockBytes: B, sectorBytes: S, tableStart: T },
    steps: tasks.map(function (t, i) { return { id: String(i + 1), text: t.text, answer: t.answer, ok: t.result.join(". ") + ".", no: "곱셈 뒤 시작 주소를 더하고, 번호는 나눈 몫을 취한다. " + t.result.join(". ") + "." }; }),
    summary: "inode byte 주소와 inode block 의 시작 주소를 구별한다. block 과 sector 는 서로 다른 크기로 주소를 나눈 몫이다." };
})(typeof window !== "undefined" ? window : globalThis);
