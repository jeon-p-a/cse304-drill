/* 22-1: size 는 block 수. v1/v2 는 설명용 전후 상태 이름이다.
 * 메모리의 준비 과정을 나눠 보인다. 중간 상태는 disk 완료를 뜻하지 않는다. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 600;
  var legend = [["disk", "disk 에 남은 값"], ["os", "메모리에서 준비한 dirty 값"], ["reg", "설명 · 아직 바꾸지 않은 값"], ["hl", "이번에 바꾼 칸 · 살펴볼 칸"], ["exc", "일부만 반영해 어긋난 값"]];
  function title(s) { return L.text(20, 30, s, "fg-t fg-t-b"); }
  function box(y, head, lines, cls) {
    return L.rect(20, y, 420, 88, cls || "fg-disk", 5) +
      L.text(34, y + 24, head, "fg-t fg-t-b") + L.lines(34, y + 49, lines, "fg-t", "start", 22);
  }
  function explain(change, read, result) {
    return L.rect(20, 380, 420, 200, "fg-reg", 5) +
      L.text(34, 404, "이번 변화 · " + change, "fg-t fg-t-b") +
      L.text(34, 434, "읽는 법", "fg-t fg-t-b") +
      L.lines(34, 458, read, "fg-t", "start", 24) +
      L.text(34, 558, "결과 · " + result, "fg-t fg-t-b");
  }
  function state(k, core) {
    var crash = k === 7, mem = k >= 2 && k <= 6;
    var size = k >= 2 ? 2 : 1, ptr = k >= 3 ? "[4, 5, null, null]" : "[4, null, null, null]";
    var bit = k >= 4 && !crash ? 1 : 0, data = k >= 5 && !crash;
    var o = box(64, "① I" + (k === 2 ? " (size 준비 중)" : k >= 3 ? "[v2]" : "[v1]") + " · inode 2 가 든 block",
      ["size = " + size + " block" + (size === 2 ? "s = 8 KB" : " = 4 KB"), "direct = " + ptr], mem ? "fg-os" : "fg-disk");
    if (k === 2) o += L.rect(28, 96, 404, 25, "fg-hl", 3);
    if (k === 3 || crash) o += L.rect(28, 121, 404, 26, "fg-hl", 3);
    o += L.rect(20, 168, 420, 88, crash ? "fg-exc" : k >= 4 ? "fg-os" : "fg-disk", 5) +
      L.text(34, 192, "② B[v" + (bit ? "2" : "1") + "] · data bitmap", "fg-t fg-t-b") +
      L.text(34, 215, "block 번호", "fg-t fg-t-sm") + L.text(34, 242, "0 = free · 1 = 사용 중", "fg-t fg-t-sm");
    for (var i = 0; i < 8; i++) {
      var x = 166 + i * 32;
      o += L.text(x + 14, 214, String(i), "fg-t fg-t-sm", "middle") +
        L.rect(x, 220, 28, 25, "fg-reg", 2) +
        L.text(x + 14, 238, String(i === 4 || i === 5 && bit ? 1 : 0), "fg-t fg-t-mono", "middle");
      if (i === 5 && (k === 4 || crash || core)) o += L.rect(x - 2, 218, 32, 29, "fg-hl", 3);
    }
    o += box(272, "③ data · 사용자 내용 (block 하나 = 4 KB)",
      ["block 4 = Da (기존 내용 · 그대로)", "block 5 = " + (data ? "Db (새 내용 4 KB)" : "옛 내용 (새 Db 없음)")], crash ? "fg-exc" : data ? "fg-os" : "fg-disk");
    if (k === 5) o += L.rect(28, 327, 404, 27, "fg-hl", 3);
    if (k === 6) [64, 168, 272].forEach(function(y) { o += L.rect(17, y - 3, 426, 94, "fg-hl", 5); });
    // core 는 목표 disk 상태를 보여 준다.
    return core ? o.replace(/fg-os/g, "fg-disk") : o;
  }
  var main = [
    ["초기 상태", "아직 disk 값은 그대로", ["I = inode block · B = data bitmap block", "v1 = 변경 전 · null = 연결한 block 없음", "Da = 기존 내용 · Db = 붙일 새 내용"], "size 1 · bit 5 는 0 · Db 없음",
      "기존 file 은 inode 2 와 block 4 하나를 쓰며 block 5 는 아직 free 인 상태다. 갈색 세 칸에서 size 1, bit 5 의 0, 기존 내용 Da 를 차례로 확인한다."],
    ["size 준비", "메모리의 size 만 1 → 2", ["size 는 block 수 · block 하나는 4 KB", "1 block + 1 block = 2 blocks", "pointer 는 다음 단계에서 채운다."], "file 크기 8 KB · disk 는 아직 옛 값",
      "메모리의 inode 에서 size 만 1 block 에서 2 blocks 로 늘렸으며 disk 는 아직 옛 값이다. 노란 size 줄과 아직 null 인 두 번째 pointer 를 비교해 크기 준비만 끝났음을 읽는다."],
    ["pointer 준비", "두 번째 pointer 를 null → 5", ["direct 의 숫자 = data block 번호", "[4, 5, null, null] 은 block 4 · 5 를 연결", "I[v2] = 새 size · pointer 를 담은 inode"], "같은 inode 2 · inode bitmap 은 그대로",
      "메모리의 두 번째 direct pointer 에 5 를 넣어 새 부분의 위치를 정했으며 inode number 는 계속 2 다. 노란 pointer 줄의 4 와 5 를 읽고 기존 block 4 를 유지하는지 확인한다."],
    ["bitmap 준비", "메모리의 bit 5 만 0 → 1", ["번호 아래 칸 하나 = 그 data block 의 bit", "왼쪽부터 b0 ~ b7 · 0 은 free · 1 은 사용 중", "B[v2] = 새 data bitmap block"], "00001000 → 00001100",
      "메모리의 data bitmap 에서 block 5 를 사용 중으로 표시해 다른 file 에 다시 주지 않게 한다. 번호 5 아래 노란 칸의 1 을 보고 기존 block 4 의 bit 도 1 인지 확인한다."],
    ["data 준비", "새 사용자 내용 Db 를 준비", ["Da = block 4 의 기존 내용 · 변경 없음", "Db = block 5 에 붙일 새 사용자 내용 4 KB", "보라색 dirty 값은 아직 메모리에 있다."], "I[v2] · B[v2] · Db 준비 완료",
      "block 5 에 붙일 새 사용자 내용 Db 를 메모리에 준비해 세 갱신 대상이 모두 갖춰졌다. 노란 data 줄에서 Db 4 KB 를 확인하고 보라색을 disk 완료로 읽지 않도록 한다."],
    ["쓰기 수", "세 block 을 disk 에 각각 기록해야 함", ["① inode block 1회 + ② bitmap block 1회", "metadata 2회 + ③ 새 data 1회 = 3회", "번호는 세는 순서 · 실제 완료 순서는 미정"], "전체 3회 · 읽기와 system call 수 제외",
      "준비한 inode · data bitmap · 새 data 는 서로 다른 block 이므로 disk 쓰기가 각각 필요하다. 노란 테두리 세 개를 세어 3회로 읽고 번호를 실제 완료 순서로 해석하지 않는다."],
    ["부분 반영", "I[v2] 만 disk 에 남은 뒤 crash", ["inode 는 5 를 참조 · bitmap 의 bit 5 는 0", "새 Db 도 없어 block 5 에는 옛 내용만 남음", "메모리 변경은 사라짐 · disk 값만 판정"], "참조와 할당 불일치 · 옛 내용 노출",
      "inode 만 새 값으로 남고 crash 가 나서 메모리의 bitmap 변경과 Db 는 사라진 상태다. 노란 pointer 5 와 붉은 bit 5 의 0 을 비교한 뒤 data 칸에 새 Db 가 없는지도 확인한다."]
  ];
  F["cc3-main"] = { title: "append 의 준비와 부분 반영", legend: legend, steps: true,
    scenes: main.map(function(a, i) { return {id: String(i+1), label: "①②③④⑤⑥⑦"[i], short:a[0], caption:a[4],
      svg:L.svg(W,H,title("①②③④⑤⑥⑦"[i]+" "+a[0])+state(i+1)+explain(a[1],a[2],a[3]),a[4])}; }) };
  var coreCap = "append 가 완성된 목표 disk 상태이며 inode · data bitmap · 새 data 가 모두 맞아야 한다. ① pointer 5 를 읽고 ② bit 5 의 1 과 ③ block 5 의 새 내용 Db 를 차례로 확인한다.";
  F["cc3-core"] = {title:"append 의 세 갱신 대상",legend:legend,scenes:[{id:"0",caption:coreCap,
    svg:L.svg(W,H,title("목표 disk · 기존 file 에 4 KB 추가")+state(6,true)+explain("서로 다른 세 block 을 함께 맞춤",[
      "읽기 순서 ① inode → ② bitmap → ③ data", "I = inode · B = data bitmap · v2 = 변경 후", "direct = block 번호 · null = 연결 없음"],"기존 Da 유지 · inode bitmap 변경 없음"),coreCap)}]};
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
  var answerCaps = [
    "기존 1 block 에 1 block 을 더해 새 size 는 2 blocks 로 계산했고 단위도 block 수로 유지했다. 노란 풀이 칸의 덧셈을 읽고 block 번호를 file 크기와 혼동하지 않았는지 확인한다.",
    "새 내용을 놓을 위치가 block 5 이므로 두 번째 direct pointer 를 5 로 바꾼 결과다. 노란 풀이에서 위치를 연결하는 값을 확인하고 file 크기나 inode number 를 넣지 않았는지 대조한다.",
    "왼쪽부터 번호를 붙인 bitmap 에서 bit 5 만 0 에서 1 로 바꿔 00001100 을 얻었다. 노란 풀이와 초기 문자열을 비교해 기존 block 4 의 1 은 유지했는지 확인한다.",
    "inode block 과 data bitmap block 및 새 data block 을 각각 쓰므로 합계는 3회다. 노란 풀이의 세 대상을 세고 그대로인 inode bitmap 과 Da 를 쓰기 목록에서 뺐는지 확인한다.",
    "write 와 close 가 반환해도 dirty block 이 cache 에 남을 수 있어 세 block 의 영속화는 보장되지 않는다. 노란 풀이를 읽고 주어진 조건에 별도의 영속 완료 보장이 있었는지 다시 확인한다."
  ];
  var x = { title: "append 의 갱신 대상을 예측한다", legend: legend, scenes: [] };
  questions.forEach(function (q, i) {
    var n = String(i + 1), body = title(q.title) + L.rect(20, 64, 420, 166, "fg-reg", 5) +
      L.lines(34, 94, q.given, "fg-t", "start", 32);
    x.scenes.push({ id: "q" + n, caption: "append 의 초기 상태와 이번 물음에 필요한 조건만 표시했으며 결과는 아직 채우지 않았다. 조건 상자를 한 줄씩 읽고 size 의 단위와 block 번호를 구별해 제목의 물음표를 예측한다.",
      svg: L.svg(W, H, body + L.text(24, 282, "읽는 법 · 주어진 값에서 물음표 하나를 구한다.", "fg-t"), q.title) });
    x.scenes.push({ id: "a" + n, caption: answerCaps[i],
      svg: L.svg(W, H, body + L.rect(20, 260, 420, 132, "fg-hlfill", 5) +
        L.lines(34, 292, q.result, "fg-t", "start", 28), "append 예측의 풀이") });
  });
  F["cc3-x"] = x;
  P["cc3-x"] = { fig: "cc3-x", placeholder: "답", formatHint: "숫자는 정수로, bitmap 은 8자리로 적는다.",
    steps: questions.map(function (q, i) { return { id: String(i + 1), text: q.text, answer: q.answer, choices: q.choices,
      meta: q.meta, ok: q.result.join(" "), no: "초기 상태와 세 갱신 대상에 다시 적용하자. " + q.result.join(" ") }; }),
    summary: "하나의 append 는 inode, data bitmap, data 의 갱신으로 나뉜다. 메모리에서 바뀌었다고 disk 에 모두 닿은 것은 아니다." };
})(typeof window !== "undefined" ? window : globalThis);
// 그림 아래의 빈 공간을 잘라 패널 · 본문에서 덜 줄어들게 한다(2026-12-05, Chrome 으로 잰 내용의 아래 끝 + 여백)
(function (g) {
  var T = {"cc3-x": 410};
  Object.keys(T).forEach(function (k) { g.FIGS[k].scenes.forEach(function (s) { s.svg = s.svg.replace(/viewBox="0 0 (\d+) \d+"/, 'viewBox="0 0 $1 ' + T[k] + '"'); }); });
})(typeof window !== "undefined" ? window : globalThis);
