/* 23-3: 한 번의 positioning 과 전송량으로 segment 크기를 계산한다. */
(function(g){
  var L=g.FIGLIB,F=g.FIGS=g.FIGS||{},P=g.PREDICT=g.PREDICT||{},W=460,H=520;
  var legend=[["os","positioning 시간"],["disk","전송 시간 · 양"],["pa","실제 속도"],["hl","이번 계산"]];
  function title(t){return L.text(24,30,t,"fg-t fg-t-b");}
  function box(y,h,lines,cls){return L.rect(24,y,412,h,cls,4)+L.lines(42,y+27,lines,"fg-t","start",29);}
  function bar(y,large){
    var split=large?92:230;
    var o=L.rect(24,y,split-24,58,"fg-os",3)+L.rect(split,y,436-split,58,"fg-disk",3);
    o+=L.text((24+split)/2,y+34,large?"10 ms":"10 ms","fg-t","middle");
    o+=L.text((436+split)/2,y+34,large?"90 ms":"10 ms","fg-t","middle");
    o+=L.text(24,y+87,large?"D = 9 MB · total = 100 ms":"D = 1 MB · total = 20 ms","fg-t");return o;
  }
  function main(n){
    var o=title(["① 전체 시간을 두 부분으로", "② 전체 시간으로 나눈다", "③ D 항을 한쪽에 모은다", "④ 9 MB 를 역대입한다"][n-1]);
    if(n<3){
      o+=L.text(24,73,"R_peak = 100 MB/s · T_position = 10 ms","fg-t");o+=bar(102,false);
      o+=box(235,102,n===1?["T_write = T_position + D / R_peak","10 ms = 0.01 s","전송: 1 MB / 100 MB/s = 0.01 s"]:["T_write = 0.01 s + 0.01 s = 0.02 s","R_effective = 1 MB / 0.02 s","= 50 MB/s"],n===1?"fg-reg":"fg-pa");
      o+=box(374,96,n===1?["위치를 잡는 동안은 전송하지 않는다.","전송량 D 가 커져도 고정 비용은 같다."]:["F = R_effective / R_peak","50 / 100 = 0.5"],"fg-reg");
    } else if(n===3){
      o+=box(68,106,["D / (T_position + D / R_peak)","= F × R_peak"],"fg-reg");
      o+=box(205,112,["D − F × D =","F × R_peak × T_position"],"fg-reg");
      o+=box(348,112,["D = F / (1 − F) ×","R_peak × T_position"],"fg-hlfill");
    } else {
      o+=L.text(24,73,"F = 0.9 · R_peak = 100 MB/s","fg-t");o+=bar(100,true);
      o+=box(230,132,["1 − 0.9 = 0.1","0.9 / 0.1 = 9","100 MB/s × 0.01 s = 1 MB","D = 9 × 1 MB = 9 MB"],"fg-hlfill");
      o+=box(382,93,["9 MB / 0.10 s = 90 MB/s","90 / 100 = 0.9"],"fg-pa");
    }
    return L.svg(W,H,o,"segment 크기와 실제 속도 계산");
  }
  function core(){
    var o=title("한 번의 고정 비용을 나누어 부담한다");
    o+=box(65,144,["D: segment 크기 (MB)","T_position: 위치 잡기 시간 (s)","R_peak: 순수 전송 속도 (MB/s)","F: 실제 속도 / peak 속도"],"fg-reg");
    o+=box(244,104,["T_write = T_position + D / R_peak","R_effective = D / T_write"],"fg-pa");
    o+=box(383,94,["목표 F → 필요한 크기 D","D = F / (1 − F) × R_peak × T_position"],"fg-hlfill");
    return L.svg(W,H,o,"segment 크기 공식과 단위");
  }
  F["bsz-main"]={title:"전체 시간 → 실제 속도 → 필요한 크기",legend:legend,steps:true,scenes:[1,2,3,4].map(function(n){return{id:String(n),label:["①","②","③","④"][n-1],short:["시간","속도","D 유도","9 MB 검산"][n-1],caption:["전체 시간은 positioning 시간과 전송 시간의 합이다.","쓴 양을 전체 시간으로 나누고 peak 대비 비율 F 를 구한다.","D 항을 모아 F 와 장치 조건으로 필요한 크기를 구한다.","9 MB 를 쓰면 전체 0.10 s 에 90 MB/s 를 얻는다."][n-1],svg:main(n)};})};
  F["bsz-core"]={title:"크기 · 시간 · 속도 · 비율",legend:legend,scenes:[{id:"0",caption:"MB 와 MB/s 를 쓰면 시간은 초로 맞춘다.",svg:core()}]};
  var tasks=[
    {given:["F = 0.75; positioning = 10 ms","Peak = 100 MB/s; one segment","Ignore all other costs."],ask:"Minimum D (MB)?",answer:3,explain:["10 ms = 0.01 s","1 − 0.75 = 0.25","0.75 / 0.25 = 3","100 × 0.01 = 1 MB","3 × 1 MB = 3 MB"],meta:{F:0.75,ms:10,peak:100,ask:"size"}},
    {given:["F = 0.95; positioning = 10 ms","Peak = 100 MB/s; one segment","Ignore all other costs."],ask:"Minimum D (MB)?",answer:19,explain:["10 ms = 0.01 s","1 − 0.95 = 0.05","0.95 / 0.05 = 19","100 × 0.01 = 1 MB","19 × 1 MB = 19 MB"],meta:{F:0.95,ms:10,peak:100,ask:"size"}},
    {given:["D = 2 MB; positioning = 30 ms","Peak = 100 MB/s; one segment","Ignore all other costs."],ask:"Effective rate (MB/s)?",answer:40,explain:["30 ms = 0.03 s","2 / 100 = 0.02 s","0.03 + 0.02 = 0.05 s","2 / 0.05 = 40 MB/s"],meta:{D:2,ms:30,peak:100,ask:"rate"}},
    {given:["D = 4 MB; positioning = 10 ms","Peak = 100 MB/s; one segment","Ignore all other costs."],ask:"F as a fraction of peak?",answer:0.8,explain:["10 ms = 0.01 s","4 / 100 = 0.04 s","0.01 + 0.04 = 0.05 s","4 / 0.05 = 80 MB/s","80 / 100 = 0.8"],meta:{D:4,ms:10,peak:100,ask:"fraction"}},
    {given:["D = 6 MB; positioning = 30 ms","Peak = 200 MB/s; one segment","Ignore all other costs."],ask:"Total write time (seconds)?",answer:0.06,explain:["30 ms = 0.03 s","6 / 200 = 0.03 s","0.03 + 0.03 = 0.06 s"],meta:{D:6,ms:30,peak:200,ask:"time"}}
  ];
  var scenes=[];tasks.forEach(function(t,i){[false,true].forEach(function(after){
    var o=title("크기 · 속도 예측 · "+(i+1));o+=box(66,130,t.given,"fg-reg");
    o+=L.text(24,246,t.ask,"fg-t fg-t-b");o+=box(278,58,[after?String(t.answer):"?"],after?"fg-hlfill":"fg-free");
    if(after)o+=L.lines(24,365,t.explain,"fg-t","start",27);
    scenes.push({id:(after?"a":"q")+(i+1),caption:after?t.explain.join(" "):"단위와 묻는 값을 확인하고 식을 선택한다.",svg:L.svg(W,H,o,t.ask)});
  });});
  F["bsz-x"]={title:"segment 크기와 역방향 계산",legend:legend,scenes:scenes};
  P["bsz-x"]={fig:"bsz-x",placeholder:"수",formatHint:"문제에 지정한 단위로 수만 적는다. F 는 소수로 적는다.",steps:tasks.map(function(t,i){return{id:String(i+1),text:t.given.join(" ")+" "+t.ask,answer:t.answer,meta:t.meta,ok:t.explain.join(" "),no:t.explain.join(" ")};}),summary:"크기는 F/(1−F) 를 쓰고, 역방향은 전체 시간부터 구한다. ms 는 먼저 초로 바꾼다."};
})(typeof window!=="undefined"?window:globalThis);
