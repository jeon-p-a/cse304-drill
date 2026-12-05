/* 23-7: 검사 주소를 고정한 뒤 소속과 최신 pointer 를 하나씩 얻는다. */
(function(g){
  var L=g.FIGLIB,F=g.FIGS=g.FIGS||{},P=g.PREDICT=g.PREDICT||{},W=460,H=680;
  var legend=[["os","보라 · SS 의 기록 당시 소속"],["pa","초록 · imap = inode map, 최신 inode 주소 표"],["va","파랑 · 최신 inode / data pointer"],["disk","갈색 · 검사할 data block"],["hl","노랑 · 이번 확인 / 결과"],["free","점선 · 아직 답하지 않은 판정"],["reg","회색 · 설명 / 비교 결과"]];
  function title(s){return L.text(24,30,s,"fg-t fg-t-b");}
  function box(x,y,w,h,ls,c,hl){return L.rect(x,y,w,h,c,4)+(hl?L.rect(x-3,y-3,w+6,h+6,"fg-hl",5):"")+L.lines(x+12,y+23,ls,"fg-t","start",23);}
  function arrow(pts,c){return L.poly(pts,"fg-line"+(c?" fg-line-"+c:""),c||"ink");}
  function explain(change,read,result){return box(24,76,412,122,["이번 변화 · "+change,"읽는 법 · "+read[0],read[1],"결과 · "+result],"fg-reg");}
  function notes(y,ls){return L.lines(24,y,ls,"fg-t","start",23);}
  var labels=["①","②","③","④","⑤","⑥","⑦","⑧"];

  var changes=[
    ["검사 주소를 A0 으로 고정",["갈색 data 의 위치 A0 을 기억한다.","뒤에서 최신 pointer 와 이 주소를 비교한다."],"검사 주소 A = A0"],
    ["SS 에서 소속 (k,0) 을 얻음",["A0 항목의 괄호 안 두 값을 읽는다.","N 은 inode 번호, T 는 file 안 block 번호다."],"N = k · T = 0"],
    ["imap 에 번호 k 를 넣음",["초록 map[k] 행에서 A1 을 얻는다.","offset 0 을 imap 에 넣는 것이 아니다."],"최신 inode 주소 A1 · 메모리 조회"],
    ["A1 의 최신 inode 를 읽음",["imap 이 고른 파란 I[k] 를 읽는다.","옛 segment 에 남은 inode 는 쓰지 않는다."],"I[k] @ A1 확보"],
    ["blk[T] 의 값을 꺼냄",["T=0 이므로 blk[0] 을 고른다.","inode 주소 A1 이 아닌 data 주소를 얻는다."],"최신 data pointer = A0"],
    ["최신 pointer 와 검사 주소 비교",["최신 pointer A0 과 검사 주소 A0 이 같다.","정확히 그 주소를 사용하므로 보존한다."],"A0 = A0 → live"]
  ];
  function flow(n){
    var o=title("A0 의 block liveness · 현재도 쓰는 주소인가");
    o+=L.text(24,55,"imap cache 됨 · 검사 중 갱신 없음","fg-t");
    if(n){var c=changes[n-1];o+=explain(c[0],c[1],c[2]);}
    else o+=box(24,76,412,122,["읽는 순서 · ① 검사 주소 → ② SS → ③ imap","④ 최신 inode → ⑤ data pointer → ⑥ 비교","SS 는 과거 소속, inode 는 현재 주소를 준다.","예: A0 의 최신 pointer 도 A0 이므로 live"],"fg-reg");
    o+=box(24,222,412,48,["① 검사 대상 · D @ A0 / 검사 주소 A = A0"],"fg-disk",n===1);
    o+=arrow([[230,274],[230,288]]);
    o+=box(24,292,412,52,["② SS · segment summary block","A0:(k,0) → inode 번호 N=k, offset T=0"],"fg-os",n===2);
    o+=arrow([[120,348],[120,366]]);
    o+=box(24,370,192,66,["③ imap · cache","map[k]:A1"],"fg-pa",n===3);
    o+=arrow([[220,403],[240,403]]);
    o+=box(244,370,192,66,["④ 최신 I[k] @ A1","blk[0]:A0"],"fg-va",n===4);
    o+=arrow([[340,440],[340,451],[120,451],[120,462]]);
    o+=box(24,466,192,66,["⑤ blk[T] 의 값","T=0 → A0"],"fg-va",n===5);
    o+=arrow([[220,499],[240,499]]);
    o+=box(244,466,192,66,["⑥ 최신 값 = 검사 주소","A0 = A0 → live"],"fg-reg",n===6);
    o+=notes(577,["I[k] = file k 의 inode · D = data · @ = 위치","A = 검사할 disk 주소 · N = inode 번호","T = file 안 block 번호 · blk[T] = data 주소","live = 현재 필요 · dead = 현재 쓰지 않음"]);
    return L.svg(W,H,o,"검사 주소, SS 소속, imap, 최신 inode, pointer, 주소 비교");
  }
  var captions=[
    "청소할 data block 하나를 고르고 검사 주소 A0 을 먼저 고정했다. 노란 갈색 칸에서 A 가 disk 위치임을 확인하고 다음 단계들에서 구할 최신 pointer 와 비교할 기준으로 기억한다.",
    "SS 의 A0 항목에서 기록 당시 소속인 inode 번호 k 와 offset 0 을 얻었다. 노란 보라색 행의 괄호 안을 읽으며 offset 은 file 내부 block 번호이고 A0 은 disk 주소임을 구별한다.",
    "cache 된 imap 에 inode 번호 k 를 넣어 최신 inode 의 위치 A1 을 얻었다. 노란 map[k] 칸에서 offset 대신 inode 번호로 조회했으며 아직 data 주소를 얻지 않았음을 확인한다.",
    "imap 이 가리킨 A1 에서 최신 I[k] 를 읽어 pointer 목록을 확보했다. 노란 파란 칸에서 inode 의 저장 주소 A1 과 안에 담긴 data 주소 A0 을 구분하며 옛 inode 를 사용하지 않았는지 확인한다.",
    "SS 에서 얻은 offset 0 으로 최신 inode 의 blk[0] 을 골라 data 주소 A0 을 꺼냈다. 노란 pointer 결과 칸에서 다음 비교에 사용할 값이 inode 주소 A1 이 아니라 A0 임을 확인한다.",
    "최신 data pointer A0 과 처음 고정한 검사 주소 A0 이 같아 live 로 판정했다. 노란 비교 칸의 두 주소를 나란히 보고 SS 에 소속이 있다는 사실만으로 판정하지 않았는지 되짚는다."
  ];
  F["live-main"]={title:"소속에서 최신 pointer 까지 liveness 추적",legend:legend,steps:true,scenes:changes.map(function(c,i){return{id:String(i+1),label:labels[i],short:["검사 주소","SS 소속","imap 조회","inode 읽기","pointer","주소 비교"][i],caption:captions[i],svg:flow(i+1)};})};
  F["live-core"]={title:"SS 의 과거 소속과 inode 의 현재 주소",legend:legend,scenes:[{id:"0",caption:"SS 의 과거 소속으로 최신 inode 를 찾아 data pointer 와 검사 주소를 비교한다. ①부터 ⑥까지 화살표를 따라가며 file 안 번호 T 와 disk 주소 A 를 서로 바꾸지 않았는지 확인한다.",svg:flow(0)}]};
 var tasks=[
 {address:"A0",n:"k",t:0,inode:"A9",pointers:["A8","A4"],answer:"dead"},
 {address:"A4",n:"k",t:1,inode:"A9",pointers:["A8","A4"],answer:"live"},
 {address:"A8",n:"k",t:0,inode:"A9",pointers:["A8","A4"],answer:"live"},
 {address:"A12",n:"j",t:0,inode:"A13",pointers:["A16"],answer:"dead"}
 ];
 var scenes=[];
 tasks.forEach(function(t,i){t.ask=t.address+" 의 판정은?";t.meta={address:t.address,n:t.n,t:t.t,imap:t.inode,pointers:t.pointers};t.explain=["최신 blk["+t.t+"] = "+t.pointers[t.t],t.pointers[t.t]+(t.answer==="live"?" = ":" ≠ ")+t.address+" → "+t.answer];[false,true].forEach(function(a){
   var o=title("검사 주소 "+t.address+" · 소속과 현재 주소");
   o+=box(24,65,412,65,["SS",t.address+": ("+t.n+","+t.t+")"],"fg-os");
   o+=box(24,160,412,65,["imap · cache", "map["+t.n+"]:"+t.inode],"fg-pa");
   o+=box(24,255,412,91,["최신 I["+t.n+"] @ "+t.inode].concat(t.pointers.map(function(p,k){return "blk["+k+"]:"+p;})),"fg-va");
   o+=L.text(24,383,t.ask,"fg-t fg-t-b");
   o+=box(24,402,412,54,[a?t.answer:"판정 = ?"],a?"fg-hlfill":"fg-free");
   if(a)o+=L.text(24,494,t.explain[1],"fg-t");
   o+=notes(526,["읽는 법 · SS 의 offset 과 같은 blk 칸을 고른다.", "SS = segment summary block · 소속 기록", "imap = inode map · 최신 inode 의 주소 표", "I[k] = file k 의 inode · @ = 저장 위치", "blk[T] = file 안 T 번 block 의 data pointer"]);scenes.push({id:(a?"a":"q")+(i+1),caption:a?"최신 inode 의 해당 pointer 와 검사 주소를 비교한 결과를 표시했다. 마지막 비교 줄에서 같은 주소인지 확인하고 SS 의 과거 소속만으로 판정하지 않았는지 되짚는다.":"검사 주소와 SS 의 소속 기록, 최신 imap 및 inode 를 제시한 상태다. SS 의 offset 으로 blk 칸 하나를 고른 뒤 그 주소를 검사 대상 주소와 비교해 판단한다.",svg:L.svg(W,640,o,t.ask)});
 });});
 F["live-x"]={title:"block 별 주소 비교",legend:legend,scenes:scenes};
 P["live-x"]={fig:"live-x",formatHint:"최신 data pointer 와 검사 주소를 비교해 고른다.",steps:tasks.map(function(t,i){return{id:String(i+1),text:t.ask,answer:t.answer,choices:["live","dead"],meta:t.meta,ok:t.explain.join(" "),no:t.explain.join(" ")};}),summary:"같은 (N,T) 의 옛 data 가 남아 있어도 최신 pointer 가 가리키는 주소만 live 다."};
})(typeof window!=="undefined"?window:globalThis);
