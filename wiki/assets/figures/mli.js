/* 20-3, p.12~17. Capacity and logical-block routing; disk numbers are illustrative. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 560, B = 4096, p = 4, D = 12, K = B / p;
  var legend = [["os", "inode"], ["disk", "index block"], ["pa", "data block"], ["hl", "결과"]];
  function title(s) { return L.text(20, 30, s, "fg-t fg-t-b"); }
  function lines(y, a) { return L.lines(26, y, a, "fg-t", "start", 26); }
  function box(x, y, w, a, cls) {
    return L.rect(x, y, w, 66, cls, 4) + L.lines(x + w / 2, y + 26, a, "fg-t", "middle", 24);
  }
  function path(y, a) {
    var o = "", sizes = a.length === 4 ? [88, 88, 88, 64] : a.length === 3 ? [112, 112, 112] : [140, 140];
    var gap = a.length === 4 ? 29 : a.length === 3 ? 38 : 132, x = 22;
    a.forEach(function (n, i) {
      if (i) o += L.poly([[x - gap + 3, y + 33], [x - 4, y + 33]], "fg-line", "ink");
      o += box(x, y, sizes[i], n, i === 0 ? "fg-os" : i === a.length - 1 ? "fg-pa" : "fg-disk");
      x += sizes[i] + gap;
    });
    return o;
  }
  var sc = [];
  var direct = title("① direct → data block");
  direct += path(100, [["inode", "pointer"], ["data", "block"]]);
  direct += lines(225, ["p.13: direct 13개만 두는 경우", "13 × 4 KB = 52 KB", "이후 예제: direct 12개", "12 × 4 KB = 48 KB", "disk 번호가 떨어져 있어도 연결 가능"]);
  sc.push({ id: "1", label: "①", short: "direct", caption: "direct pointer 하나는 data block 하나를 가리킨다.", svg: L.svg(W, H, direct, "direct pointer") });
  var single = title("② single indirect 로 확장한다");
  single += path(110, [["inode", "single"], ["index 72", "entry 0"], ["data 100"]]);
  single += lines(240, ["index block 은 pointer 만 담는다", "K = 4,096 / 4 = 1,024", "12 + 1,024 = 1,036 data blocks", "1,036 × 4 KB = 4,144 KB", "index 자체는 file 용량에서 제외"]);
  sc.push({ id: "2", label: "②", short: "single", caption: "single indirect 는 index block 한 층을 거쳐 data 를 찾는다.", svg: L.svg(W, H, single, "single indirect") });
  var dbl = title("③ double indirect 는 index 두 층");
  dbl += path(110, [["inode", "double"], ["index", "72"], ["index", "85"], ["data", "100"]]);
  dbl += lines(240, ["double 구간: K² data blocks", "1,024² = 1,048,576 blocks", "double 구간만: 4 GB", "전체: 12 + K + K² blocks", "전체: 4,299,210,752 B", "p.15의 72는 double 용도인 별도 예"]);
  sc.push({ id: "3", label: "③", short: "double", caption: "double 구간은 K²개 data block 을 더 표현하며 전체 용량은 direct 와 single 도 합한다.", svg: L.svg(W, H, dbl, "double indirect") });
  var route = title("④ offset 에서 경로를 고른다");
  route += lines(77, ["x = 8,450,055 B", "j = floor(x / 4,096) = 2,063", "r = x mod 4,096 = 7 B", "k = 2,063 − 12 − 1,024 = 1,027"]);
  route += path(230, [["inode", "double"], ["outer", "entry 1"], ["inner", "entry 3"], ["data", "byte 7"]]);
  route += lines(365, ["outer = floor(1,027 / 1,024) = 1", "inner = 1,027 mod 1,024 = 3", "entry 에 저장된 disk 번호를 따라간다", "논리 순번 j 가 disk 번호는 아니다"]);
  sc.push({ id: "4", label: "④", short: "offset", caption: "논리 block 순번에서 direct 와 single 범위를 빼고 double 의 두 entry 를 구한다.", svg: L.svg(W, H, route, "offset 의 pointer 경로") });
  var io = title("⑤ uncached index 는 추가 읽기");
  io += lines(72, ["inode 만 cached · index 와 data 는 uncached", "4 KB block 읽기 하나 = I/O 한 번"]);
  var costs = [["direct", "0 index + 1 data = 1 I/O"], ["single", "1 index + 1 data = 2 I/Os"], ["double", "2 indexes + 1 data = 3 I/Os"]];
  costs.forEach(function (r, i) {
    var y = 155 + i * 106;
    io += box(24, y, 412, r, "fg-reg");
  });
  io += lines(505, ["각 경로를 서로 빈 cache 에서 비교"]);
  sc.push({ id: "5", label: "⑤", short: "I/O", caption: "inode 가 cached 인 조건에서 direct · single · double 은 각각 data 읽기까지 한 번 · 두 번 · 세 번이다.", svg: L.svg(W, H, io, "index 읽기 비용") });
  F["mli-main"] = { title: "multi-level index 의 용량과 경로", legend: legend, steps: true, scenes: sc };
  var core = title("같은 inode 에 다른 깊이의 경로");
  core += box(140, 65, 180, ["inode", "metadata · pointers"], "fg-os");
  var ys = [185, 305, 425], labels = [["direct → data", "작은 file 의 앞부분"], ["single → index → data", "더 큰 file 의 다음 구간"], ["double → index → index → data", "그 뒤의 큰 구간"]];
  ys.forEach(function (y, i) {
    core += L.poly([[140, 100], [12, 100], [12, y + 33], [20, y + 33]], "fg-line", "ink");
    core += box(24, y, 412, labels[i], i === 0 ? "fg-pa" : "fg-disk");
  });
  F["mli-core"] = { title: "direct · single · double", legend: legend, scenes: [{ id: "0", caption: "file 의 앞 구간은 짧은 경로로, 큰 file 의 뒤 구간은 더 깊은 index 로 접근한다.", svg: L.svg(W, H, core, "multi-level index 의 세 경로") }] };
  var x = 8450055, j = Math.floor(x / B), k = j - D - K, outer = Math.floor(k / K), inner = k % K;
  var tasks = [
    { text: "index block 하나의 pointer 수 K 는?", given: ["block = 4,096 B", "pointer = 4 B", "K = block 크기 / pointer 크기"], result: ["4,096 / 4 = 1,024", "K = 1,024 pointers"], answer: K },
    { text: "direct 와 single 을 합친 최대 크기는 몇 KB?", given: ["direct D = 12개 · single 하나", "block 크기 = 4 KB", "K 는 앞 단계의 결과를 사용"], result: ["12 + 1,024 = 1,036 blocks", "1,036 × 4 = 4,144 KB"], answer: (D + K) * B / 1024 },
    { text: "double 구간만 몇 data block 을 표현하나?", given: ["double pointer 하나", "각 index block 의 entry 수는 K", "index block 자체는 data 에서 제외"], result: ["K × K = 1,024²", "1,048,576 data blocks"], answer: K * K },
    { text: "direct·single·double 전체 최대 크기는 몇 B?", given: ["direct D = 12개 · single · double", "block 크기 = 4,096 B", "data blocks = D + K + K²"], result: ["data blocks = 1,049,612", "1,049,612 × 4,096", "4,299,210,752 B"], answer: (D + K + K * K) * B },
    { text: "offset 8,450,055 B의 논리 block 순번 j 는?", given: ["x = 8,450,055 B", "block 크기 = 4,096 B", "j = floor(x / block 크기)"], result: ["j = floor(8,450,055 / 4,096)", "j = 2,063", "block 내 offset 은 7 B"], answer: j },
    { text: "앞 단계의 block 은 어느 경로인가?", given: ["D = 12 · K = 1,024", "앞 단계의 논리 block 순번을 사용", "종류와 entry 번호를 아래에서 고른다"], result: ["k = 2,063 − 12 − 1,024 = 1,027", "outer = 1 · inner = 3", "경로: double[1][3]"], answer: "double[" + outer + "][" + inner + "]", choices: ["direct[3]", "single[1]", "double[1][3]", "double[3][1]"] },
    { text: "선택한 경로의 data 까지 읽는 I/O 수는?", given: ["inode 만 cache 에 있음", "index 와 data 는 cache 에 없음", "block 하나 읽기 = I/O 한 번", "경로는 앞 단계의 결과를 사용"], result: ["index 두 block 을 읽는다", "대상 data 한 block 을 읽는다", "2 + 1 = 3 I/Os"], answer: 3 }
  ];
  var xs = [];
  tasks.forEach(function (t, i) {
    [false, true].forEach(function (after) {
      var o = title("용량 · offset · 읽기 비용 예측");
      o += L.rect(24, 72, 412, 148, "fg-reg", 4) + lines(105, t.given);
      // 긴 질문도 한 줄에 몰지 않는다. 실제 문항은 입력 UI 에도 표시된다.
      var q = i === 3 ? ["direct·single·double 전체", "최대 file 크기는 몇 B?"] : i === 4 ? ["offset 8,450,055 B", "논리 block 순번 j 는?"] : [t.text];
      o += lines(270, ["물음"].concat(q));
      if (after) o += L.rect(24, 370, 412, 126, "fg-hlfill", 4) + lines(403, t.result);
      xs.push({ id: (after ? "a" : "q") + (i + 1), caption: after ? t.result.join(". ") + "." : "현재 조건과 이미 계산한 값으로 다음 결과를 예측한다.", svg: L.svg(W, H, o, "multi-level index 예측") });
    });
  });
  F["mli-x"] = { title: "multi-level index 예측", legend: [["reg", "조건"], ["hl", "판정 뒤 결과"]], scenes: xs };
  P["mli-x"] = { fig: "mli-x", placeholder: "정수", formatHint: "용량과 번호는 단위 없는 정수, 경로는 보기로 답한다.", meta: { blockBytes: B, pointerBytes: p, direct: D, offset: x, inodeCached: true, indexCached: false, dataCached: false },
    steps: tasks.map(function (t, i) { var st = { id: String(i + 1), text: t.text, answer: t.answer, ok: t.result.join(". ") + ".", no: "용량은 data 만 세고, 경로는 앞 구간을 뺀 나머지로 구한다. " + t.result.join(". ") + "." }; if (t.choices) st.choices = t.choices; return st; }),
    summary: "K개 pointer 의 index block 으로 single 은 K개, double 은 K²개 data block 을 표현한다. 실제 읽기 비용은 index 깊이와 cache 상태로 정한다." };
})(typeof window !== "undefined" ? window : globalThis);
