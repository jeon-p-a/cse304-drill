/* 23-6: overwrite / append 는 같은 초기 상태의 독립 실험. */
(function(g){
 var L=g.FIGLIB,F=g.FIGS=g.FIGS||{},P=g.PREDICT=g.PREDICT||{},W=460,H=520;
 var legend=[["disk","data"],["va","inode"],["pa","imap"],["exc","garbage · dead"],["hl","새 기록"]];
 function title(s){return L.text(24,30,s,"fg-t fg-t-b");}
 function box(x,y,w,h,ls,c,hl){return L.rect(x,y,w,h,c,4)+(hl?L.rect(x-3,y-3,w+6,h+6,"fg-hl",5):"")+L.lines(x+12,y+24,ls,"fg-t","start",23);}
 function cell(x,y,a,ls,c,hl){return box(x,y,180,84,ls,c,hl)+L.text(x+90,y+108,a,"fg-t","middle");}
 function state(kind){
   var initial=kind==="initial",over=kind==="overwrite";
   var o=title(initial?"초기: D0 과 I[k] 모두 live":over?"overwrite: 옛 data · inode 가 garbage":"append: 옛 data 는 계속 live");
   o+=L.text(24,66,"imap 제외 · 빈 간격은 세지 않는다", "fg-t");
   o+=cell(24,94,"A0",["D0"],over?"fg-exc":"fg-disk");
   o+=cell(252,94,"A1",["blk[0]:A0","I[k]"],initial?"fg-va":"fg-exc");
   o+=L.poly([[338,91],[338,77],[110,77],[110,90]],"fg-line fg-line-va","va");
   if(!initial){
     o+=cell(24,270,"A4",[over?"D0 · 새 내용":"D1"],"fg-disk",true);
     o+=cell(252,270,"A5",over?["blk[0]:A4","I[k] · 최신"]:["blk[0]:A0","blk[1]:A4","I[k] · 최신"],"fg-va",true);
     o+=L.poly([[338,267],[338,244],[110,244],[110,267]],"fg-line fg-line-va","va");
     if(!over)o+=L.poly([[434,291],[446,291],[446,224],[18,224],[18,137],[22,137]],"fg-line fg-line-va","va");
   }
   o+=L.lines(24,425,initial?["최신 I[k] 는 A0 을 가리킨다.","live 2 blocks · garbage 0 blocks"]:over?["최신 I[k] 는 A4 만 가리킨다.","live 2 blocks · garbage 2 blocks"]:["최신 I[k] 는 A0 과 A4 를 가리킨다.","live 3 blocks · garbage 1 block"],"fg-t","start",29);
   return L.svg(W,H,o,"최신 inode 의 pointer 로 live 와 garbage 구분");
 }
 function compact(){
   var o=title("보충 · live 만 모아 segment 를 비운다");
   o+=L.text(24,65,"4칸 segment · metadata 이동 비용 제외","fg-t");
   [["옛 S1",2],["옛 S2",2],["새 S3",4]].forEach(function(r,i){var y=103+i*115;o+=L.text(24,y,r[0],"fg-t fg-t-b");for(var j=0;j<4;j++){var x=110+j*80;o+=box(x,y-21,68,54,[j<r[1]?"live":"dead"],j<r[1]?"fg-disk":"fg-exc",i===2);}});
   o+=L.lines(24,434,["옛 2개를 읽어 새 1개에 모은다.","옛 2개 반환 · 새 1개 사용", "빈 segment 순증가 = 2 − 1 = 1개"],"fg-t","start",28);
   return L.svg(W,H,o,"M=2, N=1 로 모아 빈 segment 하나를 얻음");
 }
 function core(){var o=title("같은 초기 file 에서 두 가지 갱신");o+=box(24,64,412,68,["초기: D0 @ A0, I[k] @ A1","blk[0]:A0 · imap 제외"],"fg-reg");o+=box(24,177,412,109,["overwrite → D0 @ A4, 최신 I[k] @ A5","blk[0]:A4", "garbage: A0 · A1"],"fg-disk");o+=box(24,335,412,109,["append → D1 @ A4, 최신 I[k] @ A5","blk[0]:A0 · blk[1]:A4","garbage: A1"],"fg-va");return L.svg(W,H,o,"overwrite 와 append 의 pointer 및 garbage 비교");}
 F["gc-main"]={title:"최신 pointer 를 따라 garbage 세기",legend:legend,steps:true,scenes:[
 {id:"1",label:"①",short:"초기",caption:"최신 inode 와 그 inode 가 가리키는 data 가 live 다.",svg:state("initial")},
 {id:"2",label:"②",short:"overwrite",caption:"overwrite 뒤 옛 D0 과 옛 I[k] 가 garbage 다.",svg:state("overwrite")},
 {id:"3",label:"③",short:"append",caption:"초기 file 에 append 하면 옛 I[k] 만 garbage 다.",svg:state("append")},
 {id:"4",label:"④",short:"segment 청소",caption:"보충 모형에서 옛 2개를 새 1개에 모아 빈 segment 1개를 얻는다.",svg:compact()}]};
 F["gc-core"]={title:"overwrite 와 append 의 차이",legend:legend,scenes:[{id:"0",caption:"두 갱신은 같은 초기 file 에서 출발하는 독립 실험이다.",svg:core()}]};
 var tasks=[
 {given:["초기 D0 @ A0, I[k] @ A1", "block 0 overwrite: 새 D0 @ A4", "최신 I[k] @ A5 는 A4 만 가리킨다.","imap · CR · SS 제외, 청소 없음"],ask:"garbage 는 몇 block 인가?",answer:2,explain:["옛 D0 @ A0 과 I[k] @ A1", "새 data 와 최신 inode 는 live 다."],meta:{ask:"dead",includeImap:false,ops:["overwrite0"]}},
 {given:["초기 D0 @ A0, I[k] @ A1", "block 1 append: D1 @ A4", "최신 I[k] @ A5 는 A0 · A4 를 가리킨다.","imap · CR · SS 제외, 청소 없음"],ask:"live 는 몇 block 인가?",answer:3,explain:["data A0 · A4 와 최신 inode A5", "옛 inode A1 만 garbage 다."],meta:{ask:"live",includeImap:false,ops:["append"]}},
 {given:["초기: blk[0]:A0 · data/inode/imap 각 1 block", "매 갱신: 새 data · inode · imap 기록", "append block 1 → overwrite block 0", "k 만 담는 imap 한 조각, 청소 없음"],ask:"마지막 garbage 는 몇 block 인가?",answer:5,explain:["전체 9 blocks 중 data 2개가 live", "최신 inode · imap 까지 live 4개", "garbage = 9 − 4 = 5 blocks"],meta:{ask:"dead",includeImap:true,ops:["append","overwrite0"]}}
 ];
 var scenes=[];tasks.forEach(function(t,i){[false,true].forEach(function(a){var o=title("garbage 추적 · "+(i+1));o+=box(24,65,412,140,t.given,"fg-reg");o+=L.text(24,251,t.ask,"fg-t fg-t-b");o+=box(24,284,412,65,[a?String(t.answer)+" blocks":"block 수 = ?"],a?"fg-hlfill":"fg-free");if(a)o+=L.lines(24,404,t.explain,"fg-t","start",29);scenes.push({id:(a?"a":"q")+(i+1),caption:a?t.explain.join(" "):"세는 구조와 최신 pointer 를 확인한 뒤 답한다.",svg:L.svg(W,H,o,t.ask)});});});
 F["gc-x"]={title:"overwrite · append 의 live / garbage",legend:legend,scenes:scenes};
 P["gc-x"]={fig:"gc-x",placeholder:"정수",formatHint:"질문이 묻는 block 개수를 적는다.",steps:tasks.map(function(t,i){return{id:String(i+1),text:t.ask,answer:t.answer,meta:t.meta,ok:t.explain.join(" "),no:t.explain.join(" ")};}),summary:"append 는 기존 data pointer 를 유지한다. imap 포함 여부도 개수에 영향을 준다."};
})(typeof window!=="undefined"?window:globalThis);
