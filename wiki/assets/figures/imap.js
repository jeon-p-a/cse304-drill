/* 23-4: inode 번호 → imap → inode, 고정 출발점 CR. */
(function(g){
  var L=g.FIGLIB,F=g.FIGS=g.FIGS||{},P=g.PREDICT=g.PREDICT||{},W=460,H=520;
  var legend=[["disk","data"],["va","inode"],["pa","imap 조각"],["os","고정 CR"],["hl","이번 변화"]];
  function title(t){return L.text(24,30,t,"fg-t fg-t-b");}
  function box(x,y,w,h,lines,cls){return L.rect(x,y,w,h,cls,4)+L.lines(x+w/2,y+26,lines,"fg-t","middle",28);}
  function log(y,start,withMap,hl){
    var o="",names=["D","I[k]","imap"],cls=["fg-disk","fg-va","fg-pa"];
    [0,1,2].forEach(function(i){if(i===2&&!withMap)return;var x=24+i*144,lines=i===0?[names[i]]:i===1?["blk[0]:A"+start,names[i]]:["map[k]:A"+(start+1),names[i]];
      o+=box(x,y,124,94,lines,cls[i]+(hl?" fg-hl":""));o+=L.text(x+62,y+120,"A"+(start+i),"fg-t","middle");
    });
    o+=L.poly([[168,y+47],[153,y+47]],"fg-line fg-line-va","va");
    if(withMap)o+=L.poly([[312,y+47],[297,y+47]],"fg-line fg-line-pa","pa");
    return o;
  }
  function chain(start,heading){
    var o=title(heading||"고정 출발점에서 data 까지");
    o+=box(24,68,270,90,["imap[k…k+N]:A"+(start+2),"CR · 고정"],"fg-os");
    o+=L.poly([[294,111],[446,111],[446,226],[374,226],[374,263]],"fg-line fg-line-os","os");
    o+=L.text(24,216,"CR → imap → inode → data","fg-t fg-t-b");
    o+=log(269,start,true,false);
    o+=L.lines(24,440,["CR 은 imap 조각의 주소를 담는다.","imap 은 inode 의 주소를 담는다."],"fg-t","start",29);
    return L.svg(W,H,o,"CR 에서 data 까지 세 종류의 pointer 를 따라가기");
  }
  function main(n){
    if(n===4)return chain(0,"④ 고정 CR 에서 찾기를 시작한다");
    var o=title(["① 고정 table 계산을 쓸 수 없다","② Option #1: 고정 imap","③ Option #2: log 의 imap 조각","","⑤ CR 갱신 완료 뒤 새 조각을 가리킨다"][n-1]);
    if(n===1){
      o+=box(24,68,412,88,["고정 inode table","시작 주소 + 번호 × inode 크기"],"fg-reg");
      o+=L.text(24,218,"LFS: 번호 k 는 같아도 주소는 바뀐다.","fg-t");o+=log(259,0,false,false);
      o+=L.lines(24,440,["첫 I[k] 는 A1 에 있다.","다음 I[k] 는 다른 빈 주소에 쓴다."],"fg-t","start",29);
    } else if(n===2){
      o+=box(24,70,190,90,["map[k]:A1","고정 imap"],"fg-pa");
      o+=L.poly([[214,115],[446,115],[446,247],[230,247],[230,275]],"fg-line fg-line-pa","pa");
      o+=L.text(24,210,"imap 갱신마다 먼 위치로 이동", "fg-t fg-t-b");o+=log(281,0,false,false);
      o+=L.lines(24,450,["찾기는 쉽지만 갱신이 잦다.","긴 arm 이동이 쓰기 성능을 깎는다."],"fg-t","start",29);
    } else if(n===3){
      o+=L.text(24,86,"data · inode · 해당 imap 조각을 함께", "fg-t");o+=log(150,0,true,true);
      o+=L.poly([[24,323],[436,323]],"fg-line","ink");
      o+=L.lines(24,394,["새 imap 도 바로 뒤 A2 에 쓴다.","이 조각의 map[k] 는 A1 이다.","남는 문제: imap 조각은 어떻게 찾나?"],"fg-t","start",30);
    } else {
      o+=box(24,64,412,112,["CR 갱신 전: 조각 주소 A2","새 D · I · imap 은 A3 · A4 · A5","CR 갱신 후: 조각 주소 A5"],"fg-os fg-hl");
      o+=log(254,3,true,true);
      o+=L.lines(24,435,["CR 갱신은 예를 들어 30초마다 한다.","새 imap 쓰기와 CR 갱신은 다르다."],"fg-t","start",29);
    }
    return L.svg(W,H,o,"inode map 배치와 CR 갱신 시점");
  }
  F["imap-main"]={title:"움직이는 inode 를 찾는 두 단계 표",legend:legend,steps:true,scenes:[1,2,3,4,5].map(function(n){return{id:String(n),label:["①","②","③","④","⑤"][n-1],short:["고정 table","Option #1","Option #2","CR","갱신 주기"][n-1],caption:["inode 주소가 달라지므로 고정 table 계산만으로 최신 inode 를 못 찾는다.","고정 imap 은 찾기 쉽지만 자주 갱신하려면 arm 이동이 생긴다.","imap 조각도 새 data 와 inode 옆에 순차로 쓴다.","고정 CR 에서 imap 조각을 찾고 inode 와 data 를 따라간다.","새 imap 을 써도 CR 은 주기적 갱신을 끝낼 때 pointer 가 바뀐다."][n-1],svg:main(n)};})};
  F["imap-core"]={title:"CR → imap → inode → data",legend:legend,scenes:[{id:"0",caption:"CR 은 A2, imap 은 A1, inode 는 A0 를 가리킨다.",svg:chain(0,"고정 출발점에서 data 까지")} ]};
  var tasks=[
    {given:["Start A20; overwrite k's only block.","Write data, inode, then chunk G.","One slot each; ignore other metadata."],ask:"New G's map[k] value?",answer:"A21",explain:["data 는 A20 에 쓴다.","inode 는 A21, G 는 A22 에 쓴다.","map[k] 에는 inode 주소를 넣는다."],meta:{start:20,ask:"map"}},
    {given:["Old on-disk CR: G:A2", "Start A6; write data, inode, then G.", "One slot each; no other metadata.", "No CR update has occurred yet."],ask:"On-disk CR's G pointer now?",answer:"A2",explain:["새 G 와 CR 쓰기는 다른 일이다.","CR 갱신 전에는 A2 를 유지한다."],meta:{old:2,new:8,checkpoint:false,ask:"cr"}},
    {given:["Old on-disk CR: G:A5", "Start A12; write data, inode, then G.", "One slot each; no other metadata.", "The next CR update has completed."],ask:"On-disk CR's G pointer now?",answer:"A14",explain:["data A12 → inode A13 → G A14", "CR 갱신 뒤에는 G 의 주소 A14 다.","inode 주소 A13 을 넣지 않는다."],meta:{old:5,new:14,checkpoint:true,ask:"cr"}},
    {given:["Chunk G covers j and k.","Old map[j]:A3; map[k]:A7", "Only I[j] moves to A16; write full G."],ask:"New G's unchanged map[k]?",answer:"A7",explain:["k 의 inode 는 이동하지 않았다.","새 조각에도 map[k]:A7 을 유지한다."],meta:{oldMap:{j:3,k:7},update:{j:16},ask:"unchanged"}}
  ];
  var scenes=[];tasks.forEach(function(t,i){[false,true].forEach(function(after){
    var o=title("주소 사슬 예측 · "+(i+1));o+=box(24,66,412,140,t.given,"fg-reg");
    o+=L.text(24,251,t.ask,"fg-t fg-t-b");o+=box(24,280,412,60,[after?t.answer:"?"],after?"fg-hlfill":"fg-free");
    if(after)o+=L.lines(24,394,t.explain,"fg-t","start",30);
    scenes.push({id:(after?"a":"q")+(i+1),caption:after?t.explain.join(" "):"map 값인지 조각 주소인지 먼저 구분한다.",svg:L.svg(W,H,o,t.ask)});
  });});
  F["imap-x"]={title:"imap 항목과 CR pointer 예측",legend:legend,scenes:scenes};
  P["imap-x"]={fig:"imap-x",placeholder:"주소",formatHint:"주소는 A 와 번호로 적는다.",steps:tasks.map(function(t,i){return{id:String(i+1),text:t.given.join(" ")+" "+t.ask,answer:t.answer,meta:t.meta,ok:t.explain.join(" "),no:t.explain.join(" ")};}),summary:"map[] 는 inode 주소, CR 은 imap 조각 주소다. CR 갱신 시점도 따로 확인한다."};
})(typeof window!=="undefined"?window:globalThis);
