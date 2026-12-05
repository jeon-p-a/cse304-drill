/* 22-3: 학습용 검사 흐름. 구현마다 pass 순서는 다를 수 있다.
 * 범위·사본·pointer 중복 처리·link count·lost+found 는 OSTEP 보충이다. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 600;
  var legend = [["disk", "disk 에 남은 검사 입력·결과"], ["os", "fsck 의 검사·재구성"], ["reg", "비교 정보·설명"], ["hl", "이번 검사·수정값"], ["exc", "잃은 내용과 scan 의 한계"]];
  function title(s) { return L.text(20, 30, s, "fg-t fg-t-b"); }
  function box(y, h, head, arr, cls) {
    return L.rect(20, y, 420, h, cls || "fg-reg", 5) + L.text(34, y + 27, head, "fg-t fg-t-b") +
      L.lines(34, y + 57, arr, "fg-t", "start", 28);
  }
  var flow = ["기본 범위", "inode 검사", "참조 수집", "1c 수정", "2b 수정", "이름 검사", "내용 한계", "scan 비용"];
  var stages = [
    {change:"동시 활동 없이 기본 범위를 확인",head:"superblock · file system 의 기본 정보",cls:"fg-disk",
      values:["mount 전 · file-system 활동 없음", "크기 · block 수로 pointer 의 유효 범위 확인", "예: block 5 도 유효 범위 안인지 검사해야 함", "보충: 손상 의심 시 superblock 사본 검토"],
      read:["superblock 은 크기와 block 수를 담는다.", "기본 범위를 알아야 뒤의 pointer 를 검사한다.", "사본 검토는 OSTEP 보충 · 아직 bit 수정 없음"],result:"기본 값 확인 → inode 검사로 이동",
      cap:"mount 전 동시 활동을 멈춘 상태에서 기본 범위를 확인하며 superblock 사본 검토는 OSTEP 보충이다. 노란 검사 칸에서 크기와 block 수가 뒤의 block 5 pointer 검사에 쓰일 기준임을 읽는다."},
    {change:"inode 와 pointer 의 유효성을 검사",head:"inode · file 종류와 data 위치",cls:"fg-os",
      values:["type = regular file / directory 등의 종류", "예: block 5 참조도 유효한지 먼저 검사", "쉽게 못 고치는 inode 는 suspect 로 초기화", "보충: 범위 밖 pointer 제거 · 중복 따로 처리"],
      read:["pointer 는 data block 번호를 담는 항목이다.", "suspect 는 손상이 의심되는 inode 다.", "검사를 통과한 참조만 다음 단계에서 모은다."],result:"손상 참조를 bitmap 의 근거로 쓰지 않음",
      cap:"각 inode 의 종류와 field 를 검사하고 쉽게 고치지 못하는 inode 는 초기화하며 pointer 범위와 중복 검사는 OSTEP 보충이다. 노란 칸의 block 5 참조도 유효성 확인 뒤에만 다음 단계로 넘김을 읽는다."},
    {change:"유효 참조를 모음 · 아직 bit 수정 없음",head:"U = 유효한 참조가 있는 data block 집합",cls:"fg-os",
      values:["inode → indirect block → data block 번호", "indirect block = data block 번호를 담는 block", "Case 1c: U = {4}", "Case 2b: U = {4,5} (두 case 는 독립)"],
      read:["중괄호 속 숫자 하나 = data block 번호", "5 가 U 에 있는지로 올바른 bit 값을 정한다.", "data bitmap 과 inode bitmap 은 별개다."],result:"Case 1c 에는 5 없음 · Case 2b 에는 5 있음",
      cap:"검사를 통과한 inode 와 간접 block 에서 실제 쓰는 data block 번호를 집합 U 로 모았다. 노란 칸의 Case 1c {4} 와 Case 2b {4,5} 를 비교하고 아직 bitmap 은 수정 전임을 읽는다."},
    {change:"Case 1c 의 bit 5 를 1 → 0",head:"참조 없는 할당을 해제한다",cls:"fg-os",
      values:["유효 참조 U = {4} · 5 는 U 에 없음", "현재 bitmap 의 bit 5 = 1 (사용 중)", "수정 뒤 bit 5 = 0 (free)", "block 4 의 bit = 1 은 그대로 유지"],
      read:["bitmap 칸 하나 = data block 하나의 사용 여부", "1 은 사용 중 · 0 은 free (재할당 가능)", "참조 없이 묶였던 공간이 풀린다."],result:"space leak 해소 · pointer 를 추측하지 않음",
      cap:"Case 1c 에서 유효 참조 집합에 5 가 없으므로 data bitmap 의 bit 5 를 1 에서 0 으로 고쳤다. 노란 수정값을 보고 참조 없는 할당을 해제해 space leak 을 없애는 방향인지 확인한다."},
    {change:"Case 2b 의 bit 5 를 0 → 1",head:"사용 중인 block 의 할당 표시를 채운다",cls:"fg-os",
      values:["유효 참조 U = {4,5} · 5 는 U 에 있음", "현재 bitmap 의 bit 5 = 0 (free)", "수정 뒤 bit 5 = 1 (사용 중)", "block 5 의 새 내용 Db 는 이미 disk 에 있음"],
      read:["이번 case 는 앞 case 에서 이어지는 상태가 아님", "5 를 참조하므로 bitmap 도 사용 중이어야 한다.", "Db = block 5 에 붙인 새 사용자 내용"],result:"다른 file 에 block 5 를 다시 줄 위험 해소",
      cap:"Case 2b 에서는 유효 참조 집합에 5 가 있으므로 data bitmap 의 bit 5 를 0 에서 1 로 고쳤다. 노란 수정값과 앞 case 의 반대 방향을 비교하고 새 내용 Db 는 이미 disk 에 있음을 확인한다."},
    {change:"directory 의 형식과 이름 참조를 대조",head:"이름 → inode 번호 · link count 는 참조 수",cls:"fg-os",
      values:["a → inode 7 · b → inode 7 · c → inode 7", "보충: 저장값 1 → 이름 참조 수 3 으로 맞춤", ". = 자신 · .. = 부모 · entry 의 할당도 검사", "보충: 이름만 잃은 inode 는 lost+found 연결"],
      read:["entry 하나 = 이름과 inode number 의 짝", "regular file 의 이름 a · b · c 를 하나씩 센다.", "lost+found 는 이름 잃은 inode 를 잇는 directory"],result:"link count 3 · Case 2c 의 Db 자동 연결 아님",
      cap:"directory 의 알려진 형식과 inode 연결을 검사하며 이름 참조 수와 link count 를 맞추는 것은 OSTEP 보충이다. 노란 칸에서 a · b · c 가 inode 7 을 가리키는 세 연결을 세어 3 으로 읽는다."},
    {change:"Case 2a 의 내용 복원 한계를 확인",head:"metadata 는 맞지만 새 Db 는 없다",cls:"fg-exc",
      values:["inode 는 block 5 참조 · bitmap 의 bit 5 = 1", "참조와 할당이 일치 → metadata 는 정상", "block 5 의 내용 = 옛 내용 (garbage)", "Db = 원했던 새 내용 · 그 사본도 log 도 없음"],
      read:["inode 와 bitmap 이 맞는지부터 확인한다.", "참조된 block 의 내용은 별도로 읽는다.", "옛 바이트에서 원했던 새 바이트를 알 수 없다."],result:"fsck 만으로 잃어버린 Db 복원 불가",
      cap:"Case 2a 의 inode 와 bitmap 은 이미 맞지만 새 Db 는 disk 에 없고 별도 사본도 주어지지 않았다. 붉은 칸에서 구조의 일치와 사용자 내용의 손실을 나누어 읽어 fsck 의 한계를 확인한다."},
    {change:"열거한 metadata 읽기만 누적",head:"빈 cache · 서로 다른 4 KB block 을 1회 읽음",cls:"fg-exc",
      values:["superblock 1 + inode table 8 = 9회", "9회 + indirect block 4 = 13회", "13회 + directory block 3 = 16회", "읽은 양 = 16개 × 4 KB/개 = 64 KB"],
      read:["수정 bit 수 대신 검사할 block 수를 센다.", "bitmap · 쓰기 · 사용자 data I/O 는 제외한다.", "바뀐 곳 기록이 없으면 넓은 scan 이 필요하다."],result:"이 모델은 16회 · 큰 volume 은 수분~수시간",
      cap:"변경 위치 기록이 없을 때 드는 scan 비용을 별도의 단순 모델로 세며 열거한 metadata 읽기만 포함한다. 노란 계산 칸의 9회 → 13회 → 16회 를 따라 읽고 수정 bit 수와 읽기 횟수를 구별한다."}
  ];
  function strip(active) {
    var o = "";
    flow.forEach(function(s,i) {
      var x = 20 + i * 53;
      o += L.rect(x, 54, 49, 30, i === active ? "fg-hlfill" : "fg-reg", 4) + L.text(x+24,75,"①②③④⑤⑥⑦⑧"[i],"fg-t","middle");
    });
    return o;
  }
  F["fsck-main"] = { title:"fsck 의 검사와 수정값",legend:legend,steps:true,
    scenes:stages.map(function(a,i) {
      var o = title("①②③④⑤⑥⑦⑧"[i]+" "+flow[i])+strip(i)+
        box(108,206,a.head,a.values,a.cls)+L.rect(17,105,426,212,"fg-hl",5)+
        L.rect(20,338,420,242,"fg-reg",5)+
        L.text(34,364,"이번 변화", "fg-t fg-t-b")+L.text(34,390,a.change,"fg-t")+
        L.text(34,424,"읽는 법", "fg-t fg-t-b")+L.lines(34,450,a.read,"fg-t","start",25)+
        L.text(34,558,"결과 · "+a.result,"fg-t fg-t-sm fg-t-b");
      return {id:String(i+1),label:"①②③④⑤⑥⑦⑧"[i],short:flow[i],caption:a.cap,svg:L.svg(W,H,o,a.cap)};
    })};
  var coreCap = "fsck 는 disk 에 남은 metadata 를 대조해 할당 표시와 이름 연결을 맞추며 사라진 사용자 바이트는 별도 문제다. ① 입력에서 ② 참조 집합을 모으고 ③ bitmap 의 bit 5 를 고치는 예를 화살표 순서로 읽는다.";
  F["fsck-core"] = { title:"file system checker 의 입력과 출력",legend:legend,scenes:[{id:"0",caption:coreCap,
    svg:L.svg(W,H,title("fsck · metadata 관계를 다시 맞춘다")+
      box(64,82,"① 입력 · crash 뒤 disk metadata",["inode · bitmap · directory"],"fg-disk")+
      L.poly([[230,148],[230,180]],"fg-line fg-line-os","os")+
      box(186,110,"② 검사 · 유효한 참조로 대조",["U = {4,5} (사용 중 data block 번호 집합)","bitmap 의 bit 5 는 0 → 1 이어야 함"],"fg-os")+
      L.poly([[230,298],[230,330]],"fg-line fg-line-os","os")+
      box(336,110,"③ 출력 · 일관된 metadata",["bit 5 = 1 → 다른 file 에 재할당 방지", "이름 a · b · c → inode 7 이면 link count 3"],"fg-disk")+
      L.rect(20,472,420,108,"fg-reg",5)+L.lines(34,498,["읽는 법 · 화살표는 입력 → 대조 → 수정 결과", "inode 는 file 정보 · bitmap 은 사용 여부", "전제: mount 전 · 한계: 새 Db 의 복원은 별개"],"fg-t","start",28),coreCap)}]};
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
  var answerCaps = [
    "유효한 참조 집합에 block 5 가 없어 bitmap 의 bit 5 를 0 으로 고쳐 참조 없는 할당을 해제했다. 노란 풀이와 입력의 {4} 를 대조해 사용자 내용을 추측하지 않고 할당 표시만 맞췄음을 확인한다.",
    "유효한 참조 집합에 block 5 가 있으므로 bitmap 의 bit 5 를 1 로 고쳐 재할당을 막았다. 노란 풀이와 입력의 {4,5} 를 대조해 앞 case 와 수정 방향이 반대인 이유를 확인한다.",
    "Case 2a 의 metadata 는 이미 맞지만 새 Db 의 사본이나 log 가 없어 잃은 사용자 내용을 복원할 수 없다. 노란 풀이에서 구조가 맞는다는 사실과 내용의 복원 가능성을 따로 판단했는지 확인한다.",
    "이름 a · b · c 가 모두 regular-file inode 7 을 참조하므로 link count 는 3 으로 고쳤다. 노란 풀이에서 이름을 하나씩 세고 저장된 옛 값 1 을 그대로 믿지 않았는지 확인한다.",
    "열거한 서로 다른 block 을 한 번씩 읽는 모델에서 1 + 8 + 4 + 3 으로 읽기 I/O 16회 를 얻었다. 노란 풀이를 따라가며 bitmap 읽기나 수정 쓰기를 이 합계에 더하지 않았는지 확인한다."
  ];
  var x = { title: "검사 결과와 scan 비용을 예측한다", legend: legend, scenes: [] };
  qs.forEach(function (q, i) {
    var n = String(i + 1), body = title(q.title) + L.rect(20, 64, 420, 180, "fg-disk", 5) + L.lines(34, 96, q.given, "fg-t", "start", 34);
    x.scenes.push({ id: "q" + n, caption: "이번 물음에 필요한 disk 상태 또는 scan 모델을 제시했으며 수정 결과는 아직 표시하지 않았다. 조건 상자에서 참조 집합과 현재 bit 값 또는 세어야 할 block 종류를 구별해 결과를 예측한다.", svg: L.svg(W, H,
      body + L.text(24, 294, "읽는 법 · 조건에서 참조 또는 세는 범위를 찾는다.", "fg-t"), "fsck 예측 문제") });
    x.scenes.push({ id: "a" + n, caption: answerCaps[i], svg: L.svg(W, H,
      body + L.rect(20, 274, 420, 150, "fg-hlfill", 5) + L.lines(34, 308, q.result, "fg-t", "start", 34), "fsck 예측 풀이") });
  });
  F["fsck-x"] = x;
  P["fsck-x"] = { fig: "fsck-x", placeholder: "답", formatHint: "숫자는 정수로 적는다.",
    steps: qs.map(function (q, i) { return { id: String(i + 1), text: q.text, answer: q.answer, choices: q.choices, meta: q.meta,
      ok: q.result.join(" "), no: "fsck 가 신뢰할 정보와 검사 범위를 다시 보자. " + q.result.join(" ") }; }),
    summary: "fsck 는 유효한 inode 참조로 bitmap 을 재구성하고 directory 연결도 확인한다. 사용자 내용 복원은 보장하지 못하며, 변경량이 적어도 넓은 범위의 scan 이 필요하다." };
})(typeof window !== "undefined" ? window : globalThis);
// 그림 아래의 빈 공간을 잘라 패널 · 본문에서 덜 줄어들게 한다(2026-12-05, Chrome 으로 잰 내용의 아래 끝 + 여백)
(function (g) {
  var T = {"fsck-x": 450};
  Object.keys(T).forEach(function (k) { g.FIGS[k].scenes.forEach(function (s) { s.svg = s.svg.replace(/viewBox="0 0 (\d+) \d+"/, 'viewBox="0 0 $1 ' + T[k] + '"'); }); });
})(typeof window !== "undefined" ? window : globalThis);
