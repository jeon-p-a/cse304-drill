/* 23-8: consistent CR selection, recorded tail, roll forward. */
(function(g){
 var L=g.FIGLIB,F=g.FIGS=g.FIGS||{},P=g.PREDICT=g.PREDICT||{},W=460,H=520;
 var legend=[["os","CR · timestamp"],["disk","disk segment"],["free","미완료 segment"],["hl","현재 확인"]];
 function title(s){return L.text(24,30,s,"fg-t fg-t-b");}
 function box(x,y,w,h,ls,c,hl){return L.rect(x,y,w,h,c,4)+(hl?L.rect(x-3,y-3,w+6,h+6,"fg-hl",5):"")+L.lines(x+12,y+24,ls,"fg-t","start",23);}
 function arrow(pts,c){return L.poly(pts,"fg-line fg-line-"+(c||"ink"),c||"ink");}
 function log(stage){
   var o=title("CR 이 아는 끝과 그 뒤 segment");
   o+=box(24,65,192,93,["CR1","TS (120,120)","head:S1 · tail:S4"],"fg-os",stage===3||stage===4);
   o+=box(244,65,192,93,["CR2","TS (150,90)","갱신 중단"],"fg-os");
   o+=box(24,226,128,68,["Head S1","… → S4"],"fg-disk");
   o+=box(196,226,112,68,["Tail S4","next:S5"],"fg-disk",stage===5);
   o+=box(352,226,84,68,["S5","유효"],"fg-disk",stage===6);
   o+=arrow([[153,258],[192,258]]);
   o+=arrow([[309,258],[348,258]]);
   o+=arrow([[120,162],[120,188],[252,188],[252,222]],"os");
   o+=box(352,350,84,68,["S6","유효"],"fg-disk",stage===6);
   o+=box(196,350,112,68,["S7","미완료"],"fg-free");
   o+=arrow([[394,298],[394,346]]);
   o+=arrow([[348,384],[312,384]]);
   o+=L.lines(24,463,stage===4?["1. CR1 의 checkpoint 상태에서 시작한다.","CR2 의 pointer 를 섞어 사용하지 않는다."]:stage===5?["2. CR1 의 tail S4 를 찾는다.","S4 의 next 가 첫 새 검사 위치다."]:stage===6?["3. S5 · S6 의 갱신을 순서대로 복구한다.","이 예제에서는 미완료 S7 에서 멈춘다."]:["tail S4 는 checkpoint 시점의 끝이다.","S5 이후를 확인해야 이후 갱신을 찾는다."],"fg-t","start",28);
   return L.svg(W,H,o,"consistent CR1 의 tail S4 뒤 S5 와 S6 를 따라가는 log");
 }
 function normal(){var o=title("평소 쓰기와 두 crash 위치");var rs=[["메모리 write buffer","data · inode · imap 갱신을 모음","fg-reg"],["segment 를 disk 에 쓴다","segment 는 next pointer 를 가진다","fg-disk"],["주기적으로 CR 을 갱신한다","예: 30초마다 head · tail 등 기록","fg-os"]];rs.forEach(function(r,i){var y=66+i*124;o+=box(24,y,412,76,[r[0],r[1]],r[2],i===1);if(i<2)o+=arrow([[230,y+81],[230,y+115]]);});o+=L.lines(24,453,["Case 1: CR 을 쓰는 중 crash", "Case 2: segment 를 쓰는 중 crash"],"fg-t","start",29);return L.svg(W,H,o,"buffer, segment 쓰기, 주기적 CR 갱신");}
 function write(){var o=title("CR 한 벌의 쓰기 순서 · 다른 벌은 보존");[["1. header(TS=150)","새 timestamp 를 먼저 기록"],["2. body","imap 주소 · head · tail 등 기록"],["3. 마지막 block(TS=150)","같은 timestamp 로 마침"]].forEach(function(r,i){var y=66+i*120;o+=box(24,y,412,76,r,"fg-os",i===2);if(i<2)o+=arrow([[230,y+81],[230,y+111]]);});o+=L.lines(24,453,["header 150, 마지막 90 이면 짝 불일치", "끝까지 완료된 CR 로 고르지 않는다."],"fg-t","start",29);return L.svg(W,H,o,"header, body, 마지막 timestamp 순서");}
 function choose(){var o=title("먼저 각 CR 의 쌍 검사, 그 뒤 최신성");o+=box(24,65,412,109,["CR1: header 120 · 마지막 120", "120 = 120 → consistent", "선택 가능"],"fg-os",true);o+=box(24,224,412,109,["CR2: header 150 · 마지막 90", "150 ≠ 90 → inconsistent", "후보에서 제외"],"fg-os");o+=L.lines(24,407,["consistent 후보는 CR1 이다.", "header 150 만 보고 CR2 를 고르지 않는다.", "둘 다 consistent 이면 더 최근 TS 를 고른다."],"fg-t","start",29);return L.svg(W,H,o,"CR1 timestamp 쌍은 일치하고 CR2 는 불일치하므로 CR1 선택");}
 F["lcr-main"]={title:"두 CR 선택 뒤 tail 에서 roll forward",legend:legend,steps:true,scenes:[
 {id:"1",label:"①",short:"평소 동작",caption:"segment 는 자주 쓰고 CR 은 주기적으로 갱신한다.",svg:normal()},
 {id:"2",label:"②",short:"CR 쓰기",caption:"다른 CR 을 보존하며 header, body, 같은 TS 의 마지막 block 을 쓴다.",svg:write()},
 {id:"3",label:"③",short:"CR 선택",caption:"timestamp 쌍이 같은 CR 중 가장 최근 것을 고른다.",svg:choose()},
 {id:"4",label:"④",short:"CR 출발",caption:"roll forward 의 첫 단계는 선택한 consistent CR 에서 시작하는 것이다.",svg:log(4)},
 {id:"5",label:"⑤",short:"tail 찾기",caption:"그 CR 의 tail S4 를 찾아 next pointer 를 읽는다.",svg:log(5)},
 {id:"6",label:"⑥",short:"이후 기록",caption:"checkpoint 뒤 S5 와 S6 를 복구하고 예제의 미완료 S7 에서 멈춘다.",svg:log(6)}]};
 F["lcr-core"]={title:"checkpoint 의 끝과 이후 log",legend:legend,scenes:[{id:"0",caption:"CR 의 일관성 검사와 CR 이후 갱신 복구는 서로 다른 단계다.",svg:log(0)}]};
 var base={crs:[{id:"CR1",header:120,last:120,tail:"S4"},{id:"CR2",header:150,last:90,tail:"S7"}],chain:["S4","S5","S6","S7"],valid:[true,true,true,false]};
 var tasks=[
 {ask:"복구 출발에 사용할 CR 은?",answer:"CR1",choices:["CR1","CR2"],given:["CR1: TS (120,120), tail S4", "CR2: TS (150,90), tail S7", "TS 는 클수록 최근이다."],explain:["CR1 의 쌍만 일치한다.","CR2 는 header 가 최신이어도 탈락한다."],meta:{ask:"cr",crs:base.crs,chain:base.chain,valid:base.valid}},
 {ask:"checkpoint 뒤 처음 검사할 segment 는?",answer:"S5",choices:["S4","S5","S7"],given:["선택한 CR 의 tail 은 S4", "next 연결: S4 → S5 → S6 → S7", "tail 의 다음 위치를 찾는다."],explain:["S4 의 next pointer 가 S5 다.","S4 는 checkpoint 가 이미 아는 끝이다."],meta:{ask:"first",crs:base.crs,chain:base.chain,valid:base.valid}},
 {ask:"checkpoint 이후 복구할 segment 수는?",answer:2,given:["선택한 CR 의 tail 은 S4", "next 연결: S4 → S5 → S6 → S7", "S5 · S6 유효, S7 은 유효 갱신 없음", "S7 이후 다른 유효 segment 없음"],explain:["S5 와 S6 를 복구한다.","S7 에서는 지문 조건에 따라 멈춘다."],meta:{ask:"count",crs:base.crs,chain:base.chain,valid:base.valid}}
 ];
 var scenes=[];tasks.forEach(function(t,i){[false,true].forEach(function(a){var o=title("복구 판단 · "+(i+1));o+=box(24,65,412,139,t.given,"fg-reg");o+=L.text(24,251,t.ask,"fg-t fg-t-b");o+=box(24,284,412,65,[a?String(t.answer):"판단 = ?"],a?"fg-hlfill":"fg-free");if(a)o+=L.lines(24,405,t.explain,"fg-t","start",29);scenes.push({id:(a?"a":"q")+(i+1),caption:a?t.explain.join(" "):"주어진 timestamp 또는 next pointer 조건으로 판단한다.",svg:L.svg(W,H,o,t.ask)});});});
 F["lcr-x"]={title:"CR 선택과 이후 log 추적",legend:legend,scenes:scenes};
 P["lcr-x"]={fig:"lcr-x",placeholder:"정수",formatHint:"CR · segment 는 보기에서 고르고 개수는 정수로 적는다.",steps:tasks.map(function(t,i){return{id:String(i+1),text:t.ask,answer:t.answer,choices:t.choices,meta:t.meta,ok:t.explain.join(" "),no:t.explain.join(" ")};}),summary:"쌍 일치 검사 뒤 최신 CR 을 고르고 그 CR 의 tail 다음을 검사한다."};
})(typeof window!=="undefined"?window:globalThis);
