/* 23-1: data 주소 결정 → 메모리 inode 준비 → inode 기록을 나눈다. */
(function (g) {
  var L = g.FIGLIB, F = g.FIGS = g.FIGS || {}, P = g.PREDICT = g.PREDICT || {};
  var W = 460, H = 680;
  var legend = [["disk", "갈색 · data 내용"], ["va", "파랑 · inode 와 data pointer"], ["hl", "노랑 · 이번에 바꾼 값이나 칸"], ["free", "점선 · 아직 쓰지 않은 칸"], ["reg", "회색 · 메모리 준비와 설명"]];
  function title(t) { return L.text(24, 30, t, "fg-t fg-t-b"); }
  function cell(x,y,address,lines,cls) {
    return L.rect(x,y,176,76,cls,4)+L.lines(x+88,y+27,lines,"fg-t","middle",26)+L.text(x+88,y+101,address,"fg-t","middle");
  }
  function pair(y,start,hasData,hasInode,focus) {
    var o=cell(28,y,"A"+start,hasData?["D · data"]:["빈 칸"],hasData?"fg-disk":"fg-free");
    o+=cell(256,y,"A"+(start+1),hasInode?["I · inode","blk[0]:A"+start]:["아직 안 씀"],hasInode?"fg-va":"fg-free");
    if(focus===1)o+=L.rect(25,y-3,182,82,"fg-hl",5);
    if(focus===2)o+=L.rect(253,y-3,182,82,"fg-hl",5);
    if(hasInode)o+=L.poly([[254,y+38],[207,y+38]],"fg-line fg-line-va","va");
    return o;
  }
  function guide(change,read,result) {
    return L.rect(20,478,420,180,"fg-reg",5)+L.text(34,504,"이번 변화 · "+change,"fg-t fg-t-b")+L.lines(34,534,["읽는 법 · "+read[0],read[1],read[2],"결과 · "+result],"fg-t","start",27);
  }
  var heads=["① 새 D 를 A0 에 쓴다","② 메모리에서 pointer 를 준비한다","③ I 를 다음 빈 A1 에 쓴다","④ 새 D 를 빈 A2 에 쓴다","⑤ 새 inode 의 pointer 를 바꾼다","⑥ 두 번째 I 를 A3 에 쓴다"];
  var notes=[
    ["data 한 칸을 기록",["노란 D 와 그 밑 A0 를 읽는다.","D 는 내용이고 A0 는 disk 주소다.","A1 은 비어 있다. inode 기록은 남았다."],"다음 빈 주소는 A1"],
    ["메모리의 blk[0] 값을 준비",["blk[0] 은 file 의 첫 block 을 고른다.","콜론 뒤 A0 는 D 의 disk 주소다.","파란 선은 준비한 I → D 관계다."],"blk[0]:A0 · disk I 는 아직 없음"],
    ["준비한 I 를 A1 에 기록",["I 밑 A1 은 inode 자신의 주소다.","I 안의 A0 는 data 를 가리킨다.","파란 선을 따라 A0 의 D 를 찾는다."],"첫 갱신 완료 · 다음 빈 곳 A2"],
    ["같은 첫 block 의 새 data 기록",["두 번째 줄의 노란 D 를 읽는다.","새 D 는 A2, 옛 D 는 A0 에 남는다.","첫 줄의 I 를 제자리에서 고치지 않는다."],"새 inode 를 쓸 빈 주소는 A3"],
    ["새 메모리 I 의 값만 준비",["block 번호 0 은 그대로다.","주소 값만 A0 에서 A2 로 바꾼다.","노란 준비 값과 A2 의 D 를 짝짓는다."],"blk[0]:A2 · A3 은 아직 비어 있음"],
    ["준비한 두 번째 I 를 기록",["노란 I 밑 A3 은 새 inode 주소다.","그 안의 A2 를 따라 새 D 를 찾는다.","첫 줄 A0 · A1 도 disk 에 남아 있다."],"최신 I 는 A3 · 첫 data 는 A2"]
  ];
  function main(n) {
    var o=title(heads[n-1]);
    o+=L.lines(24,64,["기호 · D = data, I = inode, A번호 = disk 주소","blk[0]:A0 = file 의 첫 block 주소가 A0","검은 선 = 쓰기 순서 · 파란 선 = pointer"],"fg-t","start",23);
    o+=pair(142,0,true,n>=3,n===1?1:n===3?2:0);
    if(n>=4)o+=pair(282,2,true,n===6,n===4?1:n===6?2:0);
    if(n===2){
      o+=L.rect(28,292,404,92,"fg-reg",5)+L.rect(34,298,392,80,"fg-hl",5);
      o+=L.lines(48,325,["메모리에서 준비하는 새 I","blk[0]:A0 · 아직 disk 에 쓰기 전"],"fg-t","start",30);
      o+=L.poly([[28,338],[12,338],[12,180],[25,180]],"fg-line fg-line-va","va");
    }
    if(n===5){
      o+=L.rect(28,416,404,44,"fg-hlfill",4)+L.text(44,444,"메모리의 새 I · blk[0]:A2","fg-t");
      o+=L.poly([[28,438],[12,438],[12,320],[25,320]],"fg-line fg-line-va","va");
    }
    if(n!==5)o+=L.text(24,n>=4?452:270,"log 쓰기 순서 · D 다음 I","fg-t fg-t-sm");
    if(n!==5)o+=L.poly([[275,n>=4?446:264],[432,n>=4?446:264]],"fg-line","ink");
    var a=notes[n-1];o+=guide(a[0],a[1],a[2]);
    return L.svg(W,H,o,"data 와 inode 의 순차 배치 "+n);
  }
  function core() {
    var o=title("data 주소와 inode 주소를 따로 읽는다");
    o+=L.lines(24,65,["D = data 내용 · I = inode metadata","A0 · A1 = disk 주소, 한 칸 = 추적 주소 단위","실제 data 와 inode 의 byte 크기는 다를 수 있다."],"fg-t","start",25);
    o+=L.text(28,171,"① data 의 위치를 정한다","fg-t fg-t-b");
    o+=L.text(256,171,"② data 주소를 I 에 적는다","fg-t fg-t-b");
    o+=pair(192,0,true,true,0);
    o+=L.text(28,332,"③ 검은 화살표 순서로 log 에 쓴다","fg-t fg-t-b");
    o+=L.poly([[28,352],[432,352]],"fg-line","ink");
    o+=L.lines(28,389,["쓰기 · D 를 A0 에 쓴 뒤 I 를 A1 에 쓴다.","읽기 · A1 의 I → A0 의 D 로 따라간다.","blk[0] 의 0 = file 안의 첫 block 번호","콜론 뒤 A0 = 그 block 이 놓인 disk 주소"],"fg-t","start",27);
    o+=guide("주소를 섞지 않고 경로 완성",["I 자체의 위치는 상자 밑 A1 이다.","I 안에는 data 의 주소 A0 가 있다.","파란 화살표는 I 에서 D 로 향한다."],"A1 에서 I 를 읽고 A0 의 D 를 찾음");
    return L.svg(W,H,o,"data 배치와 inode pointer 의 읽는 순서");
  }
  var caps=[
    "새 data D 한 칸을 빈 주소 A0 에 기록했고 inode 는 아직 쓰지 않았다. 노란 D 와 그 밑 A0 를 함께 읽고 다음 빈 A1 의 점선 칸을 확인한다.",
    "새 data 를 찾도록 메모리의 inode 에 blk[0]:A0 를 준비했다. 노란 준비 값에서 파란 선을 따라 A0 의 D 로 가고 disk 의 A1 은 아직 빈 칸인지 확인한다.",
    "준비한 inode 를 data 바로 다음 주소 A1 에 기록했다. 노란 I 밑의 A1 은 inode 주소이고 상자 안의 A0 는 data 주소라는 차이를 읽는다.",
    "같은 첫 block 의 새 data 를 빈 A2 에 썼고 옛 A0 는 그대로 남겼다. 두 번째 줄의 노란 D 와 아직 빈 A3 을 보고 첫 줄의 기록과 구분한다.",
    "두 번째 inode 의 첫 pointer 를 메모리에서 A2 로 바꾸었다. block 번호 0 은 유지된 채 주소 값만 바뀌었는지 노란 준비 상자와 A2 의 D 를 읽는다.",
    "새 inode 를 A3 에 써 두 번째 갱신을 끝냈고 최신 data 는 A2 에 있다. 노란 I 안의 pointer 를 따라 새 D 를 찾고 옛 A0 · A1 도 남아 있음을 확인한다."
  ];
  F["lfs-main"]={title:"data · inode 를 log 끝에 이어 쓰기",legend:legend,steps:true,scenes:heads.map(function(t,i){return{id:String(i+1),label:"①②③④⑤⑥"[i],short:["data","pointer 준비","inode 기록","다음 data","pointer 변경","새 inode"][i],caption:caps[i],svg:main(i+1)};})};
  F["lfs-core"]={title:"data 주소와 inode 주소",legend:legend,scenes:[{id:"0",caption:"data 와 inode 를 log 에 쓰는 순서와 pointer 로 읽는 순서를 구분했다. 번호 ①②③ 을 따라 A0 의 D 를 정하고 A1 의 I 에 그 주소를 적는 과정을 읽는다.",svg:core()}]};
  var tasks = [
    { given:["Next free address: A6", "Write k's first data, then its inode.", "One slot each; ignore other metadata."], ask:"New inode address?", answer:"A7", explain:["data 는 A6 에 쓴다.","그다음 inode 는 A7 에 쓴다."], meta:{start:6, blocks:1, ask:"inode"} },
    { given:["Next free address: A8", "Overwrite k's only block.", "Write new data, then its inode.", "One slot each; no other metadata."], ask:"New inode's blk[0]?", answer:"A8", explain:["첫 data 의 새 위치를 넣는다.","inode 자체의 주소는 A9 다."], meta:{start:8, blocks:1, ask:"data"} },
    { given:["Initially k has blk[0]:A2.", "Next free address: A10", "Append a block, then write its inode.", "One slot each; no other metadata."], ask:"New inode's blk[1]?", answer:"A10", explain:["첫 pointer A2 는 유지한다.","둘째 data 의 새 주소는 A10 이다."], meta:{start:10, blocks:1, old:["A2"], ask:"append"} }
  ];
  var qCaption="주어진 시작 주소와 갱신 순서를 보고 inode 의 위치 또는 그 안의 pointer 를 예측한다. 조건 상자의 한 칸 모형을 먼저 읽고 주소를 적을 대상이 inode 인지 data 인지 구분한다.";
  var aCaptions=["data 를 먼저 배치한 뒤 inode 를 놓으므로 새 inode 주소는 A7 이다. 결과 칸과 해설을 읽고 data 주소 A6 을 묻는 값과 섞지 않았는지 확인한다.", "첫 data 를 새로 쓴 A8 이 새 inode 의 blk[0] 값이 된다. 결과 칸의 data 주소를 읽고 inode 자체는 그다음 A9 에 놓인다는 차이를 확인한다.", "append 한 둘째 data 의 주소 A10 이 새 inode 의 blk[1] 값이 된다. 결과와 해설을 읽고 바꾸지 않은 첫 pointer A2 는 그대로 유지하는지 확인한다."];
  var predictGuide=["읽는 법 · 묻는 것이 inode 위치인지 pointer 인지 고름", "k = file 구분 · A번호 = disk 주소", "blk[번호] = 해당 file block 의 data 주소"];
  var scenes=[];
  tasks.forEach(function(t,i) { [false,true].forEach(function(after) {
    var o=title("배치 예측 · "+(i+1));
    o+=L.rect(24,66,412,138,"fg-reg",4)+L.lines(42,96,t.given,"fg-t","start",31);
    o+=L.text(24,252,t.ask,"fg-t fg-t-b");
    o+=L.rect(24,278,412,62,after?"fg-hlfill":"fg-free",4)+L.text(230,316,after?t.answer:"?","fg-t fg-t-b","middle");
    if(after) o+=L.lines(24,396,t.explain,"fg-t","start",30);
    o+=L.rect(20,504,420,104,"fg-reg",4)+L.lines(32,526,predictGuide,"fg-t","start",24);
    scenes.push({id:(after?"a":"q")+(i+1),caption:after?aCaptions[i]:qCaption,svg:L.svg(W,620,o,t.ask)});
  }); });
  F["lfs-x"]={title:"새 주소와 blk[] 예측",legend:legend,scenes:scenes};
  P["lfs-x"]={fig:"lfs-x",placeholder:"주소",formatHint:"A 뒤에 주소 번호를 붙여 적는다.",steps:tasks.map(function(t,i){return {id:String(i+1),text:t.given.join(" ")+" "+t.ask,answer:t.answer,meta:t.meta,ok:t.explain.join(" "),no:t.explain.join(" ")};}),summary:"inode 는 data 다음에 놓고 blk[] 에는 해당 data 의 주소를 적는다."};
})(typeof window !== "undefined" ? window : globalThis);
