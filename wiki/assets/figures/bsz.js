/* 23-3: 작은 segment 의 시간/속도와 목표 비율의 역산을 한 연산씩 읽는다. */
(function(g){
  var L=g.FIGLIB,F=g.FIGS=g.FIGS||{},P=g.PREDICT=g.PREDICT||{},W=460,H=680;
  var legend=[["os","보라 · 위치 잡는 시간"],["disk","갈색 · 순수 전송 시간"],["pa","초록 · 전체 시간으로 구한 실제 속도"],["hl","노랑 · 이번에 구한 값이나 시간 구간"],["reg","회색 · 조건과 읽는 법"],["free","점선 · 예측할 빈 답칸"]];
  function title(t){return L.text(24,30,t,"fg-t fg-t-b");}
  function box(y,h,lines,cls){return L.rect(24,y,412,h,cls,4)+L.lines(42,y+27,lines,"fg-t","start",29);}
  function guide(change,read,result){return L.rect(20,478,420,180,"fg-reg",5)+L.text(34,504,"이번 변화 · "+change,"fg-t fg-t-b")+L.lines(34,534,["읽는 법 · "+read[0],read[1],read[2],"결과 · "+result],"fg-t","start",27);}
  function bar(y,large,n){
    // 장면마다 전체 폭은 같고, 그 안의 10:90 또는 10:10 비율을 맞춘다.
    var split=large?65.2:230;
    var o=L.rect(24,y,split-24,58,"fg-os",3)+L.rect(split,y,436-split,58,"fg-disk",3);
    o+=L.text((24+split)/2,y+34,"10 ms","fg-t","middle");
    o+=L.text((436+split)/2,y+34,large?(n>=6?"90 ms":"목표 전송 시간"):"10 ms","fg-t","middle");
    if(n===1||n===6)o+=L.rect(split-3,y-3,442-split,64,"fg-hl",4);
    if(n===2||n===7)o+=L.rect(21,y-3,418,64,"fg-hl",4);
    o+=L.text(24,y+89,n<2?"D = 1 MB · 먼저 전송 시간만 계산":large?(n===8?"D = 9 MB · total = 100 ms":n===7?"total = 100 ms":"목표 F = 0.9 · 위치 잡기는 그대로") :"D = 1 MB · total = 20 ms","fg-t");
    return o;
  }
  var heads=["① 1 MB 의 전송 시간을 구한다","② positioning 을 더한다","③ 실제 쓰기 속도를 구한다","④ peak 대비 비율 F 를 구한다","⑤ 목표를 시간 비율로 바꾼다","⑥ 필요한 전송 시간을 구한다","⑦ 목표 예의 전체 시간을 구한다","⑧ 필요한 크기 D 를 구한다"];
  var equations=[
    ["전송 시간 = D / R_peak","1 MB ÷ 100 MB/s = 0.01 s"],
    ["T_write = 0.01 s + 0.01 s = 0.02 s","전체 시간 = positioning + 전송"],
    ["R_effective = 1 MB / 0.02 s","= 50 MB/s"],
    ["F = R_effective / R_peak","50 / 100 = 0.5"],
    ["목표 F = 0.9 · 남은 positioning 몫 0.1","전송 / positioning = 0.9 ÷ 0.1 = 9"],
    ["전송 시간 = positioning 의 9배","9 × 0.01 s = 0.09 s"],
    ["T_write = 0.01 s + 0.09 s","= 0.10 s"],
    ["D = R_peak × 전송 시간","100 MB/s × 0.09 s = 9 MB"]
  ];
  var notes=[
    ["순수 전송에 걸리는 시간 계산",["갈색 10 ms 는 0.01 s 와 같다.","보라색 10 ms 는 아직 더하지 않았다.","양 MB 를 속도 MB/s 로 나누면 s 다."],"1 MB 의 전송 시간은 0.01 s"],
    ["두 시간을 더해 전체 시간 계산",["노란 테두리 안 두 구간을 읽는다.","10 ms + 10 ms = 전체 20 ms 다.","T_write 는 위치 잡기까지 포함한다."],"전체 0.02 s 동안 1 MB 쓰기"],
    ["쓴 양을 전체 시간으로 나눔",["초록 상자의 분모 0.02 s 를 본다.","전송만의 0.01 s 로 나누지 않는다.","peak 100 MB/s 는 장치 조건 그대로다."],"실제 쓰기 속도 50 MB/s"],
    ["실제 속도를 peak 와 비교",["분자 50 은 실제, 분모 100 은 peak.","같은 속도 단위를 나누어 단위가 없다.","갈색은 전체 시간의 절반이다."],"F = 0.5 · peak 의 50%"],
    ["목표 90% 를 9 대 1 로 읽음",["전송 몫 0.9, 위치 잡기 몫 0.1 이다.","노란 9 는 시간의 배수이며 MB 가 아님.","유한한 크기의 목표는 0 < F < 1 이다."],"전송 시간 = positioning 의 9배"],
    ["전송 구간만 90 ms 로 늘림",["보라색 10 ms 는 그대로다.","갈색 90 ms 는 0.09 s 와 같다.","아직 위치 잡기를 더한 시간이 아니다."],"필요한 전송 시간 0.09 s"],
    ["목표 예의 두 시간을 합침",["노란 외곽은 10 ms 와 90 ms 전체다.","전송이 전체의 90% 인지 띠로 읽는다.","한 번의 positioning 은 여전히 낸다."],"목표 예의 전체 시간 0.10 s"],
    ["전송 속도 × 시간으로 양 계산",["100 MB/s 에 갈색 0.09 s 를 곱한다.","초 단위가 약분되어 MB 가 남는다.","9 MB 는 이 장치의 90% 목표 크기다."],"D = 9 MB · 손 풀이에서 역대입"]
  ];
  function main(n){
    var o=title(heads[n-1]);
    o+=L.lines(24,61,["D = 쓰는 양(MB) · R_peak = 순수 전송 속도","T_position = 위치 잡기 · T_write(total) = 전체 시간","R_effective = 실제 속도 · F = 실제 / peak","조건 · R_peak 100 MB/s · T_position 10 ms"],"fg-t","start",23);
    o+=bar(170,n>=5,n);
    o+=box(292,100,equations[n-1],n===3?"fg-pa":"fg-hlfill");
    if(n===3)o+=L.rect(21,289,418,106,"fg-hl",5);
    o+=L.lines(24,427,n<5?["단위 · 10 ms = 0.01 s · 20 ms = 0.02 s","시간 띠 · 각 장면의 전체 시간을 같은 폭으로 그림"]:["시간 띠 · 각 장면의 전체 시간을 같은 폭으로 그림","MB/s 로 계산할 시간은 초로 맞춘다."],"fg-t","start",26);
    var a=notes[n-1];o+=guide(a[0],a[1],a[2]);return L.svg(W,H,o,"segment 크기 계산 "+n);
  }
  function core(){
    var o=title("크기 → 전체 시간 → 실제 속도 순서");
    o+=box(58,116,["① 조건 · D = 크기(MB), R_peak = 전송 속도","T_position = 위치 잡기 시간(s)","예 · D 1 MB, R_peak 100 MB/s, 위치 잡기 10 ms"],"fg-reg");
    o+=L.text(24,209,"② 전체 시간 T_write = 위치 잡기 + 전송","fg-t fg-t-b");
    o+=bar(230,false,2);
    o+=box(350,110,["③ 실제 속도 R_effective = D / T_write","1 MB / 0.02 s = 50 MB/s","F = 실제 / peak · 50 / 100 = 0.5"],"fg-pa");
    o+=box(490,164,["목표 F 에서 필요한 크기를 찾을 때","D = F / (1 − F) × R_peak × T_position","목표 예 · D = 9 MB · total = 100 ms","9 MB / 0.10 s = 90 MB/s","90 / 100 = 0.9"],"fg-hlfill");
    return L.svg(W,H,o,"segment 크기와 시간 속도의 관계");
  }
  var caps=[
    "1 MB 를 순수하게 전송하는 시간을 100 MB/s 로 나누어 0.01 s 로 구했다. 노란 갈색 구간의 10 ms 를 읽고 보라색 positioning 은 아직 더하지 않은 비용인지 확인한다.",
    "positioning 0.01 s 에 전송 0.01 s 를 더해 전체 시간을 0.02 s 로 구했다. 노란 테두리가 두 시간 구간 전체를 묶는지 보고 실제 속도의 분모에 들어갈 값을 읽는다.",
    "1 MB 를 전체 0.02 s 로 나누어 실제 속도 50 MB/s 를 구했다. 노란 초록 상자의 분모와 시간 띠 전체를 짝지어 읽으며 순수 전송 시간만 쓰지 않았는지 확인한다.",
    "실제 속도 50 MB/s 를 peak 100 MB/s 와 비교해 F 를 0.5 로 구했다. 노란 비율 상자를 읽고 갈색 전송 구간이 전체 시간의 절반이라는 뜻과 연결한다.",
    "목표 F 를 0.9 로 정하고 전송 시간과 positioning 시간의 비를 9 대 1 로 바꾸었다. 노란 9 는 크기 MB 가 아니라 시간 배수이므로 두 시간의 몫을 먼저 읽는다.",
    "고정 positioning 0.01 s 의 9배인 0.09 s 를 필요한 전송 시간으로 구했다. 갈색 90 ms 만 길어졌는지 보고 보라색 10 ms 는 장치 조건 그대로임을 확인한다.",
    "목표 전송 0.09 s 에 positioning 0.01 s 를 더해 전체 시간을 0.10 s 로 구했다. 노란 테두리 안 100 ms 중 갈색 90 ms 가 목표 비율 90% 를 차지하는지 읽는다.",
    "순수 전송 속도 100 MB/s 에 필요한 전송 시간 0.09 s 를 곱해 크기 9 MB 를 구했다. 노란 크기 상자의 단위가 MB 인지 읽고 이 값이 주어진 장치의 90% 목표임을 확인한다."
  ];
  F["bsz-main"]={title:"전송 시간에서 필요한 크기까지",legend:legend,steps:true,scenes:heads.map(function(t,i){return{id:String(i+1),label:"①②③④⑤⑥⑦⑧"[i],short:["전송 시간","전체 시간","실제 속도","비율 F","목표 시간비","90 ms","100 ms","9 MB"][i],caption:caps[i],svg:main(i+1)};})};
  F["bsz-core"]={title:"크기 · 시간 · 속도 · 비율",legend:legend,scenes:[{id:"0",caption:"크기와 장치 조건에서 전체 시간을 구하고 실제 속도와 비율 F 를 읽는 구조다. 번호 ①②③ 을 따라 시간 띠 전체를 분모로 쓰고 목표 90% 의 9 MB 예를 확인한다.",svg:core()}]};
  var tasks=[
    {given:["F = 0.75; positioning = 10 ms","Peak = 100 MB/s; one segment","Ignore all other costs."],ask:"Minimum D (MB)?",answer:3,explain:["10 ms = 0.01 s","1 − 0.75 = 0.25","0.75 / 0.25 = 3","100 × 0.01 = 1 MB","3 × 1 MB = 3 MB"],meta:{F:0.75,ms:10,peak:100,ask:"size"}},
    {given:["F = 0.95; positioning = 10 ms","Peak = 100 MB/s; one segment","Ignore all other costs."],ask:"Minimum D (MB)?",answer:19,explain:["10 ms = 0.01 s","1 − 0.95 = 0.05","0.95 / 0.05 = 19","100 × 0.01 = 1 MB","19 × 1 MB = 19 MB"],meta:{F:0.95,ms:10,peak:100,ask:"size"}},
    {given:["D = 2 MB; positioning = 30 ms","Peak = 100 MB/s; one segment","Ignore all other costs."],ask:"Effective rate (MB/s)?",answer:40,explain:["30 ms = 0.03 s","2 / 100 = 0.02 s","0.03 + 0.02 = 0.05 s","2 / 0.05 = 40 MB/s"],meta:{D:2,ms:30,peak:100,ask:"rate"}},
    {given:["D = 4 MB; positioning = 10 ms","Peak = 100 MB/s; one segment","Ignore all other costs."],ask:"F as a fraction of peak?",answer:0.8,explain:["10 ms = 0.01 s","4 / 100 = 0.04 s","0.01 + 0.04 = 0.05 s","4 / 0.05 = 80 MB/s","80 / 100 = 0.8"],meta:{D:4,ms:10,peak:100,ask:"fraction"}},
    {given:["D = 6 MB; positioning = 30 ms","Peak = 200 MB/s; one segment","Ignore all other costs."],ask:"Total write time (seconds)?",answer:0.06,explain:["30 ms = 0.03 s","6 / 200 = 0.03 s","0.03 + 0.03 = 0.06 s"],meta:{D:6,ms:30,peak:200,ask:"time"}}
  ];
  var qCaption="장치 조건과 묻는 단위를 확인하고 필요한 크기 또는 실제 시간과 속도를 예측한다. 조건 상자의 ms 를 먼저 초로 바꾸고 질문이 D 인지 속도인지 비율 F 인지 읽는다.";
  var aCaptions=["목표 0.75 에 필요한 시간 배수는 3 이므로 최소 크기는 3 MB 다. 결과 칸과 한 줄씩 이어지는 계산을 읽고 초로 바꾼 시간과 MB 단위를 확인한다.", "목표 0.95 에 필요한 시간 배수는 19 이므로 최소 크기는 19 MB 다. 결과 칸과 계산 줄에서 1 − F 를 먼저 구하고 초 단위 시간을 넣었는지 확인한다.", "2 MB 전송에 positioning 을 더한 전체 시간으로 나누면 실제 속도는 40 MB/s 다. 결과 칸과 계산 줄을 읽고 전송 시간만 분모로 쓰지 않았는지 확인한다.", "4 MB 의 전체 시간으로 실제 속도를 구하고 peak 와 비교하면 F 는 0.8 이다. 결과 칸과 계산 줄을 읽고 속도 단위를 나눈 비율에는 단위가 없음을 확인한다.", "6 MB 의 전송 시간과 positioning 시간을 더하면 전체 쓰기 시간은 0.06 s 다. 결과 칸과 계산 줄을 읽고 두 시간을 모두 초로 맞춰 더했는지 확인한다."];
  var predictGuide=["읽는 법 · 묻는 단위를 고르고 시간을 초로 맞춘다", "D = 쓰는 양(MB) · F = 실제 속도 / peak", "Peak = 순수 전송 속도 · positioning = 위치 잡기"];
  var scenes=[];tasks.forEach(function(t,i){[false,true].forEach(function(after){
    var o=title("크기 · 속도 예측 · "+(i+1));o+=box(66,130,t.given,"fg-reg");
    o+=L.text(24,246,t.ask,"fg-t fg-t-b");o+=box(278,58,[after?String(t.answer):"?"],after?"fg-hlfill":"fg-free");
    if(after)o+=L.lines(24,365,t.explain,"fg-t","start",27);
    o+=L.rect(20,504,420,104,"fg-reg",4)+L.lines(32,526,predictGuide,"fg-t","start",24);
    scenes.push({id:(after?"a":"q")+(i+1),caption:after?aCaptions[i]:qCaption,svg:L.svg(W,620,o,t.ask)});
  });});
  F["bsz-x"]={title:"segment 크기와 역방향 계산",legend:legend,scenes:scenes};
  P["bsz-x"]={fig:"bsz-x",placeholder:"수",formatHint:"문제에 지정한 단위로 수만 적는다. F 는 소수로 적는다.",steps:tasks.map(function(t,i){return{id:String(i+1),text:t.given.join(" ")+" "+t.ask,answer:t.answer,meta:t.meta,ok:t.explain.join(" "),no:t.explain.join(" ")};}),summary:"크기는 F/(1−F) 를 쓰고, 역방향은 전체 시간부터 구한다. ms 는 먼저 초로 바꾼다."};
})(typeof window!=="undefined"?window:globalThis);
