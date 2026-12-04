/* 23-7: SS 의 (N,T) → latest imap → inode[T] → address comparison. */
(function(g){
 var L=g.FIGLIB,F=g.FIGS=g.FIGS||{},P=g.PREDICT=g.PREDICT||{},W=460,H=520;
 var legend=[["os","SS"],["pa","imap · cache"],["va","최신 inode"],["disk","검사할 data"],["hl","현재 확인"]];
 function title(s){return L.text(24,30,s,"fg-t fg-t-b");}
 function box(x,y,w,h,ls,c,hl){return L.rect(x,y,w,h,c,4)+(hl?L.rect(x-3,y-3,w+6,h+6,"fg-hl",5):"")+L.lines(x+12,y+24,ls,"fg-t","start",23);}
 function down(a,b){return L.poly([[230,a],[230,b]],"fg-line","ink");}
 function flow(stage){
  var o=title("A0 의 소속을 찾아 최신 pointer 와 비교");
  o+=box(24,62,412,66,["SS · segment 머리", "A0: (k,0) → N=k, T=0"],"fg-os",stage===1);
  o+=down(133,151);
  o+=box(24,156,412,66,["imap · 메모리 cache", "map[k]:A1 → 최신 inode 주소 A1"],"fg-pa",stage===2);
  o+=down(227,245);
  o+=box(24,250,412,66,["I[k] @ A1", "blk[0]:A0 → 비교할 pointer 값 A0"],"fg-va",stage===3);
  o+=down(321,345);
  o+=box(24,350,128,66,["D @ A0", "검사 주소"],"fg-disk");
  o+=box(182,350,254,66,["pointer A0 = 검사 주소 A0", "판정: live"],"fg-reg",stage===4);
  o+=L.lines(24,457,["SS 는 소속, imap 은 최신 inode 위치다.", "최신 blk[T] 와 검사 주소를 비교한다."],"fg-t","start",28);
  return L.svg(W,H,o,"SS, imap, 최신 inode, 주소 비교의 네 단계");
 }
 F["live-main"]={title:"data block 의 liveness 네 단계",legend:legend,steps:true,scenes:[1,2,3,4].map(function(n){return{id:String(n),label:["①","②","③","④"][n-1],short:["SS","imap","pointer","주소 비교"][n-1],caption:["SS 에서 검사 block 의 inode 번호 N 과 offset T 를 얻는다.","cache 된 imap 으로 최신 inode 를 찾아 읽는다.","최신 inode 의 T 번째 data pointer 를 꺼낸다.","pointer 가 검사 주소와 같으면 live, 다르면 dead 다."][n-1],svg:flow(n)};})};
 F["live-core"]={title:"SS 의 과거 소속과 inode 의 현재 주소",legend:legend,scenes:[{id:"0",caption:"A0:(k,0) 을 읽고 최신 I[k] 의 blk[0] 이 A0 인지 확인한다.",svg:flow(0)}]};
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
   scenes.push({id:(a?"a":"q")+(i+1),caption:a?t.explain.join(" "):"SS 에서 N 과 T 를 얻고 최신 pointer 를 확인한다.",svg:L.svg(W,H,o,t.ask)});
 });});
 F["live-x"]={title:"block 별 주소 비교",legend:legend,scenes:scenes};
 P["live-x"]={fig:"live-x",formatHint:"최신 data pointer 와 검사 주소를 비교해 고른다.",steps:tasks.map(function(t,i){return{id:String(i+1),text:t.ask,answer:t.answer,choices:["live","dead"],meta:t.meta,ok:t.explain.join(" "),no:t.explain.join(" ")};}),summary:"같은 (N,T) 의 옛 data 가 남아 있어도 최신 pointer 가 가리키는 주소만 live 다."};
})(typeof window!=="undefined"?window:globalThis);
