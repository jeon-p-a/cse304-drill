/* 23-1: 새 data 와 inode 를 빈 주소에 순차로 쓴다. */
(function (g) {
  var L = g.FIGLIB, F = g.FIGS = g.FIGS || {}, P = g.PREDICT = g.PREDICT || {};
  var W = 460, H = 520;
  var legend = [["disk", "data"], ["va", "inode"], ["hl", "이번 쓰기"]];
  function title(t) { return L.text(24, 30, t, "fg-t fg-t-b"); }
  function cell(x, y, address, lines, cls) {
    return L.rect(x, y, 180, 86, cls, 4) + L.lines(x + 90, y + 25, lines, "fg-t", "middle", 27) + L.text(x + 90, y + 110, address, "fg-t", "middle");
  }
  function pair(y, d, inode, pointer, fresh, empty) {
    var o = cell(24, y, d, ["D"], "fg-disk" + (fresh ? " fg-hl" : ""));
    o += cell(254, y, inode, empty ? ["아직 안 씀"] : ["blk[0]:" + pointer, "I"], empty ? "fg-free" : "fg-va" + (fresh ? " fg-hl" : ""));
    if (!empty) o += L.poly([[254, y + 43], [209, y + 43]], "fg-line fg-line-va", "va");
    return o;
  }
  function main(n) {
    var o = title(n === 1 ? "① 새 D 를 A0 에 쓴다" : n === 2 ? "② I 도 바로 뒤에 쓴다" : "③ 다음 갱신도 뒤로 이어 쓴다");
    o += L.text(24, 66, "첫 갱신", "fg-t fg-t-b");
    o += pair(84, "A0", "A1", "A0", n < 3, n === 1);
    if (n === 3) {
      o += L.text(24, 266, "같은 첫 block 을 다시 갱신", "fg-t fg-t-b");
      o += pair(284, "A2", "A3", "A2", true, false);
      o += L.lines(24, 438, ["새 inode 는 새 D 의 주소를 담는다.", "옛 D 와 I 는 원래 칸에 남아 있다."], "fg-t", "start", 26);
    } else o += L.lines(24, 278, n === 1 ? ["A0 는 data 의 disk 주소다.", "data 만 쓰면 inode 갱신이 남는다.", "다음 빈 칸은 A1 이다."] : ["I 자체의 위치는 A1 이다.", "I 안의 blk[0] 은 A0 를 가리킨다.", "data 와 inode 를 함께 순차로 쓴다."], "fg-t", "start", 31);
    o += L.poly([[24, 494], [434, 494]], "fg-line", "ink");
    return L.svg(W, H, o, "data 와 inode 의 순차 배치");
  }
  function core() {
    var o = title("주소를 정한 뒤 pointer 를 적는다");
    o += pair(90, "A0", "A1", "A0", false, false);
    o += L.lines(24, 262, ["갈색 D 의 위치 = A0", "파란 I 의 위치 = A1", "I 안의 blk[0] = A0", "파란 화살표 = inode → data"], "fg-t", "start", 34);
    o += L.text(24, 446, "log 에 쓰는 순서: D 다음 I", "fg-t fg-t-b");
    o += L.poly([[24, 478], [434, 478]], "fg-line", "ink");
    return L.svg(W, H, o, "inode 자신의 주소와 data pointer 의 구분");
  }
  F["lfs-main"] = { title: "data · inode 를 log 끝에 이어 쓰기", legend: legend, steps: true, scenes: [1,2,3].map(function(n) { return { id:String(n), label:["①","②","③"][n-1], short:["data","inode","다음 갱신"][n-1], caption:["새 data 를 다음 빈 주소 A0 에 놓는다.","바로 뒤 A1 에 A0 를 가리키는 inode 를 쓴다.","다음 갱신은 A2 의 data 와 A3 의 inode 로 이어진다."][n-1], svg:main(n) }; }) };
  F["lfs-core"] = { title:"data 주소와 inode 주소", legend:legend, scenes:[{id:"0",caption:"I 는 A1 에 있지만 I 안의 첫 pointer 는 D 의 주소 A0 다.",svg:core()}] };
  var tasks = [
    { given:["Next free address: A6", "Write k's first data, then its inode.", "One slot each; ignore other metadata."], ask:"New inode address?", answer:"A7", explain:["data 는 A6 에 쓴다.","그다음 inode 는 A7 에 쓴다."], meta:{start:6, blocks:1, ask:"inode"} },
    { given:["Next free address: A8", "Overwrite k's only block.", "Write new data, then its inode.", "One slot each; no other metadata."], ask:"New inode's blk[0]?", answer:"A8", explain:["첫 data 의 새 위치를 넣는다.","inode 자체의 주소는 A9 다."], meta:{start:8, blocks:1, ask:"data"} },
    { given:["Initially k has blk[0]:A2.", "Next free address: A10", "Append a block, then write its inode.", "One slot each; no other metadata."], ask:"New inode's blk[1]?", answer:"A10", explain:["첫 pointer A2 는 유지한다.","둘째 data 의 새 주소는 A10 이다."], meta:{start:10, blocks:1, old:["A2"], ask:"append"} }
  ];
  var scenes=[];
  tasks.forEach(function(t,i) { [false,true].forEach(function(after) {
    var o=title("배치 예측 · "+(i+1));
    o+=L.rect(24,66,412,138,"fg-reg",4)+L.lines(42,96,t.given,"fg-t","start",31);
    o+=L.text(24,252,t.ask,"fg-t fg-t-b");
    o+=L.rect(24,278,412,62,after?"fg-hlfill":"fg-free",4)+L.text(230,316,after?t.answer:"?","fg-t fg-t-b","middle");
    if(after) o+=L.lines(24,396,t.explain,"fg-t","start",30);
    scenes.push({id:(after?"a":"q")+(i+1),caption:after?t.explain.join(" "):"주어진 시작 주소와 갱신 순서로 빈칸을 채운다.",svg:L.svg(W,H,o,t.ask)});
  }); });
  F["lfs-x"]={title:"새 주소와 blk[] 예측",legend:legend,scenes:scenes};
  P["lfs-x"]={fig:"lfs-x",placeholder:"주소",formatHint:"A 뒤에 주소 번호를 붙여 적는다.",steps:tasks.map(function(t,i){return {id:String(i+1),text:t.given.join(" ")+" "+t.ask,answer:t.answer,meta:t.meta,ok:t.explain.join(" "),no:t.explain.join(" ")};}),summary:"inode 는 data 다음에 놓고 blk[] 에는 해당 data 의 주소를 적는다."};
})(typeof window !== "undefined" ? window : globalThis);
