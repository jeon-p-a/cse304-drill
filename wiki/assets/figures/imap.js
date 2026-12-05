/* 23-4: inode 번호/주소, imap 조각 주소, disk CR 의 갱신 시점을 구분한다. */
(function(g){
  var L=g.FIGLIB,F=g.FIGS=g.FIGS||{},P=g.PREDICT=g.PREDICT||{},W=460,H=680;
  var legend=[["disk","갈색 · file 의 data"],["va","파랑 · inode 와 data pointer"],["pa","초록 · imap 조각과 inode pointer"],["os","보라 · 고정 CR 과 조각 pointer"],["hl","노랑 · 이번에 쓴 구조나 바꾼 값"],["reg","회색 · 조건과 설명"],["free","점선 · 예측할 빈 답칸"]];
  function title(t){return L.text(24,30,t,"fg-t fg-t-b");}
  function box(x,y,w,h,lines,cls){return L.rect(x,y,w,h,cls,4)+L.lines(x+w/2,y+26,lines,"fg-t","middle",28);}
  function guide(change,read,result){return L.rect(20,478,420,180,"fg-reg",5)+L.text(34,504,"이번 변화 · "+change,"fg-t fg-t-b")+L.lines(34,534,["읽는 법 · "+read[0],read[1],read[2],"결과 · "+result],"fg-t","start",27);}
  function terms(){return L.lines(24,63,["k = inode 번호 · I[k] = 그 번호의 inode","imap = inode map · CR = checkpoint region","map[k] = inode 주소 · blk[0] = 첫 data 주소","A번호 = disk 주소 · D = data · 한 칸 = 추적 단위"],"fg-t","start",23);}
  function log(y,start,withMap,focus){
    var o="",cls=["fg-disk","fg-va","fg-pa"];
    [0,1,2].forEach(function(i){if(i===2&&!withMap)return;var x=24+i*144;
      var lines=i===0?["④ D · data"]:i===1?["③ I[k]","blk[0]:A"+start]:["② imap 조각","map[k]:A"+(start+1)];
      o+=box(x,y,124,92,lines,cls[i])+L.text(x+62,y+117,"A"+(start+i),"fg-t","middle");
      if(focus===i||focus===3)o+=L.rect(x-3,y-3,130,98,"fg-hl",5);
    });
    o+=L.poly([[166,y+46],[150,y+46]],"fg-line fg-line-va","va");
    if(withMap)o+=L.poly([[310,y+46],[294,y+46]],"fg-line fg-line-pa","pa");
    return o;
  }
  function cr(y,at,hl){
    var o=box(24,y,270,98,["① CR · log 밖 고정 위치","imap[k…k+N]:A"+at,"범위 k…k+N · N = 번호 차이"],"fg-os");
    if(hl)o+=L.rect(21,y-3,276,104,"fg-hl",5);
    return o;
  }
  function crArrow(y){return L.poly([[296,y+37],[446,y+37],[446,250],[374,250],[374,281]],"fg-line fg-line-os","os");}
  var heads=["① inode 번호만으로 주소를 못 정한다","② Option #1 · 고정 imap 으로 찾는다","③ 고정 imap 갱신의 이동 비용","④ Option #2 · imap 도 log 에 쓴다","⑤ 고정 CR 에 조각 주소를 남긴다","⑥ CR 에서 data 까지 따라 읽는다","⑦ 새 imap 을 써도 CR 은 아직 그대로","⑧ CR 갱신 완료 뒤 새 조각을 가리킨다"];
  var notes=[
    ["고정 inode table 의 전제가 달라짐",["I[k] 밑 A1 은 현재 inode 위치다.","같은 번호 k 의 다음 사본은 이동한다.","blk[0]:A0 는 data 주소를 담는다."],"번호 k → 최신 inode 주소 표가 필요"],
    ["고정 imap 으로 inode 주소를 찾음",["map[k] 의 k 는 검색할 inode 번호다.","콜론 뒤 A1 은 inode 자신의 주소다.","초록 선 뒤 파란 선으로 data 를 찾음."],"고정 imap 으로 찾기는 가능"],
    ["잦은 고정 imap 갱신의 비용 확인",["노란 꼬리표 옆 검은 선은 disk arm 이동.","매번 새 inode 주소를 map[k] 에 남긴다.","긴 arm 이동이 순차 쓰기 이점을 줄임."],"자주 바뀌는 imap 도 함께 쓸 필요"],
    ["새 imap 조각을 A2 에 이어 기록",["A2 는 조각 자신이 놓인 주소다.","그 안의 map[k]:A1 은 inode 주소다.","검은 선은 D → I[k] → imap 쓰기 순서."],"조각 주소 A2 를 찾는 문제가 남음"],
    ["고정 CR 에 조각 주소 A2 를 기록",["k…k+N 은 조각이 맡는 번호 범위다.","N 은 그 범위의 끝과 시작 번호 차이다.","보라색 선은 CR 에서 조각으로 향함."],"CR 의 값은 A2 · inode 주소 아님"],
    ["기록한 pointer 를 따라 data 찾기",["① CR 의 A2 로 ② 조각을 읽는다.","map[k]:A1 로 ③ inode 를 읽는다.","blk[0]:A0 로 ④ data 를 읽는다."],"읽는 경로 · CR → A2 → A1 → A0"],
    ["새 조각 기록 · disk CR 은 유지",["새 log 는 D A3 · I[k] A4 · 조각 A5.","새 조각은 map[k]:A4 를 담는다.","disk CR 은 갱신 전이라 A2 를 유지."],"메모리 imap 최신 · disk CR 은 앞 값"],
    ["disk CR 의 조각 pointer 를 갱신",["CR 의 값만 A2 에서 A5 로 바꾼다.","A5 조각 → A4 inode → A3 data.","30초는 CR 갱신 주기의 예다."],"CR 은 최신 조각 주소 A5 를 담음"]
  ];
  function chain(heading){
    var o=title(heading)+terms()+cr(144,2,false)+crArrow(144)+log(286,0,true,-1);
    o+=L.lines(24,428,["읽기 · CR → imap → inode → data","쓰기 · data → inode → imap"],"fg-t","start",28);
    o+=L.poly([[320,451],[436,451]],"fg-line","ink");
    var a=notes[5];o+=guide(a[0],a[1],a[2]);return L.svg(W,H,o,"고정 CR 에서 data 까지 읽는 순서");
  }
  function main(n){
    if(n===6)return chain(heads[5]);
    var o=title(heads[n-1])+terms();
    if(n===1){
      o+=box(24,144,412,82,["고정 inode table 의 계산","시작 주소 + 번호 × inode 크기"],"fg-reg");
      o+=log(286,0,false,1);
      o+=L.text(24,437,"LFS · 번호 k 는 같아도 다음 inode 주소는 이동","fg-t");
    }else if(n===2||n===3){
      o+=box(24,144,270,74,["고정 imap · 번호 → inode 주소","map[k]:A1"],"fg-pa");
      o+=log(286,0,false,-1);
      if(n===2)o+=L.rect(21,141,276,80,"fg-hl",5);
      o+=L.poly([[296,181],[446,181],[446,250],[230,250],[230,281]],"fg-line fg-line-pa","pa");
      if(n===3){
        o+=L.poly([[168,281],[168,242],[12,242],[12,181],[21,181]],"fg-line","ink");
        o+=L.tag(79,264,"긴 arm 이동");
      }
      o+=L.text(24,437,n===2?"map[k] 의 값 = A1 · data 주소 A0 와 다름":"새 inode 를 쓸 때마다 고정 imap 도 고친다.","fg-t");
    }else if(n===4){
      o+=L.lines(24,164,["imap 조각 = 번호별 주소 표의 일부분","갱신한 번호가 든 조각만 data · inode 와 함께"],"fg-t","start",29);
      o+=log(286,0,true,2);
      o+=L.poly([[24,437],[436,437]],"fg-line","ink");
    }else if(n===5){
      o+=cr(144,2,true)+crArrow(144)+log(286,0,true,-1);
      o+=L.text(24,437,"CR 은 조각 주소를 담는 고정 출발점이다.","fg-t");
    }else{
      o+=cr(144,n===7?2:5,n===8);
      if(n===7){
        o+=box(312,144,124,74,["옛 조각 A2","map[k]:A1"],"fg-pa");
        o+=L.poly([[296,181],[310,181]],"fg-line fg-line-os","os");
      }else o+=crArrow(144);
      o+=L.text(24,266,"다음 갱신의 새 사본 · A3~A5","fg-t");
      o+=log(286,3,true,n===7?2:-1);
      o+=L.text(24,433,"CR 갱신 전: 조각 주소 A2","fg-t");
      if(n===8)o+=L.text(24,459,"CR 갱신 후: 조각 주소 A5","fg-t");
      else o+=L.text(24,459,"CR 은 아직 앞선 조각 A2 를 가리킨다.","fg-t");
    }
    var a=notes[n-1];o+=guide(a[0],a[1],a[2]);return L.svg(W,H,o,"inode map 배치와 CR 시점 "+n);
  }
  var caps=[
    "LFS inode 는 갱신 때마다 새 빈 곳에 쓰므로 번호 k 에 고정 주소를 대응시킬 수 없다. 노란 I[k] 밑 A1 과 그 안의 data 주소 A0 를 나누어 읽으며 달라진 전제를 확인한다.",
    "고정 위치 imap 의 map[k]:A1 을 읽어 번호 k 의 inode 를 A1 에서 찾는다. 노란 표의 값에서 초록 화살표로 I[k] 를 찾고 파란 화살표로 A0 의 data 까지 읽는다.",
    "새 inode 주소를 남기려면 log 와 고정 imap 사이를 갱신마다 오가야 한다. 노란 이동 꼬리표와 경로를 보고 찾기 가능 여부와 긴 disk arm 이동 비용을 구분한다.",
    "Option #2 는 새 data 와 inode 뒤의 A2 에 바뀐 imap 조각도 함께 쓴다. 노란 초록 칸 밑 A2 는 조각 주소이고 안의 map[k]:A1 은 inode 주소임을 읽는다.",
    "고정 출발점 CR 에 imap 조각의 주소 A2 를 남겨 움직이는 표를 찾을 수 있게 했다. 노란 CR 의 번호 범위를 읽고 보라색 화살표가 A2 의 조각으로 향하는지 확인한다.",
    "기록된 CR 에서 imap 조각과 inode 를 거쳐 첫 data 를 따라 읽는다. 번호 ①②③④ 와 색 화살표를 따라 A2 · A1 · A0 를 순서대로 얻으며 각 pointer 의 대상을 확인한다.",
    "다음 갱신의 새 조각을 A5 에 썼지만 disk CR 은 갱신 전이라 A2 를 유지한다. 노란 새 조각의 map[k]:A4 와 보라색 CR 의 A2 를 따로 읽어 두 시점을 구분한다.",
    "주기적인 CR 갱신을 끝내 조각 pointer 가 A2 에서 A5 로 바뀌었다. 노란 CR 에서 A5 의 조각을 찾고 A4 의 inode 와 A3 의 data 로 이어지는 새 경로를 읽는다."
  ];
  F["imap-main"]={title:"inode 번호에서 data 까지와 CR 시점",legend:legend,steps:true,scenes:heads.map(function(t,i){return{id:String(i+1),label:"①②③④⑤⑥⑦⑧"[i],short:["고정 전제","고정 imap","이동 비용","log 조각","CR 기록","주소 추적","CR 유지","CR 갱신"][i],caption:caps[i],svg:main(i+1)};})};
  F["imap-core"]={title:"CR → imap → inode → data",legend:legend,scenes:[{id:"0",caption:"고정 CR 에서 조각을 찾고 inode 와 data 까지 세 종류의 pointer 를 따라가는 구조다. 번호 ①②③④ 순서로 A2 · A1 · A0 를 읽으며 상자 자신의 주소와 안의 값을 구분한다.",svg:chain("고정 CR 에서 data 까지 읽는 순서")}]};
  var tasks=[
    {given:["Start A20; overwrite k's only block.","Write data, inode, then chunk G.","One slot each; ignore other metadata."],ask:"New G's map[k] value?",answer:"A21",explain:["data 는 A20 에 쓴다.","inode 는 A21, G 는 A22 에 쓴다.","map[k] 에는 inode 주소를 넣는다."],meta:{start:20,ask:"map"}},
    {given:["Old on-disk CR: G:A2", "Start A6; write data, inode, then G.", "One slot each; no other metadata.", "No CR update has occurred yet."],ask:"On-disk CR's G pointer now?",answer:"A2",explain:["새 G 와 CR 쓰기는 다른 일이다.","CR 갱신 전에는 A2 를 유지한다."],meta:{old:2,new:8,checkpoint:false,ask:"cr"}},
    {given:["Old on-disk CR: G:A5", "Start A12; write data, inode, then G.", "One slot each; no other metadata.", "The next CR update has completed."],ask:"On-disk CR's G pointer now?",answer:"A14",explain:["data A12 → inode A13 → G A14", "CR 갱신 뒤에는 G 의 주소 A14 다.","inode 주소 A13 을 넣지 않는다."],meta:{old:5,new:14,checkpoint:true,ask:"cr"}},
    {given:["Chunk G covers j and k.","Old map[j]:A3; map[k]:A7", "Only I[j] moves to A16; write full G."],ask:"New G's unchanged map[k]?",answer:"A7",explain:["k 의 inode 는 이동하지 않았다.","새 조각에도 map[k]:A7 을 유지한다."],meta:{oldMap:{j:3,k:7},update:{j:16},ask:"unchanged"}}
  ];
  var qCaption="주어진 log 쓰기 순서와 CR 갱신 시점을 보고 묻는 주소를 빈칸에 예측한다. 조건 상자에서 map 의 항목 값인지 조각 주소인지 먼저 고르고 disk CR 갱신 여부를 읽는다.";
  var aCaptions=["data 다음 inode 가 A21 에 놓이므로 새 G 의 map[k] 값은 A21 이다. 결과 칸과 세 설명 줄을 읽고 조각 자신이 놓인 A22 와 inode 주소를 구분한다.", "새 G 를 기록했어도 CR 갱신 전이므로 disk CR 의 G pointer 는 A2 를 유지한다. 결과 칸과 해설을 읽고 새 조각 쓰기와 고정 CR 쓰기가 다른 일인지 확인한다.", "CR 갱신을 끝냈으므로 disk CR 의 G pointer 는 새 조각 주소 A14 로 바뀐다. 결과 칸과 해설을 읽고 inode 주소 A13 을 CR 에 직접 넣지 않았는지 확인한다.", "이번에는 j 만 이동했으므로 새 조각의 map[k] 는 기존 A7 을 유지한다. 결과 칸과 해설을 읽고 전체 G 를 새로 써도 바뀌지 않은 항목은 복사한다는 규칙을 확인한다."];
  var predictGuide=["읽는 법 · map 값과 조각 주소, CR 시점을 나눈다", "G = imap 조각 · map[k] = inode k 의 주소", "CR = checkpoint region · A번호 = disk 주소"];
  var scenes=[];tasks.forEach(function(t,i){[false,true].forEach(function(after){
    var o=title("주소 사슬 예측 · "+(i+1));o+=box(24,66,412,140,t.given,"fg-reg");
    o+=L.text(24,251,t.ask,"fg-t fg-t-b");o+=box(24,280,412,60,[after?t.answer:"?"],after?"fg-hlfill":"fg-free");
    if(after)o+=L.lines(24,394,t.explain,"fg-t","start",30);
    o+=L.rect(20,504,420,104,"fg-reg",4)+L.lines(32,526,predictGuide,"fg-t","start",24);
    scenes.push({id:(after?"a":"q")+(i+1),caption:after?aCaptions[i]:qCaption,svg:L.svg(W,620,o,t.ask)});
  });});
  F["imap-x"]={title:"imap 항목과 CR pointer 예측",legend:legend,scenes:scenes};
  P["imap-x"]={fig:"imap-x",placeholder:"주소",formatHint:"주소는 A 와 번호로 적는다.",steps:tasks.map(function(t,i){return{id:String(i+1),text:t.given.join(" ")+" "+t.ask,answer:t.answer,meta:t.meta,ok:t.explain.join(" "),no:t.explain.join(" ")};}),summary:"map[] 는 inode 주소, CR 은 imap 조각 주소다. CR 갱신 시점도 따로 확인한다."};
})(typeof window!=="undefined"?window:globalThis);
