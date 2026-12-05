/* 23-5: 주소 조회와 disk 읽기를 나누어 추적한다. */
(function(g){
  var L=g.FIGLIB,F=g.FIGS=g.FIGS||{},P=g.PREDICT=g.PREDICT||{},W=460,H=680;
  var legend=[["disk","갈색 · file / directory data"],["va","파랑 · inode 와 data pointer"],["pa","초록 · imap 주소 표"],["os","보라 · CR 출발점"],["hl","노랑 · 이번에 확인하는 칸 / 결과"],["free","점선 · 질문의 빈 결과"],["reg","회색 · 설명 / 결과, disk block 아님"]];
  function title(s){return L.text(24,30,s,"fg-t fg-t-b");}
  function box(x,y,w,h,ls,c,hl){return L.rect(x,y,w,h,c,4)+(hl?L.rect(x-3,y-3,w+6,h+6,"fg-hl",5):"")+L.lines(x+12,y+23,ls,"fg-t","start",23);}
  function arrow(pts,c){return L.poly(pts,"fg-line"+(c?" fg-line-"+c:""),c||"ink");}
  function explain(change,read,result){return box(24,76,412,122,["이번 변화 · "+change,"읽는 법 · "+read[0],read[1],"결과 · "+result],"fg-reg");}
  function notes(y,ls){return L.lines(24,y,ls,"fg-t","start",23);}
  var labels=["①","②","③","④","⑤","⑥","⑦","⑧"];

  var changes=[
    ["CR 을 disk 에서 읽음",["보라색 CR 에서 출발한다.","첫 화살표는 imap 조각 위치를 뜻한다."],"imap 을 찾을 출발 주소 확보"],
    ["imap 전체를 읽어 cache",["CR 의 주소로 imap 조각을 읽는다.","초록 표의 두 행이 이제 메모리에 있다."],"map[k]:A1 · map[dir]:A3 보관"],
    ["번호 k 를 imap 에 넣음",["map[k] 행의 값 A1 을 꺼낸다.","번호 k 와 disk 주소 A1 을 구별한다."],"다음 읽기 주소 A1 · disk I/O 없음"],
    ["A1 의 최신 I[k] 를 읽음",["초록 표가 준 주소 A1 로 간다.","파란 inode 에 data pointer 가 들어 있다."],"I[k] 확보 · inode 읽기 1회"],
    ["첫 data pointer 를 고름",["I[k] 의 blk[0] 칸을 읽는다.","0 은 file 안 번호, A0 은 disk 주소다."],"다음 읽기 주소 A0 · disk I/O 없음"],
    ["A0 의 D[k] 를 읽음",["파란 pointer 가 준 A0 으로 간다.","갈색 D[k] 가 원하는 첫 file block 이다."],"file 부분 A1 → A0 · 읽기 2회"]
  ];
  function main(n){
    var c=changes[n-1],o=title("번호 k 를 아는 file 의 첫 block 읽기");
    o+=L.text(24,55,"초기 cache 없음 · CR 이후 갱신 없음","fg-t");
    o+=explain(c[0],c[1],c[2]);
    var rows=[
      ["CR · checkpoint region","imap 조각의 disk 주소를 담음","fg-os"],
      ["imap · inode map / 메모리 cache","map[k]:A1 · map[dir]:A3","fg-pa"],
      ["I[k] @ A1 · file k 의 inode","blk[0]:A0 · 첫 data pointer","fg-va"],
      ["D[k] @ A0 · file k 의 data","file block 0 의 내용","fg-disk"]
    ];
    var active=[0,1,1,2,2,3][n-1];
    rows.forEach(function(r,i){var y=222+i*85;o+=box(24,y,412,62,r.slice(0,2),r[2],i===active);if(i<3)o+=arrow([[230,y+67],[230,y+80]]);});
    o+=notes(587,["k · dir = inode 번호 · A번호 = disk 주소","I = inode · D = data · @ = 저장 위치","blk[0] = file 안 0번 block 의 data 주소","disk I/O = disk block 을 실제로 읽는 동작"]);
    return L.svg(W,H,o,"CR, imap 조회, inode 읽기, pointer 확인, data 읽기");
  }
  function core(){
    var o=title("/dir/foo · 이름에서 data 까지 읽는 순서");
    var rows=[
      ["① CR · 고정 출발점","imap 조각의 주소를 읽는다","fg-os"],
      ["② imap · 메모리에 cache 된 주소 표","map[dir]:A3 → directory inode 는 A3","fg-pa"],
      ["③ I[dir] @ A3 · directory inode","blk[0]:A2 → directory data 는 A2","fg-va"],
      ["④ D[dir] @ A2 · directory data","(foo,k) → 이름 foo 의 inode 번호 k","fg-disk"],
      ["⑤ imap · 같은 표를 메모리에서 재조회","map[k]:A1 → file inode 는 A1","fg-pa"],
      ["⑥ I[k] @ A1 · file inode","blk[0]:A0 → 첫 file data 는 A0","fg-va"],
      ["⑦ D[k] @ A0 · file data","원했던 file block 0 의 내용을 읽는다","fg-disk"]
    ];
    rows.forEach(function(r,i){var y=58+i*70;o+=box(24,y,412,52,r.slice(0,2),r[2]);if(i<6)o+=arrow([[230,y+54],[230,y+66]]);});
    o+=notes(558,["I = inode · D = data · @ = 저장 위치","dir · k = inode 번호 · A0 ~ A3 = disk 주소","blk[0] = 첫 data 주소 · map = inode 주소 표","imap 만 cache: A3 → A2 → A1 → A0 읽기","root 에서 /dir 을 찾는 비용은 제외한다."]);
    return L.svg(W,H,o,"CR 과 imap 을 거쳐 directory 의 이름을 file data 로 연결");
  }
  var captions=[
    "고정 위치의 CR 을 읽어 imap 을 찾을 출발점을 얻었다. 노란 CR 칸에서 첫 화살표를 따라가며 이 주소가 file data 가 아닌 imap 조각을 가리킨다는 점을 확인한다.",
    "CR 이 알려 준 imap 조각들을 모두 읽어 메모리에 보관했다. 노란 초록 표의 두 행을 보고 inode 주소 표만 cache 됐으며 inode 나 data 를 아직 읽지 않았음을 구별한다.",
    "cache 된 imap 에 번호 k 를 넣어 최신 inode 주소 A1 을 얻었다. 노란 map[k] 행과 설명 영역의 결과를 보고 메모리 조회가 disk 읽기를 추가하지 않음을 확인한다.",
    "조회한 A1 에서 최신 inode I[k] 를 읽어 pointer 를 확보했다. 노란 파란 칸의 저장 위치 A1 과 내부의 data 주소 A0 을 나누어 보며 이번 disk 읽기가 inode 읽기임을 확인한다.",
    "이미 읽은 inode 에서 첫 direct pointer 의 값 A0 을 꺼냈다. 노란 inode 의 blk[0] 을 보고 file 안 번호 0 으로 칸을 고른 뒤 그 안의 disk 주소를 얻는 순서를 확인한다.",
    "pointer 가 알려 준 A0 의 data 를 읽어 첫 file block 을 얻었다. 노란 갈색 칸에서 A1 → A0 경로를 되짚고 imap cache 뒤 file 부분의 disk 읽기가 두 번인지 확인한다."
  ];
  F["lrd-main"]={title:"CR 에서 file data 까지",legend:legend,steps:true,scenes:changes.map(function(c,i){return{id:String(i+1),label:labels[i],short:["CR","imap cache","주소 조회","inode 읽기","pointer","data 읽기"][i],caption:captions[i],svg:main(i+1)};})};
  F["lrd-core"]={title:"/dir/foo 읽기의 주소 연결",legend:legend,scenes:[{id:"0",caption:"directory 에서 이름 foo 의 번호 k 를 얻고 같은 imap 을 다시 조회해 data 까지 찾는다. ①부터 ⑦까지 읽으며 disk 주소 A3 → A2 → A1 → A0 의 경로를 확인한다.",svg:core()}]};
  var tasks=[
    {given:["/dir 의 inode 번호는 알고 있다.","imap 전체 cache, inode · data cache 없음","A3:I[dir] → A2:(foo,k)","map[k]:A1, I[k].blk[0]:A0"],ask:"첫 data 까지 disk 읽기는 몇 회인가?",answer:4,explain:["A3 → A2 → A1 → A0", "두 imap 조회는 메모리에서 한다."],meta:{ask:"reads",chunks:1,imapCached:true,crCached:true,inodeKnown:false,indirect:0,dirCached:false}},
    {given:["/dir 의 inode 번호는 알고 있다.","모든 cache 는 비어 있다.","CR 1 block, imap 전체 1 block", "경로: I[dir], D[dir], I[k], D[k]"],ask:"시작 준비 포함 disk 읽기는 몇 회인가?",answer:6,explain:["CR · imap 을 먼저 읽는다.","그 뒤 경로의 네 block 을 읽는다."],meta:{ask:"reads",chunks:1,imapCached:false,crCached:false,inodeKnown:false,indirect:0,dirCached:false}},
    {given:["file 의 inode 번호 k 를 알고 있다.","imap 전체 cache, inode · data cache 없음","원하는 block 은 single-indirect 영역", "indirect block 도 cache 에 없다."],ask:"이 data block 까지 disk 읽기는 몇 회인가?",answer:3,explain:["inode → indirect block → data", "경로 탐색이나 CR 읽기는 더하지 않는다."],meta:{ask:"reads",chunks:1,imapCached:true,crCached:true,inodeKnown:true,indirect:1,dirCached:false}}
  ];
  var scenes=[];
  tasks.forEach(function(t,i){[false,true].forEach(function(a){var o=L.text(24,30,"읽기 실험 · "+(i+1),"fg-t fg-t-b");o+=box(24,65,412,139,t.given,"fg-reg");o+=L.text(24,230,"각 구조 1 block · block 읽기당 1회");o+=L.lines(24,251,[t.ask],"fg-t fg-t-b","start",26);o+=box(24,284,412,64,[a?String(t.answer)+"회":"disk 읽기 수 = ?"],a?"fg-hlfill":"fg-free");if(a)o+=L.lines(24,405,t.explain,"fg-t","start",29);o+=notes(510,["읽는 법 · cache 된 것은 읽기 수에서 뺀다.", "CR = checkpoint region · imap = inode map", "I = inode · D = data · map 은 inode 주소 표", "blk[0] = 첫 data pointer · A 는 disk 주소"]);scenes.push({id:(a?"a":"q")+(i+1),caption:a?"필요한 구조를 실제로 읽는 순서와 최종 읽기 수를 표시했다. 결과 칸의 횟수를 보고 cache 된 imap 조회가 disk 읽기에 더해지지 않았는지 주어진 조건과 함께 확인한다.":"각 실험의 cache 조건과 읽을 block 종류를 제시한 상태다. cache 에 이미 있는 구조는 제외하고 disk 에서 새로 읽어야 하는 구조를 순서대로 표시해 개수를 구한다.",svg:L.svg(W,640,o,t.ask)});});});
  F["lrd-x"]={title:"cache 조건별 읽기 수",legend:legend,scenes:scenes};
  P["lrd-x"]={fig:"lrd-x",placeholder:"정수",formatHint:"disk 읽기 횟수를 정수로 적는다.",steps:tasks.map(function(t,i){return{id:String(i+1),text:t.ask,answer:t.answer,meta:t.meta,ok:t.explain.join(" "),no:t.explain.join(" ")};}),summary:"imap cache 뒤에는 최신 inode 와 필요한 pointer 경로의 block 만 읽는다."};
})(typeof window!=="undefined"?window:globalThis);
// 그림 아래의 빈 공간을 잘라 패널 · 본문에서 덜 줄어들게 한다(2026-12-05, Chrome 으로 잰 내용의 아래 끝 + 여백)
(function (g) {
  var T = {"lrd-x": 600};
  Object.keys(T).forEach(function (k) { g.FIGS[k].scenes.forEach(function (s) { s.svg = s.svg.replace(/viewBox="0 0 (\d+) \d+"/, 'viewBox="0 0 $1 ' + T[k] + '"'); }); });
})(typeof window !== "undefined" ? window : globalThis);
