/* 22-8: M/D 기록 대상, commit 의 선행 조건, 위치별 block write 수. */
(function(g){
  var L=g.FIGLIB,F=(g.FIGS=g.FIGS||{}),P=(g.PREDICT=g.PREDICT||{});
  var W=460,H=720;
  var LEG=[["disk","journal 사본 · I inode · B bitmap · Db 새 data"],["pa","home 최종 위치 쓰기"],["os","free · superblock 갱신으로 log 공간 해제"],["hl","이번 단계 · commit 조건"],["reg","설명 · 주어진 조건"]];
  function text(x,y,s,cls,anchor){return L.text(x,y,s,cls||"fg-t",anchor||"start");}
  function title(s){return text(20,30,s,"fg-t fg-t-b");}
  function lines(x,y,a){return L.lines(x,y,a,"fg-t","start",24);}
  function box(x,y,w,h,a,cls){return L.rect(x,y,w,h,cls||"fg-reg",5)+L.lines(x+w/2,y+(h-(a.length-1)*23)/2+5,a,"fg-t","middle",23);}
  function down(x,a,b){return L.poly([[x,a],[x,b]],"fg-line","ink");}
  function writes(mode,m,d){var journalContent=mode==="journal"?m+d:m;return {log:1+journalContent,commit:1,home:m+d,total:2+journalContent+m+d};}
  function guide(change,read,result){return L.rect(20,372,420,150,"fg-reg",5)+text(32,398,"이번 변화 · "+change,"fg-t fg-t-b")+lines(32,427,read.map(function(s,i){return (i===0?"읽는 법 · ":"")+s;}))+text(32,506,"결과 · "+result,"fg-t fg-t-b");}
  function key(){return lines(24,550,["M=2 metadata · D=1 사용자 data · v2 새 내용","TxB 시작 · TxE 끝 · commit 안전한 log 완료","checkpoint = 기록한 내용을 최종 위치에 복사"]);}
  function core(){var o=title("① 모드 → ② journal 대상 → ③ commit 조건");
    ["journal","ordered","writeback"].forEach(function(mode,i){
      var x=18+i*148;
      o+=box(x,58,128,34,["① "+mode],"fg-reg");
      o+=box(x,106,128,64,["② journal",i===0?"M + D 기록":"M 만 기록"],"fg-disk");
      o+=box(x,184,128,64,i===0?["home: M + D","commit 뒤 복사"]:["home: D 직접","M 만 checkpoint"],"fg-pa");
      o+=box(x,262,128,90,i===0?["③ TxE 조건","log M + D 완료"]:i===1?["③ TxE 조건","log M 완료","home D 도 완료"]:["③ TxE 조건","log M 완료","D 완료 대기 없음"],"fg-hlfill");
    });
    o+=guide("같은 M=2, D=1 을 세 모드로 비교",["갈색 행에서 data 사본 유무를 먼저 읽는다.","③의 조건을 만족한 뒤에만 TxE 를 요청한다.","ordered 는 관련 data 의 home 완료도 필요하다."],"data 중복 쓰기와 완료 대기를 따로 비교");
    return L.svg(W,H,o+key(),"세 모드의 journal 내용과 commit 조건");
  }
  function journal(stage){var o=title(stage===1?"journal · 세 새 내용을 모두 기록":"journal · commit 뒤 최종 위치 반영");
    [[60,["TxB + I[v2] + B[v2] + Db","선행 journal 쓰기 4개 완료"],"fg-disk"],[154,["TxE 완료 · commit"],"fg-hlfill"],[238,["M + D 를 home 에 checkpoint","I · B · Db 의 최종 위치 3곳"],"fg-pa"],[322,["superblock 갱신 완료 → free"],"fg-os"]].forEach(function(a,i,arr){var h=i===0||i===2?64:40;o+=box(40,a[0],380,h,a[1],a[2]);if(i<3)o+=down(230,a[0]+h+3,arr[i+1][0]-3);if(stage===1&&i===0||stage===2&&i===2)o+=L.rect(38,a[0]-2,384,h+4,"fg-hl",5);});return o;
  }
  function ordered(stage){var o=title(stage===3?"ordered · data 사본은 log 에서 제외":"ordered · 두 경로 완료 뒤 TxE");
    o+=box(24,62,194,104,["journal: TxB + M","I[v2] · B[v2]","3 block 쓰기 완료"],"fg-disk");o+=box(242,62,194,104,["home: D 직접 쓰기","Db → block 5","1 block 쓰기 완료"],"fg-pa");
    if(stage===3){o+=L.rect(22,60,198,108,"fg-hl",5)+L.rect(240,60,198,108,"fg-hl",5);o+=lines(24,214,["강의 예: data 완료 → M 기록","함께 요청해도 TxE 는 둘 다 완료 뒤다."]);o+=box(24,304,412,48,["아직 둘 다 끝났는지 확인하기 전"],"fg-reg");}
    else{o+=L.poly([[121,170],[121,204],[230,204],[230,232]],"fg-line","ink")+L.poly([[339,170],[339,204],[230,204]],"fg-line");o+=box(82,240,296,44,["둘 다 완료 → TxE 요청 · 완료"],"fg-hlfill");o+=down(230,288,310);o+=box(24,316,412,40,["M 만 checkpoint 완료 → free"],"fg-os");}
    return o;
  }
  function writeback(crash){var o=title(crash?"writeback · Db 미완료에서 crash":"writeback · data 와 commit 의 순서 독립");
    var flow=[[62,"TxB + M 완료","fg-disk"],[138,"TxE 완료: commit","fg-hlfill"],[214,"M checkpoint","fg-pa"],[290,"free","fg-os"]];
    if(crash) flow=flow.slice(0,2);
    flow.forEach(function(a,i,arr){o+=box(24,a[0],200,48,[a[1]],a[2]);if(i<arr.length-1)o+=down(124,a[0]+51,arr[i+1][0]-3);});
    o+=box(250,62,186,92,crash?["D: block 5","Db 는 아직 미완료","옛 내용이 남음"]:["D: block 5","직접 한 번 쓰기","완료 시점은 독립"],"fg-pa");
    if(crash){o+=L.poly([[224,162],[343,162],[343,190]],"fg-line","ink");o+=box(250,196,186,102,["crash 뒤 M replay","I · B 는 새 내용","block 5 는 옛 내용"],"fg-hlfill");}
    else o+=L.lines(250,210,["두 경로 사이의","완료 대기 선이 없다.","M 기록 뒤 TxE 라는","순서는 반드시 지킨다."],"fg-t","start",26);
    return o;
  }
  function comparison(){var o=title("M=2, D=1 · 위치별 block write");["journal","ordered","writeback"].forEach(function(m,i){var y=62+i*98,r=writes(m,2,1);o+=box(24,y,412,80,[m+" · 전체 "+r.total+"회","선행 기록 "+r.log+" + TxE "+r.commit+" + 최종 위치 "+r.home],i?"fg-reg":"fg-disk");});o+=L.rect(22,60,416,84,"fg-hl",5);return o;}
  var main=[
    ["journal 기록","M 과 D 모두 journal 에",["갈색 첫 상자의 내용 세 block 을 센다.","TxB 1개를 더해 선행 기록은 4개다.","전부 완료한 뒤 TxE 를 따로 요청한다."],"commit 뒤 log 에 Db 사본도 있음",function(){return journal(1);},"journal 모드는 inode · bitmap · 사용자 data 의 새 내용 세 block 을 모두 journal 에 쓴다. 노란 첫 상자와 그 뒤 TxE 를 따라가며 내용 완료 뒤에만 끝 표시를 요청한다는 순서를 확인한다."],
    ["journal 반영","M 과 D 모두 checkpoint",["노란 home 상자에는 M + D 가 들어 있다.","세 최종 위치 쓰기를 모두 완료한다.","이후 free 하며 TxB · TxE 는 복사하지 않는다."],"내용 세 block 은 각 두 위치에 쓰임",function(){return journal(2);},"journal 의 commit 뒤에는 metadata 와 data 모두를 최종 위치에 checkpoint 한다. 노란 home 상자와 free 화살표를 보며 data 도 두 위치에 쓰고 해제는 반영 완료 뒤임을 확인한다."],
    ["ordered 대상","M 은 log 에, D 는 home 에",["갈색 경로는 TxB 와 metadata 2개다.","초록 경로는 Db 를 block 5 에 직접 쓴다.","최소 조건에서는 두 경로를 함께 요청 가능하다."],"log 에는 사용자 data 사본 없음",function(){return ordered(3);},"ordered 는 metadata 만 journal 에 넣고 사용자 data 는 최종 위치에 직접 쓴다. 나란한 두 경로에서 갈색 쪽의 세 쓰기와 초록색 쪽의 한 쓰기를 구별하며 Db 사본이 log 에 없음을 확인한다."],
    ["ordered 조건","두 경로 완료 후 commit",["두 화살표가 TxE 앞에서 만나는 곳을 본다.","journal M 과 home D 가 둘 다 끝나야 한다.","commit 뒤에는 M 만 checkpoint 하고 free 한다."],"두 경로 완료 → TxE 요청",function(){return ordered(4);},"ordered 는 metadata 기록과 data 최종 위치 쓰기를 모두 완료한 뒤에만 TxE 를 요청한다. 두 화살표가 노란 commit 상자에 모이는 곳을 보며 metadata 만 먼저 끝났다면 왜 대기해야 하는지 읽는다."],
    ["writeback 순서","D 완료 대기를 조건에서 제외",["metadata 경로 안의 세로 순서는 유지한다.","따로 놓인 D 와 commit 사이에는 선이 없다.","D 는 commit 전이나 후에 완료될 수 있다."],"M 기록 완료 → TxE 는 계속 필요",function(){return writeback(false);},"writeback 은 metadata 기록 뒤 commit 하는 순서를 지키면서 data 완료 시점을 별도 경로에 둔다. data 칸과 TxE 사이의 대기 선이 없는 점과 metadata 경로의 세로 화살표를 함께 읽는다."],
    ["writeback crash","commit 뒤 Db 전 crash",["유효한 metadata 를 replay 할 수 있다.","그러나 block 5 의 Db 사본은 log 에 없다.","새 참조가 가리킨 곳에 옛 내용이 남을 수 있다."],"metadata 복구 가능 · 옛 data 가능",function(){return writeback(true);},"writeback 에서 metadata commit 뒤 Db 완료 전에 crash 가 나면 inode 와 bitmap 을 복구한다. block 5 의 미완료 data 칸을 보며 metadata 일치와 사용자 내용 보존을 따로 판정한다."],
    ["비용 비교","data 의 log 쓰기 1회 절약",["선행 기록, TxE, 최종 위치를 따로 더한다.","최종 위치 쓰기는 모든 모드에서 3회다.","superblock · 읽기 · flush · seek 등은 제외한다."],"journal 8회 / ordered · writeback 7회",comparison,"metadata 2개와 data 1개를 위치별로 세면 journal 은 8회이고 다른 두 모드는 7회다. 각 행의 선행 기록과 TxE, 최종 위치를 더하며 줄어든 것은 data 의 log 쓰기 한 번임을 확인한다."]
  ];
  F["jmd-main"]={title:"무엇을 journal 에 쓰고 언제 commit 하나",legend:LEG,steps:true,scenes:main.map(function(a,i){return {id:String(i+1),label:["①","②","③","④","⑤","⑥","⑦"][i],short:a[0],caption:a[5],svg:L.svg(W,H,a[4]()+guide(a[1],a[2],a[3])+key(),a[0])};})};
  F["jmd-core"]={title:"세 모드의 journal 대상과 순서",legend:LEG,scenes:[{id:"0",caption:"같은 M=2, D=1 갱신을 세 모드로 처리할 때 기록 대상과 commit 조건을 나누어 읽는다. 번호대로 갈색 journal 대상 행과 그 뒤 조건 행을 비교하면 data 사본과 완료 대기의 차이가 보인다.",svg:core()}]};
  function question(a, answer) {
    var o = title(a.title);
    o += box(26, 66, 408, 82, a.context, "fg-reg");
    a.rows.forEach(function (r, i) { o += box(38, 188 + i * 84, 384, 58, [r], "fg-reg"); });
    if (answer) o += box(26, 450, 408, 48, [a.result], "fg-hlfill");
    else o += text(230, 482, "판정 전: 결과를 예측한다", "fg-t fg-t-dim", "middle");
    o += lines(24, 540, [
      "읽는 법 · 완료 상태와 판정할 대상을 따로 읽는다.",
      "M = metadata 수 · D = 사용자 data 수",
      "TxB = 시작 block · TxE = 끝 block",
      "J_M = TxB 와 metadata 의 journal 쓰기",
      "J_ALL = TxB 와 metadata · data 의 journal 쓰기",
      "D_F = data 최종 위치 쓰기 · C = TxE 기록",
      "P_M = metadata checkpoint · F = log free 갱신"
    ]);
    return o;
  }
  var asks = [
    { title: "journal 의 전체 block write 수는?", context: ["metadata M = 2, data D = 1", "TxB · TxE 는 각각 1블록"], rows: ["journal: TxB + M + D", "commit: TxE", "최종 위치: M + D"], answer: writes("journal", 2, 1).total, result: "4 + 1 + 3 = 8회", text: "M = 2, D = 1 이다. journal 모드의 전체 block write 수는?" },
    { title: "ordered 의 전체 block write 수는?", context: ["metadata M = 2, data D = 1", "같은 비용 기준. superblock 갱신 등 제외"], rows: ["journal: TxB + M", "commit: TxE", "최종 위치: M + D"], answer: writes("ordered", 2, 1).total, result: "3 + 1 + 3 = 7회", text: "같은 M = 2, D = 1 에서 ordered 모드의 전체 block write 수는?" },
    { title: "ordered: 지금 C 를 요청해도 되나?", context: ["독립 상태: OSTEP 의 최소 조건", "J_M 은 완료, D_F 는 아직 미완료"], rows: ["J_M 완료", "D_F 미완료", "다음에 C 를 요청하려 한다."], answer: "불가", choices: ["가능", "불가"], result: "불가: D_F 의 완료도 기다린다.", text: "ordered 에서 J_M 만 완료되고 D_F 는 미완료다. 지금 C 를 요청할 수 있나?" },
    { title: "writeback: crash 뒤 data 는?", context: ["독립 상태: 새 block 할당", "J_M · C 완료, D_F 미완료에서 crash"], rows: ["metadata 는 commit 완료", "user data 는 journal 에 없다.", "recovery 때 metadata 를 replay"], answer: "옛 내용 가능", choices: ["새 내용 보장", "옛 내용 가능"], result: "옛 내용 가능: data log 사본이 없다.", text: "writeback 에서 J_M · C 뒤, D_F 전에 crash 가 났다. metadata replay 뒤 새 block 의 옛 내용이 보일 수 있나?" },
    { title: "ordered: 이 병렬 요청은 허용되나?", context: ["독립 상태: OSTEP 의 최소 조건", "D_F 와 J_M 을 함께 요청했다."], rows: ["D_F 완료", "J_M 완료", "둘 다 끝난 뒤 C 를 요청하려 한다."], answer: "가능", choices: ["가능", "불가"], result: "가능: 둘 다 완료된 뒤 C 요청.", text: "ordered 에서 D_F 와 J_M 을 함께 요청하고, 둘 다 완료된 뒤 C 를 요청한다. 허용되나?" }
  ];
  var scenes = [];
  asks.forEach(function (a, i) {
    scenes.push({ id: "q" + (i + 1), caption: a.context.join(" ").replace(/[.]/g, "") + ". 모드와 완료 상태를 읽고 journal 기록과 최종 위치 쓰기를 구별하며, 비용을 묻는지 다음 쓰기의 자격을 묻는지 확인한다.", svg: L.svg(W, H, question(a, false), a.title) });
    scenes.push({ id: "a" + (i + 1), caption: a.result.replace(/[.]$/g, "") + ". 판정 뒤에는 주어진 모드의 journal 대상과 완료 대기 조건을 다시 짚고, block 쓰기 횟수와 crash 뒤 사용자 내용 보장을 나누어 확인한다.", svg: L.svg(W, H, question(a, true), a.result) });
  });
  F["jmd-x"] = { title: "모드의 비용과 commit 조건", legend: LEG, scenes: scenes };
  P["jmd-x"] = { fig: "jmd-x", placeholder: "정수", formatHint: "횟수는 정수로 입력한다. 순서 판정은 보기를 누른다.", meta: { metadataBlocks: 2, dataBlocks: 1, beginBlocks: 1, endBlocks: 1, excludeSuperblock: true }, steps: asks.map(function (a, i) { var s = { id: String(i + 1), text: a.text, answer: a.answer, ok: a.result, no: a.result }; if (a.choices) s.choices = a.choices; return s; }), summary: "data 를 journal 에 쓰지 않으면 D회의 쓰기를 줄인다. ordered 는 data 최종 위치 완료 뒤 commit 하며, writeback 은 이 선후 조건을 강제하지 않는다." };
})(typeof window !== "undefined" ? window : globalThis);
// 그림 아래의 빈 공간을 잘라 패널 · 본문에서 덜 줄어들게 한다(2026-12-05, Chrome 으로 잰 내용의 아래 끝 + 여백)
(function (g) {
  var T = {"jmd-main": 620, "jmd-core": 620};
  Object.keys(T).forEach(function (k) { g.FIGS[k].scenes.forEach(function (s) { s.svg = s.svg.replace(/viewBox="0 0 (\d+) \d+"/, 'viewBox="0 0 $1 ' + T[k] + '"'); }); });
})(typeof window !== "undefined" ? window : globalThis);
