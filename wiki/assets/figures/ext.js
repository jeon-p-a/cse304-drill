/* 21-6 · 슬라이드 p.18~21. physical 은 file system 의 device 번호다. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 640;
  var legend = [["va", "file logical 위치 · 요청"], ["disk", "device 범위 · flash 층"], ["os", "extent · tree · FTL metadata"], ["reg", "조건 · 읽는 법"], ["hl", "이번에 고른 범위 · 구한 값"]];
  function title(s) { return L.text(24, 30, s, "fg-t fg-t-b"); }
  function lines(y, a) { return L.lines(24, y, a, "fg-t", "start", 25); }
  function box(x, y, w, a, cls) {
    return L.rect(x, y, w, 24 + 24 * a.length, cls, 4) + L.lines(x + 12, y + 25, a, "fg-t", "start", 24);
  }
  function guide(change, reading, result) {
    return L.rect(24,414,412,204,"fg-reg",5) + L.text(36,440,"이번 변화","fg-t fg-t-b") +
      L.text(36,464,change) + L.text(36,493,"읽는 법","fg-t fg-t-b") +
      L.lines(36,517,reading,"fg-t","start",24) + L.rect(30,577,400,32,"fg-hlfill",3)+L.text(36,599,result,"fg-t fg-t-b");
  }
  function ssd() {
    var o = title("① device 번호와 flash 위치를 구별한다");
    o += box(24,62,412,["file system 이 보는 device block 50 · 51", "SSD = flash 저장장치 · HDD = 기계식 disk"],"fg-va");
    o += L.poly([[230,136],[230,166]],"fg-line","os");
    o += box(24,176,412,["FTL = Flash Translation Layer", "SSD 내부 주소 매핑을 관리하는 층"],"fg-os");
    o += L.rect(24,176,412,72,"fg-hl",4) + L.poly([[230,250],[230,278]],"fg-line","disk");
    o += box(24,288,412,["flash 내부 위치 (기계적 seek 없음)", "device 50 · 51 이 이웃 flash 인지는 모른다"],"fg-disk");
    return o + guide("device 주소와 flash 위치를 구별한다.", ["readahead = 다음 data 를 미리 읽기", "sequential write = 연속 주소에 순서대로 쓰기", "FTL 의 화살표는 주소를 해석하는 층 순서다."], "결과: 연속 접근의 이점은 남는다");
  }
  function cells(y,start,highlight,cls) {
    var o="";
    for(var i=0;i<8;i++) o+=L.rect(38+i*48,y,46,38,i===highlight?"fg-hlfill":cls,2)+L.text(61+i*48,y+25,String(start+i),"fg-t","middle");
    return o;
  }
  function mapping(stage) {
    var o=title(["② 연속 매핑을 범위 하나로", "③ file 시작에서 떨어진 거리", "④ 같은 거리를 device 시작에 더한다"][stage]);
    o+=L.text(24,78,"file logical block (file 안의 번호)")+cells(92,0,stage>0?5:-1,"fg-va");
    o+=L.poly([[230,133],[230,166]],"fg-line","os");
    o+=box(24,176,412,["extent (L, P, N) = (0, 50, 8)", "L = file 시작 · P = device 시작 · N = 길이"],stage===0?"fg-hlfill":"fg-os");
    o+=L.poly([[230,250],[230,279]],"fg-line","disk");
    o+=L.text(24,305,"device block (저장장치의 번호)")+cells(319,50,stage===2?5:-1,"fg-disk");
    var change=["주소 8개를 extent record 하나로 적었다.","logical 5 의 구간 내 offset 을 구했다.","device 시작 50 에 offset 5 를 더했다."][stage];
    return o+guide(change,stage===0?["한 칸 = block 하나, 양쪽 범위는 8칸이다.","L · P 는 시작 번호, N 은 block 개수다.","physical 은 여기서 device 번호를 뜻한다."]:stage===1?["파란 범위 0~7 에 찾는 5 가 들어 있다.","offset = 5 − 0 = 5 blocks 다.","바이트 거리가 아닌 block 단위의 거리다."]:["화살표를 file → record → device 로 읽는다.","구간 내 offset 은 양쪽에서 같다.","device = 50 + 5 = 55 다."],stage===0?"결과: (0, 50, 8) 은 8 blocks 의 매핑":stage===1?"결과: 구간 내 offset = 5 blocks":"결과: file block 5 → device block 55");
  }
  function fragment() {
    var o=title("⑤ device 번호가 흩어진 매핑");
    o+=L.text(24,68,"한 행 = extent 하나, 세 열은 (L, P, N) 이다.");
    o+=L.text(64,103,"L: file 시작","fg-t","middle")+L.text(222,103,"P: device 시작","fg-t","middle")+L.text(380,103,"N: 길이","fg-t","middle");
    [50,90,150,220].forEach(function(p,i){var y=126+i*62;
      o+=L.rect(24,y,412,48,"fg-os",4);
      o+=L.text(64,y+31,String(i),"fg-t","middle")+L.text(222,y+31,String(p),"fg-t","middle");
      o+=L.rect(356,y+8,48,32,"fg-hlfill",2)+L.text(380,y+31,"1","fg-t","middle");
    });
    return o+guide("서로 이어지지 않아 record 4개로 나눴다.",["세 값은 logical 시작 · device 시작 · 길이다.","노란 테두리의 길이가 모두 1 이다.","logical 과 device 가 함께 이어져야 합친다."],"결과: 4 blocks → 길이 1 extent 4개");
  }
  // stage 0 은 예측 q 전용으로 검색 결과를 표시하지 않는다.
  function treeBody(stage) {
    var o=title("logical block 10 의 extent 를 찾는다");
    o+=box(24,60,412,["root = inode 안의 검색 시작 node", "key (logical 시작): 0 → A / 8 → B"],"fg-os");
    o+=L.poly([[120,134],[120,190]],"fg-line","os");
    o+=L.poly([[340,134],[340,190]],stage>0?"fg-hl":"fg-line","os");
    o+=box(24,200,192,["leaf A (끝 node)","(0, 50, 8)"],"fg-os");
    o+=box(244,200,192,["leaf B (끝 node)","(8, 200, 4)"],stage>0?"fg-hlfill":"fg-os");
    o+=L.poly([[120,274],[120,309]],"fg-line","disk")+L.poly([[340,274],[340,309]],"fg-line","disk");
    o+=box(24,319,192,["device 50~57"],"fg-disk")+box(244,319,192,stage===3?["device 200~203", "선택: device 202"]:["device 200~203"],stage===3?"fg-hlfill":"fg-disk");
    return o;
  }
  function treeScene(stage) {
    var change=["", "key 8 을 따라 leaf B 를 골랐다.","leaf B 의 범위에서 offset 을 구했다.","device 시작에 offset 을 더했다."][stage];
    var read=stage===1?["key 는 file logical 시작 번호다.","10 이하의 시작 key 중 가장 큰 8 을 고른다.","노란 화살표가 B 로 내려가는 검색 경로다."]:stage===2?["record = (logical 시작, device 시작, 길이)","B 의 file 범위 8~11 에 10 이 들어 있다.","offset = 10 − 8 = 2 blocks 다."]:["B 의 device 시작은 200 이다.","device = 200 + 2 = 202 다.","200~203 범위 안의 결과인지 확인한다."];
    return treeBody(stage)+guide(change,read,stage===1?"결과: root → leaf B, 아직 주소는 계산 전":stage===2?"결과: 구간 내 offset = 2 blocks":"결과: file block 10 → device block 202");
  }
  // 기존 예측 문제와 같은 q/a 검색 정보. q 에는 결과·강조가 없다.
  function tree(after) {
    return treeBody(after?3:0)+lines(434,after?["offset = 10 − 8 = 2 blocks", "device = 200 + 2 = 202", "record: logical 시작 · device 시작 · 길이"]:["key 는 file logical block 의 시작 위치다.","record: logical 시작 · device 시작 · 길이", "어느 범위에 들어가는가?"]);
  }
  var caps=[
    "file system 의 device 주소와 SSD 내부 flash 위치 사이에 FTL 이 있음을 구별한다. 파란 요청에서 보라색 매핑 층을 거쳐 갈색 flash 로 가는 순서를 읽고 이웃 위치의 보장 여부를 본다.",
    "연속한 여덟 block 의 주소를 extent record 하나로 바꿨다. file 칸과 device 칸을 차례로 세며 노란 record 의 두 시작 번호와 길이가 각각 무엇을 가리키는지 확인한다.",
    "찾는 file block 5 를 골라 구간 내 offset 5 blocks 를 구했다. 파란 범위의 시작 0 과 노란 5 를 비교하며 device 주소 계산에 넘길 거리가 무엇인지 본다.",
    "같은 offset 5 를 device 시작 50 에 더해 주소 55 를 구했다. file 의 노란 5 에서 record 를 지나 device 의 노란 55 로 이어지는 대응 관계를 읽는다.",
    "device 번호가 흩어져 길이 1 인 extent 네 개로 나뉘었다. 각 행의 file 번호는 이어져도 device 번호는 이어지지 않으며 노란 테두리 안의 길이가 모두 1 임을 본다.",
    "root 의 logical 시작 key 8 을 골라 leaf B 로 내려갔다. 찾는 file block 10 과 key 0 · 8 을 비교하고 노란 화살표가 아직 device 주소 계산이 아닌 검색임을 확인한다.",
    "leaf B 의 record 범위 8~11 에 block 10 이 들어 있음을 확인하고 offset 2 를 구했다. 노란 record 의 세 값을 읽으며 시작 번호 8 을 빼는 계산을 따라간다.",
    "leaf B 의 device 시작 200 에 offset 2 를 더해 device block 202 를 얻었다. 노란 결과 칸을 보고 검색에 쓴 logical key 와 계산 결과인 device 번호를 구별한다."
  ];
  var drawings=[ssd(),mapping(0),mapping(1),mapping(2),fragment(),treeScene(1),treeScene(2),treeScene(3)];
  F["ext-main"]={title:"SSD 와 ext4 extent",legend:legend,steps:true,scenes:drawings.map(function(svg,i){return {id:String(i+1),label:"①②③④⑤⑥⑦⑧"[i],short:["SSD 주소", "record", "offset", "device 주소", "단편화", "leaf 선택", "leaf offset", "최종 주소"][i],caption:caps[i],svg:L.svg(W,H,svg)};})};
  var core=title("extent record 를 읽는 순서");
  core+=box(24,62,412,["① file logical block 0~7", "file 내부에서 0 부터 센 위치"],"fg-va");
  core+=L.poly([[230,136],[230,167]],"fg-line","os");
  core+=box(24,177,412,["② extent (L, P, N) = (0, 50, 8)","L = file 시작, P = device 시작, N = 길이"],"fg-os");
  core+=L.poly([[230,251],[230,283]],"fg-line","disk");
  core+=box(24,293,412,["③ device block 50~57", "file system 이 보는 저장장치 위치"],"fg-disk");
  core+=lines(430,["읽는 법: ① file → ② record → ③ device", "범위는 양 끝 포함, 상자 전체가 8 blocks 다.","offset = 구간 시작에서 떨어진 block 수", "file block 5 의 offset = 5 − 0 = 5 blocks", "device block = 50 + 5 = 55", "화살표는 매핑 관계이며 flash 이동 경로가 아니다.", "physical 은 여기서 device 번호를 뜻한다."]);
  F["ext-core"]={title:"연속된 block 범위를 한 record 로",legend:legend,scenes:[{id:"0",caption:"연속 매핑 전체를 두 시작 번호와 길이로 나타냈다. 번호 ①②③ 과 화살표를 따라 읽고 file block 5 가 양쪽 시작에서 같은 거리만큼 떨어진 device block 55 에 대응함을 본다.",svg:L.svg(W,H,core)}]};
  var answers = [55, 7, 128, 2, 202];
  var inputs = [
    ["extent = (0, 50, 8)", "순서: logical start, physical start, length", "찾는 file logical block = 5"],
    ["extent = (0, 50, 8)", "순서: logical start, physical start, length", "마지막 file logical block 번호 = ?"],
    ["최대 길이 = 2^15 blocks", "block 크기 = 4 KB", "1 MB = 2^10 KB", "이진 단위로 MB 크기를 구한다."],
    ["file logical: 0, 1, 2, 3, 4", "device: 100, 101, 300, 301, 302", "이 순서로 매핑한다.", "인접한 run 은 하나로 합친다."], null
  ];
  var results = [["offset = 5 − 0 = 5", "device block = 50 + 5 = 55"], ["끝 다음 번호 = 0 + 8 = 8", "마지막 번호 = 8 − 1 = 7"], ["block 수 = 32768", "data = 131072 KB", "data = 128 MB (128 MiB)"], ["(0, 100, 2)", "(2, 300, 3)", "최소 extent 수 = 2"], ["10 − 8 = 2", "200 + 2 = 202"]];
  var qCaptions = ["extent (0, 50, 8) 에서 file block 5 의 장치 주소를 찾기 전이다. 세 값이 두 시작 번호와 길이임을 읽고 file 범위 확인 뒤 같은 offset 을 device 쪽에 더할 준비를 한다.", "같은 extent 의 마지막 file logical 번호를 계산하기 전이다. 조건 상자에서 시작과 길이를 따로 읽으며 길이가 마지막 번호가 아님을 확인하고 양 끝 포함 조건을 적용한다.", "extent 하나의 최대 block 수와 block 크기만 주어진 상태다. 2 의 거듭제곱을 이용해 KB 크기를 구한 뒤 그림의 이진 MB 환산 규칙에 따라 단위를 바꾼다.", "file 과 device 번호의 대응 표에서 최소 extent 수를 고르기 전이다. 두 줄을 같은 위치끼리 읽고 양쪽 번호가 함께 이어지는 구간만 하나로 합칠 준비를 한다.", "root 와 leaf 의 record 를 모두 보여 주되 아직 검색 경로는 고르지 않았다. 찾는 file block 10 을 logical 시작 key 와 비교해 leaf 를 고른 다음 record 범위를 확인한다."];
  var aCaptions = ["file block 5 의 offset 5 를 device 시작 50 에 더해 55 를 구했다. 노란 결과 칸에서 시작을 빼는 줄과 다른 시작에 더하는 줄을 따로 읽으며 두 번호 체계를 구별한다.", "file 시작 0 에 길이 8 을 더한 끝 다음 번호에서 1 을 빼 마지막 번호 7 을 구했다. 노란 칸의 두 계산 줄을 따라가며 양 끝을 포함한 길이와 끝 번호를 구별한다.", "최대 길이 32768 blocks 에 4 KB 를 곱한 뒤 128 MB 로 환산했다. 노란 결과 칸의 block 수와 KB · MB 크기를 차례로 읽고 이것이 extent 하나의 길이 제한임을 확인한다.", "연속 매핑을 두 구간으로 나누어 최소 extent 수 2 를 구했다. 노란 칸의 두 record 를 읽으며 앞 구간의 device 번호 다음에 뒤 구간이 이어지지 않는 지점을 확인한다.", "logical key 8 을 따라 leaf B 를 고른 뒤 device block 202 를 계산했다. 노란 검색 경로와 결과 칸을 따라가며 leaf 범위 확인 후 offset 2 를 device 시작에 더한 순서를 읽는다."];
  var x = { title: "extent 의 범위와 검색", legend: legend, scenes: [] };
  answers.forEach(function (v, i) {
    var base = i === 4 ? tree(false) : title("extent 매핑을 예측한다") + box(24, 74, 412, inputs[i], "fg-reg");
    x.scenes.push({ id: "q" + (i + 1), caption: qCaptions[i], svg: L.svg(W, H, base + lines(550, ["읽는 법: file 범위 확인 → offset → device 순서", "physical 은 file system 이 보는 device 번호다."])) });
    x.scenes.push({ id: "a" + (i + 1), caption: aCaptions[i], svg: L.svg(W, H, (i === 4 ? tree(true) : base + box(24, 300, 412, results[i], "fg-hlfill")) + lines(550, ["읽는 법: 노란 칸은 판정 뒤 확인하는 결과다.", "L · P 는 두 시작 번호, N 은 block 개수다."])) });
  });
  F["ext-x"] = x;
  var qs = ["(0, 50, 8) 에서 file logical block 5 의 device block 번호는?", "같은 extent 의 마지막 file logical block 번호는?", "2^15 block, 4 KB/block 이면 최대 크기는 몇 MB 인가? (1 MB = 1024 KB)", "그림의 매핑을 나타내는 최소 extent 수는?", "tree 에서 file logical block 10 의 device block 번호는?"];
  P["ext-x"] = { fig: "ext-x", placeholder: "숫자", formatHint: "질문에 지정한 단위의 정수를 적는다.", meta: { extent: [0, 50, 8], blocks: [100, 101, 300, 301, 302], tree: [[0, 50, 8], [8, 200, 4]] },
    steps: answers.map(function (v, i) { return { id: String(i + 1), answer: v, text: qs[i], ok: "맞다. " + results[i].join("; "), no: "시작 번호와 길이를 구별한다. extent 내부 offset 을 더하고, 양 끝을 포함하는 범위의 길이는 끝 − 시작 + 1 이다." }; }),
    summary: "extent 는 연속된 매핑의 record 다. tree 는 file logical block 으로 그 record 를 찾게 한다." };
})(typeof window !== "undefined" ? window : globalThis);
// 그림 아래의 빈 공간을 잘라 패널 · 본문에서 덜 줄어들게 한다(2026-12-05, Chrome 으로 잰 내용의 아래 끝 + 여백)
(function (g) {
  var T = {"ext-x": 600};
  Object.keys(T).forEach(function (k) { g.FIGS[k].scenes.forEach(function (s) { s.svg = s.svg.replace(/viewBox="0 0 (\d+) \d+"/, 'viewBox="0 0 $1 ' + T[k] + '"'); }); });
})(typeof window !== "undefined" ? window : globalThis);
