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
  var B = 4096, p = 4, D = 12, K = B / p;
  var legend = [["os", "inode 의 pointer 자리"], ["disk", "위치를 담는 index block"], ["pa", "file 내용의 data block"], ["hl", "이번에 고른 경로 · 결과"], ["reg", "조건 · 계산 설명"]];
  function route(y, a, focus) {
    var n = a.length, w = n === 4 ? 88 : n === 3 ? 112 : 140;
    var gap = (412 - n * w) / (n - 1), o = "";
    a.forEach(function (v, i) {
      var x = 24 + i * (w + gap);
      o += L.rect(x, y, w, 74, i === 0 ? "fg-os" : i === n - 1 ? "fg-pa" : "fg-disk", 4);
      o += L.lines(x + w / 2, y + 29, v, "fg-t", "middle", 25);
      if (i === focus) o += L.rect(x - 2, y - 2, w + 4, 78, "fg-hl", 4);
      if (i < n - 1) o += L.poly([[x + w + 3, y + 37], [x + w + gap - 5, y + 37]], "fg-line", "ink");
    });
    return o;
  }
  function dataStrip(y, a) {
    return box(24, y, 412, a, "fg-reg");
  }
  var visual = [], notes = [], caps = [], names = ["direct", "fan-out", "single 용량", "double", "논리 block", "구간 빼기", "entry 선택", "I/O"];
  visual[0] = route(90, [["inode", "pointer 27"], ["data 27", "내용"]], 1)
    + dataStrip(235, ["direct pointer = data 를 바로 가리키는 값", "13개만 쓰는 구성 · 13 × 4 KB = 52 KB", "이후 기본 구성 · 12 × 4 KB = 48 KB"])
    + dataStrip(370, ["disk 번호 27 · 53 · 100 은 떨어져 있어도 된다", "file 안의 순서는 inode 의 pointer 순서"]);
  notes[0] = ["이번 변화 · direct 로 data 에 바로 닿는다", "읽는 법 · pointer 안의 번호를 따라간다", "27 은 disk block 번호 · file 순번이 아니다", "data = 사용자 file 내용이 들어 있는 block", "결과 · index block 을 거치지 않는 경로"];
  caps[0] = "direct pointer 에 적힌 disk 번호 27 을 따라 data block 27 에 닿았다. 노란 data 상자는 file 내용이며, pointer 는 내용 대신 위치를 담는 값임을 확인한다.";
  visual[1] = route(90, [["inode", "single"], ["index 72", "entry 0"], ["data 100", "내용"]], 1)
    + dataStrip(235, ["index = 다음 block 번호를 담은 pointer 목록", "entry = 목록의 pointer 한 칸 · 크기 4 B", "entry 0 에 적힌 값 = disk block 번호 100"])
    + dataStrip(370, ["index 한 block = 4096 B", "K = 4096 B ÷ 4 B = 1024 pointers"]);
  notes[1] = ["이번 변화 · inode 와 data 사이에 index 추가", "읽는 법 · single 은 index 한 층을 거친다", "K = fan-out · index 하나의 pointer 수", "entry 번호는 0~1023 · 저장된 값은 disk 번호", "결과 · single 자리 하나로 data 1024개 연결"];
  caps[1] = "single pointer 가 index block 72 를 가리키도록 중간 목록을 두었다. 노란 index 의 entry 0 에서 data 번호 100 을 읽고, 4096 B 에 4 B pointer 가 1024개 들어가는지 센다.";
  visual[2] = route(90, [["inode", "single"], ["index 72", "1024칸"], ["data", "1024개"]], 1)
    + box(24, 235, 412, ["direct 구간 · 논리 block 0~11", "12 data blocks"], "fg-pa")
    + box(24, 340, 412, ["single 구간 · 논리 block 12~1035", "1024 data blocks"], "fg-hlfill");
  notes[2] = ["이번 변화 · direct 다음에 single 구간을 잇는다", "읽는 법 · 논리 block 은 file 안의 순번", "12 + 1024 = 1036 data blocks", "1036 × 4 KB = 4144 KB", "결과 · index 자체의 4 KB 는 용량에서 제외"];
  caps[2] = "direct 다음에 single 이 맡는 1024개 data block 구간을 이었다. 노란 띠의 논리 block 12~1035 를 보고, 앞의 direct 12개와 합친 1036개에 block 크기를 곱해 용량을 읽는다.";
  visual[3] = route(90, [["inode", "double"], ["index", "72"], ["index", "85"], ["data", "100"]], 2)
    + dataStrip(235, ["바깥 index · 안쪽 index 를 1024개 가리킨다", "안쪽 index 하나 · data 를 1024개 가리킨다", "double 구간 = 1024² = 1048576 data blocks"])
    + dataStrip(370, ["double 구간만 4 GB · 앞 구간 1036개도 더한다", "1036 + 1048576 = 1049612 blocks", "전체 1049612 blocks = 4299210752 B"]);
  notes[3] = ["이번 변화 · index 를 두 층으로 늘린다", "읽는 법 · 72 → 85 → 100 은 별도 disk 예", "두 갈색 상자 = index · 초록색 = data", "2^20 blocks × 2^12 B = 2^32 B", "2^32 B ÷ 2^30 B/GB = 4 GB", "결과 · 전체 용량은 direct · single 도 포함"];
  caps[3] = "double 경로에서 index 가 다른 index 를 가리키게 하여 두 층을 만들었다. 72 에서 85 를 거쳐 data 100 에 닿는 화살표를 읽고, 1024개씩 곱한 값은 double 구간만의 block 수임을 확인한다.";
  visual[4] = dataStrip(80, ["file offset x = 8450055 B · file 처음이 0 B", "block 크기 B = 4096 B", "논리 block j = floor(x ÷ B) = 2063"])
    + box(24, 230, 412, ["논리 block 2063 확대", "시작 offset = 8450048 B", "찾을 byte = 시작에서 7 B 뒤"], "fg-pa")
    + box(24, 375, 412, ["내부 byte r = 8450055 − 8450048 = 7 B"], "fg-hlfill");
  notes[4] = ["이번 변화 · offset 을 block 과 byte 로 나눈다", "읽는 법 · floor 는 정수 몫 · r 은 내부 위치", "j = file 안의 block 순번 · disk 번호가 아니다", "노란 7 B 는 고른 data 안에서 읽을 위치", "결과 · 논리 block 2063 · 내부 byte 7"];
  caps[4] = "file offset 8450055 B 를 논리 block 2063 과 내부 위치 7 B 로 나눴다. 초록색 상자를 file 안의 한 block 확대도로 읽고, 노란 7 B 를 찾을 data 안에서도 사용할 값으로 남긴다.";
  visual[5] = box(24, 80, 412, ["입력 · 논리 block j = 2063", "내부 byte 7 은 그대로 둔다"], "fg-reg")
    + box(24, 190, 412, ["direct 12개를 건너뛴다", "2063 − 12 = 2051"], "fg-pa")
    + box(24, 300, 412, ["single 1024개를 건너뛴다", "2051 − 1024 = 1027"], "fg-pa")
    + box(24, 410, 412, ["double 내부 순번 k = 1027"], "fg-hlfill");
  notes[5] = ["이번 변화 · 앞의 data 구간을 차례로 뺀다", "읽는 법 · 같은 file 의 앞부분부터 건너뛴다", "k = double 안에서 0 부터 센 자리 번호", "index 공간은 file offset 에 넣지 않는다", "결과 · 1027 을 다음 단계의 entry 계산에 사용"];
  caps[5] = "논리 block 순번에서 direct 12개와 single 1024개를 차례로 뺐다. 두 초록색 구간을 건너뛴 뒤 노란 상자에 남은 1027 은 disk 번호가 아니라 double 구간 내부에서 센 순번이다.";
  visual[6] = route(90, [["inode", "double"], ["outer", "entry 1"], ["inner", "entry 3"], ["data", "byte 7"]], 2)
    + dataStrip(235, ["k = 1027 · K = 1024 entries/index", "outer = 바깥 entry · 1027 ÷ 1024 의 몫 = 1", "inner = 안쪽 entry · 1027 mod 1024 = 3"])
    + box(24, 370, 412, ["double[1][3] → data 의 byte 7", "[ ] 안의 숫자는 entry 번호 · disk 번호와 구별"], "fg-hlfill");
  notes[6] = ["이번 변화 · 몫과 나머지로 entry 두 개 선택", "읽는 법 · 바깥 entry 1 의 값을 따라간다", "안쪽 entry 3 을 읽는다 · mod = 나머지", "각 entry 에 저장된 값이 다음 disk 번호다", "결과 · 고른 data block 의 byte 7 을 읽는다"];
  caps[6] = "double 내부 순번 1027 에서 바깥 entry 1 과 안쪽 entry 3 을 골랐다. 두 entry 에 적힌 실제 disk 번호를 차례로 따라간 뒤, 마지막 data block 안에서 앞서 구한 byte 7 을 읽는다.";
  visual[7] = dataStrip(70, ["cache = 읽은 block 을 메모리에 남기는 공간", "cached = 있음 · uncached = 없음", "inode 만 cached · index 와 data 는 uncached"]);
  [["direct · 0 index + 1 data = 1 I/O", "index 를 읽지 않고 내용만 읽는다"], ["single · 1 index + 1 data = 2 I/Os", "목록 한 block 과 내용 한 block"], ["double · 2 index + 1 data = 3 I/Os", "목록 두 block 과 내용 한 block"]].forEach(function (a, i) { visual[7] += box(24, 210 + i * 91, 412, a, "fg-hlfill"); });
  notes[7] = ["이번 변화 · 경로에서 실제 disk 읽기를 센다", "읽는 법 · I/O 하나 = 4 KB block 하나 읽기", "각 경로를 빈 index · data cache 에서 비교", "inode 도 없으면 1회 추가 · cached 는 제외", "결과 · 경로 탐색 · 미리 읽기 · 시각 쓰기는 제외"];
  caps[7] = "고른 경로의 index 깊이를 실제 읽기 횟수로 바꿨다. inode 만 cache 에 있는 조건을 먼저 읽고, 각 노란 행에서 cache 에 없는 index 수에 내용 data 한 block 읽기를 더해 비교한다.";
  F["mli-main"] = { title: "multi-level index 의 용량과 경로", legend: legend, steps: true, scenes: names.map(function (n, i) { return { id: String(i + 1), label: "①②③④⑤⑥⑦⑧"[i], short: n, caption: caps[i], svg: L.svg(W, H, title(n) + visual[i] + note(notes[i]), n) }; }) };
  var core = title("① inode 에서 필요한 경로 하나를 고른다");
  core += L.text(24, 66, "② 화살표를 따라간다 · ③ data 에서 내용을 읽는다", "fg-t");
  core += L.text(24, 106, "direct · index 0개", "fg-t fg-t-b");
  core += route(121, [["inode", "direct"], ["③ data", "앞 구간"]]);
  core += L.text(24, 231, "single · index 1개", "fg-t fg-t-b");
  core += route(246, [["inode", "single"], ["index", "위치 목록"], ["③ data", "다음 구간"]]);
  core += L.text(24, 356, "double · index 2개", "fg-t fg-t-b");
  core += route(371, [["inode", "double"], ["index", "바깥 목록"], ["index", "안쪽 목록"], ["③ data", "뒤 구간"]]);
  core += note(["읽는 법 · 세 줄은 같은 file 의 서로 다른 구간", "pointer = 다음 block 의 disk 번호를 담은 값", "index = pointer 목록 · data = file 내용", "entry = index 의 pointer 한 칸", "결과 · 갈색 상자를 지날 때마다 index 한 층"]);
  F["mli-core"] = { title: "direct · single · double", legend: legend, scenes: [{ id: "0", caption: "같은 inode 에서 갈라지는 세 경로에 읽는 순서와 index 깊이를 붙였다. 한 byte 를 찾을 때 필요한 줄 하나를 고르고, 갈색 index 를 거치는 수를 센 뒤 초록색 data 에서 내용을 읽는다.", svg: L.svg(W, H, core, "multi-level index 의 세 경로") }] };
  var x = 8450055, j = Math.floor(x / B), k = j - D - K, outer = Math.floor(k / K), inner = k % K;
  var qCaptions = ["현재 index block 크기와 pointer 크기를 주고 한 index 의 pointer 수를 묻는다. 조건의 K 는 한 층에서 아래로 가리킬 수 있는 수이므로 두 크기를 같은 byte 단위로 읽어 나눈다.", "현재 direct 수와 single pointer 하나의 조건으로 최대 file 크기를 묻는다. 앞 단계의 K 를 이용해 data block 수부터 합하고, index block 자체의 공간은 file 내용 용량에 포함하지 않는다.", "현재 double pointer 하나의 조건으로 double 구간의 data block 수를 묻는다. 바깥 index 가 안쪽 index 를 가리키는 두 층을 떠올리고, 각 층의 entry 수는 앞 단계의 K 를 사용한다.", "현재 direct 와 single, double 을 모두 쓴 구성의 최대 byte 수를 묻는다. 조건에 적힌 data block 수 식에서 세 구간을 모두 포함하고, index 자체의 저장 공간은 file 내용으로 더하지 않는다.", "현재 file offset 과 block 크기를 주고 file 안의 논리 block 순번을 묻는다. 조건의 j 는 disk 번호가 아니라 file 내부 순번이며, 나눗셈의 몫과 내부 byte 위치를 구별해 예측한다.", "앞 단계에서 구한 논리 block 순번으로 사용할 pointer 경로를 묻는다. direct 와 single 이 맡는 앞 구간을 차례로 뺀 뒤 남은 순번으로 entry 를 고르고, 경로는 제시된 보기에서 선택한다.", "앞 단계에서 고른 경로와 cache 상태로 data 까지 필요한 읽기 횟수를 묻는다. inode 는 메모리에 있고 index 와 data 는 없다는 조건을 읽고, 실제로 가져올 block 하나마다 I/O 한 번을 센다."];
  var aCaptions = ["index block 크기를 pointer 크기로 나누어 fan-out K 를 구했다. 노란 상자의 값은 index 한 개의 entry 개수이며, entry 하나가 다음 block 의 disk 번호를 담는 칸이라고 읽는다.", "direct 와 single 이 맡는 data block 수를 합쳐 KB 용량으로 바꿨다. 노란 상자에서 block 수를 구한 다음 block 크기를 곱하는 순서를 읽고, index 공간은 합산에서 제외했는지 확인한다.", "double 의 두 index 층에서 가리킬 수 있는 수를 곱했다. 노란 상자의 data block 수는 double 구간만의 값이며, 전체 최대 file 크기를 물으면 direct 와 single 도 따로 더해야 한다.", "direct 와 single, double 의 data block 수를 모두 합쳐 byte 용량으로 바꿨다. 노란 상자의 전체 block 수와 곱셈 결과를 읽고, double 구간만의 용량을 전체 값으로 쓰지 않도록 구별한다.", "file offset 을 block 크기로 나누어 논리 block 순번과 내부 byte 위치를 얻었다. 노란 상자에서 순번과 나머지를 구별하며, 이 순번을 실제 disk block 번호처럼 바로 사용하지 않는다.", "논리 block 순번에서 앞 구간을 빼고 double 의 두 entry 를 골랐다. 노란 상자의 바깥 번호와 안쪽 번호를 경로의 대괄호 순서로 읽고, entry 번호는 disk 번호와 다르다는 점을 확인한다.", "cache 에 없는 index 와 data block 을 세어 읽기 비용을 구했다. 노란 상자에서 목록 두 block 을 먼저 읽고 마지막 내용 한 block 을 읽는 순서를 확인하며, cached inode 읽기는 더하지 않는다."];
  var tasks = [
    { text: "index block 하나의 pointer 수 K 는?", given: ["block = 4096 B", "pointer = 4 B", "K = block 크기 / pointer 크기"], result: ["4096 / 4 = 1024", "K = 1024 pointers"], answer: K },
    { text: "direct 와 single 을 합친 최대 크기는 몇 KB?", given: ["direct D = 12개 · single 하나", "block 크기 = 4 KB", "K 는 앞 단계의 결과를 사용"], result: ["12 + 1024 = 1036 blocks", "1036 × 4 = 4144 KB"], answer: (D + K) * B / 1024 },
    { text: "double 구간만 몇 data block 을 표현하나?", given: ["double pointer 하나", "각 index block 의 entry 수는 K", "index block 자체는 data 에서 제외"], result: ["K × K = 1024²", "1048576 data blocks"], answer: K * K },
    { text: "direct · single · double 전체 최대 크기는 몇 B?", given: ["direct D = 12개 · single · double", "block 크기 = 4096 B", "data blocks = D + K + K²"], result: ["data blocks = 1049612", "1049612 × 4096", "4299210752 B"], answer: (D + K + K * K) * B },
    { text: "offset 8450055 B 의 논리 block 순번 j 는?", given: ["x = 8450055 B", "block 크기 = 4096 B", "j = floor(x / block 크기)"], result: ["j = floor(8450055 / 4096)", "j = 2063", "block 내 offset 은 7 B"], answer: j },
    { text: "앞 단계의 block 은 어느 경로인가?", given: ["D = 12 · K = 1024", "앞 단계의 논리 block 순번을 사용", "종류와 entry 번호를 아래에서 고른다"], result: ["k = 2063 − 12 − 1024 = 1027", "outer = 1 · inner = 3", "경로: double[1][3]"], answer: "double[" + outer + "][" + inner + "]", choices: ["direct[3]", "single[1]", "double[1][3]", "double[3][1]"] },
    { text: "선택한 경로의 data 까지 읽는 I/O 수는?", given: ["inode 만 cache 에 있음", "index 와 data 는 cache 에 없음", "block 하나 읽기 = I/O 한 번", "경로는 앞 단계의 결과를 사용"], result: ["index 두 block 을 읽는다", "대상 data 한 block 을 읽는다", "2 + 1 = 3 I/Os"], answer: 3 }
  ];
  var xs = [];
  tasks.forEach(function (t, i) {
    [false, true].forEach(function (after) {
      var o = title("용량 · offset · 읽기 비용 예측");
      o += L.rect(24, 72, 412, 148, "fg-reg", 4) + lines(105, t.given);
      // 긴 질문도 한 줄에 몰지 않는다. 실제 문항은 입력 UI 에도 표시된다.
      var q = i === 3 ? ["direct · single · double 전체", "최대 file 크기는 몇 B?"] : i === 4 ? ["offset 8450055 B", "논리 block 순번 j 는?"] : [t.text];
      o += lines(270, ["물음"].concat(q));
      o += lines(580, ["읽는 법 · 조건을 먼저 읽고 현재 물음만 계산", "K = index 의 pointer 수 · D = direct 수",
        "floor = 정수 몫 · mod = 나머지",
        "j = file 안의 block 순번 · x = byte offset"]);
      if (after) o += L.rect(24, 370, 412, 126, "fg-hlfill", 4) + lines(403, t.result);
      xs.push({ id: (after ? "a" : "q") + (i + 1), caption: after ? aCaptions[i] : qCaptions[i], svg: L.svg(W, H, o, "multi-level index 예측") });
    });
  });
  F["mli-x"] = { title: "multi-level index 예측", legend: [["reg", "조건"], ["hl", "판정 뒤 결과"]], scenes: xs };
  P["mli-x"] = { fig: "mli-x", placeholder: "정수", formatHint: "용량과 번호는 단위 없는 정수, 경로는 보기로 답한다.", meta: { blockBytes: B, pointerBytes: p, direct: D, offset: x, inodeCached: true, indexCached: false, dataCached: false },
    steps: tasks.map(function (t, i) { var st = { id: String(i + 1), text: t.text, answer: t.answer, ok: t.result.join(". ") + ".", no: "용량은 data 만 세고, 경로는 앞 구간을 뺀 나머지로 구한다. " + t.result.join(". ") + "." }; if (t.choices) st.choices = t.choices; return st; }),
    summary: "K개 pointer 의 index block 으로 single 은 K개, double 은 K²개 data block 을 표현한다. 실제 읽기 비용은 index 깊이와 cache 상태로 정한다." };
})(typeof window !== "undefined" ? window : globalThis);
