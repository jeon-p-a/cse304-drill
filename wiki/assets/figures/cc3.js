/* 22-1: p.2~7, OSTEP 42.1 (한국어판 45.1). I/B/D 는 별개의 disk block.
 * size 는 이 예제에서 block 단위, bitmap 문자열은 왼쪽부터 b0..b7.
 * q 장면은 아직 묻지 않은 갱신 결과를 표시하지 않는다. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  var legend = [["disk", "disk 에 남은 값"], ["os", "메모리의 dirty block"], ["hl", "이번 갱신"], ["exc", "부분 반영"]];
  function title(s) { return L.text(20, 30, s, "fg-t fg-t-b"); }
  function box(y, head, lines, cls) {
    return L.rect(20, y, 420, 88, cls || "fg-disk", 5) +
      L.text(34, y + 24, head, "fg-t fg-t-b") + L.lines(34, y + 49, lines, "fg-t", "start", 22);
  }
  function foot(arr) { return L.lines(24, 424, arr, "fg-t", "start", 26); }
  function blocks(mem) {
    var c = mem ? "fg-os" : "fg-disk";
    return box(64, "I[v2] : inode 2 가 든 block", ["size = 2 blocks", "direct = [4, 5, null, null]"], c) +
      box(168, "B[v2] : data bitmap block", ["block 4 = 사용 중", "block 5 = 사용 중"], c) +
      box(272, "Db : 새 data block 5", ["새 사용자 내용 4 KiB", "기존 block 4 (Da) 는 그대로"], c);
  }
  function scene(id, short, caption, body) {
    return { id: String(id), label: ["①", "②", "③", "④"][id - 1], short: short, caption: caption, svg: L.svg(W, H, body, caption) };
  }
  F["cc3-core"] = { title: "append 한 번에 바뀌는 세 블록", legend: legend,
    scenes: [{ id: "0", caption: "inode, data bitmap, 새 data block 을 함께 갱신해야 append 결과가 온전하다.",
      svg: L.svg(W, H, title("append 4 KiB : 목표 disk 상태") + blocks(false) +
        foot(["한 append → 서로 다른 세 블록 갱신", "세 쓰기 전체의 atomic 전환이 필요하다."]), "append 의 세 갱신 대상") }] };
  F["cc3-main"] = { title: "메모리의 갱신과 disk 의 갱신", legend: legend, steps: true,
    scenes: [
      scene(1, "이전 상태", "① inode 2 는 block 4 만 가리키며 block 5 는 아직 free 다.",
        title("① append 전 : disk 의 I[v1], B[v1]") +
        box(64, "inode 2 (이미 할당됨)", ["size = 1 block", "direct = [4, null, null, null]"]) +
        box(168, "data bitmap B[v1]", ["block 4 = 사용 중", "block 5 = free"]) +
        box(272, "data region", ["block 4 = Da", "block 5 = 이전 내용 (새 Db 아님)"]) +
        foot(["inode bitmap 은 이미 inode 2 를 표시한다.", "기존 file 에 붙이므로 새 inode 는 없다."])),
      scene(2, "메모리", "② 메모리에서 size, pointer, bitmap 을 바꾸고 새 사용자 내용을 준비한다.",
        title("② append 후 : 메모리의 dirty block") + blocks(true) +
        foot(["size 는 이 예제에서 block 수다.", "메모리 갱신만으로는 전원 손실을 못 견딘다."])),
      scene(3, "세 쓰기", "③ 세 블록을 각각 disk 에 써야 하며 p.7 의 목록은 실행 순서 보장이 아니다.",
        title("③ 서로 다른 세 쓰기 요청") + blocks(true) +
        foot(["I[v2] · B[v2] · Db 를 각각 disk 에 쓴다.", "write() 한 번과 block 쓰기 한 번은 다르다.", "이 예제는 읽기 I/O 를 세지 않는다."])),
      scene(4, "부분 반영", "④ inode 만 disk 에 닿고 crash 나면 inode 와 bitmap 이 서로 다른 상태를 말한다.",
        title("④ 예 : inode 만 닿은 뒤 crash") +
        box(64, "disk : I[v2] 는 새 상태", ["size = 2 blocks", "direct = [4, 5, null, null]"], "fg-hlfill") +
        box(168, "disk : B[v1] 은 옛 상태", ["block 4 = 사용 중", "block 5 = free"], "fg-exc") +
        box(272, "disk : block 5 는 옛 내용", ["메모리의 Db 는 사라졌다.", "inode 는 아직 free 인 block 을 가리킨다."], "fg-exc") +
        foot(["세 쓰기 중 일부만 살아남을 수 있다.", "다음 소주제에서 여섯 경우를 모두 판정한다."]))
    ] };
  var questions = [
    { title: "① 새 size = ? (blocks)", given: ["초기 file 크기 = 1 block", "추가하는 양 = 1 block", "size 는 block 수로 표시한다."], result: ["새 size = 1 + 1", "새 size = 2 blocks"], answer: 2,
      text: "1 block file 에 1 block 을 append 한다. 새 size 는 몇 blocks 인가?", meta: { oldBlocks: 1, appendBlocks: 1 } },
    { title: "② 두 번째 direct pointer = ?", given: ["첫 번째 direct pointer = 4", "새 data 를 넣을 free block = 5", "두 번째 direct pointer 는 현재 null 이다."], result: ["새 data block 을 가리킨다.", "두 번째 direct pointer = 5"], answer: 5,
      text: "새 data 를 block 5 에 놓는다. 두 번째 direct pointer 의 값은?", meta: { allocatedBlock: 5 } },
    { title: "③ 새 data bitmap = ?", given: ["왼쪽부터 b0, b1, …, b7 이다.", "기존 bitmap = 00001000", "block 5 를 새로 할당한다."], result: ["b5 를 0 에서 1 로 바꾼다.", "새 bitmap = 00001100"], answer: "00001100",
      text: "왼쪽부터 b0..b7 인 00001000 에서 block 5 를 할당한다. 새 8자리 bitmap 은?", meta: { bits: "00001000", allocate: 5 } },
    { title: "④ 서로 다른 block 쓰기 수 = ?", given: ["dirty : inode 가 든 block", "dirty : data bitmap block", "dirty : 새 data block", "inode bitmap 과 Da 는 그대로다."], result: ["inode block 쓰기 + bitmap block 쓰기", "+ data block 쓰기", "합계 = 3 회"], answer: 3,
      text: "읽기를 빼고 I[v2], B[v2], Db 를 각각 한 번씩 쓴다. block 쓰기는 몇 회인가?", meta: { changed: ["inode", "data bitmap", "data"] } },
    { title: "⑤ write · close 뒤의 보장 = ?", given: ["write() 와 close() 가 반환했다.", "dirty block 은 cache 에 머물 수 있다.", "추가 영속화 보장은 주어지지 않았다."], result: ["반환은 모든 block 의 disk 도달 증거가 아니다.", "세 block 의 영속화 : 보장 안 됨"], answer: "보장 안 됨", choices: ["보장됨", "보장 안 됨"],
      text: "write() 와 close() 의 반환만으로 세 block 모두의 disk 영속화가 보장되는가?", meta: { durableGuarantee: false } }
  ];
  var x = { title: "append 의 갱신 대상을 예측한다", legend: legend, scenes: [] };
  questions.forEach(function (q, i) {
    var n = String(i + 1), body = title(q.title) + L.rect(20, 64, 420, 166, "fg-reg", 5) +
      L.lines(34, 94, q.given, "fg-t", "start", 32);
    x.scenes.push({ id: "q" + n, caption: "주어진 초기 상태와 조건으로 물음표를 채운다.",
      svg: L.svg(W, H, body + L.text(24, 282, "이 조건에서 결과를 예측하라.", "fg-t"), q.title) });
    x.scenes.push({ id: "a" + n, caption: q.result.join(" "),
      svg: L.svg(W, H, body + L.rect(20, 260, 420, 132, "fg-hlfill", 5) +
        L.lines(34, 292, q.result, "fg-t", "start", 28), "append 예측의 풀이") });
  });
  F["cc3-x"] = x;
  P["cc3-x"] = { fig: "cc3-x", placeholder: "답", formatHint: "숫자는 정수로, bitmap 은 8자리로 적는다.",
    steps: questions.map(function (q, i) { return { id: String(i + 1), text: q.text, answer: q.answer, choices: q.choices,
      meta: q.meta, ok: q.result.join(" "), no: "초기 상태와 세 갱신 대상에 다시 적용하자. " + q.result.join(" ") }; }),
    summary: "하나의 append 는 inode, data bitmap, data 의 갱신으로 나뉜다. 메모리에서 바뀌었다고 disk 에 모두 닿은 것은 아니다." };
})(typeof window !== "undefined" ? window : globalThis);
