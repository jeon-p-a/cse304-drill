/* 23-5: CR → imap cache → latest inode → pointer. */
(function(g){
  var L=g.FIGLIB,F=g.FIGS=g.FIGS||{},P=g.PREDICT=g.PREDICT||{},W=460,H=520;
  var legend=[["disk","data · directory data"],["va","inode"],["pa","imap"],["os","CR"],["hl","현재 확인"]];
  function text(x,y,s,b){return L.text(x,y,s,b?"fg-t fg-t-b":"fg-t");}
  function box(x,y,w,h,lines,cls,hl){return L.rect(x,y,w,h,cls,4)+(hl?L.rect(x-3,y-3,w+6,h+6,"fg-hl",5):"")+L.lines(x+12,y+24,lines,"fg-t","start",23);}
  function arrow(pts,color){return L.poly(pts,"fg-line fg-line-"+color,color);}
  function generic(stage){
    var o=text(24,30,"inode 번호 k 를 아는 file 읽기",true);
    var names=["CR 읽기","imap 전체를 cache","최신 I[k] 읽기","direct data 읽기"];
    var lines=[["CR","imap 조각의 주소"],["imap · 메모리 cache","map[k]:A1"],["I[k] @ A1","blk[0]:A0"],["D[k] @ A0","file block 0"]];
    var colors=["fg-os","fg-pa","fg-va","fg-disk"];
    for(var i=0;i<4;i++){
      var y=62+i*103;
      o+=box(24,y,274,69,lines[i],colors[i],stage===i+1);
      o+=text(320,y+30,String(i+1)+". "+names[i].split(" ")[0],true);
      if(i<3)o+=arrow([[160,y+72],[160,y+97]],"ink");
    }
    o+=text(24,502,"imap 조회는 cache 뒤 disk I/O 가 아니다.");
    return L.svg(W,H,o,"CR, imap, inode, data 를 순서대로 읽기");
  }
  function core(){
    var o=text(24,30,"directory 의 번호와 imap 의 주소",true);
    o+=box(24,64,128,70,["CR","imap 위치"],"fg-os");
    o+=box(196,64,240,92,["imap · cache","map[k]:A1","map[dir]:A3"],"fg-pa");
    o+=arrow([[155,100],[192,100]],"os");
    var cells=[{x:24,w:94,a:"A0",c:"fg-disk",t:["D[k]"]},{x:126,w:94,a:"A1",c:"fg-va",t:["blk[0]:A0","I[k]"]},{x:228,w:94,a:"A2",c:"fg-disk",t:["(foo,k)","D[dir]"]},{x:330,w:106,a:"A3",c:"fg-va",t:["blk[0]:A2","I[dir]"]}];
    cells.forEach(function(c){o+=box(c.x,240,c.w,70,c.t,c.c);o+=L.text(c.x+c.w/2,334,c.a,"fg-t","middle");});
    o+=arrow([[384,159],[384,236]],"pa");
    o+=arrow([[214,159],[214,181],[204,181],[204,236]],"pa");
    o+=arrow([[398,239],[398,208],[275,208],[275,236]],"va");
    o+=arrow([[176,239],[176,208],[71,208],[71,236]],"va");
    o+=L.lines(24,385,["번호 dir → imap[dir] 에서 A3", "A3 → A2 에서 (foo,k) 를 읽음", "imap[k] 에서 A1 → A0", "disk 읽기 순서: A3 → A2 → A1 → A0"],"fg-t","start",29);
    return L.svg(W,H,o,"A0 data, A1 file inode, A2 directory data, A3 directory inode 와 imap");
  }
  F["lrd-main"]={title:"CR 에서 file data 까지",legend:legend,steps:true,scenes:[1,2,3,4].map(function(n){return{id:String(n),label:["①","②","③","④"][n-1],short:["CR","imap cache","inode","data"][n-1],caption:["고정 CR 에서 imap 조각 위치를 얻는다.","imap 전체를 메모리에 cache 한다.","imap 의 주소로 최신 inode 를 읽는다.","inode 의 pointer 로 원하는 data 를 읽는다."][n-1],svg:generic(n)};})};
  F["lrd-core"]={title:"/dir/foo 읽기의 주소 연결",legend:legend,scenes:[{id:"0",caption:"directory 는 번호 k 를 주고 imap 은 최신 inode 주소 A1 을 준다.",svg:core()}]};
  var tasks=[
    {given:["/dir 의 inode 번호는 알고 있다.","imap 전체 cache, inode · data cache 없음","A3:I[dir] → A2:(foo,k)","map[k]:A1, I[k].blk[0]:A0"],ask:"첫 data 까지 disk 읽기는 몇 회인가?",answer:4,explain:["A3 → A2 → A1 → A0", "두 imap 조회는 메모리에서 한다."],meta:{ask:"reads",chunks:1,imapCached:true,crCached:true,inodeKnown:false,indirect:0,dirCached:false}},
    {given:["/dir 의 inode 번호는 알고 있다.","모든 cache 는 비어 있다.","CR 1 block, imap 전체 1 block", "경로: I[dir], D[dir], I[k], D[k]"],ask:"시작 준비 포함 disk 읽기는 몇 회인가?",answer:6,explain:["CR · imap 을 먼저 읽는다.","그 뒤 경로의 네 block 을 읽는다."],meta:{ask:"reads",chunks:1,imapCached:false,crCached:false,inodeKnown:false,indirect:0,dirCached:false}},
    {given:["file 의 inode 번호 k 를 알고 있다.","imap 전체 cache, inode · data cache 없음","원하는 block 은 single-indirect 영역", "indirect block 도 cache 에 없다."],ask:"이 data block 까지 disk 읽기는 몇 회인가?",answer:3,explain:["inode → indirect block → data", "경로 탐색이나 CR 읽기는 더하지 않는다."],meta:{ask:"reads",chunks:1,imapCached:true,crCached:true,inodeKnown:true,indirect:1,dirCached:false}}
  ];
  var scenes=[];
  tasks.forEach(function(t,i){[false,true].forEach(function(a){var o=text(24,30,"읽기 실험 · "+(i+1),true);o+=box(24,65,412,139,t.given,"fg-reg");o+=text(24,230,"각 구조 1 block · block 읽기당 1회");o+=L.lines(24,251,[t.ask],"fg-t fg-t-b","start",26);o+=box(24,284,412,64,[a?String(t.answer)+"회":"disk 읽기 수 = ?"],a?"fg-hlfill":"fg-free");if(a)o+=L.lines(24,405,t.explain,"fg-t","start",29);scenes.push({id:(a?"a":"q")+(i+1),caption:a?t.explain.join(" "):"cache 조건을 읽고 실제 disk 읽기만 센다.",svg:L.svg(W,H,o,t.ask)});});});
  F["lrd-x"]={title:"cache 조건별 읽기 수",legend:legend,scenes:scenes};
  P["lrd-x"]={fig:"lrd-x",placeholder:"정수",formatHint:"disk 읽기 횟수를 정수로 적는다.",steps:tasks.map(function(t,i){return{id:String(i+1),text:t.ask,answer:t.answer,meta:t.meta,ok:t.explain.join(" "),no:t.explain.join(" ")};}),summary:"imap cache 뒤에는 최신 inode 와 필요한 pointer 경로의 block 만 읽는다."};
})(typeof window!=="undefined"?window:globalThis);
