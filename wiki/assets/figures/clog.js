/* 22-7: slot 하나는 같은 크기의 transaction 하나다.
 * oldest/next/used 는 교육용 모형이며 ext 의 실제 필드명이 아니다. */
(function(g){
  var L=g.FIGLIB,F=(g.FIGS=g.FIGS||{}),P=(g.PREDICT=g.PREDICT||{});
  var W=460,H=700;
  var LEG=[["disk","아직 유효한 transaction"],["free","재사용 가능한 슬롯"],["os","유효 범위를 관리하는 정보"],["hl","이번 기록 · 해제 · 대기"],["reg","설명 · 주어진 조건"]];
  function txt(x,y,s,cls,anchor){return L.text(x,y,s,cls||"fg-t",anchor||"start");}
  function title(s){return txt(20,30,s,"fg-t fg-t-b");}
  function note(y,a){return L.lines(26,y,a,"fg-t","start",24);}
  function state(n,oldest,next,cells){return {n:n,oldest:oldest,next:next,cells:cells.slice(),used:cells.filter(Boolean).length};}
  function clone(s){return state(s.n,s.oldest,s.next,s.cells);}
  function append(s,name){var t=clone(s);t.cells[t.next]=name;t.next=(t.next+1)%t.n;t.used++;return t;}
  function free(s,k){var t=clone(s);for(var i=0;i<k;i++){t.cells[t.oldest]=null;t.oldest=(t.oldest+1)%t.n;t.used--;}return t;}
  var INIT=state(6,4,0,[null,null,null,null,"Tx1","Tx2"]);
  var ADDED=append(INIT,"Tx3"),FREED=free(ADDED,1);
  var POS=[[38,94],[182,94],[326,94],[326,218],[182,218],[38,218]];
  function ring(s,hl){var o="";
    [[[136,123],[180,123]],[[280,123],[324,123]],[[374,156],[374,216]],[[324,247],[282,247]],[[180,247],[138,247]],[[86,216],[86,156]]].forEach(function(p){o+=L.poly(p,"fg-line","ink");});
    POS.forEach(function(p,i){o+=L.rect(p[0],p[1],96,60,s.cells[i]?"fg-disk":"fg-free",5);o+=txt(p[0]+48,p[1]+22,i+"번","fg-t fg-t-mono","middle");o+=txt(p[0]+48,p[1]+46,s.cells[i]||"빈칸","fg-t fg-t-b","middle");if(hl===i)o+=L.rect(p[0]-2,p[1]-2,100,64,"fg-hl",5);});
    o+=txt(230,190,"5 다음은 0","fg-t fg-t-dim","middle");
    o+=L.rect(38,308,384,76,"fg-os",5)+txt(54,333,"journal superblock · 경계 정보","fg-t fg-t-b")+txt(54,362,"oldest "+s.oldest+"   next "+s.next+"   used "+s.used,"fg-t fg-t-mono");
    return o;
  }
  function guide(change,read,result){return L.rect(20,404,420,132,"fg-reg",5)+txt(32,430,"이번 변화 · "+change,"fg-t fg-t-b")+L.lines(32,458,read.map(function(s,i){return (i===0?"읽는 법 · ":"")+s;}),"fg-t","start",24)+txt(32,520,"결과 · "+result,"fg-t fg-t-b");}
  function key(){return note(564,["slot 한 칸 = transaction 하나 · Tx1 등은 갱신 이름","oldest 가장 오래된 칸 · next 다음 기록 칸","used 점유 수 · free 유효 범위에서 제외","TxB 시작 · TxE 끝 · payload 새 block 내용"]);}
  function core(){var o=title("① 사본 → ② checkpoint 완료 → ③ free");
    [[64,"① Journal","commit 된 새 내용 사본","fg-disk"],[172,"② Checkpoint 완료","payload 의 최종 위치 쓰기가 모두 끝남","fg-reg"],[280,"③ Free","journal superblock 갱신 완료","fg-os"]].forEach(function(a){o+=L.rect(32,a[0],350,72,a[3],5)+txt(207,a[0]+28,a[1],"fg-t fg-t-b","middle")+txt(207,a[0]+54,a[2],"fg-t","middle");});
    o+=L.poly([[207,138],[207,170]],"fg-line","ink")+L.poly([[207,246],[207,278]],"fg-line","ink");
    o+=L.poly([[384,316],[426,316],[426,100],[384,100]],"fg-line fg-line-disk","disk");
    o+=guide("free 뒤에만 공간 재사용",["① 사본을 ② 최종 위치에 모두 반영한다.","③ 해제 완료 뒤 바깥 화살표로 공간을 돌려준다."],"checkpoint 완료 → free 완료 → 재사용");
    return L.svg(W,H,o+key(),"circular log 의 사본 보존과 공간 재사용");
  }
  var full=state(6,0,0,["Tx1","Tx2","Tx3","Tx4","Tx5","Tx6"]);
  var main=[
    ["가득 찬 log",full,null,"기록 6개로 log 가 가득 참",["갈색 여섯 칸이 모두 유효 기록이다.","끝을 돌아도 0번을 덮어쓸 수 없다."],"빈칸 = 6 − 6 = 0칸","가득 참","6칸 log 에 Tx1 부터 Tx6 까지 쌓여 다음 transaction 을 넣을 수 없다. 갈색 여섯 칸과 used 6 을 함께 보면 끝에서 처음으로 돌아가는 것만으로는 빈칸이 생기지 않음을 알 수 있다."],
    ["별도 예: Tx1 · Tx2 의 경계",INIT,null,"두 기록이 있는 별도 예 시작",["4번 Tx1 이 가장 오래되고 다음은 5번 Tx2 다.","새 기록은 next 인 0번에서 시작한다."],"oldest 4 · next 0 · used 2","원형 경계","별도의 예에서 Tx1 · Tx2 가 4 · 5번 칸을 차지하고 다음 기록 위치는 0번이다. 화살표를 4번부터 따라간 뒤 보라색 경계 상자의 oldest 4 · next 0 · used 2 를 읽는다."],
    ["Tx3 의 Journal write",ADDED,0,"0번 슬롯에 Tx3 선행 기록",["노란 0번 안의 TxB 와 새 내용을 완료한다.","TxE 는 아직 없으며 commit 전이다."],"oldest 4 · next 1 · used 3","선행 기록","0번 슬롯에 Tx3 의 시작 표시와 새 내용을 기록하여 점유량이 세 칸으로 늘었다. 노란 0번과 보라색 경계를 비교하며 TxE 없이 점유한 상태와 commit 완료는 다름을 확인한다."],
    ["Tx3 의 Journal commit",ADDED,0,"Tx3 안에 TxE 도 완료",["노란 0번은 같은 Tx3 의 끝 표시를 더했다.","추가 슬롯은 쓰지 않고 home 반영도 남아 있다."],"oldest 4 · next 1 · used 3","commit","선행 기록 완료 뒤 같은 0번 슬롯 안에 TxE 를 기록하여 Tx3 을 commit 한다. 노란 슬롯을 읽고 경계 값도 비교하면 끝 표시 때문에 별도 슬롯을 하나 더 쓰지는 않음을 알 수 있다."],
    ["Tx1 의 Checkpoint 완료",ADDED,4,"Tx1 을 최종 위치에 모두 반영",["노란 4번은 가장 오래된 Tx1 의 사본이다.","home 반영은 끝났어도 free 는 아직 안 했다."],"oldest 4 · next 1 · used 3","checkpoint","가장 오래된 Tx1 의 새 내용을 최종 위치에 모두 썼지만 아직 log 를 free 하지 않았다. 노란 4번은 여전히 유효한 갈색 칸이며 used 3 이 그대로라는 점을 확인한다."],
    ["Tx1 의 Free 갱신 대기",ADDED,4,"superblock 의 free 갱신 요청",["노란 경계 상자의 갱신 완료를 기다린다.","완료 전에는 기존 유효 범위를 보호한다."],"대기 중 · (oldest 4, next 1, used 3)","free 대기","Tx1 checkpoint 뒤 free 를 요청하고 journal superblock 갱신이 영속 완료되기를 기다린다. 노란 경계 상자와 아직 갈색인 4번 칸을 보며 요청만으로 공간을 재사용할 수 없음을 확인한다."],
    ["Tx1 의 Free 완료",FREED,4,"Tx1 을 유효 범위에서 제외",["노란 4번은 점선 빈칸으로 바뀌었다.","oldest 와 used 만 바뀌고 next 는 그대로다."],"oldest 5 · next 1 · used 2","free 완료","free 갱신이 영속 완료되어 Tx1 이 유효 범위에서 빠지고 4번 슬롯을 다시 쓸 수 있다. 점선 4번과 새 경계를 비교하며 oldest 는 5, used 는 2 로 바뀌고 next 는 1 이 유지됨을 읽는다."]
  ];
  F["clog-main"]={title:"circular log 는 언제 공간을 다시 쓰나",legend:LEG,steps:true,scenes:main.map(function(m,i){var o=title(m[0])+ring(m[1],m[2]);o+=txt(24,64,i===2?"Tx3: TxB 와 내용 완료 · TxE 없음":i===3?"Tx3: TxE 완료 · commit 됨":i===4?"Tx1: home 반영 완료 · free 전":i===5?"Tx1: free 요청 · 아직 완료 전":i===6?"Tx1: free 완료 · 옛 바이트 삭제는 불필요":"한 칸은 block 이 아니라 transaction 하나","fg-t");if(i>=5)o+=L.rect(36,306,388,80,"fg-hl",5);o+=guide(m[3],m[4],m[5])+key();return {id:String(i+1),label:["①","②","③","④","⑤","⑥","⑦"][i],short:m[6],caption:m[7],svg:L.svg(W,H,o,m[0])};})};
  F["clog-core"]={title:"checkpoint → free → 재사용",legend:LEG,scenes:[{id:"0",caption:"journal 사본은 최종 위치 쓰기를 모두 완료한 뒤 free 하여 뒤 transaction 에 공간을 돌려준다. 세 번호와 바깥 순환 화살표를 따라가며 checkpoint 완료와 log 해제가 서로 다른 사건임을 확인한다.",svg:core()}]};
  var X0 = state(6, 4, 1, ["Tx3", null, null, null, "Tx1", "Tx2"]);
  var X1 = free(X0, 1), X2 = append(X1, "Tx4"), X3 = free(X2, 2);
  // q 에는 현재 상태만, a 에는 연산 뒤 상태를 보여 준다.
  var asks = [
    { before: X0, after: X0, qko: "현재 재사용 가능한 빈칸 수는?", given: ["6칸 log, 같은 크기 transaction", "Tx1 · Tx2 · Tx3 은 commit 완료"], result: "빈칸 = 6 − 3 = 3칸", answer: 6 - X0.used, text: "초기 상태에서 재사용 가능한 빈칸은 몇 칸인가?" },
    { before: X0, after: X0, qko: "4번 칸에 지금 덮어쓸 수 있나?", given: ["Tx1 checkpoint 완료, free 는 미수행", "journal superblock 은 아직 그대로다."], result: "불가능: 아직 유효 log 범위 안이다.", answer: "불가능", choices: ["가능", "불가능"], text: "Tx1 의 checkpoint 만 끝났다. free 갱신 전에 4번 칸을 재사용할 수 있나?" },
    { before: X0, after: X1, qko: "Tx1 free 후 oldest 는?", given: ["Tx1 checkpoint 는 완료된 상태", "이제 Tx1 의 free 갱신을 완료한다."], result: "oldest = (4 + 1) mod 6 = 5", answer: X1.oldest, text: "Tx1 을 free 한 직후 oldest 의 칸 번호는?" },
    { before: X1, after: X2, qko: "Tx4 append 후 next 는?", given: ["현재 next 칸에 Tx4 를 기록 · commit", "Tx4 는 한 칸을 차지한다."], result: "next = (1 + 1) mod 6 = 2", answer: X2.next, text: "Tx4 를 append · commit 한 직후 next 의 칸 번호는?" },
    { before: X2, after: X3, qko: "두 transaction 해제 후 빈칸은?", given: ["Tx2 · Tx3 을 순서대로 checkpoint", "두 transaction 의 free 도 완료한다."], result: "빈칸 = 6 − 1 = 5칸", answer: 6 - X3.used, text: "이어 Tx2 · Tx3 의 checkpoint 와 free 를 차례로 완료했다. 재사용 가능한 빈칸은 몇 칸인가?" }
  ];
  var scenes = [];
  asks.forEach(function (a, i) {
    var id = String(i + 1);
    scenes.push({ id: "q" + id, caption: a.given.join(" ").replace(/[.]/g, "") + ". 주어진 슬롯과 경계를 읽으며 질문이 칸 번호와 빈칸 수 중 무엇을 요구하는지 확인한다.", svg: L.svg(W, H, title(a.qko) + ring(a.before) + note(426, a.given) + note(508, ["읽는 법 · 칸 번호와 경계 값을 먼저 읽는다."]) + key(), a.qko) });
    scenes.push({ id: "a" + id, caption: a.result.replace(/[.]$/g, "") + ". 연산 뒤의 슬롯과 superblock 경계를 나란히 읽으며 checkpoint 완료와 free 완료를 구별하고, 다음 기록 위치가 달라졌는지 확인한다.", svg: L.svg(W, H, title("판정 후 상태") + ring(a.after) + note(426, [a.result]) + note(508, ["읽는 법 · 연산 전후 경계를 비교한다."]) + key(), a.result) });
  });
  F["clog-x"] = { title: "log 경계와 해제 추적", legend: LEG, scenes: scenes };
  P["clog-x"] = {
    fig: "clog-x", placeholder: "정수", formatHint: "칸 수 · 칸 번호는 정수로 입력한다. 선택 단계는 보기를 누른다.",
    meta: { capacity: 6, oldest: 4, next: 1, used: 3, transactions: [["Tx1", 4], ["Tx2", 5], ["Tx3", 0]] },
    steps: asks.map(function (a, i) { var s = { id: String(i + 1), text: a.text, answer: a.answer, ok: a.result, no: a.result }; if (a.choices) s.choices = a.choices; return s; }),
    summary: "checkpoint 완료와 free 는 다르다. free 가 기록되어야 빈칸이 늘고 oldest 가 움직인다. append 는 next 를 움직인다."
  };
})(typeof window !== "undefined" ? window : globalThis);
// 그림 아래의 빈 공간을 잘라 패널 · 본문에서 덜 줄어들게 한다(2026-12-05, Chrome 으로 잰 내용의 아래 끝 + 여백)
(function (g) {
  var T = {"clog-main": 660, "clog-core": 660, "clog-x": 660};
  Object.keys(T).forEach(function (k) { g.FIGS[k].scenes.forEach(function (s) { s.svg = s.svg.replace(/viewBox="0 0 (\d+) \d+"/, 'viewBox="0 0 $1 ' + T[k] + '"'); }); });
})(typeof window !== "undefined" ? window : globalThis);
