/* 21-7 · p.22~23. 할당 요청 수와 data I/O 횟수를 구별한다.
 * 즉시 할당 비교 모델: 새 block 을 쓰는 write 마다 요청 한 번.
 * 지연 모델: flush 때 살아 있는 dirty block 을 한 요청으로 모음. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  var legend = [["va", "메모리의 dirty data"], ["os", "할당 시점"], ["disk", "저장장치"], ["exc", "crash 에 취약한 구간"]];
  function title(s) { return L.text(24, 30, s, "fg-t fg-t-b"); }
  function lines(y, a) { return L.lines(24, y, a, "fg-t", "start", 25); }
  function box(x, y, w, a, cls) {
    return L.rect(x, y, w, 24 + a.length * 25, cls, 4) + L.lines(x + 12, y + 26, a, "fg-t", "start", 25);
  }
  function timeline(kind) {
    var labels = kind === "pre" ? [["fallocate()", "앞으로 쓸 공간을 미리 확보"], ["write()", "메모리에 data 를 쓴다"], ["flush", "data 를 저장장치로 내린다"]] :
      [["write() · write() · write()", "dirty data 가 메모리에 쌓인다"], ["flush 시점", "요청을 모아 block 을 할당한다"], ["data writeback", "선택한 block 에 data 를 내린다"]];
    var o = title(kind === "pre" ? "preallocation: 먼저 공간 확보" : "delayed: flush 때 block 선택");
    labels.forEach(function (a, i) {
      var y = 64 + i * 125;
      o += box(24, y, 412, a, i === 0 ? (kind === "pre" ? "fg-os" : "fg-va") : i === 1 ? "fg-os" : "fg-disk");
      if (i < 2) o += L.poly([[230, y + 78], [230, y + 116]], "fg-line", "ink");
    });
    return o + lines(460, kind === "pre" ? ["목표: 큰 연속 extent 를 만들 기회 확보", "공간 확보와 data 내구성은 구별한다."] : ["목표: fragmentation · CPU 비용 감소", "flush 전 사라진 임시 file 은 할당 생략"]);
  }
  var compare = title("비교 모델: 새 block 을 쓰는 write 3회");
  compare += box(24, 66, 412, ["즉시 할당", "write A → 할당 / write B → 할당", "write C → 할당", "할당 요청 3회"], "fg-os");
  compare += box(24, 230, 412, ["delayed allocation", "write A · B · C → dirty data", "flush → A+B+C 를 묶어 할당", "할당 요청 1회 (이 모델의 가정)"], "fg-va");
  compare += lines(414, ["세는 대상은 allocator 요청 횟수다.", "data block 수와 disk I/O 횟수가 아니다.", "실제 합치기와 연속성은 빈 공간에 좌우된다."]);
  var crash = title("write() 반환 뒤, flush 전 crash");
  crash += box(24, 66, 412, ["dirty data 는 메모리에 있다", "fsync 완료도 없고 flush 도 아직이다"], "fg-va");
  crash += L.poly([[230, 142], [230, 188]], "fg-line fg-line-exc", "exc");
  crash += box(24, 198, 412, ["crash", "최근 data 의 저장을 보장할 수 없다"], "fg-exc");
  crash += box(24, 326, 412, ["즉시 할당도 data flush 와는 다르다", "preallocation 도 data 저장은 아니다"], "fg-os");
  crash += lines(452, ["performance 와 reliability 를 함께 본다.", "구체적인 consistency 는 22강에서 잇는다."]);
  F["dal-main"] = { title: "할당 시점이 바꾸는 것", legend: legend, steps: true, scenes: [
    { id: "1", label: "①", short: "미리 확보", caption: "preallocation 은 file 에 필요한 공간을 미리 확보해 연속 할당의 기회를 높인다.", svg: L.svg(W, H, timeline("pre")) },
    { id: "2", label: "②", short: "flush 때 할당", caption: "delayed allocation 은 write 때의 block 선택을 page flush 때로 미룬다.", svg: L.svg(W, H, timeline("delay")) },
    { id: "3", label: "③", short: "요청 합치기", caption: "여러 요청을 모으면 allocator 호출과 fragmentation 을 줄이고 짧게 살다 사라진 file 의 할당을 생략할 수 있다.", svg: L.svg(W, H, compare) },
    { id: "4", label: "④", short: "reliability", caption: "메모리에서 모으는 동안의 data 는 crash 에 취약하다. block 할당과 data 의 영속화를 구별한다.", svg: L.svg(W, H, crash) }
  ] };
  var core = title("공간을 고르는 시점");
  core += box(24, 68, 412, ["preallocation", "미리 공간 확보 → 나중에 write"], "fg-os");
  core += box(24, 200, 412, ["delayed allocation", "write → 모으기 → flush 때 할당"], "fg-va");
  core += box(24, 332, 412, ["공통 목표: 큰 연속 구간", "할당과 data 저장 완료는 다른 사건"], "fg-disk");
  F["dal-core"] = { title: "미리 잡기와 모아서 잡기", legend: legend, scenes: [{ id: "0", caption: "두 방법은 큰 연속 할당을 돕지만, 공간을 확보하는 시점과 data 가 저장되는 시점은 다르다.", svg: L.svg(W, H, core) }] };
  var inputs = [
    ["preallocation 사용, 충분한 빈 공간", "fallocate() 로 data block 여덟 개 확보", "그중 두 block 에만 내용을 write()", "아직 쓰지 않은 확보 공간을 센다"],
    ["delayed allocation 사용", "새 file, 할당 data block 없음", "새 block 두 개를 write()", "아직 flush 하지 않았다"],
    ["delayed allocation 사용", "임시 file 에 새 block 세 개 write()", "flush 전에 file 을 닫고 unlink", "다른 참조는 없다"],
    ["새 block 을 하나씩 쓰는 write() 세 번", "그 뒤에 flush 한 번", "flush 때 인접한 요청을 합치는 모델", "연속된 빈 공간이 충분하다"],
    ["write() 는 성공해서 반환했다", "data 는 아직 dirty memory 에만 있다", "flush · fsync 완료 전에 crash", "새 data 의 내구성을 판정한다"],
    ["슬라이드의 비율을 적용하는 가정 문제", "기준 throughput = 100 MB/s", "상대 개선율 = 30%", "개선 후 throughput (MB/s) = ?"]
  ];
  var answers = [6, 0, 0, 1, "보장 안 됨", 130];
  var results = [["8 − 2 = 6 blocks", "내용을 쓰기 전에 공간부터 확보했다"], ["할당된 data block = 0", "dirty memory 와 disk block 은 다르다"], ["data block 할당 요청 = 0", "flush 전에 없어져 할당을 생략한다"], ["할당 요청 = 1회", "block 세 개를 한 요청으로 모은다"], ["내구성: 보장 안 됨", "write 반환만으로 영속화를 뜻하지 않는다"], ["증가량 = 100 × 0.30 = 30 MB/s", "새 throughput = 100 + 30 = 130 MB/s"]];
  var qs = ["미리 확보한 공간 중 아직 내용을 쓰지 않은 block 은 몇 개인가?", "그림의 delayed file 에 현재 할당된 data block 수는?", "이 임시 file 의 data block 할당 요청은 모두 몇 번인가?", "이 모델에서 delayed allocation 의 allocator 요청 횟수는?", "그림의 crash 뒤에 새 data 의 저장이 보장되는가?", "가정한 개선 후 throughput 은 몇 MB/s 인가?"];
  var x = { title: "할당 시점과 crash 판정", legend: legend, scenes: [] };
  inputs.forEach(function (a, i) {
    var base = title("주어진 상태에서 다음 결과를 구한다") + box(24, 72, 412, a, "fg-reg");
    if (i < 5) base += L.poly([[230, 202], [230, 260]], "fg-line", "ink");
    x.scenes.push({ id: "q" + (i + 1), caption: "이 단계의 초기 상태와 사건만 주어졌다. 할당 여부와 내구성을 구별해 판정한다.", svg: L.svg(W, H, base + lines(294, ["결과 = ?"])) });
    x.scenes.push({ id: "a" + (i + 1), caption: results[i].join(". "), svg: L.svg(W, H, base + box(24, 320, 412, results[i], "fg-hlfill")) });
  });
  F["dal-x"] = x;
  P["dal-x"] = { fig: "dal-x", placeholder: "숫자", formatHint: "질문의 수를 정수로 적거나 보기를 고른다.", meta: { preallocated: 8, writtenInReserve: 2, writes: [1, 1, 1], baselineThroughput: 100, gain: 0.30 },
    steps: answers.map(function (v, i) { return { id: String(i + 1), answer: v, choices: i === 4 ? ["보장됨", "보장 안 됨"] : undefined, text: qs[i],
      ok: "맞다. " + results[i].join(". "), no: "할당 시점, dirty data, 저장장치 기록 완료를 구분한다. " + results[i].join(". ") }; }),
    summary: "preallocation 은 앞당기고 delayed allocation 은 미룬다. 둘 다 연속 할당을 돕지만 data 영속화는 별도로 판단한다." };
})(typeof window !== "undefined" ? window : globalThis);
