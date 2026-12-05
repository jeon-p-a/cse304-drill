/* 21-7 · 슬라이드 p.22~23. allocator 요청과 data I/O 는 따로 센다. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 640;
  var legend = [["va", "메모리에만 있는 dirty data"], ["os", "확보한 공간 · 할당 상태"], ["disk", "저장장치에 내린 data"], ["exc", "기록 전 crash"], ["reg", "조건 · 아직 기록하지 않은 자리"], ["hl", "이번에 쓴 칸 · 바뀐 값"]];
  function title(s) { return L.text(24, 30, s, "fg-t fg-t-b"); }
  function lines(y, a) { return L.lines(24, y, a, "fg-t", "start", 25); }
  function box(x, y, w, a, cls) {
    return L.rect(x, y, w, 24 + a.length * 25, cls, 4) + L.lines(x + 12, y + 26, a, "fg-t", "start", 25);
  }
  function guide(change,reading,result) {
    return L.rect(24,414,412,204,"fg-reg",5)+L.text(36,440,"이번 변화","fg-t fg-t-b")+
      L.text(36,464,change)+L.text(36,493,"읽는 법","fg-t fg-t-b")+
      L.lines(36,517,reading,"fg-t","start",24)+L.rect(30,577,400,32,"fg-hlfill",3)+L.text(36,599,result,"fg-t fg-t-b");
  }
  function reserve(written) {
    var o=title(written?"② 확보 범위 안에 2 blocks 쓰기":"① fallocate() 로 공간 먼저 확보");
    o+=lines(68,["한 칸 = 확보한 data block 하나", "fallocate() = file 공간을 미리 확보하는 호출"]);
    for(var i=0;i<8;i++) o+=L.rect(38+i*48,114,46,42,written&&i<2?"fg-hlfill":"fg-os",2)+L.text(61+i*48,141,written&&i<2?"쓴 곳":"확보","fg-t","middle");
    if(!written)o+=L.rect(35,111,388,48,"fg-hl",3);
    o+=box(24,197,412,written?["확보량 = 8 blocks (그대로)","내용을 쓴 양 = 2 blocks", "아직 쓰지 않은 확보량 = 8 − 2 = 6 blocks"]:["확보량 = 8 blocks", "내용을 쓴 양 = 0 blocks", "아직 쓰지 않은 확보량 = 8 blocks"],"fg-os");
    o+=L.text(24,356,"이 시점에는 저장장치 기록을 마친 것이 아니다.");
    return o+guide(written?"확보량은 유지하고 두 칸에 내용을 썼다.":"앞으로 쓸 8 blocks 의 공간을 확보했다.",written?["노란 두 칸은 이번에 내용을 쓴 부분이다.","보라색 여섯 칸도 이미 확보한 공간이다.","공간 선택과 data 기록 완료는 따로 센다."]:["보라색은 공간 확보이며 data 저장이 아니다.","필요량을 알 때 큰 범위를 먼저 고른다.","연속성은 사용 가능한 빈 공간에도 달려 있다."],written?"결과: 확보 8 · 쓴 곳 2 · 아직 안 쓴 곳 6":"결과: 공간은 확보했지만 내용은 아직 없다");
  }
  function three(y,cls,labels) {
    var o="";
    ["A","B","C"].forEach(function(s,i){o+=L.rect(56+i*120,y,108,40,cls,3)+L.text(110+i*120,y+26,labels?labels[i]:s,"fg-t","middle");});
    return o;
  }
  function delay(stage) {
    var o=title(["③ write 세 번을 메모리에 모은다", "④ flush 때 block 을 함께 고른다", "⑤ 선택한 block 에 data 를 내린다"][stage]);
    o+=L.text(24,70,"메모리: A · B · C 는 인접한 새 block 의 내용");
    o+=three(84,stage===2?"fg-va fg-off":"fg-va");
    o+=L.text(24,155,"dirty = 아직 장치에 내리지 않은 메모리 data");
    o+=box(24,178,412,stage===0?["dirty data = 3 blocks", "할당 data block = 0", "지연 모형의 할당 요청 누계 = 0회"]:stage===1?["dirty data = 3 blocks", "할당 data block = 3", "지연 모형의 할당 요청 누계 = 1회"]:["기록 뒤 dirty data = 0 blocks", "할당 data block = 3", "할당 요청 누계 = 1회 (그대로)"],stage===2?"fg-os":"fg-hlfill");
    if(stage===2) o+=L.poly([[230,284],[230,314]],"fg-line","disk");
    o+=L.text(24,311,stage===0?"저장장치: 아직 고른 data block 없음":stage===1?"저장장치: 자리만 선택, 내용은 아직 기록 전":"", "fg-t");
    o+=three(329,stage===2?"fg-disk":"fg-reg",stage===0?["미선택","미선택","미선택"]:stage===1?["A 용 자리","B 용 자리","C 용 자리"]:null);
    if(stage===2)o+=L.rect(52,325,356,48,"fg-hl",3);
    return o+guide(stage===0?"세 write 의 data 를 dirty memory 에 모았다.":stage===1?"모인 3 blocks 의 자리를 요청 1회로 골랐다.":"A · B · C 를 저장장치로 내렸다.",stage===0?["파란 한 칸 = 새 data block 하나다.","메모리에 3 blocks 가 있어도 할당량은 0 이다.","block 선택은 page flush 시점까지 기다린다."]:stage===1?["allocator 는 빈 block 을 고르는 코드다.","즉시 모형은 write 마다 요청해 모두 3회다.","요청 수 1 과 할당량 3 을 구별한다."]:["화살표는 메모리에서 장치로 내리는 순서다.","갈색은 실제로 내린 data, 회색은 기록 전이다.","할당과 기록은 다른 사건이다."],stage===0?"결과: dirty 3 · 할당 0 · 요청 0":stage===1?"결과: dirty 3 · 할당 3 · 요청 1":"결과: 기록 뒤 dirty 0 · 할당 3 · 요청 1");
  }
  function drop() {
    var o=title("⑥ 다른 갈래: flush 전에 임시 file 삭제");
    o+=L.text(24,70,"세 write 뒤: dirty 3 blocks · 아직 할당 없음");
    o+=three(86,"fg-va");
    o+=L.poly([[230,129],[230,163]],"fg-line","ink");
    o+=box(24,173,412,["close 뒤 unlink, 다른 참조도 없음", "unlink = directory 에서 file 이름 제거", "file 이 사라져 dirty data 를 버린다"],"fg-reg");
    o+=box(24,305,412,["data block 할당 생략 → 요청 누계 0회"],"fg-hlfill");
    return o+guide("쓸 필요가 없어진 임시 data 를 버렸다.",["정상 flush 경로 대신 삭제한 경우다.","닫기만 한 것이 아니라 모든 참조가 없다.","고를 block 이 필요 없어 요청도 생략한다."],"결과: 이 임시 file 의 할당 요청은 0회");
  }
  function crash() {
    var o=title("⑦ 다른 갈래: 기록 전 crash");
    o+=L.text(24,70,"세 write 는 반환, data 는 dirty memory 에만");
    o+=three(86,"fg-va");
    o+=L.poly([[230,129],[230,170]],"fg-line fg-line-exc","exc");
    o+=box(24,180,412,["crash (flush · fsync 완료 전)","fsync = file 의 저장 완료를 기다리는 호출"],"fg-exc");
    o+=box(24,300,412,["공간 확보 여부와 별개로 판단", "최신 data 의 저장: 보장 안 됨"],"fg-hlfill");
    return o+guide("메모리에만 있는 상태에서 실행이 끊겼다.",["파란 세 칸은 아직 장치에 기록하지 않았다.","빨간 화살표는 정상 기록 전 crash 다.","즉시 할당 · 미리 확보도 data 저장은 아니다."],"결과: write 반환만으로 내구성 보장 안 됨");
  }
  var caps=[
    "fallocate() 로 앞으로 쓸 공간 8 blocks 를 먼저 확보했다. 노란 테두리 안의 보라색 여덟 칸을 세고 내용은 아직 쓰지 않았으므로 공간 확보와 저장 완료가 다름을 확인한다.",
    "확보해 둔 범위 중 두 block 에 내용을 썼으며 전체 확보량은 8 blocks 그대로다. 노란 두 칸과 보라색 여섯 칸을 따로 세며 아직 쓰지 않은 확보 공간이 6 blocks 임을 본다.",
    "새 file 의 write 세 번이 A · B · C 를 dirty memory 에 모았지만 data block 은 아직 고르지 않았다. 파란 세 칸과 노란 상태표를 비교하며 dirty 양 3 과 할당량 0 을 구별한다.",
    "flush 를 시작하며 모아 둔 3 blocks 의 자리를 한 요청으로 골랐다. 노란 상태표의 요청 누계 1회와 할당량 3 blocks 를 따로 읽고 장치 칸에는 아직 내용이 기록되지 않았음을 본다.",
    "선택한 device block 에 A · B · C 를 내린 뒤 dirty 양이 0 이 됐다. 메모리에서 장치로 가는 화살표와 노란 테두리의 갈색 세 칸을 따라가며 할당 뒤 기록이 일어남을 본다.",
    "이번에는 정상 flush 대신 임시 file 을 닫고 삭제했으며 다른 참조도 없어 dirty data 를 버렸다. 노란 생략 칸을 보고 아직 필요하지 않았던 data block 할당 요청이 0회로 남음을 확인한다.",
    "write 는 반환했지만 data 가 메모리에만 있는 시점에서 crash 가 발생했다. 파란 세 칸에서 빨간 경로를 따라가며 공간을 확보했는지와 별개로 최신 내용의 저장을 보장할 수 없음을 본다."
  ];
  var drawings=[reserve(false),reserve(true),delay(0),delay(1),delay(2),drop(),crash()];
  F["dal-main"]={title:"할당 시점이 바꾸는 것",legend:legend,steps:true,scenes:drawings.map(function(svg,i){return {id:String(i+1),label:"①②③④⑤⑥⑦"[i],short:["공간 확보","범위 안 쓰기","dirty 모으기","block 선택","data 기록","임시 file 삭제","crash"][i],caption:caps[i],svg:L.svg(W,H,svg)};})};
  var core=title("공간 선택과 data 기록을 따로 읽는다");
  core+=box(24,62,412,["① preallocation: fallocate() → write", "앞으로 쓸 공간을 먼저 확보한다"],"fg-os");
  core+=box(24,173,412,["② delayed allocation: write → 모으기", "dirty data 를 모아 flush 때 block 을 고른다"],"fg-va");
  core+=L.poly([[230,251],[230,286]],"fg-line","disk");
  core+=box(24,296,412,["③ data writeback: 고른 block 에 기록", "공간을 고른 다음 실제 data 를 내린다"],"fg-disk");
  core+=lines(431,["읽는 법: ① 과 ② 의 공간 선택 시점을 비교", "③ 은 공간 선택 뒤 내용을 장치에 내리는 단계다.","dirty = 아직 장치에 내리지 않은 메모리 data", "A · B · C 는 같은 file 에 쓸 세 block 의 내용", "할당 요청 1회로 3 blocks 를 고를 수 있다.","화살표는 시간 순서이며 실제 I/O 수가 아니다.","공간 확보만으로 crash 뒤 저장을 보장하지 않는다."]);
  F["dal-core"]={title:"미리 잡기와 모아서 잡기",legend:legend,scenes:[{id:"0",caption:"두 정책은 공간을 고르는 시점이 다르고 data 기록은 그 뒤의 사건이다. 번호 ① 과 ② 의 순서를 비교한 다음 ③ 으로 이어 읽으며 할당과 내용 저장을 따로 판단한다.",svg:L.svg(W,H,core)}]};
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
  var qCaptions = ["미리 확보한 공간과 그중 내용을 쓴 양만 주어진 상태다. 조건 상자의 8 blocks 와 2 blocks 를 따로 읽고 확보량에서 실제 쓴 양을 빼 아직 쓰지 않은 부분을 셀 준비를 한다.", "새 file 에 내용을 썼지만 delayed allocation 의 flush 는 아직 하지 않은 상태다. 조건 상자를 읽으며 dirty memory 에 있는 data 양과 device block 을 골랐는지를 따로 판정한다.", "임시 file 에 쓴 뒤 flush 전에 닫고 삭제했으며 다른 참조도 없는 상태다. 조건을 순서대로 읽고 저장할 필요가 없어지기 전에 data block 할당 요청이 있었는지 생각한다.", "새 block 을 쓰는 세 write 뒤 flush 를 한 번 하는 비교 모형이다. 조건 상자의 요청 합치기 가정을 읽고 block 개수와 allocator 에 보내는 요청 횟수를 따로 센다.", "write 는 반환했지만 data 가 dirty memory 에만 있는 시점에 crash 가 발생했다. 조건 상자에서 flush 와 fsync 완료가 없음을 읽고 공간 선택 여부와 최신 내용의 내구성을 구별한다.", "기준 throughput 과 상대 개선율만 주어진 가정 문제다. 조건 상자에서 기준값에 개선율을 곱해 증가량을 구한 다음 원래 기준값에 더할 준비를 하며 모든 workload 의 보장값으로 읽지 않는다."];
  var aCaptions = ["확보한 8 blocks 중 내용을 쓴 2 blocks 를 빼 아직 쓰지 않은 공간 6 blocks 를 구했다. 노란 칸의 뺄셈을 읽으며 실제 쓴 양과 file 이 확보한 전체 공간은 다름을 확인한다.", "flush 전 delayed file 의 할당 data block 수는 0 이라는 결과를 표시했다. 노란 칸을 읽으며 dirty memory 에 내용이 존재하는 것과 device block 을 고른 상태를 구별한다.", "flush 전에 사라진 임시 file 의 data block 할당 요청이 0회로 남았다. 노란 칸을 읽으며 닫기만 한 경우가 아니라 삭제와 다른 참조 없음까지 주어졌다는 조건을 확인한다.", "세 block 을 flush 때 한 번에 합쳐 할당 요청 1회로 처리했다. 노란 결과 칸에서 한 요청이 3 blocks 를 다룬다는 뜻을 읽고 이를 실제 device I/O 횟수로 해석하지 않는다.", "data 가 메모리에만 있었으므로 최신 내용의 저장을 보장할 수 없다는 판정을 표시했다. 노란 결과 칸을 보며 write 반환과 공간 확보가 data 의 영속화를 뜻하지 않음을 확인한다.", "기준 100 MB/s 의 30% 인 증가량 30 MB/s 를 더해 130 MB/s 를 구했다. 노란 칸의 두 계산 줄을 읽으며 증가량 자체와 개선 후 전체 throughput 을 구별한다."];
  var x = { title: "할당 시점과 crash 판정", legend: legend, scenes: [] };
  inputs.forEach(function (a, i) {
    var terms = ["fallocate() = file 공간을 미리 확보하는 호출", "write() = 메모리에 내용을 쓰는 호출", "unlink = directory 에서 file 이름 제거", "allocator = 빈 block 을 고르는 코드", "fsync = file 의 저장 완료를 기다리는 호출", "throughput = 단위 시간에 처리하는 data 양"];
    var base = title("주어진 상태에서 다음 결과를 구한다") + box(24, 72, 412, a, "fg-reg");
    if (i < 5) base += L.poly([[230, 202], [230, 260]], "fg-line", "ink");
    x.scenes.push({ id: "q" + (i + 1), caption: qCaptions[i], svg: L.svg(W, H, base + lines(294, ["결과 = ?"]) + lines(550, ["읽는 법: 초기 상태 → 사건 → 세는 대상 순서", "dirty memory = 장치에 아직 쓰지 않은 data", terms[i]])) });
    x.scenes.push({ id: "a" + (i + 1), caption: aCaptions[i], svg: L.svg(W, H, base + box(24, 320, 412, results[i], "fg-hlfill") + lines(550, ["읽는 법: 조건과 결과를 같은 단위로 비교한다.", "공간 확보와 최신 data 의 저장은 따로 판단한다.", terms[i]])) });
  });
  F["dal-x"] = x;
  P["dal-x"] = { fig: "dal-x", placeholder: "숫자", formatHint: "질문의 수를 정수로 적거나 보기를 고른다.", meta: { preallocated: 8, writtenInReserve: 2, writes: [1, 1, 1], baselineThroughput: 100, gain: 0.30 },
    steps: answers.map(function (v, i) { return { id: String(i + 1), answer: v, choices: i === 4 ? ["보장됨", "보장 안 됨"] : undefined, text: qs[i],
      ok: "맞다. " + results[i].join(". "), no: "할당 시점, dirty data, 저장장치 기록 완료를 구분한다. " + results[i].join(". ") }; }),
    summary: "preallocation 은 앞당기고 delayed allocation 은 미룬다. 둘 다 연속 할당을 돕지만 data 영속화는 별도로 판단한다." };
})(typeof window !== "undefined" ? window : globalThis);
