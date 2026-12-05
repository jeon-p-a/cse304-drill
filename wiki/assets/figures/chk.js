/* 21-5 · 슬라이드 p.15~17. 기존 수치와 예측 문제를 유지한다. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 640;
  var legend = [["va", "나누기 전 file"], ["disk", "file 의 data chunk"], ["os", "inode · 주소 배열"], ["exc", "작은 file 이 다른 group 으로 감"], ["free", "관련 file 을 넣을 여유"], ["reg", "주어진 조건 · 이동 시간"], ["hl", "이번에 바뀐 값 · 볼 범위"]];
  function title(s) { return L.text(24, 30, s, "fg-t fg-t-b"); }
  function lines(y, a) { return L.lines(24, y, a, "fg-t", "start", 25); }
  function block(x, y, w, a, cls) {
    return L.rect(x, y, w, 28 + 25 * a.length, cls, 4) + L.lines(x + 12, y + 26, a, "fg-t", "start", 25);
  }
  function guide(change, reading, result) {
    return L.rect(24, 414, 412, 204, "fg-reg", 5) +
      L.text(36, 440, "이번 변화", "fg-t fg-t-b") + L.text(36, 464, change) +
      L.text(36, 493, "읽는 법", "fg-t fg-t-b") +
      L.lines(36, 517, reading, "fg-t", "start", 24) +
      L.rect(30, 577, 400, 32, "fg-hlfill", 3) + L.text(36, 599, result, "fg-t fg-t-b");
  }
  // 예측 전용: q 에는 식과 조건만 둔다.
  function model(target, after) {
    var o = title("목표 대역폭 " + target + "%");
    o += block(24, 64, 412, ["B = 40 MB/s (전송만 할 때)", "S = 10 ms (위치 잡는 시간)", "1 MB = 1024 KB", "chunk 마다 positioning 한 번"], "fg-reg");
    o += block(24, 222, 412, ["목표 비율 = t / (S + t)", "t: chunk 전송 시간", "C = B × t (chunk 의 data 크기)"], "fg-disk");
    return o + lines(394, ["필요한 전송 시간 또는 chunk 크기 = ?"]);
  }
  function full() {
    var o = title("① 큰 file 이 G2 를 모두 쓴 상태");
    o += L.rect(24, 66, 412, 132, "fg-reg", 4) + L.text(36, 92, "G2: group 번호 2");
    for (var i = 0; i < 10; i++) o += L.rect(30 + i * 40, 111, 38, 38, "fg-disk", 2) + L.text(49 + i * 40, 136, String(i), "fg-t", "middle");
    o += L.rect(28, 109, 402, 42, "fg-hl", 3) + L.text(36, 179, "한 칸 = data block 하나 · 숫자 = block 번호");
    o += L.poly([[230, 200], [230, 240]], "fg-line", "exc");
    o += block(24, 250, 412, ["같은 directory 의 작은 file", "G2 에 빈자리 없음 → 다른 group 에 배치"], "fg-exc");
    return o + guide("큰 file 의 block 0~9 가 G2 를 채웠다.", ["갈색 열 칸을 0 부터 순서대로 읽는다.", "빨간 상자는 생성 실패를 뜻하지 않는다.", "작은 file 이 부모와 멀어지는 상황이다."], "결과: G2 의 빈 data block 없음");
  }
  function spread() {
    var o = title("② 같은 file 을 chunk 로 나눈다");
    ["G2", "G4", "G6", "G8", "G0"].forEach(function (s, i) {
      var y = 63 + i * 64;
      o += L.rect(24, y, 412, 52, "fg-reg", 3) + L.text(36, y + 32, s);
      o += L.rect(96, y + 8, 120, 36, "fg-disk", 3) + L.text(156, y + 32, (2*i)+" · "+(2*i+1), "fg-t", "middle");
      o += L.rect(96, y + 8, 120, 36, "fg-hl", 3);
      o += L.rect(240, y + 8, 180, 36, "fg-free", 3) + L.text(330, y + 32, "작은 file 여유", "fg-t", "middle");
    });
    return o + guide("2-block chunk 를 다섯 group 에 나눴다.", ["chunk = 나누어 배치하는 file data 덩어리", "G 는 group 번호, 점선은 남겨 둔 공간이다.", "행 순서가 file 을 읽는 순서다."], "결과: G2 → G4 → G6 → G8 → G0");
  }
  function timeScene(target) {
    var half = target === 50, sw = 40, t = half ? 10 : 90, tw = t * 4;
    var o = title((half ? "③" : "⑤") + " 목표 " + target + "% 의 전송 시간");
    o += lines(68, ["조건: peak 40 MB/s · 이동 10 ms", "막대 전체 = 이동 시간 + 전송 시간"]);
    o += L.rect(30, 118, sw, 48, "fg-reg", 2) + L.rect(30 + sw, 118, tw, 48, "fg-hlfill", 2);
    o += L.text(30 + sw/2, 149, "10", "fg-t", "middle") + L.text(30+sw+tw/2, 149, String(t), "fg-t", "middle");
    o += lines(197, ["숫자의 단위 = ms / 두 장면의 시간 눈금은 같다.", "회색 = 이동 S · 노랑 = 전송 t"]);
    o += block(24, 254, 412, half ? ["전체 시간 = 10 + 10 = 20 ms", "전송 비율 = 10 / 20 = 50%", "전송 시간 t = 10 ms"] : ["전송 : 이동 = 90 : 10 = 9 : 1", "전송 시간 t = 10 × 9 = 90 ms", "전송 비율 = 90 / 100 = 90%"], "fg-reg");
    return o + guide("전송에 쓸 시간을 " + t + " ms 로 정했다.", ["S 는 위치를 잡는 positioning 시간이다.", "t 는 chunk 하나의 data 전송 시간이다.", "비율 t / (S + t) 에 전체 시간이 들어간다."], "결과: 이동 10 ms + 전송 " + t + " ms");
  }
  function sizeScene(target) {
    var half = target === 50;
    var o = title((half ? "④" : "⑥") + " 전송 시간을 chunk 크기로 바꾼다");
    o += block(24, 64, 412, ["B = peak bandwidth (전송 대역폭)", "B = 40 MB/s = 40960 KB/s", "1 MB = 1024 KB · 1 s = 1000 ms"], "fg-reg");
    o += block(24, 210, 412, half ? ["t = 10 ms = 0.010 s", "C = B × t", "C = 40960 × 0.010 = 409.6 KB"] : ["t = 90 ms (10 ms 의 9배)", "C = 409.6 KB × 9 = 3686.4 KB", "C = 3686.4 KB / 1024 = 3.6 MB"], "fg-hlfill");
    return o + guide("전송할 data 크기 C 를 구했다.", ["C 는 chunk 하나에 담는 data 양이다.", half ? "노란 칸에서 ms 를 s 로 먼저 바꾼다." : "노란 칸에서 50% 때의 전송량을 9배 한다.", "이동 10 ms 자체는 줄어들지 않는다."], half ? "결과: 50% 목표에는 409.6 KB" : "결과: 90% 목표에는 3.6 MB ≈ 4 MB");
  }
  function direct() {
    var o = title("⑦ 처음 12 direct blocks 는 G1 에");
    o += block(24, 64, 412, ["G1: inode 가 있는 group", "inode = file 의 주소를 담는 metadata"], "fg-os");
    o += L.poly([[230, 146], [230, 190]], "fg-line", "disk");
    o += block(24, 200, 412, ["direct data: file block 0~11", "12 blocks × 4 KB/block = 48 KB"], "fg-disk");
    o += L.rect(24, 200, 412, 78, "fg-hl", 4) + lines(330, ["direct pointer = data 를 바로 가리키는 주소", "다음 file block 12 부터 indirect 범위다."]);
    return o + guide("direct data 의 범위를 먼저 구분했다.", ["보라색 inode 에서 갈색 data 로 따라간다.", "G1 은 group 번호, 0~11 은 file block 번호다.", "이 12 blocks 는 inode 와 같은 group 이다."], "결과: 처음 48 KB 는 G1 에 둔다");
  }
  function indirect() {
    var o = title("⑧ indirect 주소 배열과 data 크기");
    o += block(24, 60, 412, ["indirect block = data 주소를 모은 배열", "metadata 4 KB = 4096 B", "4096 B / 4 B/pointer = 1024 pointers"], "fg-os");
    o += L.poly([[230, 166], [230, 197]], "fg-line", "disk");
    o += block(24, 207, 412, ["G2: file block 12~1035", "1024 data blocks × 4 KB = 4 MB"], "fg-disk");
    o += L.rect(24, 207, 412, 78, "fg-hl", 4);
    o += block(24, 306, 412, ["G3: 다음 file block 1036~2059", "다음 indirect block 과 data 4 MB"], "fg-disk");
    return o + guide("주소 배열 하나의 data 를 한 chunk 로 묶는다.", ["pointer 하나는 data block 하나를 가리킨다.", "보라색 metadata 4 KB 와 data 4 MB 는 다르다.", "G2 다음에는 G3 의 file 범위가 이어진다."], "결과: direct 뒤에는 data 4 MB 씩 배치");
  }
  var caps = [
    "큰 file 의 block 0~9 가 G2 의 남은 data 공간을 모두 채운 상태다. 갈색 열 칸과 빨간 작은 file 상자를 비교하며 가까이 둘 자리가 없어진 이유를 읽는다.",
    "같은 file 을 2-block chunk 로 나누어 다섯 group 에 배치했다. 갈색 칸의 file 번호를 행 순서대로 따라가고 점선 칸에 관련 작은 file 의 여유가 남았는지 본다.",
    "50% 목표에 맞춰 전송 시간을 이동 시간과 같은 10 ms 로 정했다. 막대의 회색과 노란 부분을 비교하며 총 20 ms 가운데 전송이 절반임을 확인한다.",
    "전송 시간 10 ms 를 초로 바꾸어 필요한 data 양 409.6 KB 를 구했다. 노란 계산 칸에서 시간 단위를 먼저 맞춘 뒤 대역폭을 곱하는 순서를 따라간다.",
    "목표를 90% 로 높이자 전송 시간은 이동 시간의 아홉 배인 90 ms 가 됐다. 앞 장면과 같은 시간 눈금에서 회색 이동 구간은 그대로이고 노란 전송 구간만 길어진 막대를 본다.",
    "90 ms 동안 읽을 data 양은 3686.4 KB 이며 이진 단위로 3.6 MB 다. 노란 칸에서 50% 때의 전송량을 아홉 배 하고 MB 로 바꾸는 계산을 읽는다.",
    "실제 FFS 배치에서는 처음 12 direct data blocks 를 inode 와 같은 G1 에 둔다. 보라색 inode 의 화살표를 따라 노란 테두리 안의 file 범위 0~11 과 48 KB 를 본다.",
    "indirect metadata 4 KB 가 가리키는 data 4 MB 를 하나의 chunk 로 묶었다. 보라색 주소 배열과 갈색 data 를 구별하고 G2 의 마지막 1035 다음이 G3 의 1036 임을 본다."
  ];
  var drawings = [full(), spread(), timeScene(50), sizeScene(50), timeScene(90), sizeScene(90), direct(), indirect()];
  F["chk-main"] = { title: "큰 file 의 예외와 amortization", legend: legend, steps: true, scenes: drawings.map(function(svg,i) { return {id:String(i+1), label:"①②③④⑤⑥⑦⑧"[i], short:["독점", "분산", "50% 시간", "50% 크기", "90% 시간", "90% 크기", "direct", "indirect"][i], caption:caps[i], svg:L.svg(W,H,svg)}; }) };
  var core = title("큰 file 의 배치를 읽는 순서");
  core += block(24, 60, 412, ["① 큰 file 하나의 data 를 나누어 놓는다"], "fg-va");
  core += L.poly([[230, 116], [230, 139]], "fg-line", "os");
  core += block(24, 149, 412, ["② G1: inode 와 direct data 0~11", "direct pointer 는 data 를 바로 가리킨다"], "fg-os");
  core += L.poly([[230, 229], [230, 250]], "fg-line", "disk");
  core += block(24, 260, 412, ["③ G2: indirect block + data 12~1035", "주소 배열 4 KB → data 4 MB"], "fg-disk");
  core += block(24, 355, 412, ["G3: 다음 chunk 의 data 1036~2059"], "fg-disk");
  core += lines(456, ["읽는 법: ① file → ② direct → ③ indirect", "G 는 group 번호, 숫자 범위는 file block 번호다.", "indirect block 은 data 주소를 모은 metadata 다.", "각 범위는 같은 file 의 일부이며 순서가 이어진다.", "분산하면 관련 file 을 위한 여유를 남길 수 있다.", "chunk = 나누어 배치하는 file data 덩어리"]);
  F["chk-core"] = { title: "large-file exception", legend: legend, scenes: [{id:"0", caption:"큰 file 하나의 data 를 direct 범위와 이후 indirect chunk 로 나누어 배치한다. 번호 ①②③ 을 따라 읽으며 주소 배열 자체의 4 KB 와 가리키는 data 4 MB 를 구별한다.", svg:L.svg(W,H,core)}] };
  var answers = [10, 409.6, 90, 3686.4, 1024, 4];
  var questions = ["50% 목표: 전송 시간 t(ms)는?", "50% 목표: chunk 크기 C(KB)는?", "90% 목표: 전송 시간 t(ms)는?", "90% 목표: chunk 크기 C(KB)는?", "4 KB indirect block 의 pointer 개수는?", "그 pointer 들이 가리키는 data 크기(MB)는?"];
  var result = [["t = S = 10 ms"], ["B = 40 × 1024 = 40960 KB/s", "C = 40960 × 0.010 = 409.6 KB"], ["t = 9 × S = 90 ms"], ["B = 40 × 1024 = 40960 KB/s", "C = 40960 × 0.090 = 3686.4 KB"], ["4096 B ÷ 4 B = 1024개"], ["1024 × 4 KB = 4096 KB", "4096 KB ÷ 1024 = 4 MB"]];
  var qCaptions = ["50% 목표의 전송 시간을 계산하기 전이며 peak 대역폭과 positioning 시간만 주어졌다. 조건 상자의 이동 시간과 전송 시간을 구별하고 전체 시간 중 전송이 차지할 비율을 생각한다.", "50% 목표에 필요한 chunk 크기를 계산하기 전이며 대역폭과 목표 비율을 확인할 수 있다. 먼저 전송 시간을 정하고 ms 를 s 로 바꾼 다음 대역폭과 곱할 준비를 한다.", "90% 목표의 전송 시간을 계산하기 전이며 이동 시간은 앞 문제와 같은 조건이다. 전체 시간의 90% 를 전송에 써야 한다는 뜻을 읽고 이동이 차지하는 나머지 비율을 생각한다.", "90% 목표를 만족할 chunk 의 data 크기를 계산하기 전이다. 목표 비율로 전송 시간을 정한 다음 조건 상자의 KB 환산 규칙과 시간 단위를 맞춰 필요한 양을 구한다.", "indirect block 의 크기와 pointer 하나의 크기만 주어진 상태다. 주소 배열 전체를 바이트로 바꾼 다음 항목 하나의 바이트 수로 나누어 몇 개를 담는지 계산한다.", "indirect block 이 가리키는 data 크기를 계산하기 전이며 metadata 와 data 의 block 크기가 주어졌다. 먼저 pointer 수를 구한 뒤 pointer 하나가 가리키는 data 양을 곱할 준비를 한다."];
  var aCaptions = ["50% 목표에서는 전송 시간도 이동과 같은 10 ms 라는 결과를 표시했다. 조건 상자의 positioning 10 ms 와 결과 줄을 비교하고 전체 시간 중 전송이 절반임을 확인한다.", "전송 시간 10 ms 를 초로 바꾸어 chunk 크기 409.6 KB 를 계산했다. 결과 줄에서 대역폭을 KB/s 로 맞춘 뒤 0.010 s 를 곱하는 순서와 각 단위를 확인한다.", "90% 목표에서는 전송 시간을 이동의 아홉 배인 90 ms 로 계산했다. 결과 줄의 9배를 보고 전송이 90%, 이동이 10% 가 되어야 한다는 시간 비율을 확인한다.", "90% 목표의 data 양은 3686.4 KB 라는 결과를 표시했다. 계산 줄에서 90 ms 를 0.090 s 로 바꾸어 대역폭과 곱했는지 확인하고 이동 시간과 전송 시간을 구별한다.", "4 KB 주소 배열에 4 B pointer 를 1024개 담는 결과를 표시했다. 결과 줄의 나눗셈에서 분자는 배열 전체 크기이고 분모는 pointer 하나의 크기임을 확인한다.", "1024 pointers 가 가리키는 data 는 4 MB 라는 결과를 표시했다. 결과 줄에서 pointer 수에 4 KB 를 곱한 뒤 MB 로 바꾸며 주소 배열 자체의 4 KB 를 섞지 않았는지 본다."];
  var x = { title: "목표 성능과 indirect chunk", legend: legend, scenes: [] };
  answers.forEach(function (v, i) {
    var base = i < 4 ? model(i < 2 ? 50 : 90, false) : title("indirect chunk 의 크기") + block(24, 70, 412, ["indirect block 크기 = 4 KB", "disk pointer 크기 = 4 B", "data block 크기 = 4 KB", "1 KB = 2^10 B", "1 MB = 2^10 KB"], "fg-reg") + lines(280, ["indirect block → pointer 배열 → data", "metadata 자체는 data 크기에서 제외한다."]);
    x.scenes.push({ id: "q" + (i + 1), caption: qCaptions[i], svg: L.svg(W, H, base + lines(550, ["읽는 법: 주어진 시간과 크기의 단위를 먼저 맞춘다.", "metadata 크기와 가리키는 data 양은 따로 센다."])) });
    x.scenes.push({ id: "a" + (i + 1), caption: aCaptions[i], svg: L.svg(W, H, base + lines(458, result[i]) + lines(550, ["읽는 법: 조건 → 단위 환산 → 결과 순서로 읽는다.", "pointer 하나는 data block 하나를 가리킨다."])) });
  });
  F["chk-x"] = x;
  P["chk-x"] = { fig: "chk-x", placeholder: "숫자", formatHint: "질문에 지정한 단위의 숫자만 적는다.", meta: { bandwidthMB: 40, positioningMs: 10, kbPerMB: 1024, blockKB: 4, pointerB: 4 },
    steps: answers.map(function (v, i) { return { id: String(i + 1), answer: v, text: questions[i], tol: 0.000001,
      ok: "맞다. " + result[i].join("; "), no: i < 4 ? "목표 비율은 t/(S+t)다. ms 를 s 로 바꿔 C=B×t 를 계산한다." : "pointer 개수는 indirect block 바이트 수를 pointer 바이트 수로 나눈다. 각 pointer 는 data block 하나를 가리킨다.",
      earlyOk: i === 4 ? { q1: "KB 환산 상수 1024이며 pointer 개수를 제시한 것이 아니다", a1: "KB 환산 상수", q2: "KB 환산 상수", a2: "KB 환산 상수", q3: "KB 환산 상수", a3: "KB 환산 상수", q4: "KB 환산 상수", a4: "KB 환산 상수" } : undefined }; }),
    summary: "C=B×S×f/(1−f). FFS 는 inode 의 indirect 구조를 이용해 data 4 MB 단위의 큰 chunk 를 만들었다." };
})(typeof window !== "undefined" ? window : globalThis);
// 그림 아래의 빈 공간을 잘라 패널 · 본문에서 덜 줄어들게 한다(2026-12-05, Chrome 으로 잰 내용의 아래 끝 + 여백)
(function (g) {
  var T = {"chk-x": 600};
  Object.keys(T).forEach(function (k) { g.FIGS[k].scenes.forEach(function (s) { s.svg = s.svg.replace(/viewBox="0 0 (\d+) \d+"/, 'viewBox="0 0 $1 ' + T[k] + '"'); }); });
})(typeof window !== "undefined" ? window : globalThis);
