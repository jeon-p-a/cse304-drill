/* 23-6: 두 갱신은 독립 실험, 청소는 별도 용량 모형이다. */
(function(g){
  var L=g.FIGLIB,F=g.FIGS=g.FIGS||{},P=g.PREDICT=g.PREDICT||{},W=460,H=680;
  var legend=[["disk","갈색 · data / live 는 현재 필요한 block"],["va","파랑 · inode 와 pointer"],["exc","빨강 · garbage / dead, 현재 쓰지 않지만 공간 차지"],["hl","노랑 · 이번 기록 / 확인 / 결과"],["free","점선 · 아직 안 쓴 칸 / 반환한 공간 / 질문"],["reg","회색 · 설명, disk block 아님"]];
  function title(s){return L.text(24,30,s,"fg-t fg-t-b");}
  function box(x,y,w,h,ls,c,hl){return L.rect(x,y,w,h,c,4)+(hl?L.rect(x-3,y-3,w+6,h+6,"fg-hl",5):"")+L.lines(x+12,y+23,ls,"fg-t","start",23);}
  function arrow(pts,c){return L.poly(pts,"fg-line"+(c?" fg-line-"+c:""),c||"ink");}
  function explain(change,read,result){return box(24,76,412,122,["이번 변화 · "+change,"읽는 법 · "+read[0],read[1],result],"fg-reg");}
  function notes(y,ls){return L.lines(24,y,ls,"fg-t","start",23);}
  var labels=["①","②","③","④","⑤","⑥","⑦","⑧"];

  var changes=[
    ["초기 file 의 pointer 확인",["A1 의 blk[0]:A0 을 따라간다.","최신 inode 와 data 두 개를 남긴다."],"live 2 blocks · garbage 0 blocks"],
    ["overwrite 의 새 D0 기록",["A4 의 D0 이 새 version 이다.","A5 는 아직 안 썼으므로 판정은 보류한다."],"새 data A4 기록 · inode 교체 전"],
    ["최신 inode 를 A5 로 교체",["A5 의 blk[0]:A4 만 따라간다.","더 이상 쓰지 않는 A0 · A1 이 빨갛다."],"live 2 blocks · garbage 2 blocks"],
    ["초기로 돌아가 새 D1 기록",["독립 append 실험의 D1 @ A4 다.","초기 D0 @ A0 은 그대로 둔다."],"새 data A4 기록 · inode 교체 전"],
    ["append 의 최신 inode 교체",["A5 의 두 pointer 를 각각 따라간다.","A0 · A4 를 모두 쓰며 A1 만 버린다."],"live 3 blocks · garbage 1 block"],
    ["옛 두 segment 의 live 선택",["한 칸은 block 하나, 한 줄은 segment 다.","갈색 live 만 고르고 빨간 dead 는 뺀다."],"옛 S1 · S2 에 각각 live 2칸"],
    ["live 를 새 S3 에 모음",["S3 에 쓰고 찾는 주소도 새 위치로 바꾼다.","빨간 옛 사본은 모두 dead · 아직 반환 전."],"새 segment 1개 사용 · 반환 전"],
    ["옛 S1 · S2 를 반환",["노란 점선 두 줄이 다시 쓸 공간이다.","새 S3 의 네 live 칸은 계속 보존한다."],"빈 segment 순증가 = 2 − 1 = 1개"]
  ];
  function state(n){
    var c=changes[n-1],o=title(n===1?"초기 file · imap 제외":n<4?"독립 실험 1 · overwrite": "독립 실험 2 · 초기 file 에 append");
    o+=L.text(24,55,"data · inode 는 각각 1 block · 청소 전","fg-t");o+=explain(c[0],c[1],c[2]);
    var final=n===3||n===5,over=n<4;
    o+=box(24,232,180,80,["A0 · D0","file block 0"],n===3?"fg-exc":"fg-disk",n===1);
    o+=box(252,232,184,80,["A1 · I[k]","blk[0]:A0"],final?"fg-exc":"fg-va",n===1);
    if(!final)o+=arrow([[248,271],[208,271]],"va");
    if(n>1){
      o+=box(24,406,180,86,["A4 · "+(over?"D0 새 내용":"D1"),over?"file block 0":"file block 1"],"fg-disk",n===2||n===4);
      o+=box(252,406,184,86,final?(over?["A5 · 최신 I[k]","blk[0]:A4"]:["A5 · 최신 I[k]","blk[0]:A0","blk[1]:A4"]):["A5 · 아직 안 씀","새 inode 기록 전"],final?"fg-va":"fg-free",final);
      if(final){
        o+=arrow([[248,459],[208,459]],"va");
        if(n===5)o+=arrow([[344,402],[344,353],[114,353],[114,316]],"va");
      }
    }
    o+=notes(541,["I[k] = file k 의 inode · @ = 저장 위치","D0 · D1 = file block 0 · 1 의 data","blk[t] = file 안 t 번 block 의 data 주소","A 뒤 번호 = disk 주소 · 빈 주소는 세지 않음",n===4||n===5?"이번 실험은 overwrite 결과를 이어 쓰지 않음":"garbage 도 반환 전까지 disk 공간을 차지함","imap = inode map · 번호에서 inode 주소로 바꿈"]);
    return L.svg(W,H,o,"새 data 기록과 최신 inode 교체를 나누어 garbage 판정");
  }
  function compact(n){
    var c=changes[n-1],o=title("보충 · live 를 모아 segment 를 되찾기");
    o+=L.text(24,55,"4칸 segment · metadata 이동 비용 제외","fg-t");o+=explain(c[0],c[1],c[2]);
    ["옛 S1","옛 S2","새 S3"].forEach(function(name,i){
      var y=242+i*102;o+=L.text(24,y+31,name,"fg-t fg-t-b");
      for(var j=0;j<4;j++){
        // S3 로 옮기고 pointer 도 바꾼 장면 7 에서는 옛 사본이 모두 dead 다.
        var empty=i===2?n===6:n===8,live=i===2||(n===6&&j%2===i);
        var x=112+j*81,cls=empty?"fg-free":live?"fg-disk":"fg-exc";
        o+=L.rect(x,y,68,54,cls,4)+L.text(x+34,y+32,empty?"빈칸":live?"live":"dead","fg-t","middle");
      }
      if((n===6&&i<2)||(n===7&&i===2)||(n===8&&i<2))o+=L.rect(108,y-4,319,62,"fg-hl",5);
    });
    o+=notes(562,["live = 현재 필요한 block · dead = garbage","S 는 segment 이름 · 한 칸은 block 하나",n===8?"빈 segment 순증가 = 2 − 1 = 1개":"옮길 live 수 = 2 + 2 = 4 blocks","M 개 반환 · N 개 사용 → 순증가 M − N 개"]);
    return L.svg(W,H,o,"옛 segment 두 개의 live 를 새 한 개로 모아 반환");
  }
  function core(){
    var o=title("overwrite 와 append · ①에서 갈라진 실험");
    o+=L.text(24,60,"① 초기 · 두 block 모두 live","fg-t fg-t-b");
    o+=box(24,78,180,64,["D0 @ A0","file block 0"],"fg-disk");
    o+=box(252,78,184,64,["I[k] @ A1","blk[0]:A0"],"fg-va");
    o+=arrow([[248,110],[208,110]],"va");
    o+=L.text(24,172,"②와 ③은 각각 ①에서 시작하는 독립 실험이다.","fg-t");
    function branch(y,append){
      var s=L.text(24,y,append?"③ append · 초기 file 끝에 block 1 추가":"② overwrite · 초기 file 의 block 0 수정","fg-t fg-t-b");
      var names=append?["D0","옛 I[k]","D1","최신 I[k]"]:["옛 D0","옛 I[k]","새 D0","최신 I[k]"];
      var colors=append?["fg-disk","fg-exc","fg-disk","fg-va"]:["fg-exc","fg-exc","fg-disk","fg-va"];
      ["A0","A1","A4","A5"].forEach(function(a,i){
        s+=L.rect(24+i*106,y+18,94,62,colors[i],4)+L.lines(71+i*106,y+42,[names[i],a],"fg-t","middle",24);
      });
      s+=notes(y+112,append?["A5 의 blk[0]:A0 → 기존 D0 은 계속 live","A5 의 blk[1]:A4 → 새 D1 도 live","live 3 blocks · garbage 는 옛 inode 1 block"]:["A5 의 blk[0]:A4 → 새 D0 만 가리킴","live 2 blocks · garbage 는 옛 data · inode 2 blocks"]);
      return s;
    }
    o+=branch(210,false)+branch(390,true);
    o+=box(24,580,412,78,["④ 청소 · 별도 4칸 segment 모형","live 4칸을 새 1개에 모으고 주소도 바꾼다.","옛 2개 반환 − 새 1개 사용 = 빈 segment 1개 순증가"],"fg-reg");
    o+=notes(694,["I = inode · D0 / D1 = file block 0 / 1 의 data","@ = 저장 위치 · blk[t] = t 번 data 의 주소","A = disk 주소 · 이 비교에서 imap 은 제외","imap = inode map · 번호에서 inode 주소로 바꿈"]);
    return L.svg(W,800,o,"동일 초기 상태에서 overwrite 와 append 의 pointer 비교");
  }
  var captions=[
    "초기 file 의 최신 inode 와 data 가 모두 live 인 상태를 확인했다. 노란 초기 영역의 blk[0]:A0 을 따라가며 inode 와 그 pointer 가 사용하는 data 를 함께 남기는 규칙을 읽는다.",
    "overwrite 할 새 D0 을 옛 위치와 다른 A4 에 기록했다. 노란 A4 와 아직 비어 있는 A5 를 나누어 보고 inode 를 교체하기 전 중간 상태에서는 최종 garbage 를 세지 않는다.",
    "A5 의 새 inode 가 최신이 되면서 첫 pointer 가 A4 로 바뀌었다. 노란 inode 에서 갈색 A4 로 가는 화살표를 따라가고 빨간 A0 · A1 이 최신 상태에서 빠졌는지 확인한다.",
    "초기 상태로 돌아가 append 할 D1 을 A4 에 새로 기록했다. 실험 이름과 노란 D1 칸을 보고 앞 overwrite 결과를 이어 쓰지 않으며 기존 D0 @ A0 을 보존하는 점을 확인한다.",
    "append 의 새 inode 가 A0 과 A4 를 함께 가리키는 최신 inode 가 됐다. 노란 A5 의 두 pointer 를 따라가며 오래된 data A0 은 live 이고 옛 inode A1 만 garbage 인 이유를 읽는다.",
    "별도의 청소 모형에서 옛 segment 두 개에 남은 live 를 골랐다. 노란 두 줄에서 한 칸이 block 하나임을 확인하고 갈색 칸 두 개씩을 선택하며 빨간 dead 는 복사 대상에서 뺀다.",
    "live 네 칸을 새 S3 에 모아 쓰고 찾는 주소도 새 위치로 바꿨다. 노란 S3 의 네 live 칸과 모두 빨간 dead 로 바뀐 옛 두 줄을 비교하며 옛 공간은 아직 반환 전임을 확인한다.",
    "live 이동과 주소 갱신을 마친 뒤 옛 S1 · S2 를 빈 공간으로 반환했다. 노란 점선 두 줄과 보존한 새 S3 를 나누어 보고 반환한 두 개에서 사용한 한 개를 빼 순증가를 확인한다."
  ];
  F["gc-main"]={title:"최신 pointer 와 segment 청소",legend:legend,steps:true,scenes:changes.map(function(c,i){return{id:String(i+1),label:labels[i],short:["초기","새 D0","overwrite inode","새 D1","append inode","live 선택","모아 쓰기","공간 반환"][i],caption:captions[i],svg:i<5?state(i+1):compact(i+1)};})};
  F["gc-core"]={title:"overwrite 와 append 의 차이",legend:legend,scenes:[{id:"0",caption:"같은 초기 file 에서 overwrite 와 append 를 각각 실행한 pointer 와 garbage 를 비교한다. ①에서 ②와 ③으로 따로 읽고 옛 data A0 을 계속 쓰는 가지가 어느 쪽인지 확인한다.",svg:core()}]};
 var tasks=[
 {given:["초기 D0 @ A0, I[k] @ A1", "block 0 overwrite: 새 D0 @ A4", "최신 I[k] @ A5 는 A4 만 가리킨다.","imap · CR · SS 제외, 청소 없음"],ask:"garbage 는 몇 block 인가?",answer:2,explain:["옛 D0 @ A0 과 I[k] @ A1", "새 data 와 최신 inode 는 live 다."],meta:{ask:"dead",includeImap:false,ops:["overwrite0"]}},
 {given:["초기 D0 @ A0, I[k] @ A1", "block 1 append: D1 @ A4", "최신 I[k] @ A5 는 A0 · A4 를 가리킨다.","imap · CR · SS 제외, 청소 없음"],ask:"live 는 몇 block 인가?",answer:3,explain:["data A0 · A4 와 최신 inode A5", "옛 inode A1 만 garbage 다."],meta:{ask:"live",includeImap:false,ops:["append"]}},
 {given:["초기: blk[0]:A0 · data/inode/imap 각 1 block", "매 갱신: 새 data · inode · imap 기록", "append block 1 → overwrite block 0", "k 만 담는 imap 한 조각, 청소 없음"],ask:"마지막 garbage 는 몇 block 인가?",answer:5,explain:["전체 9 blocks 중 data 2개가 live", "최신 inode · imap 까지 live 4개", "garbage = 9 − 4 = 5 blocks"],meta:{ask:"dead",includeImap:true,ops:["append","overwrite0"]}}
 ];
 var scenes=[];tasks.forEach(function(t,i){[false,true].forEach(function(a){var o=title("garbage 추적 · "+(i+1));o+=box(24,65,412,140,t.given,"fg-reg");o+=L.text(24,251,t.ask,"fg-t fg-t-b");o+=box(24,284,412,65,[a?String(t.answer)+" blocks":"block 수 = ?"],a?"fg-hlfill":"fg-free");if(a)o+=L.lines(24,404,t.explain,"fg-t","start",29);o+=notes(510,["읽는 법 · 최신 inode 의 pointer 부터 본다.", "D0 · D1 = file block 0 · 1 의 data", "I[k] = file k 의 inode · @ = 저장 위치", "CR = checkpoint region · SS = segment summary block", "imap = inode map · inode 주소 표", "blk[0] = 첫 data pointer · A 는 disk 주소"]);scenes.push({id:(a?"a":"q")+(i+1),caption:a?"최신 pointer 를 기준으로 센 block 개수와 그 근거를 표시했다. 결과 칸의 개수를 읽고 data 와 최신 inode 외에 imap 을 포함하는 실험인지 다시 확인한다.":"이 실험에서 세는 구조와 최신 inode 의 pointer 를 제시한 상태다. imap 포함 여부를 먼저 읽고 실제 기록한 block 중 현재 상태에 필요한 것과 나머지를 나누어 센다.",svg:L.svg(W,660,o,t.ask)});});});
 F["gc-x"]={title:"overwrite · append 의 live / garbage",legend:legend,scenes:scenes};
 P["gc-x"]={fig:"gc-x",placeholder:"정수",formatHint:"질문이 묻는 block 개수를 적는다.",steps:tasks.map(function(t,i){return{id:String(i+1),text:t.ask,answer:t.answer,meta:t.meta,ok:t.explain.join(" "),no:t.explain.join(" ")};}),summary:"append 는 기존 data pointer 를 유지한다. imap 포함 여부도 개수에 영향을 준다."};
})(typeof window!=="undefined"?window:globalThis);
