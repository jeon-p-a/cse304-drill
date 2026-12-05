/* 22-5: transaction 구성과 쓰기 순서의 반례. */
(function (g) {
  var L = g.FIGLIB, F = (g.FIGS = g.FIGS || {}), P = (g.PREDICT = g.PREDICT || {});
  var W = 460, H = 680;
  var legend = [["os", "journal 의 새 내용 사본"], ["hw", "시작 · 끝 표시"], ["disk", "최종 저장 위치"], ["exc", "새 내용이 빠진 칸"], ["hl", "이번에 살필 칸"], ["reg", "설명 · 주어진 조건"], ["free", "미기록 · 판정 전"]];
  function title(t) { return L.text(22, 30, t, "fg-t fg-t-b"); }
  function box(x,y,w,h,a,cls) { return L.rect(x,y,w,h,cls||"fg-reg",4)+L.lines(x+w/2,y+(h-(a.length-1)*23)/2+5,a,"fg-t","middle",23); }
  function down(a,b) { return L.poly([[230,a],[230,b]],"fg-line","ink"); }
  var names=["TxB","I[v2]","B[v2]","Db","TxE"];
  function journal(y,hl,missing,tids) {
    var o=L.text(24,y-14,"Journal · 5칸 = transaction 하나","fg-t fg-t-b");
    names.forEach(function(n,i){
      var cls=missing&&i===3?"fg-exc":i===0||i===4?"fg-hw":"fg-os";
      o+=box(24+i*84,y,76,64,(i===0||i===4)?[n,"id=1"]:[missing&&i===3?"??":n],cls);
      if(hl===i||hl==="payload"&&i>0&&i<4) o+=L.rect(22+i*84,y-2,80,68,"fg-hl",5);
    });return o;
  }
  function homes(y,old,numbered) {
    var o=L.text(24,old?y-14:y+78,numbered?"③ Home · 최종 위치":"Home · 최종 위치","fg-t fg-t-b");
    (old?["I[v1]","B[v1]","옛 내용"]:["I[v2]","B[v2]","Db"]).forEach(function(n,i){o+=box(24+i*144,y,124,62,[n],"fg-disk");});return o;
  }
  function guide(change,read,result) {
    return L.rect(20,372,420,150,"fg-reg",5)+L.text(32,398,"이번 변화 · "+change,"fg-t fg-t-b")+L.lines(32,427,read.map(function(s,i){return (i===0?"읽는 법 · ":"")+s;}),"fg-t","start",23)+L.text(32,506,"결과 · "+result,"fg-t fg-t-b");
  }
  function key() { return L.lines(24,550,["TxB 시작 · TxE 끝 · TID(id) 갱신 번호","I inode · B bitmap · v1 옛 내용 / v2 새 내용","Db block 5 새 data · ?? 새 내용 미기록","payload = 새 내용 3개 · home = 최종 위치"],"fg-t","start",23); }
  function core(){
    var o=title("① 기록 → ② 복사 → ③ 최종 위치");
    o+=journal(82,"payload",false);
    [150,234,318].forEach(function(x,i){o+=L.poly([[x,148],[x,214],[86+i*144,214],[86+i*144,270]],"fg-line","ink");});
    o+=homes(282,false,true);
    o+=guide("구조 전체에서 복사 대상을 구별",["회색 양 끝은 경계, 보라색은 새 내용이다.","③ 갈색 세 칸이 복사할 최종 위치다.","전제는 journal 기록의 안전한 완료다."],"journal 5회 + home 3회 = 8회");
    return L.svg(W,H,o+key(),"data journaling 의 다섯 block 과 세 최종 위치");
  }
  function draw(stage){
    var o=title(["새 내용 사본은 journal 에 먼저","TxB 는 시작과 목적지를 알려 준다","TxE 는 같은 갱신의 끝을 표시한다","checkpoint 는 새 내용 세 개만 복사","초기 절차의 첫 단계 도중을 살핀다","하나씩 기록하고 매번 완료를 기다린다","함께 요청한 뒤 Db 전에 crash"][stage-1]);
    var change,read,result;
    if(stage<=4){
      o+=journal(82,stage===1?"payload":stage===2?0:stage===3?4:"payload",false);
      if(stage===4){
        [150,234,318].forEach(function(x,i){o+=L.poly([[x,148],[x,207],[86+i*144,207],[86+i*144,268]],"fg-line","ink");});
      } else o+=L.lines(24,201,stage===1?["새 내용 사본 3개를 먼저 둔다.","원래 위치는 아직 바꾸지 않는다."]:stage===2?["TxB: id=1 과 최종 주소 정보를 담는다.","주소 정보는 복사할 목적지를 알려 준다."]: ["TxE: 같은 id=1 을 담는다.","기록 형식과 안전한 쓰기 순서는 별개다."],"fg-t","start",24);
      o+=homes(282,stage!==4);
    }
    if(stage===1){change="새 payload 3개를 기록";read=["노란 가운데 세 칸을 먼저 읽는다.","I[v2] · B[v2] · Db 가 새 내용이다.","갈색 home 의 v1 과 옛 내용은 그대로다."];result="사본 3개 · home 은 옛 상태";}
    if(stage===2){change="첫 칸 TxB 를 확인";read=["첫 노란 칸은 시작 표시다.","id=1 로 payload 의 소속을 구별한다.","TxB 의 최종 주소 정보는 교재 보충이다."];result="시작 1개와 payload 3개를 구별";}
    if(stage===3){change="마지막 칸 TxE 를 확인";read=["끝의 id=1 을 시작의 id=1 과 비교한다.","같은 번호는 같은 갱신이라는 뜻이다.","안전한 순서로 TxE 완료 뒤 commit 이다."];result="5 block 이 transaction 하나";}
    if(stage===4){change="최종 위치 3곳을 새 내용으로";read=["가운데 세 칸의 화살표를 따라간다.","TxB 와 TxE 에는 복사 화살표가 없다.","commit 뒤에도 home 반영은 별도 쓰기다."];result="checkpoint 쓰기 3회";}
    if(stage===5){
      o+=box(40,66,380,100,["1. Journal write","TxB · payload · TxE 를 모두 요청","전체 쓰기 완료를 기다린다"],"fg-os");o+=L.rect(38,64,384,104,"fg-hl",5);o+=down(170,222);o+=box(40,232,380,80,["2. Checkpoint","payload 를 home 에 쓴다"],"fg-disk");
      change="첫 묶음 도중 crash 를 가정";read=["노란 첫 상자에는 끝 표시도 들어 있다.","다섯 쓰기의 내부 완료 순서는 자유롭다.","Db 전에 TxE 가 남는 순간을 생각한다."];result="전체 완료 대기만으로는 부족";
    }
    if(stage===6){
      names.forEach(function(n,i){var y=57+i*58;o+=box(28,y,110,40,[n],i===0||i===4?"fg-hw":"fg-os");o+=L.poly([[148,y+20],[197,y+20]],"fg-line","ink");o+=L.text(216,y+25,"영속 완료 대기 "+(i+1),"fg-t");if(i<4)o+=L.poly([[83,y+42],[83,y+55]],"fg-line","ink");});o+=L.rect(210,281,216,52,"fg-hl",4);
      change="각 block 뒤에 대기 경계 추가";read=["세로 화살표는 다음 쓰기 요청 순서다.","가로 화살표마다 완료를 한 번 기다린다.","마지막 TxE 전에는 앞선 네 쓰기가 끝난다."];result="5 block · 영속 완료 대기 5번";
    }
    if(stage===7){o+=journal(82,3,true);o+=L.lines(24,205,["영속: TxB · I[v2] · B[v2] · TxE","Db 는 미완료인 채 crash 가 났다."],"fg-t","start",29);
      change="Db 만 빠진 채 crash 발생";read=["붉은 ?? 는 아직 없는 새 Db 다.","양 끝 id=1 이 맞아도 이 칸은 채워지지 않는다.","요청 집합과 영속 완료 집합을 나눈다."];result="TID 일치만으로 안전하지 않음";}
    return L.svg(W,H,o+guide(change,read,result)+key(),"data journaling 단계 "+stage);
  }
  var main=[
    ["먼저 사본","새 inode · bitmap · data 세 block 의 사본을 journal 에 먼저 두고 원래 위치는 옛 상태로 남긴다. 노란 가운데 세 칸과 갈색 최종 위치의 버전 차이를 비교한다."],
    ["시작 표시","기록의 첫 칸인 TxB 에 시작 표시와 id=1, 최종 주소 정보를 둔다. 노란 첫 칸은 새 내용 사본이 아니라 가운데 payload 의 소속과 복사 목적지를 알려 주는 칸이다."],
    ["끝 표시","마지막 TxE 에도 id=1 을 두어 같은 transaction 의 끝을 표시한다. 양 끝 번호를 비교한 뒤 가운데 세 칸까지 읽으면 다섯 block 이 기록 하나를 이룬다는 것을 알 수 있다."],
    ["최종 반영","journal 기록의 안전한 완료 뒤 payload 세 block 을 원래 위치에 checkpoint 한다. 세 화살표를 따라가며 시작과 끝 표시는 복사 대상에서 빠진다는 점을 확인한다."],
    ["초기 절차","초기 두 단계 절차의 journal write 안에는 TxB · payload · TxE 가 함께 들어 있다. 노란 첫 상자 도중의 crash 를 생각하면 전체 완료를 기다리는 것만으로는 부족함을 알 수 있다."],
    ["하나씩 대기","다섯 block 을 하나씩 요청하고 매번 영속 완료를 기다리면 TxE 가 앞설 수 없다. 세로 쓰기 순서와 가로 대기 표시를 짚으며 안전한 대신 대기가 다섯 번 생김을 확인한다."],
    ["빠진 Db","다섯 block 을 함께 요청했지만 Db 를 빼고 네 block 만 남은 순간에 crash 가 났다. 붉은 물음표 칸과 양 끝의 같은 번호를 비교하면 TID 만으로 내용 완성을 판단할 수 없음을 알 수 있다."]
  ];
  F["jwr-main"]={title:"data journaling 의 블록과 순서",legend:legend,steps:true,scenes:main.map(function(a,i){return {id:String(i+1),label:["①","②","③","④","⑤","⑥","⑦"][i],short:a[0],caption:a[1],svg:draw(i+1)};})};
  F["jwr-core"]={title:"journal 다섯 칸 → 최종 위치 세 곳",legend:legend,scenes:[{id:"0",caption:"journal 의 다섯 block 가운데 새 내용을 담은 세 block 만 최종 위치에 복사한다. 번호와 화살표를 따라가며 TxB · TxE 는 경계 표시이고 checkpoint 대상은 아니라는 점을 확인한다.",svg:core()}]};
  var tasks = [
    { ask: "journal 에 쓰는 블록 수는?", given: ["갱신: inode · bitmap · data", "시작 표시: 한 블록", "끝 표시: 한 블록"], answer: 5, explain: ["갱신 블록 N = 3", "J = 1 + 3 + 1 = 5회"], meta: { payload: 3, begin: 1, end: 1, count: "journal" } },
    { ask: "checkpoint 의 블록 쓰기 수는?", given: ["갱신: inode · bitmap · data", "안전한 journal 기록은 끝났다.", "이제 최종 위치를 갱신한다."], answer: 3, explain: ["최종 위치에는 갱신 내용만 반영한다.", "C = 3회", "TxB · TxE 는 복사하지 않는다."], meta: { payload: 3, count: "checkpoint" } },
    { ask: "총 블록 쓰기 수는?", given: ["갱신 블록: 세 개", "journal 과 checkpoint 를 합친다.", "읽기 · barrier · 공간 해제는 제외"], answer: 8, explain: ["J = 5회", "C = 3회", "W = 5 + 3 = 8회"], meta: { payload: 3, begin: 1, end: 1, count: "total" } },
    { ask: "이 완료 집합은 안전한가?", given: ["다섯 블록을 함께 요청했다.", "TxB · inode · bitmap · TxE 는 영속.", "Db 쓰기는 아직 완료되지 않았다."], answer: "안전하지 않음", choices: ["안전함", "안전하지 않음"], explain: ["TxE 가 갱신 내용보다 앞섰다.", "완료처럼 보이지만 내용이 빠져 있다."], meta: { durable: ["TxB", "I", "B", "TxE"], required: ["TxB", "I", "B", "Db"] } },
    { ask: "이 기록 방식의 full term 은?", given: ["journal 의 가운데 칸에", "최종 위치에 쓸 새 블록 내용 자체를", "그대로 저장한다."], answer: "physical logging", choices: ["physical logging", "logical logging"], explain: ["physical logging", "명령 대신 블록의 정확한 내용을 쓴다."], meta: { stores: "block images" } }
  ];
  var scenes = [];
  tasks.forEach(function (t, i) {
    [false, true].forEach(function (after) {
      var o = title("블록과 완료 순서 · " + (i + 1));
      o += box(24, 66, 412, 126, t.given, "fg-reg");
      o += L.text(24, 244, t.ask, "fg-t fg-t-b");
      o += box(24, 280, 412, 62, [after ? String(t.answer) : "판정 = ?"], after ? "fg-hlfill" : "fg-free");
      o += L.lines(24, 550, ["읽는 법 · 주어진 완료 상태와 질문을 나누어 읽는다.", "TxB = 시작 block · TxE = 끝 block", "I = inode · B = data bitmap · D = data 최종 위치", "Db = 새 사용자 data · v2 = 새 버전", "home mask (I,B,D): 1 은 새 내용 / 0 은 옛 내용"], "fg-t", "start", 23);
      if (after) o += L.lines(24, 398, t.explain, "fg-t", "start", 28);
      scenes.push({ id: (after ? "a" : "q") + (i + 1), caption: after ? t.explain.join(" ").replace(/[.]/g, "") + ". 주어진 조건에서 journal 과 최종 위치를 나누어 읽고, 시작과 끝 표시가 포함되는지 확인하며 판정 근거를 다시 짚는다." : "주어진 갱신 block 과 완료 상태를 읽고 아직 비어 있는 판정 칸의 값을 예측한다. journal 과 최종 위치를 구별하며 요청한 쓰기와 실제 영속 완료된 쓰기가 같은지 확인한다.", svg: L.svg(W, H, o, t.ask) });
    });
  });
  F["jwr-x"] = { title: "블록 쓰기와 기록 형식 판정", legend: legend, scenes: scenes };
  P["jwr-x"] = { fig: "jwr-x", placeholder: "정수", formatHint: "횟수는 정수로 적고, 판정은 보기에서 고른다.", steps: tasks.map(function (t, i) { return { id: String(i + 1), text: t.ask, answer: t.answer, choices: t.choices, meta: t.meta, ok: t.explain.join(" "), no: t.explain.join(" ") }; }), summary: "블록 쓰기 수는 journal 과 checkpoint 를 따로 센다. TxE 는 앞선 journal 내용의 영속 완료 뒤에 써야 한다." };
})(typeof window !== "undefined" ? window : globalThis);
// 그림 아래의 빈 공간을 잘라 패널 · 본문에서 덜 줄어들게 한다(2026-12-05, Chrome 으로 잰 내용의 아래 끝 + 여백)
(function (g) {
  var T = {"jwr-main": 640, "jwr-core": 640};
  Object.keys(T).forEach(function (k) { g.FIGS[k].scenes.forEach(function (s) { s.svg = s.svg.replace(/viewBox="0 0 (\d+) \d+"/, 'viewBox="0 0 $1 ' + T[k] + '"'); }); });
})(typeof window !== "undefined" ? window : globalThis);
