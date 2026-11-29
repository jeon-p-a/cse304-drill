/* 22-3 p.13~18, OSTEP 42.2 (한국어판 45.2).
 * main 은 학습용 검사 흐름이며 특정 구현의 pass 순서를 단정하지 않는다.
 * 예측의 I/O 는 명시된 서로 다른 metadata block 을 한 번씩 읽는 단순 모델. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 520;
  var legend = [["disk", "검사할 disk metadata"], ["os", "검사·재구성"], ["hl", "현재 검사"], ["exc", "복구의 한계"]];
  function title(s) { return L.text(20, 30, s, "fg-t fg-t-b"); }
  function box(y, h, head, arr, cls) {
    return L.rect(20, y, 420, h, cls || "fg-reg", 5) + L.text(34, y + 27, head, "fg-t fg-t-b") +
      L.lines(34, y + 57, arr, "fg-t", "start", 28);
  }
  var flow = ["격리 · superblock", "inode 상태 · pointer", "bitmap 재구성", "directory · link count", "한계 · scan 비용"];
  function strip(active) {
    var out = "";
    flow.forEach(function (s, i) {
      var y = 62 + i * 48;
      out += L.rect(20, y, 420, 38, i === active ? "fg-hlfill" : "fg-reg", 4) + L.text(34, y + 25, (i + 1) + ". " + s, "fg-t" + (i === active ? " fg-t-b" : ""));
    });
    return out;
  }
  var details = [
    ["실행 전제 : mount 전, 동시 활동 없음", "보충: superblock 크기·block 수를 검사.", "보충: 손상 의심 시 superblock 사본 검토.", "실제 pass 순서는 구현마다 다를 수 있다."],
    ["inode 의 type 과 field 가 유효한지 본다.", "복구하기 어려운 inode 는 suspect 로 초기화.", "보충: 범위 밖·중복 pointer 도 검사한다.", "검증된 inode 참조를 다음 판정에 쓴다."],
    ["inode · indirect block 에서 참조를 모은다.", "참조 집합으로 올바른 bitmap 을 재구성한다.", "1c : bit 5 를 0 으로 → 누수 해소", "2b : bit 5 를 1 로 → 재할당 방지"],
    ["directory 는 알려진 형식이라 검사 가능하다.", "'.' · '..' 와 참조 inode 의 할당을 확인한다.", "보충: 이름 참조와 link count 를 대조한다.", "보충: 이름 없는 inode → lost+found."],
    ["Case 2a : I/B 는 일치, 내용은 garbage.", "fsck 는 잃은 새 사용자 내용을 알 수 없다.", "변경 위치 기록 없이 전체 metadata 를 찾는다.", "큰 volume 은 scan 에 수분~수시간이 든다."]
  ];
  F["fsck-core"] = { title: "disk metadata 의 내부 일관성을 복원한다", legend: legend,
    scenes: [{ id: "0", caption: "fsck 는 활동이 멈춘 file system 의 metadata 를 검사·수정하지만 잃은 사용자 내용을 재생성하지 못한다.",
      svg: L.svg(W, H, title("fsck : metadata 를 다시 맞춘다") +
        box(64, 82, "입력 : disk metadata", ["inode · bitmap · directory"], "fg-disk") +
        L.poly([[230, 148], [230, 180]], "fg-line fg-line-os", "os") +
        box(186, 82, "검사 · 재구성", ["참조와 할당 표시, 이름 연결을 대조"], "fg-os") +
        L.poly([[230, 270], [230, 302]], "fg-line fg-line-os", "os") +
        box(308, 82, "출력 : 내부적으로 일관된 metadata", ["사용자 data 의 올바름은 별도 문제"], "fg-disk") +
        L.lines(24, 440, ["전제 : mount 전, 동시 file-system 활동 없음", "한계 : Case 2a 의 새 Db 를 되살릴 수 없음"], "fg-t", "start", 28), "fsck 입력과 출력") }] };
  F["fsck-main"] = { title: "fsck 의 검사 흐름과 한계", legend: legend, steps: true,
    scenes: details.map(function (a, i) { return { id: String(i + 1), label: ["①", "②", "③", "④", "⑤"][i], short: flow[i],
      caption: ["① mount 전 활동을 멈추고 검사한다. 보충(OSTEP 42.2 / 한국어판 45.2): superblock 기본 값 검사·사본 대체.", "② inode 의 상태를 검사한다. 보충(OSTEP 42.2 / 한국어판 45.2): 범위 밖·중복 pointer 검사.", "③ inode 참조를 기준으로 할당 bitmap 의 불일치를 고친다.", "④ directory 형식과 inode 연결을 검사한다. 보충(OSTEP 42.2 / 한국어판 45.2): link count 수정·lost+found 연결.", "⑤ metadata 를 맞추어도 사용자 내용 복원과 전체 scan 비용의 문제는 남는다."][i],
      svg: L.svg(W, H, title("학습용 흐름 : " + flow[i]) + strip(i) + L.rect(20, 328, 420, 168, i === 4 ? "fg-exc" : "fg-os", 5) +
        L.lines(34, 358, a, "fg-t", "start", 34), "fsck 검사 단계 " + (i + 1)) }; }) };
  var qs = [
    { title: "① 재구성한 bit 5 = ?", given: ["유효한 inode 의 참조 집합 = {4}", "현재 bitmap[5] = 1", "다른 inode 도 5 를 참조하지 않는다."],
      result: ["참조 집합에 5 가 없다.", "bitmap[5] = 0 으로 고친다.", "참조 없는 할당을 해제한다."], answer: 0,
      text: "Case 1c. 유효한 inode 는 block 4 만 참조한다. fsck 뒤 bitmap[5] 는?", meta: { refs: [4], oldAllocated: [4, 5], block: 5 } },
    { title: "② 재구성한 bit 5 = ?", given: ["유효한 inode 의 참조 집합 = {4, 5}", "현재 bitmap[5] = 0", "inode 와 pointer 의 유효성은 확인했다."],
      result: ["참조 집합에 5 가 있다.", "bitmap[5] = 1 로 고친다.", "free 표시로 인한 재할당을 막는다."], answer: 1,
      text: "Case 2b. 유효한 inode 는 4 와 5 를 참조한다. fsck 뒤 bitmap[5] 는?", meta: { refs: [4, 5], oldAllocated: [4], block: 5 } },
    { title: "③ 새 사용자 내용 Db 의 복원 = ?", given: ["Case 2a : 새 I 와 B 는 disk 에 있다.", "block 5 에는 그 주소의 옛 내용만 있다.", "새 Db 의 사본이나 log 는 주어지지 않았다."],
      result: ["metadata 사이의 할당 정보는 이미 맞는다.", "잃은 사용자 내용의 값은 알 수 없다.", "fsck 만으로 Db 복원 : 불가"], answer: "불가", choices: ["가능", "불가"],
      text: "Case 2a 의 disk 상태만 보고 fsck 가 잃어버린 새 사용자 내용 Db 를 복원할 수 있는가?", meta: { referenced: true, allocated: true, newData: false, copy: false } },
    { title: "④ 수정할 link count = ?", given: ["유효한 regular-file inode = 7", "서로 다른 이름 a, b, c 가 모두 7 을 참조", "다른 참조는 없고 기록된 link count 는 1"],
      result: ["이름 참조 수 = a + b + c", "이름 참조 수 = 3", "inode 7 의 link count 를 3 으로 고친다."], answer: 3,
      text: "regular file inode 7 을 a, b, c 세 directory entry 가 가리킨다. 올바른 link count 는?", meta: { target: 7, entries: [["a", 7], ["b", 7], ["c", 7]], recorded: 1 } },
    { title: "⑤ 단순 scan 모델의 읽기 I/O = ?", given: ["초기 cache 는 비어 있다. block = 4 KiB.", "superblock 1개 / inode table 8개", "indirect block 4개 / directory block 3개", "모두 별개다. 열거한 block 만 1회 읽는다."],
      result: ["읽기 I/O = 1 + 8 + 4 + 3", "읽기 I/O = 16 회", "bitmap · 쓰기 · 사용자 data I/O 는 제외."], answer: 16,
      text: "서로 다른 super 1, inode-table 8, indirect 4, directory 3 blocks 를 한 번씩 읽는다. 읽기 I/O 는 몇 회인가?", meta: { groups: [1, 8, 4, 3], blockKiB: 4, reread: false } }
  ];
  var x = { title: "검사 결과와 scan 비용을 예측한다", legend: legend, scenes: [] };
  qs.forEach(function (q, i) {
    var n = String(i + 1), body = title(q.title) + L.rect(20, 64, 420, 180, "fg-disk", 5) + L.lines(34, 96, q.given, "fg-t", "start", 34);
    x.scenes.push({ id: "q" + n, caption: "주어진 disk 상태 또는 비용 모델에 fsck 의 검사 규칙을 적용한다.", svg: L.svg(W, H,
      body + L.text(24, 294, "결과를 먼저 예측하라.", "fg-t"), "fsck 예측 문제") });
    x.scenes.push({ id: "a" + n, caption: q.result.join(" "), svg: L.svg(W, H,
      body + L.rect(20, 274, 420, 150, "fg-hlfill", 5) + L.lines(34, 308, q.result, "fg-t", "start", 34), "fsck 예측 풀이") });
  });
  F["fsck-x"] = x;
  P["fsck-x"] = { fig: "fsck-x", placeholder: "답", formatHint: "숫자는 정수로 적는다.",
    steps: qs.map(function (q, i) { return { id: String(i + 1), text: q.text, answer: q.answer, choices: q.choices, meta: q.meta,
      ok: q.result.join(" "), no: "fsck 가 신뢰할 정보와 검사 범위를 다시 보자. " + q.result.join(" ") }; }),
    summary: "fsck 는 유효한 inode 참조로 bitmap 을 재구성하고 directory 연결도 확인한다. 사용자 내용 복원은 보장하지 못하며, 변경량이 적어도 넓은 범위의 scan 이 필요하다." };
})(typeof window !== "undefined" ? window : globalThis);
