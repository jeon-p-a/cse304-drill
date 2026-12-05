/* 23-2: 회전 대기 → 두 file 을 메모리에 모음 → segment 전송. */
(function(g){
  var L=g.FIGLIB,F=g.FIGS=g.FIGS||{},P=g.PREDICT=g.PREDICT||{},W=460,H=680;
  var legend=[["disk","갈색 · data 또는 전송"],["va","파랑 · inode 와 그 pointer"],["hw","회색 · 메모리 buffer 또는 원판"],["hl","노랑 · 이번 계산이나 갱신"],["reg","옅은 회색 · 조건과 읽는 법"],["free","점선 · 비어 있는 칸"]];
  function title(t){return L.text(24,30,t,"fg-t fg-t-b");}
  function box(x,y,w,h,lines,cls){return L.rect(x,y,w,h,cls,4)+L.lines(x+w/2,y+25,lines,"fg-t","middle",24);}
  function guide(change,read,result){return L.rect(20,478,420,180,"fg-reg",5)+L.text(34,504,"이번 변화 · "+change,"fg-t fg-t-b")+L.lines(34,534,["읽는 법 · "+read[0],read[1],read[2],"결과 · "+result],"fg-t","start",27);}
  // 첫 줄 A0~A3 다음 둘째 줄 A4~A6 으로 접어 그린다.
  function segment(y,mode){
    var o="";
    [0,1,2,3].forEach(function(i){var x=24+i*106;o+=box(x,y,94,54,["D[j,"+i+"]"],"fg-disk")+L.text(x+47,y+78,"A"+i,"fg-t","middle");});
    var z=y+120, hasK=mode!==4;
    o+=box(24,z,162,136,["I[j]","blk[0]:A0","blk[1]:A1","blk[2]:A2","blk[3]:A3"],"fg-va")+L.text(105,z+160,"A4","fg-t","middle");
    o+=box(202,z,104,136,hasK?["D[k,0]"]:["빈 칸"],hasK?"fg-disk":"fg-free")+L.text(254,z+160,"A5","fg-t","middle");
    o+=box(322,z,114,136,hasK?["I[k]","blk[0]:A5"]:["빈 칸"],hasK?"fg-va":"fg-free")+L.text(379,z+160,"A6","fg-t","middle");
    o+=L.poly([[432,y+88],[446,y+88],[446,y+103],[24,y+103],[24,z-7]],"fg-line","ink");
    if(mode===4)o+=L.rect(20,y-4,420,62,"fg-hl",5)+L.rect(20,z-4,170,144,"fg-hl",5);
    if(mode===5)o+=L.rect(198,z-4,242,144,"fg-hl",5);
    if(mode===6)o+=L.rect(16,y-8,428,302,"fg-hl",6);
    if(mode===7)o+=L.rect(20,z-4,170,144,"fg-hl",5)+L.rect(318,z-4,122,144,"fg-hl",5);
    return o;
  }
  var heads=["① 다음 요청 사이에 목표를 놓친다","② 한 바퀴 시간을 구한다","③ 남은 회전 대기를 구한다","④ j 의 갱신을 메모리에 모은다","⑤ k 의 갱신도 같은 묶음에 모은다","⑥ disk 에 segment 하나로 쓴다","⑦ inode 의 data 주소를 확인한다"];
  var notes=[
    ["두 번째 요청 때 A1 은 이미 지나감",["head 는 읽고 쓰는 부분이다.","T 에 A0 를 쓰고 T + δ 에 A1 을 요청.","검은 곡선 화살표는 회전 방향이다."],"연속 주소여도 회전 대기가 남음"],
    ["RPM 을 한 바퀴 시간으로 환산",["RPM = 1분 동안의 회전 수다.","6000 ÷ 60 = 초당 100회 회전.","한 바퀴 시간은 그 회전 수의 역수다."],"T_rotate = 10 ms"],
    ["한 바퀴 중 이미 흐른 2 ms 를 뺌",["δ = 요청 사이에 흐른 시간이다.","회색 2 ms 다음 노란 8 ms 를 읽는다.","노란 부분은 전송이 아니라 대기다."],"추가 대기 8 ms · 전송 시간 제외"],
    ["j 의 data 네 칸과 inode 를 준비",["회색 외곽은 메모리 buffer 다.","A0~A4 는 내보낼 때의 예정 주소다.","A5 · A6 은 이번 묶음에서 아직 빈 칸."],"메모리에 5칸 준비 · disk 완료 전"],
    ["k 의 data 와 inode 두 칸을 추가",["노란 A5 · A6 을 읽는다.","k 의 첫 block 번호도 0 이다.","I[k] 는 data 예정 주소 A5 를 담는다."],"data 5칸 + inode 2칸 = 7칸"],
    ["7칸을 하나의 segment 로 전송",["노란 외곽 전체가 쓰기 묶음이다.","검은 선을 따라 A3 다음 A4 로 간다.","이 비용 모형은 positioning 을 1회 셈."],"disk A0~A6 기록 · 한 묶음으로 완료"],
    ["disk 의 inode pointer 를 확인",["A4 의 I[j] 는 A0~A3 을 담는다.","A6 의 I[k] 는 첫 data 주소 A5 를 담음.","A4 · A6 은 inode 자신의 위치다."],"file j · k 의 data 주소를 구분"]
  ];
  function rotation(n){
    var o=title(heads[n-1]);
    o+=L.lines(24,64,["T = 첫 쓰기 시각 · δ = 다음 요청까지의 시간","T_rotate = 한 바퀴 시간 · RPM = 분당 회전 수","전제 · 목표를 놓쳤고 0 < δ < T_rotate"],"fg-t","start",23);
    if(n===1){
      o+=L.circle(206,248,77,"fg-hw")+L.circle(206,248,15,"fg-reg");
      o+=L.text(239,153,"head · 읽고 쓰는 부분","fg-t");
      o+=L.poly([[206,137],[206,168]],"fg-line","ink");
      o+=L.circle(278,224,7,"fg-disk")+L.poly([[286,224],[306,224]],"fg-line");
      o+=box(310,193,126,68,["A1 위치","이미 지나감"],"fg-disk");
      o+=L.rect(307,190,132,74,"fg-hl",5);
      o+=L.poly([[288,268],[277,301],[248,321]],"fg-line","ink");
      o+=L.lines(24,379,["T 에 D[j,0] → A0 기록","T + δ 에 D[j,1] → A1 요청","D[j,0] = file j 의 첫 data block"],"fg-t","start",28);
    }else if(n===2){
      o+=box(24,154,412,116,["6000 RPM ÷ 60 = 100 회/s","1회 ÷ 100 회/s = 0.01 s","0.01 s = 10 ms"],"fg-hlfill");
      o+=L.lines(24,328,["6000 RPM → 한 바퀴 10 ms","아직 추가 대기를 뺀 것은 아니다.","먼저 분 단위를 초 단위로 맞춘다."],"fg-t","start",33);
    }else{
      o+=L.text(24,168,"한 바퀴 10 ms · 다음 요청은 2 ms 뒤","fg-t");
      o+=box(24,210,82,64,["2 ms"],"fg-hw")+box(106,210,330,64,["추가 대기 8 ms"],"fg-hlfill");
      o+=L.lines(24,328,["6000 RPM → 한 바퀴 10 ms","δ = 2 ms → 추가 대기 8 ms","10 ms − 2 ms = 8 ms"],"fg-t","start",33);
      o+=L.text(24,440,"A0 다음 A1 이어도 요청 사이에는 틈이 있다.","fg-t");
    }
    var a=notes[n-1];o+=guide(a[0],a[1],a[2]);return L.svg(W,H,o,"회전 대기 "+n);
  }
  function pack(n){
    var o=title(heads[n-1]);
    o+=L.lines(24,64,["D[j,0] = file j 의 첫 data · I[j] = j 의 inode","blk[번호]:주소 = 해당 file block 의 disk 주소","한 칸 = 항목 하나 · 주소는 두 줄로 이어짐"],"fg-t","start",23);
    o+=L.text(24,136,n<6?"write buffer · 아직 disk 완료 전":"disk log · A0 부터 쓰는 순서","fg-t fg-t-b");
    if(n<6)o+=L.rect(12,144,436,310,"fg-hw",6);
    o+=segment(156,n);
    var a=notes[n-1];o+=guide(a[0],a[1],a[2]);return L.svg(W,H,o,"7칸 segment 의 준비와 기록 "+n);
  }
  function core(){
    var o=title("한 segment 의 A0~A6 배치");
    o+=L.text(24,66,"① 작은 쓰기는 요청 사이에 회전 대기가 생김","fg-t");
    o+=box(24,87,412,66,["② 메모리 write buffer 에 함께 모은다","data 5칸 + inode 2칸 · 아직 disk 완료 전"],"fg-hw");
    o+=L.poly([[230,155],[230,181]],"fg-line","ink");
    o+=L.text(24,208,"③ 한 segment 로 disk 에 이어 쓴다","fg-t fg-t-b");
    o+=segment(230,6);
    o+=L.lines(24,558,["읽는 법 · D[j,0] = j 의 첫 data block","I[j] = j 의 inode · blk[0]:A0 = 첫 data 주소","검은 선 = 쓰기 순서 · A3 다음 A4 로 이어짐","A4 의 I[j] 는 A0~A3, A6 의 I[k] 는 A5 를 담음"],"fg-t","start",27);
    return L.svg(W,H,o,"메모리 buffer 에서 disk segment 로 쓰는 순서");
  }
  var caps=[
    "첫 쓰기 뒤 다음 요청이 오기 전에 원판이 돌아 목표 A1 이 head 를 지나갔다. 노란 A1 표식과 검은 회전 화살표를 보고 주소가 연속이어도 요청 사이에 틈이 있음을 읽는다.",
    "6000 RPM 을 초당 회전 수로 바꾼 뒤 한 바퀴 시간을 10 ms 로 구했다. 노란 계산 상자를 한 줄씩 읽고 10 ms 가 추가 대기가 아닌 한 바퀴 전체 시간인지 확인한다.",
    "다음 요청까지 흐른 2 ms 를 한 바퀴 10 ms 에서 빼 추가 대기 8 ms 를 구했다. 회색 구간 다음 노란 대기 구간을 읽고 이 시간이 전송 시간과 다른지 확인한다.",
    "file j 의 data 네 칸과 inode 한 칸을 메모리 write buffer 에 모았다. 노란 다섯 칸과 아직 빈 A5 · A6 을 보고 주소는 disk 에 쓸 예정 배치임을 읽는다.",
    "같은 buffer 에 file k 의 첫 data 와 inode 를 추가해 일곱 칸을 준비했다. 노란 A5 · A6 을 읽고 I[k] 의 첫 pointer 가 자기 data 주소 A5 를 담는지 확인한다.",
    "준비한 일곱 칸을 한 segment 로 disk 의 A0~A6 에 이어 썼다. 노란 외곽 전체와 검은 쓰기 화살표를 따라가며 A4 · A6 의 inode 칸도 주소에 포함해 읽는다.",
    "disk 에 쓴 두 inode 의 pointer 를 읽어 file 별 data 위치를 확인한다. 노란 A4 의 I[j] 에서 A0~A3 을 읽고 A6 의 I[k] 에서 A5 를 읽어 inode 주소와 구분한다."
  ];
  F["wbuf-main"]={title:"회전 대기에서 segment 쓰기로",legend:legend,steps:true,scenes:heads.map(function(t,i){return{id:String(i+1),label:"①②③④⑤⑥⑦"[i],short:["위치 놓침","한 바퀴","추가 대기","j 준비","k 추가","segment","주소 확인"][i],caption:caps[i],svg:i<3?rotation(i+1):pack(i+1)};})};
  F["wbuf-core"]={title:"data 5칸과 inode 2칸이 한 segment",legend:legend,scenes:[{id:"0",caption:"회전 대기를 줄이도록 메모리에 모은 갱신을 한 segment 로 쓰는 흐름이다. ①②③ 순서 뒤에 A0~A6 을 읽으며 두 inode 칸과 각 file 의 pointer 를 확인한다.",svg:core()}]};
  var tasks=[
    {given:["6000 RPM; delay delta = 3 ms", "Use the slide's missed-target model.", "Ignore seek and transfer time."],ask:"Additional rotational wait (ms)?",answer:7,explain:["한 바퀴는 10 ms 다.","10 ms − 3 ms = 7 ms"],meta:{rpm:6000,delta:3,ask:"wait"}},
    {given:["Start A12; write D[m,0], D[m,1],", "then I[m], D[n,0], I[n].", "One slot each; no other metadata."],ask:"I[n] address?",answer:"A16",explain:["m 은 A12 · A13 · A14 를 쓴다.","n 의 data 는 A15, inode 는 A16."],meta:{start:12,files:[2,1],ask:"inode"}},
    {given:["Start A20; write D[r,0], I[r],", "then D[s,0], I[s].", "One slot each; no other metadata."],ask:"I[s]'s blk[0]?",answer:"A22",explain:["r 의 두 칸은 A20 · A21 이다.","s 의 data 를 A22 에 놓는다."],meta:{start:20,files:[1,1],ask:"pointer"}}
  ];
  var qCaption="주어진 조건에서 회전 대기 또는 segment 의 주소를 빈칸에 예측한다. 회전 문제는 RPM 과 요청 간격을 읽고 배치 문제는 한 칸씩 쓰는 지정 순서를 확인한다.";
  var aCaptions=["한 바퀴 10 ms 에서 이미 흐른 3 ms 를 빼 추가 대기 7 ms 를 구했다. 결과 칸과 두 계산 줄을 읽으며 전송 시간과 seek 는 제외한 대기임을 확인한다.", "주어진 순서로 다섯 칸을 채우면 두 번째 file 의 inode 는 A16 에 온다. 결과 칸과 해설의 주소를 읽고 inode 자신과 그 앞 data 의 주소를 구분한다.", "s 의 첫 data 는 A22 에 쓰므로 I[s] 의 blk[0] 값도 A22 다. 결과 칸과 해설을 읽고 앞 file r 이 data 와 inode 두 칸을 차지했는지 확인한다."];
  var predictGuide=["읽는 법 · 대기 시간 또는 배치 주소 중 묻는 것을 고름", "RPM = 분당 회전 수 · delta = 요청 간 시간(ms)", "D[m,0] = m 의 첫 data · I[m] = m 의 inode", "blk[0] = 첫 data 주소 · A번호 = disk 주소"];
  var scenes=[];tasks.forEach(function(t,i){[false,true].forEach(function(after){
    var o=title("회전 · 배치 예측 · "+(i+1));
    o+=box(24,70,412,136,t.given,"fg-reg");o+=L.text(24,254,t.ask,"fg-t fg-t-b");
    o+=box(24,282,412,60,[after?String(t.answer):"?"],after?"fg-hlfill":"fg-free");
    if(after)o+=L.lines(24,401,t.explain,"fg-t","start",30);
    o+=L.rect(20,504,420,104,"fg-reg",4)+L.lines(32,526,predictGuide,"fg-t","start",24);
    scenes.push({id:(after?"a":"q")+(i+1),caption:after?aCaptions[i]:qCaption,svg:L.svg(W,620,o,t.ask)});
  });});
  F["wbuf-x"]={title:"회전 대기와 segment 배치 예측",legend:legend,scenes:scenes};
  P["wbuf-x"]={fig:"wbuf-x",placeholder:"값 또는 주소",formatHint:"시간은 ms 단위 수, 주소는 A 와 번호로 적는다.",steps:tasks.map(function(t,i){return{id:String(i+1),text:t.given.join(" ")+" "+t.ask,answer:t.answer,meta:t.meta,ok:t.explain.join(" "),no:t.explain.join(" ")};}),summary:"요청 사이의 회전 대기를 줄이려면 data 와 inode 를 모아 한 segment 로 쓴다."};
})(typeof window!=="undefined"?window:globalThis);
