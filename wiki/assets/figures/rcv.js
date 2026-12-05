/* 22-6: 선행 기록 → commit → checkpoint, skip 과 전체 replay. */
(function (g) {
  var L=g.FIGLIB,F=(g.FIGS=g.FIGS||{}),P=(g.PREDICT=g.PREDICT||{});
  var W=460,H=680;
  var legend=[["os","영속 journal 기록"],["disk","home 의 옛 내용"],["hl","이번 쓰기 · 새 home 내용"],["free","유효 TxE 없음 · 판정 전"],["hw","commit 판정"],["reg","설명 · 주어진 조건"]];
  function title(t){return L.text(22,30,t,"fg-t fg-t-b");}
  function box(x,y,w,h,a,cls){return L.rect(x,y,w,h,cls||"fg-reg",4)+L.lines(x+w/2,y+(h-(a.length-1)*23)/2+5,a,"fg-t","middle",23);}
  function mask(a){return "("+a.join(",")+")";}
  function log(y,commit,hl){var o=L.text(24,y-14,"① Journal · id=1","fg-t fg-t-b");["TxB","I[v2]","B[v2]","Db","TxE"].forEach(function(n,i){o+=box(24+i*84,y,76,52,[i===4&&!commit?"미완료" :n],i===4&&!commit?"fg-free":"fg-os");if(hl===i||hl==="first"&&i<4)o+=L.rect(22+i*84,y-2,80,56,"fg-hl",5);});return o;}
  function home(y,a,hl){var o=L.text(24,y+78,"Home mask "+mask(a),"fg-t fg-t-b");["I","B","D"].forEach(function(n,i){o+=box(24+i*144,y,124,60,[n+(a[i]?" : 새":" : 옛")],a[i]?"fg-hlfill":"fg-disk");if(hl===i)o+=L.rect(22+i*144,y-2,128,64,"fg-hl",5);});return o;}
  function guide(change,read,result){return L.rect(20,372,420,150,"fg-reg",5)+L.text(32,398,"이번 변화 · "+change,"fg-t fg-t-b")+L.lines(32,427,read.map(function(s,i){return (i===0?"읽는 법 · ":"")+s;}),"fg-t","start",23)+L.text(32,506,"결과 · "+result,"fg-t fg-t-b");}
  function key(){return L.lines(24,550,["TxB 시작 · TxE 끝 · id(TID) 갱신 번호","I inode · B bitmap · v2 새 내용 · Db 새 data","D 는 block 5 · home mask (I,B,D): 1 새 / 0 옛","replay 복사 · skip 미완료 기록 제외"],"fg-t","start",23);}
  function core(){
    var o=title("① journal → ② commit 판정 → ③ home");
    o+=log(72,true)+box(100,151,260,48,["② 유효한 commit 이 있는가?"],"fg-hw");
    o+=L.poly([[230,126],[230,148]],"fg-line","ink");
    o+=L.poly([[154,201],[112,201],[112,234]],"fg-line","ink");
    o+=L.poly([[306,201],[348,201],[348,234]],"fg-line","ink");
    o+=L.text(32,222,"없음","fg-t")+L.text(382,222,"있음","fg-t");
    o+=box(24,238,184,48,["skip · 기록 건너뛰기"],"fg-reg");
    o+=box(252,238,184,48,["replay · 새 내용 복사"],"fg-os");
    o+=L.poly([[112,288],[112,300]],"fg-line","ink");
    o+=L.poly([[348,288],[348,300]],"fg-line","ink");
    o+=box(24,304,184,52,["③ home: 옛 내용","mask (0,0,0)"],"fg-disk");
    o+=box(252,304,184,52,["③ home: 새 내용","mask (1,1,1)"],"fg-hlfill");
    o+=guide("crash 뒤 복구 경로 선택",["끝 표시와 선행 쓰기의 완료를 확인한다.","commit 전에는 home 을 쓰지 않는다.","commit 기록은 아직 active log 에 있다."],"commit 없음 → skip / 있음 → replay");
    return L.svg(W,H,o+key(),"commit 유무로 나누는 복구와 최종 위치");
  }
  var data=[
    ["선행 기록","TxE 없이 네 block 완료",["노란 첫 네 칸은 모두 영속 완료다.","점선 TxE 는 아직 요청하지 않았다.","home 은 아직 옛 내용 세 개다."],"journal 4개 완료 · commit 없음"],
    ["commit","TxE 도 별도로 영속 완료",["마지막 노란 TxE 는 같은 id=1 이다.","앞선 네 쓰기가 끝난 뒤 요청했다.","TxE 한 sector 쓰기는 atomic 하다고 가정한다."],"commit 있음 · home (0,0,0)"],
    ["일부 반영","home inode 만 새 값으로",["journal I[v2] 에서 home I 로 따라간다.","I 는 새 내용, B 와 D 는 아직 옛 내용이다.","이 순간 crash 가 나도 journal 은 완전하다."],"home (0,0,0) → (1,0,0)"],
    ["skip","별도 실험: TxE 전 crash",["점선 TxE 칸에는 유효한 끝 표시가 없다.","home 은 commit 전에 바꾸지 않았다.","기록을 건너뛰며 undo 는 필요 없다."],"skip · home (0,0,0) 유지"],
    ["I 복사","replay 첫 쓰기 I := I[v2]",["③의 crash 상태 (1,0,0) 에서 시작한다.","I 가 이미 새 내용이어도 다시 쓴다.","같은 값의 복사이므로 mask 는 그대로다."],"(1,0,0) · 누적 replay 쓰기 1회"],
    ["B 복사","replay 둘째 쓰기 B := B[v2]",["가운데 화살표는 bitmap 복사다.","B 가 옛 내용에서 새 내용으로 바뀐다.","D 는 아직 옛 내용이므로 마지막 값은 0 이다."],"(1,1,0) · 누적 replay 쓰기 2회"],
    ["D 복사","replay 셋째 쓰기 D := Db",["마지막 화살표는 block 5 로 향한다.","D 도 새 내용이 되어 세 값이 모두 1 이다.","I 를 다시 쓴 비용까지 함께 센다."],"(1,1,1) · 누적 replay 쓰기 3회"],
    ["재시도","복구 중 crash 뒤 전체 재시도",["첫 복구는 I · B 뒤에 끊겼다.","active log 가 남아 전체 세 block 을 다시 쓴다.","size 2 인 inode 를 다시 써도 size 는 2 다."],"(1,1,0) → (1,1,1) · 중복 증가 없음"]
  ];
  function draw(n){var d=data[n-1],o=title(d[0]+" · "+d[1]);
    if(n!==8){var committed=n!==1&&n!==4,a=n<=2||n===4?[0,0,0]:n===3||n===5?[1,0,0]:n===6?[1,1,0]:[1,1,1];o+=log(80,committed,n===1?"first":n===2?4:n>=5?n-4:undefined);
      if(n===3||n>=5){var i=n===3?0:n-5;o+=L.poly([[150+i*84,134],[150+i*84,196],[86+i*144,196],[86+i*144,274]],"fg-line","ink");o+=L.text(i===0?190:24,228,n===3?"checkpoint · I 쓰기":"replay · "+["I := I[v2]","B := B[v2]","D := Db"][i],"fg-t fg-t-b");}
      else o+=L.lines(24,199,n===4?["유효한 TxE 없음 → skip","선행 내용이 모두 있어도 commit 은 아니다."]:n===1?["네 쓰기의 완료 순서는 자유롭다.","전부 완료되기 전 TxE 는 요청하지 않는다."]:["네 쓰기 완료 → TxE 요청 → TxE 완료","요청만으로 commit 이 되지는 않는다."],"fg-t","start",27);
      o+=home(286,a,n===3?0:n>=5?n-5:undefined);
    }else{o+=box(24,60,412,72,["I · B 뒤 다시 crash","home mask (1,1,0)"],"fg-disk");o+=L.poly([[230,136],[230,168]],"fg-line","ink");o+=box(24,174,412,72,["다음 boot: 전체 replay","I := I[v2] · B := B[v2] · D := Db"],"fg-os");o+=L.poly([[230,250],[230,282]],"fg-line","ink");o+=box(24,288,412,60,["home (1,1,1) · size 는 2 그대로"],"fg-hlfill");}
    return L.svg(W,H,o+guide(d[1],d[2],d[3])+key(),"복구 단계 "+n);
  }
  var caps=[
    "TxE 를 제외한 네 block 을 먼저 journal 에 기록하고 모두 영속 완료되기를 기다린다. 노란 첫 네 칸과 비어 있는 끝 칸을 비교하면 아직 commit 을 표시하지 않았음을 알 수 있다.",
    "선행 네 쓰기가 모두 끝난 뒤 TxE 를 별도로 요청하고 영속 완료하여 commit 한다. 마지막 노란 칸과 여전히 옛 내용인 home 을 비교하며 journal 완료와 최종 위치 반영을 구별한다.",
    "commit 뒤 checkpoint 에서 home inode 하나만 새 내용으로 쓴 다음 crash 가 난다. 화살표가 닿은 I 와 아직 옛 내용인 B · D 를 읽으면 home mask 가 왜 (1,0,0) 인지 보인다.",
    "별도 crash 실험에서 payload 가 모두 남았어도 유효한 TxE 가 없으면 기록을 skip 한다. 점선 끝 칸을 먼저 보고 home 세 칸은 commit 전에 쓰지 않아 옛 상태라는 점을 확인한다.",
    "유효한 commit 이 남은 (1,0,0) 상태에서 replay 가 I[v2] 를 원래 inode 에 다시 쓴다. 노란 I 칸의 내용이 그대로여도 완료한 쓰기는 1회이며 append 를 또 한 것이 아님을 확인한다.",
    "두 번째 replay 쓰기가 새 bitmap B[v2] 를 원래 위치에 복사하여 home mask 를 (1,1,0) 으로 바꾼다. 가운데 노란 B 칸과 아직 옛 내용인 D 를 비교하며 누적 쓰기 2회를 센다.",
    "마지막 replay 쓰기가 Db 를 block 5 에 복사하여 home mask 를 (1,1,1) 로 완성한다. 마지막 노란 D 칸을 확인하고 이미 새 값이었던 I 의 중복 쓰기도 포함해 모두 3회를 센다.",
    "복구가 I · B 를 쓴 뒤 다시 끊겨도 유효한 active log 로 전체 replay 를 재시도한다. 같은 새 내용을 복사하는 경로를 따라가면 최종 mask 는 (1,1,1) 이고 file 크기는 더 늘지 않는다."
  ];
  F["rcv-main"]={title:"TxE 를 분리하고 commit 으로 복구 판정",legend:legend,steps:true,scenes:data.map(function(d,i){return {id:String(i+1),label:["①","②","③","④","⑤","⑥","⑦","⑧"][i],short:d[0],caption:caps[i],svg:draw(i+1)};})};
  F["rcv-core"]={title:"유효한 commit 이 있는가",legend:legend,scenes:[{id:"0",caption:"선행 쓰기를 완료한 뒤 남긴 유효한 TxE 가 있는지 확인하여 복구 경로를 고른다. 번호와 화살표를 따라가며 skip 은 옛 home 을 유지하고 replay 는 새 내용을 복사한다는 차이를 읽는다.",svg:core()}]};
  var tasks = [
    { ask: "복구 동작은?", given: ["TxB · I[v2] 만 영속 완료", "B[v2] · Db 는 미완료", "유효한 TxE 없음"], home: [0, 0, 0], answer: "skip", choices: ["skip", "replay"], explain: ["commit 되지 않은 기록이다.", "원래 위치는 옛 상태로 남는다."], meta: { durable: ["TxB", "I"], home: [0, 0, 0], ask: "action" } },
    { ask: "복구 동작은?", given: ["TxB · 모든 갱신 내용 영속 완료", "TxE 는 아직 요청하지 않았다.", "원래 위치는 모두 옛 내용"], home: [0, 0, 0], answer: "skip", choices: ["skip", "replay"], explain: ["모든 갱신 내용이 있어도", "유효한 TxE 가 없으면 commit 이 아니다."], meta: { durable: ["TxB", "I", "B", "D"], home: [0, 0, 0], ask: "action" } },
    { ask: "복구 동작은?", given: ["선행 블록 완료 뒤 TxE 영속 완료", "checkpoint 는 시작 전", "유효한 log 기록 보존"], home: [0, 0, 0], answer: "replay", choices: ["skip", "replay"], explain: ["commit 된 새 블록 내용이 남아 있다.", "기록을 원래 위치에 다시 반영한다."], meta: { durable: ["TxB", "I", "B", "D", "TxE"], home: [0, 0, 0], ask: "action" } },
    { ask: "단순 replay 의 블록 쓰기 수는?", given: ["transaction 은 commit 됐다.", "checkpoint 에서 I 만 쓴 뒤 crash", "갱신 내용 I · B · D 를 전부 다시 쓴다."], home: [1, 0, 0], answer: 3, explain: ["이미 쓴 I 도 다시 기록한다.", "I · B · D = 3회"], meta: { durable: ["TxB", "I", "B", "D", "TxE"], home: [1, 0, 0], payload: ["I", "B", "D"], ask: "writes" } },
    { ask: "전부 다시 반영한 최종 결과는?", given: ["유효한 commit 기록은 남아 있다.", "첫 복구에서 I · B 만 쓴 뒤 또 crash", "다음 복구도 같은 새 내용을 복사한다."], home: [1, 1, 0], answer: "새 상태", choices: ["새 상태", "중복 append", "옛 상태"], explain: ["I · B 는 같은 내용으로 덮어쓴다.", "D 까지 쓰면 정상적인 새 상태다.", "file 크기를 추가로 늘리지 않는다."], meta: { durable: ["TxB", "I", "B", "D", "TxE"], home: [1, 1, 0], payload: ["I", "B", "D"], ask: "result" } },
    { ask: "유효 log 전체를 훑는 복구 동작은?", given: ["checkpoint 는 모든 블록에서 끝났다.", "commit 기록은 아직 유효 log 에 있다.", "공간 해제는 하지 않았다."], home: [1, 1, 1], answer: "replay", choices: ["skip", "replay"], explain: ["유효 log 의 commit 기록은 다시 적용한다.", "이미 새 내용이어도 결과는 같다."], meta: { durable: ["TxB", "I", "B", "D", "TxE"], home: [1, 1, 1], ask: "action" } }
  ];
  var scenes = [];
  tasks.forEach(function (t, i) {
    [false, true].forEach(function (after) {
      var o = title("crash 실험 · " + (i + 1));
      o += box(24, 60, 412, 122, t.given, "fg-reg");
      o += L.text(24, 220, "현재 home mask = " + mask(t.home), "fg-t");
      o += L.text(24, 265, t.ask, "fg-t fg-t-b");
      o += box(24, 294, 412, 60, [after ? String(t.answer) : "판정 = ?"], after ? "fg-hlfill" : "fg-free");
      o += L.lines(24, 550, ["읽는 법 · 주어진 완료 상태와 질문을 나누어 읽는다.", "TxB = 시작 block · TxE = 끝 block", "I = inode · B = data bitmap · D = data 최종 위치", "Db = 새 사용자 data · v2 = 새 버전", "home mask (I,B,D): 1 은 새 내용 / 0 은 옛 내용"], "fg-t", "start", 23);
      if (after) o += L.lines(24, 406, t.explain, "fg-t", "start", 28);
      scenes.push({ id: (after ? "a" : "q") + (i + 1), caption: after ? t.explain.join(" ").replace(/[.]/g, "") + ". commit 과 home 상태를 나누어 읽고, replay 는 이미 새 내용인 block 도 다시 쓴다는 조건을 확인한다." : "주어진 영속 완료 상태와 현재 home mask 를 읽고 이 crash 실험의 복구 동작을 예측한다. 끝 표시가 유효하게 남았는지와 최종 위치에 새 내용이 있는지를 따로 확인한다.", svg: L.svg(W, H, o, t.ask) });
    });
  });
  F["rcv-x"] = { title: "crash 시점별 복구 예측", legend: legend, scenes: scenes };
  P["rcv-x"] = { fig: "rcv-x", placeholder: "정수", formatHint: "동작·결과는 보기에서 고르고 쓰기 횟수는 정수로 적는다.", steps: tasks.map(function (t, i) { return { id: String(i + 1), text: t.ask, answer: t.answer, choices: t.choices, meta: t.meta, ok: t.explain.join(" "), no: t.explain.join(" ") }; }), summary: "TxE 전에는 skip, commit 후 유효한 log 기록은 replay 한다. 새 내용의 복사는 반복해도 같은 상태가 된다." };
})(typeof window !== "undefined" ? window : globalThis);
// 그림 아래의 빈 공간을 잘라 패널 · 본문에서 덜 줄어들게 한다(2026-12-05, Chrome 으로 잰 내용의 아래 끝 + 여백)
(function (g) {
  var T = {"rcv-main": 640, "rcv-core": 640};
  Object.keys(T).forEach(function (k) { g.FIGS[k].scenes.forEach(function (s) { s.svg = s.svg.replace(/viewBox="0 0 (\d+) \d+"/, 'viewBox="0 0 $1 ' + T[k] + '"'); }); });
})(typeof window !== "undefined" ? window : globalThis);
