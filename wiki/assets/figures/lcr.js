/* 23-8: CR 후보 검사, 선택, tail 뒤 segment 를 하나씩 복구. */
(function(g){
  var L=g.FIGLIB,F=g.FIGS=g.FIGS||{},P=g.PREDICT=g.PREDICT||{},W=460,H=740;
  var legend=[["os","보라 · CR 두 사본 / TS, consistent 는 양 끝 TS 일치"],["disk","갈색 · 완료된 disk segment"],["free","점선 · 미완료 segment / 질문의 빈 결과"],["hl","노랑 · 이번 확인 / 선택 / 결과"],["reg","회색 · 설명 / 누적 복구 목록"]];
  function title(s){return L.text(24,30,s,"fg-t fg-t-b");}
  function box(x,y,w,h,ls,c,hl){return L.rect(x,y,w,h,c,4)+(hl?L.rect(x-3,y-3,w+6,h+6,"fg-hl",5):"")+L.lines(x+12,y+23,ls,"fg-t","start",23);}
  function arrow(pts,c){return L.poly(pts,"fg-line"+(c?" fg-line-"+c:""),c||"ink");}
  function explain(change,read,result){return box(24,76,412,122,["이번 변화 · "+change,"읽는 법 · "+read[0],read[1],"결과 · "+result],"fg-reg");}
  function notes(y,ls){return L.lines(24,y,ls,"fg-t","start",23);}
  var labels=["①","②","③","④","⑤","⑥","⑦","⑧"];

  var changes=[
    ["crash 시점의 기록을 확인",["CR1 은 S4 까지, disk 는 S6 까지 완성됐다.","CR 은 주기적 갱신, S7 은 쓰다가 중단됐다."],"CR 선택 뒤 이후 기록도 확인해야 함"],
    ["CR1 의 양 끝 TS 검사",["같은 CR 안의 두 값을 비교한다.","header 120 과 마지막 120 이 일치한다."],"120 = 120 → CR1 은 선택 후보"],
    ["CR2 의 양 끝 TS 검사",["header 150 과 마지막 90 이 다르다.","header 가 더 커도 중단된 CR 은 제외한다."],"150 ≠ 90 → CR2 는 후보에서 제외"],
    ["후보 중 최신 CR 선택",["consistent 후보에서 TS 최신성을 본다.","이 예에서는 CR1 하나만 후보로 남았다."],"선택 CR = CR1"],
    ["선택한 CR 의 tail 찾기",["CR1 의 tail pointer 를 따라 S4 로 간다.","S4 는 checkpoint 에 이미 포함된 끝이다."],"tail = S4 · 아직 새 갱신 복구 전"],
    ["S5 의 갱신 복구",["S4 의 next:S5 를 따라간다.","S5 는 완전한 유효 segment 이므로 반영한다."],"복구 목록 = S5"],
    ["S6 의 갱신 복구",["S5 의 next 를 따라 S6 로 간다.","S6 도 완전하므로 순서대로 반영한다."],"복구 목록 = S5 → S6"],
    ["미완료 S7 에서 중단",["S6 의 next 는 유효한 갱신이 없는 S7 이다.","뒤에 다른 유효 segment 도 없다는 조건이다."],"최종 복구 목록 = S5 → S6"]
  ];
  function log(n){
    var o=title("CR 선택 → tail → next 를 따라 roll forward");
    o+=L.text(24,55,"TS 는 클수록 최근 · 후보는 하나 이상","fg-t");
    if(n){var c=changes[n-1];o+=explain(c[0],c[1],c[2]);}
    else o+=box(24,76,412,122,["읽는 순서 · ① CR 검사 → ② tail → ③ next","CR1: 120 = 120 / CR2: 150 ≠ 90","CR1 을 골라 tail S4 뒤로 이어 간다.","S5 · S6 복구, 미완료 S7 에서 멈춘다."],"fg-reg");
    o+=box(24,226,192,90,["① CR1 · TS 쌍","(120,120)","head:S1 · tail:S4"],"fg-os",n===2||n===4);
    o+=box(244,226,192,90,["① CR2 · TS 쌍","(150,90)","갱신 중단 · 후보 제외"],"fg-os",n===3);
    o+=arrow([[120,320],[120,335],[230,335],[230,348]],"os");
    o+=box(24,352,124,66,["S1 · head","… → S4"],"fg-disk");
    o+=box(168,352,124,66,["② S4 · tail","next:S5"],"fg-disk",n===5);
    o+=arrow([[152,385],[164,385]]);
    o+=arrow([[296,385],[308,385]]);
    o+=box(312,352,124,66,["③ S5 · 유효","next:S6"],"fg-disk",n===6||n===1);
    o+=arrow([[374,422],[374,446]]);
    o+=box(312,450,124,66,["S6 · 유효","next:S7"],"fg-disk",n===7||n===1);
    o+=arrow([[308,483],[296,483]]);
    o+=box(168,450,124,66,["S7 · 미완료","반영하지 않음"],"fg-free",n===8);
    var result=n>=8?"최종: S5 → S6 / S7 에서 중단":n===7?"복구 목록: S5 → S6":n===6?"복구 목록: S5":"복구 목록: 아직 없음";
    o+=box(24,546,412,48,[n===0?"예제 최종: S5 → S6 / S7 에서 중단":result],"fg-reg",n===8);
    o+=notes(608,["CR = checkpoint region · TS = timestamp","TS 쌍 = header 값 · 마지막 block 값","CR 쓰기: header(TS) → body → 마지막(같은 TS)","S = segment · next = 다음 위치 · … = 중간 생략","head = log 시작 · tail = CR 이 알던 끝","body = imap 주소와 log pointer 를 담은 본문"]);
    return L.svg(W,H,o,"CR 양 끝 timestamp 검사 뒤 선택한 tail 의 next 연결 추적");
  }
  var captions=[
    "crash 시점에 CR1 은 S4 를 끝으로 기억하고 disk 에는 S5 · S6 가 더 남은 상태를 놓았다. 노란 두 segment 를 보고 CR 의 일관성 검사와 checkpoint 이후 기록 복구가 각각 필요한 이유를 읽는다.",
    "CR1 내부의 header 와 마지막 timestamp 가 모두 120 이라 선택 후보로 남겼다. 노란 CR1 칸의 두 값을 비교하며 사본끼리 최신성을 비교하기 전에 같은 사본 안의 완전함부터 검사한다.",
    "CR2 의 header 는 150 이지만 마지막 값이 90 이라 갱신이 중단된 사본으로 제외했다. 노란 CR2 칸의 불일치를 보고 header 하나가 더 크다는 이유로 이 사본을 고르지 않는다.",
    "일관성 검사를 통과한 후보 중 CR1 을 복구 출발점으로 선택했다. 노란 CR1 을 보고 둘 다 완전할 때만 timestamp 의 최신성을 비교하며 실패한 CR2 의 pointer 를 섞지 않음을 확인한다.",
    "선택한 CR1 의 tail pointer 를 따라 checkpoint 가 알던 끝 S4 를 찾았다. 노란 S4 와 next:S5 를 나누어 보며 tail 자체와 checkpoint 이후 첫 검사 segment 가 다름을 확인한다.",
    "S4 의 next 가 가리키는 유효 segment S5 의 갱신을 복구 목록에 넣었다. 노란 S5 와 누적 결과 칸을 보고 이미 checkpoint 에 들어 있던 S4 를 새 복구 대상으로 세지 않았는지 확인한다.",
    "S5 의 next 를 따라 S6 를 검사하고 완전한 갱신을 이어 반영했다. 노란 S6 와 결과 칸의 S5 → S6 순서를 보고 주소를 암산해 이동한 것이 아니라 next 연결을 따랐음을 확인한다.",
    "S6 다음의 S7 에 유효한 갱신이 없다는 예제 조건에 따라 복구를 멈췄다. 노란 점선 S7 과 최종 목록을 비교하며 완료된 S5 · S6 만 복구했고 미완료 S7 은 넣지 않았는지 확인한다."
  ];
  F["lcr-main"]={title:"두 CR 선택 뒤 tail 에서 roll forward",legend:legend,steps:true,scenes:changes.map(function(c,i){return{id:String(i+1),label:labels[i],short:["crash 상태","CR1 검사","CR2 검사","CR 선택","tail S4","S5 복구","S6 복구","S7 중단"][i],caption:captions[i],svg:log(i+1)};})};
  F["lcr-core"]={title:"checkpoint 의 끝과 이후 log",legend:legend,scenes:[{id:"0",caption:"두 CR 의 timestamp 쌍을 먼저 검사해 사용할 checkpoint 를 고르고 그 뒤 log 를 따라간다. ① CR1 선택에서 ② tail S4 와 ③ next S5 로 이어 읽으며 S6 복구와 S7 중단을 확인한다.",svg:log(0)}]};
 var base={crs:[{id:"CR1",header:120,last:120,tail:"S4"},{id:"CR2",header:150,last:90,tail:"S7"}],chain:["S4","S5","S6","S7"],valid:[true,true,true,false]};
 var tasks=[
 {ask:"복구 출발에 사용할 CR 은?",answer:"CR1",choices:["CR1","CR2"],given:["CR1: TS (120,120), tail S4", "CR2: TS (150,90), tail S7", "TS 는 클수록 최근이다."],explain:["CR1 의 쌍만 일치한다.","CR2 는 header 가 최신이어도 탈락한다."],meta:{ask:"cr",crs:base.crs,chain:base.chain,valid:base.valid}},
 {ask:"checkpoint 뒤 처음 검사할 segment 는?",answer:"S5",choices:["S4","S5","S7"],given:["선택한 CR 의 tail 은 S4", "next 연결: S4 → S5 → S6 → S7", "tail 의 다음 위치를 찾는다."],explain:["S4 의 next pointer 가 S5 다.","S4 는 checkpoint 가 이미 아는 끝이다."],meta:{ask:"first",crs:base.crs,chain:base.chain,valid:base.valid}},
 {ask:"checkpoint 이후 복구할 segment 수는?",answer:2,given:["선택한 CR 의 tail 은 S4", "next 연결: S4 → S5 → S6 → S7", "S5 · S6 유효, S7 은 유효 갱신 없음", "S7 이후 다른 유효 segment 없음"],explain:["S5 와 S6 를 복구한다.","S7 에서는 지문 조건에 따라 멈춘다."],meta:{ask:"count",crs:base.crs,chain:base.chain,valid:base.valid}}
 ];
 var scenes=[];tasks.forEach(function(t,i){[false,true].forEach(function(a){var o=title("복구 판단 · "+(i+1));o+=box(24,65,412,139,t.given,"fg-reg");o+=L.text(24,251,t.ask,"fg-t fg-t-b");o+=box(24,284,412,65,[a?String(t.answer):"판단 = ?"],a?"fg-hlfill":"fg-free");if(a)o+=L.lines(24,405,t.explain,"fg-t","start",29);o+=notes(510,["읽는 법 · TS 쌍 검사와 next 추적을 구분한다.", "CR = checkpoint region · TS = timestamp", "TS 쌍 = header 값 · 마지막 block 값", "tail = CR 이 알던 끝 · next = 다음 segment", "S 는 segment 이름 · body 는 CR 본문"]);scenes.push({id:(a?"a":"q")+(i+1),caption:a?"주어진 조건에 따라 고른 CR 또는 segment 및 개수를 결과 칸에 표시했다. 해설 줄에서 쌍 검사와 next 연결 중 이번 판단에 사용한 근거를 확인한다.":"이번 질문에 필요한 timestamp 또는 next 연결 조건을 제시한 상태다. CR 내부의 쌍을 검사하는 문제인지 선택한 tail 이후를 찾는 문제인지 구분해 읽는다.",svg:L.svg(W,640,o,t.ask)});});});
 F["lcr-x"]={title:"CR 선택과 이후 log 추적",legend:legend,scenes:scenes};
 P["lcr-x"]={fig:"lcr-x",placeholder:"정수",formatHint:"CR · segment 는 보기에서 고르고 개수는 정수로 적는다.",steps:tasks.map(function(t,i){return{id:String(i+1),text:t.ask,answer:t.answer,choices:t.choices,meta:t.meta,ok:t.explain.join(" "),no:t.explain.join(" ")};}),summary:"쌍 일치 검사 뒤 최신 CR 을 고르고 그 CR 의 tail 다음을 검사한다."};
})(typeof window!=="undefined"?window:globalThis);
