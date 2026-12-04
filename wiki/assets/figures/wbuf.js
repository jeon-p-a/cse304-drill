/* 23-2: 회전 대기와 write buffer 의 7칸 segment. */
(function(g){
  var L=g.FIGLIB,F=g.FIGS=g.FIGS||{},P=g.PREDICT=g.PREDICT||{},W=460,H=520;
  var legend=[["disk","data"],["va","inode"],["hw","메모리 buffer"],["hl","segment 전체"]];
  function title(t){return L.text(24,30,t,"fg-t fg-t-b");}
  function box(x,y,w,h,lines,cls){return L.rect(x,y,w,h,cls,4)+L.lines(x+w/2,y+25,lines,"fg-t","middle",24);}
  function segment(y,hl){
    var o="", first=["D[j,0]","D[j,1]","D[j,2]","D[j,3]"];
    first.forEach(function(s,i){var x=24+i*106;o+=box(x,y,94,58,[s],"fg-disk")+L.text(x+47,y+82,"A"+i,"fg-t","middle");});
    var z=y+122;
    o+=box(24,z,162,138,["blk[0]:A0","blk[1]:A1","blk[2]:A2","blk[3]:A3","I[j]"],"fg-va");
    o+=L.text(105,z+162,"A4","fg-t","middle");
    o+=box(202,z,104,138,["D[k,0]"],"fg-disk")+L.text(254,z+162,"A5","fg-t","middle");
    o+=box(322,z,114,138,["blk[0]:A5","I[k]"],"fg-va")+L.text(379,z+162,"A6","fg-t","middle");
    o+=L.poly([[432,y+92],[446,y+92],[446,y+108],[24,y+108],[24,z-7]],"fg-line","ink");
    if(hl)o+=L.rect(16,y-8,428,302,"fg-hl",6);
    return o;
  }
  function rotation(wait){
    var o=title(wait?"② A1 이 다시 올 때까지 기다린다":"① 다음 요청 사이에도 원판은 돈다");
    o+=L.circle(230,164,86,"fg-hw")+L.circle(230,164,17,"fg-reg");
    o+=L.circle(312,137,8,"fg-disk");
    o+=L.poly([[320,137],[336,137]],"fg-line");
    o+=box(338,106,98,62,["A1 위치","이미 지나감"],"fg-disk");
    o+=L.poly([[230,61],[230,84]],"fg-line","ink")+L.text(267,68,"head","fg-t");
    o+=L.poly([[325,177],[315,205],[291,224]],"fg-line","ink");
    o+=L.text(24,286,"A0 에 쓴 뒤 δ 만큼 회전", "fg-t");
    o+=box(24,312,412,76,wait?["6000 RPM → 한 바퀴 10 ms","δ = 2 ms → 추가 대기 8 ms"]:["다음 요청: T + δ","A1 이 이미 head 를 지난 상황"],wait?"fg-hlfill":"fg-reg");
    o+=L.lines(24,439,wait?["추가 대기 = T_rotate − δ","연속 주소여도 기다림이 생긴다."]:["D[j,0] → A0 다음 D[j,1] → A1","요청을 따로 보내면 틈이 생긴다."],"fg-t","start",29);
    return L.svg(W,H,o,"요청 사이의 회전과 추가 대기");
  }
  function pack(buffer,core){
    var o=title(core?"한 segment 의 A0~A6 배치":buffer?"③ 메모리에 갱신을 모은다":"④ disk 에 segment 하나로 쓴다");
    o+=L.text(24,67,buffer?"write buffer · 아직 disk 완료 전":"disk log · 순서는 두 줄로 이어짐","fg-t fg-t-b");
    if(buffer)o+=L.rect(12,84,436,332,"fg-hw",6);
    o+=segment(100,!buffer);
    o+=L.lines(24,452,buffer?["다른 file 의 갱신도 함께 모은다.","모은 것과 영속 완료는 다르다."]:["7칸 전체가 하나의 segment 다.","positioning 1회 뒤 연속 전송한다."],"fg-t","start",29);
    return L.svg(W,H,o,"A0 부터 A6 까지 data 와 inode 를 묶은 segment");
  }
  F["wbuf-main"]={title:"한 block 씩 쓰기에서 segment 쓰기로",legend:legend,steps:true,scenes:[
    {id:"1",label:"①",short:"위치 놓침",caption:"첫 쓰기와 다음 요청 사이에 목표 위치가 head 를 지나간다.",svg:rotation(false)},
    {id:"2",label:"②",short:"회전 대기",caption:"한 바퀴 10 ms 에서 2 ms 를 빼면 추가 대기는 8 ms 다.",svg:rotation(true)},
    {id:"3",label:"③",short:"buffer",caption:"file j 와 k 의 data 와 inode 를 메모리에 모은다.",svg:pack(true)},
    {id:"4",label:"④",short:"segment",caption:"A4 와 A6 의 inode 를 포함한 7칸을 한 segment 로 내보낸다.",svg:pack(false,false)}]};
  F["wbuf-core"]={title:"data 5칸과 inode 2칸이 한 segment",legend:legend,scenes:[{id:"0",caption:"A4 는 I[j], A6 은 I[k] 이며 주소는 중간에 건너뛰지 않는다.",svg:pack(false,true)}]};
  var tasks=[
    {given:["6000 RPM; delay delta = 3 ms", "Use the slide's missed-target model.", "Ignore seek and transfer time."],ask:"Additional rotational wait (ms)?",answer:7,explain:["한 바퀴는 10 ms 다.","10 ms − 3 ms = 7 ms"],meta:{rpm:6000,delta:3,ask:"wait"}},
    {given:["Start A12; write D[m,0], D[m,1],", "then I[m], D[n,0], I[n].", "One slot each; no other metadata."],ask:"I[n] address?",answer:"A16",explain:["m 은 A12 · A13 · A14 를 쓴다.","n 의 data 는 A15, inode 는 A16."],meta:{start:12,files:[2,1],ask:"inode"}},
    {given:["Start A20; write D[r,0], I[r],", "then D[s,0], I[s].", "One slot each; no other metadata."],ask:"I[s]'s blk[0]?",answer:"A22",explain:["r 의 두 칸은 A20 · A21 이다.","s 의 data 를 A22 에 놓는다."],meta:{start:20,files:[1,1],ask:"pointer"}}
  ];
  var scenes=[];tasks.forEach(function(t,i){[false,true].forEach(function(after){
    var o=title("회전 · 배치 예측 · "+(i+1));
    o+=box(24,70,412,136,t.given,"fg-reg");o+=L.text(24,254,t.ask,"fg-t fg-t-b");
    o+=box(24,282,412,60,[after?String(t.answer):"?"],after?"fg-hlfill":"fg-free");
    if(after)o+=L.lines(24,401,t.explain,"fg-t","start",30);
    scenes.push({id:(after?"a":"q")+(i+1),caption:after?t.explain.join(" "):"조건과 순서만으로 회전 시간 또는 주소를 구한다.",svg:L.svg(W,H,o,t.ask)});
  });});
  F["wbuf-x"]={title:"회전 대기와 segment 배치 예측",legend:legend,scenes:scenes};
  P["wbuf-x"]={fig:"wbuf-x",placeholder:"값 또는 주소",formatHint:"시간은 ms 단위 수, 주소는 A 와 번호로 적는다.",steps:tasks.map(function(t,i){return{id:String(i+1),text:t.given.join(" ")+" "+t.ask,answer:t.answer,meta:t.meta,ok:t.explain.join(" "),no:t.explain.join(" ")};}),summary:"요청 사이의 회전 대기를 줄이려면 data 와 inode 를 모아 한 segment 로 쓴다."};
})(typeof window!=="undefined"?window:globalThis);
